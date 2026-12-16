-- =====================================================================
-- Migration 0004 — relink_user_id(): put 0001's exact function body back
-- status: applied 2026-12-16
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-16 by the owner (from main fce2cb2), with
-- psql -f (docs/OPERATIONAL-GUIDE.md §4, "Running a migration with
-- psql -f"). Output: BEGIN, SET, CREATE FUNCTION, REVOKE, GRANT, DO, DO,
-- COMMIT. Schema dump after: supabase/schema/prod-schema-2026-12-16c.sql;
-- check:db-drift PASS (719/719 objects, byte-identical). Never edit this
-- file.
-- Rollback: supabase/migrations/rollback/0004_relink_user_id_exact_body.sql.
-- Test:     bash scripts/db/test-migrations.sh 0004 (scratch Postgres 17).
--
-- Why: 0001 was applied 2026-12-16 through the SQL Editor, and the body
-- production stored is not the file's: the two comment lines are missing
-- and every line ends in CRLF (dump supabase/schema/prod-schema-2026-12-16b.sql;
-- check:db-drift reports exactly this one difference). Behaviour is the
-- same; the repo is the source of truth, so production is brought back to
-- the file. The statement below is 0001's, character for character.
--
-- Safety: one transaction, lock_timeout 5s (CREATE OR REPLACE FUNCTION
-- locks only the function's catalog row). Grants are restated as in 0001:
-- EXECUTE for service_role only. The final check aborts the whole
-- transaction if anon/authenticated can EXECUTE it or service_role cannot.
-- Re-running is safe (same text, same grants).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE OR REPLACE FUNCTION public.relink_user_id(old_id TEXT, new_id TEXT)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF old_id IS NULL OR new_id IS NULL OR old_id = new_id THEN
    RETURN;
  END IF;
  -- Every foreign key to users(id) is ON UPDATE CASCADE (migration 0001),
  -- so this one statement moves every child row, in every table, atomically.
  UPDATE public.users SET id = new_id, updated_at = now() WHERE id = old_id;
END;
$$;

REVOKE ALL ON FUNCTION public.relink_user_id(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.relink_user_id(TEXT, TEXT) TO service_role;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.relink_user_id(TEXT, TEXT) FROM anon, authenticated';
  END IF;
END $$;

-- Final check: EXECUTE for service_role only, else abort (rolls back everything).
DO $$
DECLARE f regprocedure := 'public.relink_user_id(text, text)'::regprocedure;
BEGIN
  IF NOT has_function_privilege('service_role', f, 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role cannot EXECUTE relink_user_id';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
             AND has_function_privilege(rolname, f, 'EXECUTE')) THEN
    RAISE EXCEPTION 'anon or authenticated can EXECUTE relink_user_id';
  END IF;
END $$;

COMMIT;
