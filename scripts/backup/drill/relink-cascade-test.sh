#!/usr/bin/env bash
# Test for migration 0001 (supabase/migrations/0001_relink_user_id_cascade.sql)
# and its rollback (supabase/migrations/rollback/0001_relink_user_id_cascade.sql).
#
#   bash scripts/backup/drill/relink-cascade-test.sh
#
# Runs ONLY against a throwaway postgres:17-alpine container (no network)
# that it creates and deletes itself. It takes no connection string and has
# no way to reach Supabase. Fake data only (*.relink.test e-mail addresses).
#
# The database is PRODUCTION'S REAL SCHEMA AS IT WAS BEFORE 0001 (applied
# 2026-12-16): supabase/schema/baseline.sql + every migration numbered
# below 0001 (scratch_expected ... before:0001) — the 17 keys to
# users(id) with production's 7 DEFERRABLE INITIALLY DEFERRED ones,
# production's 7-table relink_user_id() body, and production's exact table
# and function grants (service_role: EXECUTE on the function; UPDATE on
# users but not on error_logs, certificates, progress, ...).
#
# Steps (each stops the script with "TEST FAIL" if wrong):
#   0. The scratch database really is production's state (counts above).
#   1. A learner gets at least one row in EVERY table that references
#      users(id) (plus error_logs); a second learner has rows only in the 7
#      deferrable tables; a control learner.
#   2. Today's relink_user_id(), called as service_role, fails with 23503
#      for the first learner and changes nothing (the bug); for the
#      deferrable-only learner it works, as the catalog predicts.
#   3. The migration (run twice) makes every key ON UPDATE CASCADE and
#      changes nothing else (same text apart from "ON UPDATE CASCADE", same
#      DEFERRABLE / INITIALLY); EXECUTE stays service_role only.
#   4. relink_user_id(), called as service_role WITH PRODUCTION'S GRANTS
#      (the app's service-role RPC), moves both learners and every child
#      row; error_logs rows stay on the old id (no UPDATE privilege there,
#      so the function does not touch it); control untouched; 0 orphans;
#      anon and authenticated get 42501.
#   5. ON DELETE CASCADE still works.
#   6. The rollback restores every constraint, the function body (byte for
#      byte, CRLF included) and its grants, and the old failure is back.
#   7. The migration applies again after a rollback.
#   8. Schema round trip on a second, empty database: pg_dump of the public
#      schema after migration + rollback is byte-identical to the baseline,
#      and after the migration alone differs only in the 17 keys and the
#      function.
set -Eeuo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
source "$REPO/scripts/db/scratch-lib.sh"
C="synfra-relink-test-$$"
WORK="$(mktemp -d)"
cleanup() { scratch_stop "$C"; rm -rf "$WORK"; }
trap cleanup EXIT
q() { scratch_q "$C" "$@"; }
T0=$(date +%s%N)

scratch_start "$C"
docker cp "$REPO/supabase/migrations" "$C:/migrations" >/dev/null
scratch_expected "$C" relink before:0001
echo "== scratch database = production before 0001: $(q relink -At -c "select count(*) || ' FKs to users(id), ' || count(*) filter (where condeferrable) || ' deferrable (' || count(*) filter (where condeferred) || ' initially deferred)' from pg_constraint where contype='f' and confrelid='public.users'::regclass"); function grants: $(q relink -At -c "select coalesce(proacl::text,'default') from pg_proc where oid='public.relink_user_id(text,text)'::regprocedure")"

q relink -v ON_ERROR_STOP=1 <<'SQL'
\set QUIET on
SET client_min_messages = warning;

