SET client_min_messages = warning;
-- Scratch only, run by scripts/db/test-migrations.sh before 0004: the
-- state is baseline + 0001-0003 (0001's body). Put production's body in
-- place (no comments, CRLF), written here with E'' escapes so this file
-- has no raw CR. 0004.before-dump then requires the whole public schema to
-- equal the 2026-12-16b production dump byte for byte.
CREATE OR REPLACE FUNCTION public.relink_user_id(old_id TEXT, new_id TEXT)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS E'\r\nBEGIN\r\n  IF old_id IS NULL OR new_id IS NULL OR old_id = new_id THEN\r\n    RETURN;\r\n  END IF;\r\n  UPDATE public.users SET id = new_id, updated_at = now() WHERE id = old_id;\r\nEND;\r\n';
