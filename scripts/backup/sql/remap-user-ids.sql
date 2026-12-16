-- ============================================================
-- SynfraCore E1 — move every learner's data to their NEW Clerk user id.
-- File: scripts/backup/sql/remap-user-ids.sql
--
-- When: only when rebuilding on a NEW Clerk account. A new Clerk account
-- gives every user a new id (user_...), and users.id plus every user_id
-- column store the old one, so without this every learner would sign in to
-- an empty dashboard.
--
-- Why not relink_user_id(): in production (supabase/schema/baseline.sql)
-- that function updates users.id and then only the 7 tables whose foreign
-- key is DEFERRABLE INITIALLY DEFERRED. For a user with rows in
-- practice_results, progress, certificates or another of the 10 tables
-- with a NOT DEFERRABLE, NO ACTION foreign key, the users update fails
-- and the whole call rolls back — nothing moves (fixed by migration 0001,
-- applied 2026-12-16; this script still works and needs no relink). This script finds the columns itself: every foreign key that
-- points at users(id), plus every TEXT column named user_id in public.
--
-- How (docs/DISASTER-RECOVERY.md, "Rebuild online", step "Remap users"):
--   1. Import the users into the new Clerk account, then export the new
--      account's users as CSV and turn it into (new_id, email) rows with
--      node scripts/backup/build-user-map.mjs new-clerk-users.csv > new-ids.csv
--   2. Run this BEFORE anyone signs in to the new deployment:
--        psql "$DB_URL" -v ON_ERROR_STOP=1 \
--          -c "CREATE TEMP TABLE new_clerk_users(new_id text, email text)" \
--          -c "\copy new_clerk_users FROM 'new-ids.csv' CSV HEADER" \
--          -f scripts/backup/sql/remap-user-ids.sql
--      (all three in ONE psql session, because the table is TEMP).
--
-- Matching is by e-mail address (case-insensitive) against users.email.
-- Users with no match keep their old id and are listed in the output.
-- One transaction: if anything fails, nothing changes.
-- ============================================================

BEGIN;

CREATE TEMP TABLE user_id_map ON COMMIT DROP AS
SELECT u.id AS old_id, n.new_id
FROM public.users u
JOIN new_clerk_users n ON lower(trim(n.email)) = lower(trim(u.email))
WHERE u.id <> n.new_id;

DO $$
DECLARE
  clash int;
  dupes int;
  fk record;
  c record;
  moved bigint;
BEGIN
  SELECT count(*) INTO dupes FROM (SELECT new_id FROM user_id_map GROUP BY new_id HAVING count(*) > 1) d;
  IF dupes > 0 THEN
    RAISE EXCEPTION 'remap: % new ids match more than one existing user (duplicate e-mails) — fix the CSV first', dupes;
  END IF;

  SELECT count(*) INTO clash FROM user_id_map m JOIN public.users u ON u.id = m.new_id;
  IF clash > 0 THEN
    RAISE EXCEPTION 'remap: % new ids already exist in users — someone signed in before the remap. Delete those empty rows first (see DISASTER-RECOVERY.md).', clash;
  END IF;

  -- 1. Remember and drop every foreign key that points at users(id).
  CREATE TEMP TABLE fk_saved ON COMMIT DROP AS
  SELECT con.conrelid::regclass AS tbl, con.conname, pg_get_constraintdef(con.oid) AS def,
         (SELECT array_agg(a.attname) FROM pg_attribute a
           WHERE a.attrelid = con.conrelid AND a.attnum = ANY (con.conkey)) AS cols
  FROM pg_constraint con
  WHERE con.contype = 'f' AND con.confrelid = 'public.users'::regclass;

  FOR fk IN SELECT * FROM fk_saved LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', fk.tbl, fk.conname);
  END LOOP;

  -- 2. users.id itself.
  UPDATE public.users u SET id = m.new_id FROM user_id_map m WHERE u.id = m.old_id;
  GET DIAGNOSTICS moved = ROW_COUNT;
  RAISE NOTICE 'remap: users: % rows', moved;

  -- 3. Every referencing column (from the foreign keys) and every TEXT user_id column.
  FOR c IN
    SELECT DISTINCT n.nspname AS sch, cl.relname AS tbl, x.col
    FROM fk_saved f
    CROSS JOIN LATERAL unnest(f.cols) AS x(col)
    JOIN pg_class cl ON cl.oid = f.tbl
    JOIN pg_namespace n ON n.oid = cl.relnamespace
    UNION
    SELECT table_schema, table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'user_id' AND data_type = 'text' AND table_name <> 'users'
  LOOP
    EXECUTE format('UPDATE %I.%I t SET %I = m.new_id FROM user_id_map m WHERE t.%I = m.old_id',
                   c.sch, c.tbl, c.col, c.col);
    GET DIAGNOSTICS moved = ROW_COUNT;
    RAISE NOTICE 'remap: %.%: % rows', c.tbl, c.col, moved;
  END LOOP;

  -- 4. Put the foreign keys back exactly as they were.
  FOR fk IN SELECT * FROM fk_saved LOOP
    EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', fk.tbl, fk.conname, fk.def);
  END LOOP;

  RAISE NOTICE 'remap: % users moved to new ids', (SELECT count(*) FROM user_id_map);
END $$;

-- Users with no new id (not in the new Clerk export): listed, not changed.
SELECT id AS unmatched_old_id, email FROM public.users
WHERE id NOT IN (SELECT new_id FROM new_clerk_users) ORDER BY email;

COMMIT;
