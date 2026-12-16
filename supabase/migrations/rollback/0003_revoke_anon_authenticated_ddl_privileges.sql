-- =====================================================================
-- ROLLBACK for supabase/migrations/0003_revoke_anon_authenticated_ddl_privileges.sql
-- NOT RUN. (Rollback files have no "status:" line: check:db-drift never
-- applies them.)
-- =====================================================================
-- Re-grants exactly what 0003 saved before it revoked anything
-- (synfra_migrations.grants_0003_backup: TRUNCATE, TRIGGER, REFERENCES and,
-- on PostgreSQL 17+, MAINTAIN): per table, and for the postgres
-- role's default privileges on new tables. Nothing is hard-coded. A table
-- saved by 0003 that no longer exists is skipped with a notice. Then drops
-- the backup table, and synfra_migrations only if nothing else is left in
-- it (0001's backup tables live there too). One transaction.
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE r record;
BEGIN
  IF to_regclass('synfra_migrations.grants_0003_backup') IS NULL THEN
    RAISE EXCEPTION 'synfra_migrations.grants_0003_backup not found: 0003 was never applied (or was already rolled back). Nothing changed.';
  END IF;

  FOR r IN SELECT object_name, grantee, string_agg(privilege, ', ' ORDER BY privilege) AS privs
           FROM synfra_migrations.grants_0003_backup WHERE object_kind = 'table'
           GROUP BY object_name, grantee ORDER BY 1, 2 LOOP
    IF to_regclass(r.object_name) IS NULL THEN
      RAISE NOTICE 'skip %: table no longer exists', r.object_name;
      CONTINUE;
    END IF;
    EXECUTE format('GRANT %s ON TABLE %s TO %I', r.privs, r.object_name, r.grantee);
  END LOOP;

  FOR r IN SELECT grantee, string_agg(privilege, ', ' ORDER BY privilege) AS privs
           FROM synfra_migrations.grants_0003_backup WHERE object_kind = 'default' AND object_name = 'postgres:tables'
           GROUP BY grantee ORDER BY 1 LOOP
    EXECUTE format('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT %s ON TABLES TO %I', r.privs, r.grantee);
  END LOOP;
END $$;

-- Check: every saved privilege is back.
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(b.object_name || ':' || b.grantee || ':' || b.privilege, ', ') INTO bad
  FROM synfra_migrations.grants_0003_backup b
  WHERE b.object_kind = 'table' AND to_regclass(b.object_name) IS NOT NULL
    AND NOT has_table_privilege(b.grantee, b.object_name, b.privilege);
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'rollback mismatch, aborting: %', bad; END IF;
END $$;

DROP TABLE synfra_migrations.grants_0003_backup;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'synfra_migrations')
     AND NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'synfra_migrations') THEN
    DROP SCHEMA synfra_migrations;
  END IF;
END $$;

COMMIT;
