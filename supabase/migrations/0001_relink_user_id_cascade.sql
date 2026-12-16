-- =====================================================================
-- Migration 0001 — relink_user_id(): ON UPDATE CASCADE on every key to users(id)
-- status: applied 2026-12-16
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-16 by the owner: this exact file, run in
-- the Supabase SQL Editor ("Run without RLS" chosen for the private
-- synfra_migrations backup tables). Verified after: 17 foreign keys to
-- users(id), 17 ON UPDATE CASCADE, 7 DEFERRABLE. Never edit this file.
-- Runbook: docs/relink-user-id-cascade.md.
-- Rollback: supabase/migrations/rollback/0001_relink_user_id_cascade.sql.
-- Test:     bash scripts/backup/drill/relink-cascade-test.sh (scratch
--           Postgres 17 only, built from supabase/schema/baseline.sql =
--           production's real schema; takes no connection string).
--
-- Problem (found 2026-12-15): relink_user_id(old_id, new_id) runs
-- `UPDATE users SET id = new_id`, then moves user_id in a hand-written
-- list of tables. Every one of the 17 foreign keys to users(id) is
-- ON UPDATE NO ACTION. In production (supabase/schema/baseline.sql, dump
-- of 2026-12-16) 7 are DEFERRABLE INITIALLY DEFERRED (bookmarks,
-- lesson_progress, paper_attempts, quiz_attempts, recent_activity,
-- roadmap_progress, user_domain_preferences) and the function moves
-- exactly those 7. For a learner with even one row in one of the 10
-- NOT DEFERRABLE tables (certificates, challenge_submissions,
-- practice_results, progress, scheduled_posts, social_connections,
-- streaks, subscriptions, user_badges, xp_ledger) the users UPDATE fails
-- (SQLSTATE 23503) and the whole call rolls back: nothing is lost, but the
-- learner is stuck on a new Clerk id that has no users row.
--
-- Fix:
--   1. Every foreign key that references public.users(id) gets
--      ON UPDATE CASCADE. Everything else in each constraint (name,
--      columns, ON DELETE action, MATCH, DEFERRABLE / INITIALLY) is kept
--      exactly. The keys are found from the catalog, not from a list, so
--      a table added later is covered too.
--   2. relink_user_id() becomes one UPDATE on users; Postgres moves every
--      child row with it. error_logs.user_id (no foreign key) is NOT
--      updated: in production service_role has no UPDATE privilege on
--      error_logs (baseline: INSERT, SELECT, REFERENCES, TRIGGER, TRUNCATE,
--      MAINTAIN), so an UPDATE there would fail the whole relink with
--      42501. Old log rows keep the old id; they are diagnostics only.
--
-- Privileges (checked by the test against production's real grants):
--   - The app calls relink_user_id through the service-role client only
--     (lib/supabase/ensureUser.ts, createServiceRoleClient(), .rpc(...)).
--     The function stays SECURITY INVOKER, so it runs as service_role,
--     which has UPDATE on users (production: ALL).
--   - The cascaded child updates are run by Postgres's referential-
--     integrity triggers as the owner of each child table, so service_role
--     needs no UPDATE privilege on the child tables.
--   - EXECUTE stays service_role only (anon, authenticated: 42501), as in
--     production today: REVOKE ALL FROM PUBLIC + GRANT to service_role.
--     CREATE OR REPLACE keeps existing grants; they are restated anyway.
--
-- Safety:
--   - One transaction. Any error = nothing changed.
--   - The original definition of every constraint changed here, and the
--     original function (pg_get_functiondef, byte-exact, + its grants), are
--     saved in schema synfra_migrations (not exposed by PostgREST, not part
--     of the public-schema dump) BEFORE anything changes; the rollback
--     restores from them, so it puts back production's real state.
--   - Deferrability is kept as it is: Postgres documents that "Referential
--     actions other than the NO ACTION check cannot be deferred, even if
--     the constraint is declared deferrable"
--     (https://www.postgresql.org/docs/17/sql-createtable.html), so the
--     cascade runs inside the UPDATE either way; DEFERRABLE / INITIALLY
--     still governs the existence check for child INSERTs and is copied
--     verbatim from pg_get_constraintdef().
--   - lock_timeout 5s: if a table is busy, the migration stops instead of
--     queueing behind live traffic. Re-run at a quieter moment.
--   - Re-running is safe: keys already ON UPDATE CASCADE are skipped and
--     saved originals are never overwritten.
--   - The final check raises (and so rolls everything back) if any foreign
--     key to users(id) is still not ON UPDATE CASCADE.
--
-- Locks: each ALTER TABLE takes an ACCESS EXCLUSIVE lock on that child
-- table and re-validates its foreign key (a scan of the table) until
-- COMMIT. On today's table sizes this is seconds; run it at a quiet time.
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

CREATE TABLE IF NOT EXISTS synfra_migrations.relink_fn_backup (
  fn          text        PRIMARY KEY,  -- regprocedure text
  definition  text        NOT NULL,     -- pg_get_functiondef()
  acl         text,                     -- pg_proc.proacl (NULL = default)
  saved_at    timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON synfra_migrations.relink_fn_backup FROM PUBLIC;
INSERT INTO synfra_migrations.relink_fn_backup (fn, definition, acl)
SELECT 'public.relink_user_id(text,text)', pg_get_functiondef(p.oid), p.proacl::text
FROM pg_proc p WHERE p.oid = 'public.relink_user_id(text,text)'::regprocedure
ON CONFLICT DO NOTHING;                     -- keep the very first original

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
