-- =====================================================================
-- PROPOSED MIGRATION — NOT RUN. Review, then follow
-- docs/relink-user-id-cascade.md (full backup FIRST, then this file).
-- =====================================================================
--
-- Problem (found 2026-12-15, see docs/OPERATIONAL-GUIDE.md "Open items"):
-- relink_user_id(old_id, new_id) runs `UPDATE users SET id = new_id`.
-- Every foreign key to users(id) is ON UPDATE NO ACTION, and only 3 of the
-- 17 are DEFERRABLE (user_domain_preferences, recent_activity,
-- paper_attempts). For a learner with even one row in lesson_progress,
-- practice_results, bookmarks, quiz_attempts, ... the UPDATE fails
-- (SQLSTATE 23503) and the whole call rolls back: nothing is lost, but the
-- learner is stuck on a new Clerk id that has no users row.
--
-- Fix:
--   1. Every foreign key that references public.users(id) gets
--      ON UPDATE CASCADE. Everything else in each constraint (columns,
--      ON DELETE action, MATCH, DEFERRABLE / INITIALLY) is kept exactly.
--      The constraints are found from the catalog, not from a hand-written
--      list, so a table added later is covered too.
--   2. relink_user_id() becomes one UPDATE on users; Postgres moves every
--      child row with it. error_logs.user_id (no foreign key, diagnostic
--      only) is updated explicitly.
--
-- Safety:
--   - One transaction. Any error = nothing changed.
--   - The original definition of every constraint changed here is saved in
--     synfra_migrations.relink_fk_backup (a schema PostgREST does not
--     expose) BEFORE it is changed; docs/relink-user-id-cascade-rollback.sql
--     restores from it.
--   - lock_timeout 5s: if a table is busy, the migration stops instead of
--     queueing behind live traffic. Just re-run at a quieter moment.
--   - Re-running is safe: constraints already ON UPDATE CASCADE are
--     skipped, and saved originals are never overwritten.
--   - The final check raises (and so rolls everything back) if any foreign
--     key to users(id) is still not ON UPDATE CASCADE.
--
-- Locks: each ALTER TABLE takes an ACCESS EXCLUSIVE lock on that child
-- table and re-validates its foreign key (a scan of the table) until
-- COMMIT. On today's table sizes this is seconds; run it at a quiet time.
--
-- Rollback: docs/relink-user-id-cascade-rollback.sql.
-- Test:     bash scripts/backup/drill/relink-cascade-test.sh (scratch
--           Postgres 17 container only; it takes no connection string).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '5min';

CREATE SCHEMA IF NOT EXISTS synfra_migrations;
REVOKE ALL ON SCHEMA synfra_migrations FROM PUBLIC;
DO $$
BEGIN
  -- Supabase roles; absent on plain Postgres.
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA synfra_migrations FROM anon, authenticated';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS synfra_migrations.relink_fk_backup (
  table_name  text        NOT NULL,   -- schema-qualified, quoted
  constraint_name text    NOT NULL,
  definition  text        NOT NULL,   -- pg_get_constraintdef() before the change
  saved_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (table_name, constraint_name)
);
REVOKE ALL ON synfra_migrations.relink_fk_backup FROM PUBLIC;

DO $$
DECLARE
  r      record;
  newdef text;
  n      int := 0;
BEGIN
  FOR r IN
    SELECT format('%I.%I', ns.nspname, cl.relname) AS tbl,
           c.conname,
           pg_get_constraintdef(c.oid)              AS def
    FROM pg_constraint c
    JOIN pg_class cl     ON cl.oid = c.conrelid
    JOIN pg_namespace ns ON ns.oid = cl.relnamespace
    WHERE c.contype = 'f'
      AND c.confrelid = 'public.users'::regclass
      AND c.confupdtype <> 'c'              -- not yet ON UPDATE CASCADE
    ORDER BY 1, 2
  LOOP
    INSERT INTO synfra_migrations.relink_fk_backup (table_name, constraint_name, definition)
    VALUES (r.tbl, r.conname, r.def)
    ON CONFLICT DO NOTHING;                 -- keep the very first original

    -- Drop any existing ON UPDATE action, then put ON UPDATE CASCADE right
    -- after "REFERENCES users(id)" and its optional MATCH clause (the order
    -- the grammar requires).
    newdef := regexp_replace(r.def, ' ON UPDATE (NO ACTION|RESTRICT|CASCADE|SET NULL|SET DEFAULT)( \([^)]*\))?', '');
    newdef := regexp_replace(newdef,
                '(REFERENCES [^(]+\([^)]+\)( MATCH (FULL|PARTIAL|SIMPLE))?)',
                '\1 ON UPDATE CASCADE');
    IF newdef NOT LIKE '%ON UPDATE CASCADE%' THEN
      RAISE EXCEPTION 'could not rewrite % on %: %', r.conname, r.tbl, r.def;
    END IF;

    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.tbl, r.conname, newdef);
    RAISE NOTICE 'ON UPDATE CASCADE: %.% (was: %)', r.tbl, r.conname, r.def;
    n := n + 1;
  END LOOP;
  RAISE NOTICE 'constraints changed: %', n;
END $$;

CREATE OR REPLACE FUNCTION public.relink_user_id(old_id TEXT, new_id TEXT)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF old_id IS NULL OR new_id IS NULL OR old_id = new_id THEN
    RETURN;
  END IF;
  -- Every foreign key to users(id) is ON UPDATE CASCADE (see
  -- docs/relink-user-id-cascade-migration.sql), so this one statement moves
  -- every child row, in every table, atomically.
  UPDATE users SET id = new_id, updated_at = now() WHERE id = old_id;
  -- Diagnostic log rows have no foreign key; keep them findable by user.
  IF to_regclass('public.error_logs') IS NOT NULL THEN
    EXECUTE 'UPDATE public.error_logs SET user_id = $1 WHERE user_id = $2' USING new_id, old_id;
  END IF;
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

-- Final check: any foreign key to users(id) still not cascading = abort.
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(format('%s.%s', conrelid::regclass, conname), ', ') INTO bad
  FROM pg_constraint
  WHERE contype = 'f' AND confrelid = 'public.users'::regclass AND confupdtype <> 'c';
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'still not ON UPDATE CASCADE: %', bad;
  END IF;
END $$;

COMMIT;
