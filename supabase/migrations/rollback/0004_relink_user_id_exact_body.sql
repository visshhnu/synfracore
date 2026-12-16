-- =====================================================================
-- Rollback for migration 0004: restore the relink_user_id() body that
-- production had from 2026-12-16 (0001 as run through the SQL Editor):
-- no comment lines, CRLF line endings, byte-for-byte as in
-- supabase/schema/prod-schema-2026-12-16b.sql.
-- This file is stored with -text (.gitattributes) so git keeps the CR
-- bytes inside the function body. Do not re-save it with an editor that
-- changes line endings; test-migrations.sh 0004 compares the result with
-- the 2026-12-16b dump byte for byte.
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

-- Final check: EXECUTE for service_role only, else abort (rolls back the rollback).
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