-- ---------- 0. production state ----------
DO $$
DECLARE body text := pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure);
BEGIN
  IF (SELECT count(*) FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass) <> 17
     OR (SELECT count(*) FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass AND condeferrable AND condeferred) <> 7
     OR (SELECT count(*) FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass AND condeferrable AND NOT condeferred) <> 0 THEN
    RAISE EXCEPTION 'TEST FAIL: scratch database is not production''s key state (17 keys, 7 INITIALLY DEFERRED)';
  END IF;
  IF (SELECT count(*) FROM regexp_matches(body, 'UPDATE \w+ SET user_id = new_id', 'g')) <> 7 THEN
    RAISE EXCEPTION 'TEST FAIL: function body is not production''s 7-table body';
  END IF;
  IF position(chr(13) IN body) = 0 THEN
    RAISE EXCEPTION 'TEST FAIL: production''s function body has CRLF line endings; this one has none';
  END IF;
  IF has_table_privilege('service_role', 'public.error_logs', 'UPDATE')
     OR NOT has_table_privilege('service_role', 'public.users', 'UPDATE')
     OR has_table_privilege('service_role', 'public.certificates', 'UPDATE') THEN
    RAISE EXCEPTION 'TEST FAIL: table grants are not production''s';
  END IF;
  RAISE WARNING 'PASS 0 production state: 17 keys (7 DEFERRABLE INITIALLY DEFERRED), 7-table body (CRLF), service_role: UPDATE on users, no UPDATE on error_logs/certificates';
END $$;

-- ---------- seed ----------
INSERT INTO academies (id, slug, name) VALUES ('00000000-0000-0000-0000-0000000000a1', 'relink-test', 'Relink Test');
INSERT INTO courses (id, academy_id, slug, title) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'c', 'C');
INSERT INTO modules (id, course_id, title) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000c1', 'M');
INSERT INTO lessons (id, module_id, title) VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', 'L');
INSERT INTO challenges (id, academy_id, title, starts_at, ends_at) VALUES ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000a1', 'Ch', now(), now() + interval '1 day');
INSERT INTO plans (id, slug, name, price_cents) VALUES ('00000000-0000-0000-0000-0000000000b1', 'relink-plan', 'P', 0);
INSERT INTO badges (id, slug, name) VALUES ('00000000-0000-0000-0000-0000000000b2', 'relink-badge', 'B');
INSERT INTO question_papers (id, slug, title, exam_type, question_count, sort_order) VALUES ('00000000-0000-0000-0000-0000000000b3', 'relink-paper', 'QP', 'test', 1, 1);

CREATE TEMP TABLE seed_users(uid text, n int, everywhere boolean);
INSERT INTO seed_users VALUES ('user_relink_old', 1, true), ('user_relink_control', 2, true), ('user_relink_defonly', 3, false);
INSERT INTO users (id, email, full_name) VALUES
  ('user_relink_old', 'learner@relink.test', 'Relink Learner'),
  ('user_relink_control', 'control@relink.test', 'Control Learner'),
  ('user_relink_defonly', 'defonly@relink.test', 'Deferrable-only Learner');

-- the 7 deferrable tables: every seeded learner
INSERT INTO user_domain_preferences (user_id, academy_slug) SELECT uid, 'devops' FROM seed_users;
INSERT INTO lesson_progress (user_id, academy_slug, technology_slug, section_slug, status) SELECT uid, 'devops', 'docker', 'overview', 'completed' FROM seed_users;
INSERT INTO roadmap_progress (user_id, roadmap_slug, step_index) SELECT uid, 'devops', 1 FROM seed_users;
INSERT INTO bookmarks (user_id, academy_slug, technology_slug, section_slug, title) SELECT uid, 'devops', 'docker', 'overview', 'Docker' FROM seed_users;
INSERT INTO quiz_attempts (user_id, academy_slug, technology_slug, score, total) SELECT uid, 'devops', 'docker', 4, 5 FROM seed_users;
INSERT INTO recent_activity (user_id, activity_type) SELECT uid, 'lesson' FROM seed_users;
INSERT INTO paper_attempts (user_id, paper_id, question_order) SELECT uid, '00000000-0000-0000-0000-0000000000b3', '{}' FROM seed_users;
-- the 10 not-deferrable tables + error_logs: only the "everywhere" learners
INSERT INTO practice_results (user_id, kind, item_id, score, total) SELECT uid, 'practice-set', 'argo', 3, 4 FROM seed_users WHERE everywhere;
INSERT INTO progress (user_id, lesson_id) SELECT uid, '00000000-0000-0000-0000-0000000000e1' FROM seed_users WHERE everywhere;
INSERT INTO certificates (user_id, course_id, cert_code) SELECT uid, '00000000-0000-0000-0000-0000000000c1', 'RELINK-' || n FROM seed_users WHERE everywhere;
INSERT INTO xp_ledger (user_id, academy_id, amount, reason) SELECT uid, '00000000-0000-0000-0000-0000000000a1', 10, 'test' FROM seed_users WHERE everywhere;
INSERT INTO streaks (user_id) SELECT uid FROM seed_users WHERE everywhere;
INSERT INTO challenge_submissions (challenge_id, user_id) SELECT '00000000-0000-0000-0000-0000000000f1', uid FROM seed_users WHERE everywhere;
INSERT INTO user_badges (user_id, badge_id) SELECT uid, '00000000-0000-0000-0000-0000000000b2' FROM seed_users WHERE everywhere;
INSERT INTO subscriptions (user_id, plan_id) SELECT uid, '00000000-0000-0000-0000-0000000000b1' FROM seed_users WHERE everywhere;
INSERT INTO social_connections (user_id, platform, external_id) SELECT uid, 'telegram', 'chat-' || n FROM seed_users WHERE everywhere;
INSERT INTO scheduled_posts (user_id, connection_id, content, scheduled_at)
  SELECT s.user_id, s.id, 'post', now() FROM social_connections s WHERE s.user_id IN (SELECT uid FROM seed_users WHERE everywhere);
