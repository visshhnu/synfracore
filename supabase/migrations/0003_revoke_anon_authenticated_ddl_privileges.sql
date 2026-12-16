-- =====================================================================
-- Migration 0003 — revoke TRUNCATE, TRIGGER, REFERENCES from anon and
-- authenticated on every public table (and on future ones)
-- status: proposed
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh. Change it to
-- "status: applied YYYY-MM-DD" only after the owner has run this exact
-- file on production, in the PR that records the next schema dump.)
--
-- NOT RUN on production. Proposed 2026-12-16.
-- Rollback: supabase/migrations/rollback/0003_revoke_anon_authenticated_ddl_privileges.sql.
-- Test:     bash scripts/db/test-migrations.sh (scratch Postgres 17 only).
--
-- Why (drift report docs/db-drift-report-2026-12-16.md, F7/F8): production
-- grants anon and authenticated ALL on every public table, which includes
-- TRUNCATE, TRIGGER and REFERENCES. Row-level security does not apply to
-- TRUNCATE (it empties a table regardless of policies), TRIGGER lets a
-- role attach triggers to a table, and REFERENCES lets it create foreign
-- keys pointing at a table. The app never needs any of the three for these
-- roles: PostgREST requests use SELECT / INSERT / UPDATE / DELETE, and the
-- foreign-key checks that already exist run as the table owner.
--
-- What it does, in one transaction:
--   1. Saves, per table, which of the three privileges anon / authenticated
--      hold now (synfra_migrations.grants_0003_backup), and the same for
--      the postgres role's default privileges on new tables in public —
--      BEFORE changing anything. The rollback re-grants exactly those.
--   2. REVOKE TRUNCATE, TRIGGER, REFERENCES ON every table in public FROM
--      anon, authenticated.
--   3. ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE
--      the same three ON TABLES FROM anon, authenticated, so tables created
--      later (by migrations, run as postgres) do not get them back.
--   4. Checks: no public table left with any of the three for either role;
--      SELECT / INSERT / UPDATE / DELETE / MAINTAIN untouched (the check
--      compares every other privilege with the saved state).
--
-- Not changed: SELECT, INSERT, UPDATE, DELETE (RLS still governs rows);
-- MAINTAIN (VACUUM / ANALYZE / REINDEX / CLUSTER / LOCK TABLE — a candidate
-- for a later migration, not part of this one); service_role; the
-- supabase_admin role's default privileges (platform-owned; postgres
-- cannot alter them on Supabase — needs verification).
--
-- The SQL Editor may warn that the synfra_migrations backup table has no
-- RLS (as for 0001): that schema is private (not exposed by PostgREST,
-- anon / authenticated revoked); "Run without RLS" is correct there.
-- Idempotent: re-running revokes nothing new and keeps the first saved
-- state.
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '5min';

CREATE SCHEMA IF NOT EXISTS synfra_migrations;
REVOKE ALL ON SCHEMA synfra_migrations FROM PUBLIC;
REVOKE ALL ON SCHEMA synfra_migrations FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS synfra_migrations.grants_0003_backup (
  object_kind text        NOT NULL,   -- 'table' or 'default'
  object_name text        NOT NULL,   -- quoted public.table, or 'postgres:tables'
  grantee     text        NOT NULL,   -- anon | authenticated
  privilege   text        NOT NULL,   -- TRUNCATE | TRIGGER | REFERENCES
  saved_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (object_kind, object_name, grantee, privilege)
);
REVOKE ALL ON synfra_migrations.grants_0003_backup FROM PUBLIC;

-- Every other privilege anon / authenticated hold now, to prove below that
-- nothing else changed.
CREATE TEMP TABLE other_before ON COMMIT DROP AS
SELECT c.oid AS relid, x.grantee::regrole::text AS grantee, x.privilege_type
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
     aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type NOT IN ('TRUNCATE', 'TRIGGER', 'REFERENCES');

-- 1. save
INSERT INTO synfra_migrations.grants_0003_backup (object_kind, object_name, grantee, privilege)
SELECT 'table', format('%I.%I', n.nspname, c.relname), x.grantee::regrole::text, x.privilege_type
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
     aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type IN ('TRUNCATE', 'TRIGGER', 'REFERENCES')
ON CONFLICT DO NOTHING;

INSERT INTO synfra_migrations.grants_0003_backup (object_kind, object_name, grantee, privilege)
SELECT 'default', 'postgres:tables', x.grantee::regrole::text, x.privilege_type
FROM pg_default_acl d JOIN pg_namespace n ON n.oid = d.defaclnamespace, aclexplode(d.defaclacl) x
WHERE n.nspname = 'public' AND d.defaclrole = 'postgres'::regrole AND d.defaclobjtype = 'r'
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type IN ('TRUNCATE', 'TRIGGER', 'REFERENCES')
ON CONFLICT DO NOTHING;

-- 2. revoke on every existing public table
DO $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN SELECT format('%I.%I', ns.nspname, c.relname) AS tbl
           FROM pg_class c JOIN pg_namespace ns ON ns.oid = c.relnamespace
           WHERE ns.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
           ORDER BY 1 LOOP
    EXECUTE format('REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE %s FROM anon, authenticated', r.tbl);
    n := n + 1;
  END LOOP;
  RAISE NOTICE 'revoked TRUNCATE, TRIGGER, REFERENCES from anon, authenticated on % tables', n;
END $$;

-- 3. and on tables created later by postgres
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLES FROM anon, authenticated;

-- 4. checks
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(DISTINCT c.relname || ':' || x.grantee::regrole::text || ':' || x.privilege_type, ', ') INTO bad
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
       aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
    AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
    AND x.privilege_type IN ('TRUNCATE', 'TRIGGER', 'REFERENCES');
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0003: still granted: %', bad; END IF;

  IF EXISTS (
      SELECT 1 FROM pg_default_acl d JOIN pg_namespace n ON n.oid = d.defaclnamespace, aclexplode(d.defaclacl) x
      WHERE n.nspname = 'public' AND d.defaclrole = 'postgres'::regrole AND d.defaclobjtype = 'r'
        AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
        AND x.privilege_type IN ('TRUNCATE', 'TRIGGER', 'REFERENCES')) THEN
    RAISE EXCEPTION '0003: default privileges still grant TRUNCATE/TRIGGER/REFERENCES';
  END IF;

  IF EXISTS (
      (SELECT relid, grantee, privilege_type FROM other_before
       EXCEPT
       SELECT c.oid, x.grantee::regrole::text, x.privilege_type
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
            aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
       WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
         AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole))) THEN
    RAISE EXCEPTION '0003: another privilege of anon/authenticated changed — aborting';
  END IF;
END $$;

COMMIT;
