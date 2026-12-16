-- =====================================================================
-- ROLLBACK for supabase/migrations/0001_relink_user_id_cascade.sql
-- NOT RUN. Runbook: docs/relink-user-id-cascade.md, "Rollback".
-- (Rollback files have no "status:" line: check:db-drift never applies them.)
-- =====================================================================
--
-- Puts back, exactly, what the migration saved before it changed anything:
--   * every foreign key it changed (synfra_migrations.relink_fk_backup);
--   * relink_user_id() as it was (synfra_migrations.relink_fn_backup:
--     pg_get_functiondef output, byte-exact, and its grants).
-- Nothing here is hard-coded, so it restores production's real state
-- (supabase/schema/baseline.sql: 7 DEFERRABLE INITIALLY DEFERRED keys,
-- the 7-table function body with its CRLF line endings, EXECUTE for
-- service_role only). After it, check:db-drift on a fresh dump passes
-- against the baseline again (with 0001 back to "status: proposed").
-- Then drops its two backup tables, and the synfra_migrations schema only
-- if nothing else is left in it.
--
-- Data is not touched: user ids already moved by the new function stay
-- moved, and every child row moved with them, so the data is consistent
-- under either version.
--
-- One transaction; the checks at the end raise (and roll everything back)
-- if anything does not match the saved originals.
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '5min';

DO $$
DECLARE r record;
BEGIN
  IF to_regclass('synfra_migrations.relink_fk_backup') IS NULL
     OR to_regclass('synfra_migrations.relink_fn_backup') IS NULL THEN
    RAISE EXCEPTION 'synfra_migrations backup tables not found: the migration was never applied (or was already rolled back). Nothing changed.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM synfra_migrations.relink_fn_backup WHERE fn = 'public.relink_user_id(text,text)') THEN
    RAISE EXCEPTION 'no saved relink_user_id definition. Nothing changed.';
  END IF;
  FOR r IN SELECT * FROM synfra_migrations.relink_fk_backup ORDER BY table_name, constraint_name LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.table_name, r.constraint_name);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.table_name, r.constraint_name, r.definition);
    RAISE NOTICE 'restored %.%: %', r.table_name, r.constraint_name, r.definition;
  END LOOP;
END $$;

-- The function: re-run the saved CREATE OR REPLACE (this also drops the
-- migration's "SET search_path", since CREATE OR REPLACE assigns every
-- property except owner and permissions), then put the saved grants back.
DO $$
DECLARE
  saved      record;
  cur_acl    aclitem[];
  owner_oid  oid;
  g          record;
BEGIN
  SELECT * INTO saved FROM synfra_migrations.relink_fn_backup WHERE fn = 'public.relink_user_id(text,text)';
  EXECUTE saved.definition;

  SELECT p.proacl, p.proowner INTO cur_acl, owner_oid
  FROM pg_proc p WHERE p.oid = 'public.relink_user_id(text,text)'::regprocedure;

  -- Clear every non-owner grant that is there now ...
  FOR g IN SELECT DISTINCT grantee FROM aclexplode(coalesce(cur_acl, acldefault('f', owner_oid))) WHERE grantee <> owner_oid LOOP
    IF g.grantee = 0 THEN
      EXECUTE 'REVOKE ALL ON FUNCTION public.relink_user_id(text,text) FROM PUBLIC';
    ELSE
      EXECUTE format('REVOKE ALL ON FUNCTION public.relink_user_id(text,text) FROM %I', g.grantee::regrole::text);
    END IF;
  END LOOP;
  -- ... then grant exactly what was saved (NULL = Postgres default: PUBLIC may execute).
  FOR g IN SELECT grantee, is_grantable FROM aclexplode(coalesce(saved.acl::aclitem[], acldefault('f', owner_oid)))
           WHERE grantee <> owner_oid AND privilege_type = 'EXECUTE' LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.relink_user_id(text,text) TO %s%s',
                   CASE WHEN g.grantee = 0 THEN 'PUBLIC' ELSE quote_ident(g.grantee::regrole::text) END,
                   CASE WHEN g.is_grantable THEN ' WITH GRANT OPTION' ELSE '' END);
  END LOOP;
END $$;

-- Checks: constraints, function body and grants match what was saved.
DO $$
DECLARE bad text; saved record; owner_oid oid;
BEGIN
  SELECT string_agg(b.table_name || '.' || b.constraint_name, ', ') INTO bad
  FROM synfra_migrations.relink_fk_backup b
  LEFT JOIN pg_constraint c
    ON c.conname = b.constraint_name
   AND c.conrelid = b.table_name::regclass
  WHERE c.oid IS NULL OR pg_get_constraintdef(c.oid) <> b.definition;
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'rollback mismatch (constraints), aborting: %', bad;
  END IF;

  SELECT * INTO saved FROM synfra_migrations.relink_fn_backup WHERE fn = 'public.relink_user_id(text,text)';
  IF pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure) <> saved.definition THEN
    RAISE EXCEPTION 'rollback mismatch (function body), aborting';
  END IF;

  SELECT proowner INTO owner_oid FROM pg_proc WHERE oid = 'public.relink_user_id(text,text)'::regprocedure;
  IF EXISTS (
    (SELECT grantee, privilege_type, is_grantable FROM aclexplode(coalesce(saved.acl::aclitem[], acldefault('f', owner_oid))) WHERE grantee <> owner_oid
     EXCEPT
     SELECT grantee, privilege_type, is_grantable FROM aclexplode((SELECT coalesce(proacl, acldefault('f', proowner)) FROM pg_proc WHERE oid = 'public.relink_user_id(text,text)'::regprocedure)) WHERE grantee <> owner_oid)
    UNION ALL
    (SELECT grantee, privilege_type, is_grantable FROM aclexplode((SELECT coalesce(proacl, acldefault('f', proowner)) FROM pg_proc WHERE oid = 'public.relink_user_id(text,text)'::regprocedure)) WHERE grantee <> owner_oid
     EXCEPT
     SELECT grantee, privilege_type, is_grantable FROM aclexplode(coalesce(saved.acl::aclitem[], acldefault('f', owner_oid))) WHERE grantee <> owner_oid)
  ) THEN
    RAISE EXCEPTION 'rollback mismatch (function grants), aborting';
  END IF;
END $$;

DROP TABLE synfra_migrations.relink_fk_backup;
DROP TABLE synfra_migrations.relink_fn_backup;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'synfra_migrations')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'synfra_migrations') THEN
    DROP SCHEMA synfra_migrations;
  END IF;
END $$;

COMMIT;