INSERT INTO error_logs (user_id, message, source) SELECT uid, 'relink test', 'server' FROM seed_users WHERE everywhere;

-- Row counts for one user id in every table whose key references users(id)
-- (found from the catalog, so the test follows the schema).
CREATE FUNCTION pg_temp.counts(p_uid text) RETURNS TABLE(tbl text, n bigint) LANGUAGE plpgsql AS $f$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.conrelid::regclass::text AS t, a.attname AS col
           FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
           WHERE c.contype = 'f' AND c.confrelid = 'public.users'::regclass
           ORDER BY 1 LOOP
    tbl := r.t;
    EXECUTE format('SELECT count(*) FROM %s WHERE %I = $1', r.t, r.col) INTO n USING p_uid;
    RETURN NEXT;
  END LOOP;
END $f$;
CREATE FUNCTION pg_temp.logs(p_uid text) RETURNS bigint LANGUAGE sql AS $f$
  SELECT count(*) FROM error_logs WHERE user_id = p_uid
$f$;

CREATE FUNCTION pg_temp.fn_grants() RETURNS TABLE(grantee oid, privilege_type text, is_grantable boolean) LANGUAGE sql AS $f$
  SELECT a.grantee, a.privilege_type, a.is_grantable
  FROM pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
  WHERE p.oid = 'public.relink_user_id(text,text)'::regprocedure AND a.grantee <> p.proowner
$f$;

-- Calls relink_user_id as service_role and reports 'ok' or the SQLSTATE,
-- WITHOUT keeping the change. Deferred checks are forced inside the block
-- (SET CONSTRAINTS ALL IMMEDIATE), as the commit of the real RPC would.
CREATE FUNCTION pg_temp.probe(p_old text, p_new text) RETURNS text LANGUAGE plpgsql AS $f$
DECLARE result text;
BEGIN
  BEGIN
    EXECUTE 'SET LOCAL ROLE service_role';
    PERFORM relink_user_id(p_old, p_new);
    SET CONSTRAINTS ALL IMMEDIATE;
    result := 'ok';
    RAISE EXCEPTION 'probe-undo' USING ERRCODE = 'P0099';
  EXCEPTION
    WHEN SQLSTATE 'P0099' THEN NULL;                 -- undo a successful probe
    WHEN OTHERS THEN result := SQLSTATE || ' ' || SQLERRM;
  END;
  EXECUTE 'RESET ROLE';
  RETURN result;
END $f$;

CREATE TEMP TABLE before_old AS SELECT * FROM pg_temp.counts('user_relink_old');
CREATE TEMP TABLE before_def AS SELECT * FROM pg_temp.counts('user_relink_defonly');
CREATE TEMP TABLE before_ctl AS SELECT * FROM pg_temp.counts('user_relink_control');
CREATE TEMP TABLE orig_fk AS
  SELECT conrelid::regclass::text AS tbl, conname, pg_get_constraintdef(oid) AS def, condeferrable, condeferred
  FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass;
CREATE TEMP TABLE orig_fn AS SELECT pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure) AS def;
CREATE TEMP TABLE orig_grants AS SELECT * FROM pg_temp.fn_grants();

