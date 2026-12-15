-- =====================================================================
-- ROLLBACK for docs/relink-user-id-cascade-migration.sql — NOT RUN.
-- See docs/relink-user-id-cascade.md, "Rollback".
-- =====================================================================
--
-- Puts back, exactly, every foreign key the migration changed (from the
-- definitions it saved in synfra_migrations.relink_fk_backup) and the
-- previous relink_user_id() body (verbatim from docs/relink-user-id-fix.sql).
-- Then drops the synfra_migrations schema.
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
  IF to_regclass('synfra_migrations.relink_fk_backup') IS NULL THEN
    RAISE EXCEPTION 'synfra_migrations.relink_fk_backup not found: the migration was never applied (or was already rolled back). Nothing changed.';
  END IF;
  FOR r IN SELECT * FROM synfra_migrations.relink_fk_backup ORDER BY table_name, constraint_name LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.table_name, r.constraint_name);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.table_name, r.constraint_name, r.definition);
    RAISE NOTICE 'restored %.%: %', r.table_name, r.constraint_name, r.definition;
  END LOOP;
END $$;

-- Previous body, verbatim from docs/relink-user-id-fix.sql. CREATE OR
-- REPLACE also drops the migration's "SET search_path" clause.
CREATE OR REPLACE FUNCTION relink_user_id(old_id TEXT, new_id TEXT)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE users SET id = new_id, updated_at = now() WHERE id = old_id;
  UPDATE user_domain_preferences SET user_id = new_id WHERE user_id = old_id;
  UPDATE recent_activity SET user_id = new_id WHERE user_id = old_id;
  UPDATE paper_attempts SET user_id = new_id WHERE user_id = old_id;
END;
$$;
REVOKE ALL ON FUNCTION relink_user_id(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION relink_user_id(TEXT, TEXT) TO service_role;

-- Check: every saved constraint is back, word for word.
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(b.table_name || '.' || b.constraint_name, ', ') INTO bad
  FROM synfra_migrations.relink_fk_backup b
  LEFT JOIN pg_constraint c
    ON c.conname = b.constraint_name
   AND c.conrelid = b.table_name::regclass
  WHERE c.oid IS NULL OR pg_get_constraintdef(c.oid) <> b.definition;
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'rollback mismatch, aborting: %', bad;
  END IF;
END $$;

DROP SCHEMA synfra_migrations CASCADE;

COMMIT;
