-- =====================================================================
-- Migration 0003 — revoke TRUNCATE, TRIGGER, REFERENCES and (PostgreSQL
-- 17+) MAINTAIN from anon and authenticated on every public table, and on
-- future ones
-- status: applied 2026-12-16
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-16 by the owner (from main be30455;
-- MAINTAIN added on review the same day). Verified after: 292 grants saved
-- in synfra_migrations.grants_0003_backup (284 table grants + 8
-- default-privilege rows), anon TRUNCATE false, anon SELECT true,
-- authenticated UPDATE true. Schema dump after:
-- supabase/schema/prod-schema-2026-12-16b.sql; its grants and default
-- privileges match this file (check:db-drift). Never edit this file.
-- Rollback: supabase/migrations/rollback/0003_revoke_anon_authenticated_ddl_privileges.sql.
-- Test:     bash scripts/db/test-migrations.sh (scratch Postgres 17 only).
--
-- Why (drift report docs/db-drift-report-2026-12-16.md, F7/F8): production
-- grants anon and authenticated ALL on every public table, which includes
-- TRUNCATE, TRIGGER, REFERENCES and MAINTAIN. Row-level security does not
-- apply to TRUNCATE (it empties a table regardless of policies); TRIGGER
-- lets a role attach triggers to a table; REFERENCES lets it create
-- foreign keys pointing at a table; MAINTAIN (PostgreSQL 17+) allows
-- VACUUM, ANALYZE, CLUSTER, REINDEX, REFRESH MATERIALIZED VIEW and LOCK
-- TABLE. The app never needs any of them for these roles: PostgREST
-- requests use SELECT / INSERT / UPDATE / DELETE, and the foreign-key
-- checks that already exist run as the table owner.
--
-- Version: MAINTAIN exists only from PostgreSQL 17. The set revoked here is
-- TRUNCATE, TRIGGER, REFERENCES, plus MAINTAIN when server_version_num >=
-- 170000 (production: 17.6). On an older server MAINTAIN is simply not
-- part of the set (it does not exist there).
--
-- What it does, in one transaction:
--   1. Saves, per table, which of those privileges anon / authenticated
--      hold now (synfra_migrations.grants_0003_backup), and the same for
--      the postgres role's default privileges on new tables in public —
--      BEFORE changing anything. The rollback re-grants exactly those.
--   2. REVOKEs the set ON every table in public FROM anon, authenticated.
--   3. ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE
--      the set ON TABLES FROM anon, authenticated, so tables created later
--      (by migrations, run as postgres) do not get them back.
--   4. Checks, aborting (= nothing changed) on any failure: no public table
--      or default privilege left with any privilege of the set for either
--      role, and every OTHER privilege anon / authenticated held on every
--      table (SELECT / INSERT / UPDATE / DELETE) is exactly as before.
--
-- Not changed: SELECT, INSERT, UPDATE, DELETE (RLS still governs rows);
-- service_role; the supabase_admin role's default privileges
-- (platform-owned; postgres cannot alter them on Supabase — needs
-- verification).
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
  privilege   text        NOT NULL,   -- TRUNCATE | TRIGGER | REFERENCES | MAINTAIN
  saved_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (object_kind, object_name, grantee, privilege)
);
REVOKE ALL ON synfra_migrations.grants_0003_backup FROM PUBLIC;

-- The set to revoke: MAINTAIN only on PostgreSQL 17+.
CREATE TEMP TABLE revoke_set ON COMMIT DROP AS
SELECT unnest(CASE WHEN current_setting('server_version_num')::int >= 170000
                   THEN ARRAY['TRUNCATE', 'TRIGGER', 'REFERENCES', 'MAINTAIN']
                   ELSE ARRAY['TRUNCATE', 'TRIGGER', 'REFERENCES'] END) AS privilege;

-- Every other privilege anon / authenticated hold now, to prove below that
-- nothing else changed.
CREATE TEMP TABLE other_before ON COMMIT DROP AS
SELECT c.oid AS relid, x.grantee::regrole::text AS grantee, x.privilege_type
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
     aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type NOT IN (SELECT privilege FROM revoke_set);

-- 1. save
INSERT INTO synfra_migrations.grants_0003_backup (object_kind, object_name, grantee, privilege)
SELECT 'table', format('%I.%I', n.nspname, c.relname), x.grantee::regrole::text, x.privilege_type
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
     aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type IN (SELECT privilege FROM revoke_set)
ON CONFLICT DO NOTHING;

INSERT INTO synfra_migrations.grants_0003_backup (object_kind, object_name, grantee, privilege)
SELECT 'default', 'postgres:tables', x.grantee::regrole::text, x.privilege_type
FROM pg_default_acl d JOIN pg_namespace n ON n.oid = d.defaclnamespace, aclexplode(d.defaclacl) x
WHERE n.nspname = 'public' AND d.defaclrole = 'postgres'::regrole AND d.defaclobjtype = 'r'
  AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
  AND x.privilege_type IN (SELECT privilege FROM revoke_set)
ON CONFLICT DO NOTHING;

-- 2. revoke on every existing public table, and 3. in the default privileges
DO $$
DECLARE r record; n int := 0; privs text;
BEGIN
  SELECT string_agg(privilege, ', ' ORDER BY privilege) INTO privs FROM revoke_set;
  FOR r IN SELECT format('%I.%I', ns.nspname, c.relname) AS tbl
           FROM pg_class c JOIN pg_namespace ns ON ns.oid = c.relnamespace
           WHERE ns.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
           ORDER BY 1 LOOP
    EXECUTE format('REVOKE %s ON TABLE %s FROM anon, authenticated', privs, r.tbl);
    n := n + 1;
  END LOOP;
  EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE %s ON TABLES FROM anon, authenticated', privs);
  RAISE NOTICE 'revoked % from anon, authenticated on % tables and in the default privileges', privs, n;
END $$;

-- 4. checks
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(DISTINCT c.relname || ':' || x.grantee::regrole::text || ':' || x.privilege_type, ', ') INTO bad
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
       aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
    AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
    AND x.privilege_type IN (SELECT privilege FROM revoke_set);
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0003: still granted: %', bad; END IF;

  IF EXISTS (
      SELECT 1 FROM pg_default_acl d JOIN pg_namespace n ON n.oid = d.defaclnamespace, aclexplode(d.defaclacl) x
      WHERE n.nspname = 'public' AND d.defaclrole = 'postgres'::regrole AND d.defaclobjtype = 'r'
        AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
        AND x.privilege_type IN (SELECT privilege FROM revoke_set)) THEN
    RAISE EXCEPTION '0003: default privileges still grant a revoked privilege';
  END IF;

  IF EXISTS (
      (SELECT relid, grantee, privilege_type FROM other_before
       EXCEPT
       SELECT c.oid, x.grantee::regrole::text, x.privilege_type
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
            aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
       WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
         AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole))
      UNION ALL
      (SELECT c.oid, x.grantee::regrole::text, x.privilege_type
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
            aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
       WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
         AND x.grantee IN ('anon'::regrole, 'authenticated'::regrole)
       EXCEPT
       SELECT relid, grantee, privilege_type FROM other_before)) THEN
    RAISE EXCEPTION '0003: another privilege of anon/authenticated changed — aborting';
  END IF;
END $$;

COMMIT;