DO $$
DECLARE empty text;
BEGIN
  SELECT string_agg(tbl, ', ') INTO empty FROM before_old WHERE n < 1;
  IF empty IS NOT NULL OR pg_temp.logs('user_relink_old') < 1 THEN RAISE EXCEPTION 'TEST FAIL: seed missed tables: %', empty; END IF;
  RAISE WARNING 'PASS 1 seed: learner has rows in all % key tables + error_logs; deferrable-only learner in % tables',
    (SELECT count(*) FROM before_old), (SELECT count(*) FROM before_def WHERE n > 0);
END $$;

-- ---------- 2. today's function ----------
DO $$
DECLARE r text;
BEGIN
  r := pg_temp.probe('user_relink_old', 'user_relink_new');
  IF r NOT LIKE '23503%' THEN RAISE EXCEPTION 'TEST FAIL: current relink_user_id on the full learner: expected 23503, got %', r; END IF;
  RAISE WARNING 'PASS 2 bug reproduced on production''s function: %', left(r, 140);
  r := pg_temp.probe('user_relink_defonly', 'user_relink_defonly_new');
  IF r <> 'ok' THEN RAISE EXCEPTION 'TEST FAIL: deferrable-only learner should relink with production''s function, got %', r; END IF;
  RAISE WARNING 'PASS 2 deferrable-only learner relinks with production''s function (all 7 tables INITIALLY DEFERRED and in its UPDATE list)';
END $$;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_temp.counts('user_relink_old') a JOIN before_old b USING (tbl) WHERE a.n <> b.n)
     OR EXISTS (SELECT 1 FROM pg_temp.counts('user_relink_defonly') a JOIN before_def b USING (tbl) WHERE a.n <> b.n) THEN
    RAISE EXCEPTION 'TEST FAIL: probing changed data';
  END IF;
  RAISE WARNING 'PASS 2 probes changed nothing';
END $$;

-- ---------- 3. migration (twice) ----------
\i /migrations/0001_relink_user_id_cascade.sql
\i /migrations/0001_relink_user_id_cascade.sql
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(o.tbl || '.' || o.conname, ', ') INTO bad
  FROM orig_fk o
  LEFT JOIN pg_constraint c ON c.conname = o.conname AND c.conrelid = o.tbl::regclass
  WHERE c.oid IS NULL
     OR c.confupdtype <> 'c'
     OR c.condeferrable <> o.condeferrable
     OR c.condeferred <> o.condeferred
     OR replace(pg_get_constraintdef(c.oid), ' ON UPDATE CASCADE', '') <> o.def;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: migration changed more than ON UPDATE: %', bad; END IF;
  IF (SELECT count(*) FROM synfra_migrations.relink_fk_backup) <> (SELECT count(*) FROM orig_fk) THEN
    RAISE EXCEPTION 'TEST FAIL: backup table has % rows, expected %',
      (SELECT count(*) FROM synfra_migrations.relink_fk_backup), (SELECT count(*) FROM orig_fk);
  END IF;
  IF (SELECT definition FROM synfra_migrations.relink_fn_backup) <> (SELECT def FROM orig_fn) THEN
    RAISE EXCEPTION 'TEST FAIL: saved function differs from the real original';
  END IF;
  RAISE WARNING 'PASS 3 migration: % keys now ON UPDATE CASCADE; text, DEFERRABLE (%) and INITIALLY DEFERRED (%) unchanged; 2nd run a no-op; originals saved',
    (SELECT count(*) FROM orig_fk), (SELECT count(*) FROM orig_fk WHERE condeferrable), (SELECT count(*) FROM orig_fk WHERE condeferred);
  IF NOT has_function_privilege('service_role', 'public.relink_user_id(text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'TEST FAIL: service_role lost EXECUTE';
  END IF;
  IF has_function_privilege('anon', 'public.relink_user_id(text,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.relink_user_id(text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'TEST FAIL: anon/authenticated can execute';
  END IF;
  IF EXISTS ((SELECT * FROM orig_grants EXCEPT SELECT * FROM pg_temp.fn_grants())
             UNION ALL (SELECT * FROM pg_temp.fn_grants() EXCEPT SELECT * FROM orig_grants)) THEN
    RAISE EXCEPTION 'TEST FAIL: function grants changed';
  END IF;
  RAISE WARNING 'PASS 3 grants unchanged: EXECUTE for service_role only';
END $$;

-- ---------- 4. relink as service_role, production grants ----------
SET ROLE service_role;
SELECT relink_user_id('user_relink_old', 'user_relink_new');
SELECT relink_user_id('user_relink_defonly', 'user_relink_defonly_new');
RESET ROLE;
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(format('%s (%s→%s)', b.tbl, b.n, a.n), ', ') INTO bad
  FROM before_old b JOIN pg_temp.counts('user_relink_new') a USING (tbl) WHERE a.n <> b.n;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rows not moved: %', bad; END IF;
  SELECT string_agg(format('%s (%s→%s)', b.tbl, b.n, a.n), ', ') INTO bad
  FROM before_def b JOIN pg_temp.counts('user_relink_defonly_new') a USING (tbl) WHERE a.n <> b.n;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: deferrable-only rows not moved: %', bad; END IF;
  SELECT string_agg(tbl, ', ') INTO bad FROM (
    SELECT tbl, n FROM pg_temp.counts('user_relink_old') UNION ALL SELECT tbl, n FROM pg_temp.counts('user_relink_defonly')) x WHERE n <> 0;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rows left on old ids: %', bad; END IF;
  IF EXISTS (SELECT 1 FROM users WHERE id IN ('user_relink_old', 'user_relink_defonly'))
     OR (SELECT count(*) FROM users WHERE id IN ('user_relink_new', 'user_relink_defonly_new')) <> 2 THEN
    RAISE EXCEPTION 'TEST FAIL: users rows not moved';
  END IF;
  SELECT string_agg(format('%s (%s→%s)', b.tbl, b.n, a.n), ', ') INTO bad
  FROM before_ctl b JOIN pg_temp.counts('user_relink_control') a USING (tbl) WHERE a.n <> b.n;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: control learner changed: %', bad; END IF;
  IF pg_temp.logs('user_relink_old') < 1 OR pg_temp.logs('user_relink_new') <> 0 THEN
    RAISE EXCEPTION 'TEST FAIL: error_logs should stay on the old id';
  END IF;
  RAISE WARNING 'PASS 4 relink as service_role (production grants): both learners moved with identical counts in all % key tables, 0 left on old ids, control untouched; error_logs left on the old id',
    (SELECT count(*) FROM before_old);
END $$;
DO $$
DECLARE r record; n bigint; total bigint := 0;
BEGIN
  FOR r IN SELECT c.conrelid::regclass::text AS t, a.attname AS col
           FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
           WHERE c.contype = 'f' AND c.confrelid = 'public.users'::regclass LOOP
    EXECUTE format('SELECT count(*) FROM %s x WHERE x.%I IS NOT NULL AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = x.%I)', r.t, r.col, r.col) INTO n;
    total := total + n;
  END LOOP;
  IF total <> 0 THEN RAISE EXCEPTION 'TEST FAIL: % orphan rows', total; END IF;
  RAISE WARNING 'PASS 4 orphans: 0';
END $$;
SET ROLE authenticated;
DO $$
BEGIN
  PERFORM relink_user_id('user_relink_new', 'x');
  RAISE EXCEPTION 'TEST FAIL: authenticated could call relink_user_id';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE WARNING 'PASS 4 authenticated gets 42501';
END $$;
RESET ROLE;
SET ROLE anon;
DO $$
BEGIN
  PERFORM relink_user_id('user_relink_new', 'x');
  RAISE EXCEPTION 'TEST FAIL: anon could call relink_user_id';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE WARNING 'PASS 4 anon gets 42501';
END $$;
RESET ROLE;

-- ---------- 5. ON DELETE CASCADE unchanged ----------
DELETE FROM users WHERE id = 'user_relink_control';
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(tbl, ', ') INTO bad FROM pg_temp.counts('user_relink_control') WHERE n <> 0;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: delete did not cascade: %', bad; END IF;
  RAISE WARNING 'PASS 5 ON DELETE CASCADE still removes every child row';
END $$;

-- ---------- 6. rollback ----------
\i /migrations/rollback/0001_relink_user_id_cascade.sql
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(o.tbl || '.' || o.conname, ', ') INTO bad
  FROM orig_fk o LEFT JOIN pg_constraint c ON c.conname = o.conname AND c.conrelid = o.tbl::regclass
  WHERE c.oid IS NULL OR pg_get_constraintdef(c.oid) <> o.def
     OR c.condeferrable <> o.condeferrable OR c.condeferred <> o.condeferred;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rollback did not restore: %', bad; END IF;
  IF (SELECT def FROM orig_fn) <> pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure) THEN
    RAISE EXCEPTION 'TEST FAIL: function not restored byte for byte';
  END IF;
  IF EXISTS ((SELECT * FROM orig_grants EXCEPT SELECT * FROM pg_temp.fn_grants())
             UNION ALL (SELECT * FROM pg_temp.fn_grants() EXCEPT SELECT * FROM orig_grants)) THEN
    RAISE EXCEPTION 'TEST FAIL: function grants not restored';
  END IF;
  IF to_regnamespace('synfra_migrations') IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: synfra_migrations still exists'; END IF;
  RAISE WARNING 'PASS 6 rollback: % keys (DEFERRABLE %, INITIALLY DEFERRED %), function body (byte-exact, CRLF) and % grant(s) restored; schema removed',
    (SELECT count(*) FROM orig_fk), (SELECT count(*) FROM orig_fk WHERE condeferrable),
    (SELECT count(*) FROM orig_fk WHERE condeferred), (SELECT count(*) FROM orig_grants);
END $$;
DO $$
DECLARE r text;
BEGIN
  r := pg_temp.probe('user_relink_new', 'user_relink_newer');
  IF r NOT LIKE '23503%' THEN RAISE EXCEPTION 'TEST FAIL: after rollback the full learner should fail again, got %', r; END IF;
  RAISE WARNING 'PASS 6 after rollback the old behaviour is back (23503)';
END $$;

-- ---------- 7. re-apply after rollback ----------
\i /migrations/0001_relink_user_id_cascade.sql
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass AND confupdtype <> 'c') THEN
    RAISE EXCEPTION 'TEST FAIL: re-apply after rollback incomplete';
  END IF;
  RAISE WARNING 'PASS 7 migration re-applies cleanly after a rollback';
END $$;
SQL

# ---------- 8. schema round trip (empty database, no data) ----------
scratch_expected "$C" roundtrip before:0001
dump() { docker exec "$C" pg_dump -U postgres --schema-only --schema=public --no-owner roundtrip | grep -vE '^\\(un)?restrict |^-- Dumped (from|by) ' || true; }
dump > "$WORK/before.sql"
q roundtrip -v ON_ERROR_STOP=1 < "$REPO/supabase/migrations/0001_relink_user_id_cascade.sql" >/dev/null 2>&1
dump > "$WORK/migrated.sql"
q roundtrip -v ON_ERROR_STOP=1 < "$REPO/supabase/migrations/rollback/0001_relink_user_id_cascade.sql" >/dev/null 2>&1
dump > "$WORK/rolledback.sql"
cmp -s "$WORK/before.sql" "$WORK/rolledback.sql" \
  || { diff -u "$WORK/before.sql" "$WORK/rolledback.sql" | head -40; echo "TEST FAIL: public schema after migration + rollback differs from the baseline"; exit 1; }
changed="$(diff "$WORK/before.sql" "$WORK/migrated.sql" | grep -E '^> ' || true)"
other="$(printf '%s\n' "$changed" | grep -vE '^> +ADD CONSTRAINT [a-z_]+_user_id_fkey FOREIGN KEY \(user_id\) REFERENCES public\.users\(id\) ON UPDATE CASCADE ON DELETE CASCADE( DEFERRABLE INITIALLY DEFERRED)?;$' \
  | grep -vE '^> (CREATE FUNCTION public\.relink_user_id|    LANGUAGE plpgsql|    SET search_path|    AS \$\$|BEGIN|  IF old_id|    RETURN;|  END IF;|  -- |  UPDATE public\.users SET id = new_id|END;|\$\$;)' | grep -v '^> *$' || true)"
nkeys="$(printf '%s\n' "$changed" | grep -cE '^> +ADD CONSTRAINT .* ON UPDATE CASCADE' || true)"
[[ "$nkeys" == 17 && -z "$other" ]] \
  || { printf '%s\n' "$other" | head -20; echo "TEST FAIL: migration changed more than the 17 keys and the function (keys changed: $nkeys)"; exit 1; }
echo "PASS 8 schema round trip: migration changes only the 17 keys + relink_user_id(); migration + rollback = baseline, byte for byte"

echo "relink-cascade-test: ALL PASS ($(( ($(date +%s%N) - T0) / 1000000 )) ms, postgres $(q relink -At -c 'show server_version'))"
