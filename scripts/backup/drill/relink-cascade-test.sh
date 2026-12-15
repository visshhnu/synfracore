#!/usr/bin/env bash
# Test for the PROPOSED relink_user_id() fix (docs/relink-user-id-cascade-*.sql).
#
#   bash scripts/backup/drill/relink-cascade-test.sh
#
# Runs ONLY against a throwaway postgres:17-alpine container that it creates
# and deletes itself. It takes no connection string and has no way to reach
# Supabase. Fake data only (*.relink.test e-mail addresses).
#
# What it proves (each step stops the script with "TEST FAIL" if wrong):
#   1. The repo schema has N foreign keys to users(id); a learner gets at
#      least one row in EVERY one of those tables (plus error_logs).
#   2. Today's relink_user_id() fails with 23503 for that learner and
#      changes nothing (the bug, reproduced).
#   3. The migration turns every one of those foreign keys into ON UPDATE
#      CASCADE and changes nothing else in them; running it twice is safe.
#   4. relink_user_id(), called as service_role, moves the learner and
#      every child row (same counts under the new id, 0 left on the old id,
#      0 orphans); a second learner is untouched.
#   5. ON DELETE CASCADE still works.
#   6. The rollback restores every constraint and the function word for
#      word, and the old failure comes back.
#   7. The migration can be applied again after a rollback.
set -Eeuo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
DB=e1-relink-test
PW="$(head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n')"
cleanup() { docker rm -f "$DB" >/dev/null 2>&1 || true; }
trap cleanup EXIT
cleanup
docker run -d --name "$DB" -e POSTGRES_PASSWORD="$PW" \
  -v "$REPO/docs:/repo-docs:ro" postgres:17-alpine >/dev/null
for i in $(seq 1 60); do docker exec "$DB" pg_isready -U postgres >/dev/null 2>&1 && break; sleep 1; done
sleep 2
q() { docker exec -i "$DB" psql -X -q -U postgres -d postgres "$@"; }

q -v ON_ERROR_STOP=1 < "$REPO/scripts/backup/sql/supabase-compat.sql" >/dev/null
# Same schema history as drill-source.sh (oldest first; later files
# re-declare earlier objects, so errors are tolerated here).
for f in docs/synfracore-schema.sql docs/learner-platform-schema.sql docs/question-bank-schema.sql \
         docs/pyq-bank-schema.sql docs/social-integrations-schema.sql docs/error-logs-schema.sql \
         docs/slug-aliases-schema.sql docs/government-schemes-schema.sql docs/add-numeric-answer-type.sql \
         docs/add-paper-time-limit.sql docs/add-question-subject-marking.sql docs/rls-policies.sql \
         docs/grants-fix.sql docs/relink-user-id-fix.sql supabase/sql/2026-12-g0-progress.sql; do
  [[ -f "$REPO/$f" ]] && q < "$REPO/$f" > /dev/null 2>&1 || true
done
echo "scratch db: $(q -At -c "select count(*) from pg_constraint where contype='f' and confrelid='public.users'::regclass") foreign keys reference users(id)"

T0=$(date +%s%N)
q -v ON_ERROR_STOP=1 <<'SQL'
\set QUIET on
SET client_min_messages = warning;

-- ---------- seed: one learner with rows in every FK table, plus a control ----------
INSERT INTO academies (id, slug, name) VALUES ('00000000-0000-0000-0000-0000000000a1', 'relink-test', 'Relink Test');
INSERT INTO courses (id, academy_id, slug, title) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'c', 'C');
INSERT INTO modules (id, course_id, title) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000c1', 'M');
INSERT INTO lessons (id, module_id, title) VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', 'L');
INSERT INTO challenges (id, academy_id, title, starts_at, ends_at) VALUES ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000a1', 'Ch', now(), now() + interval '1 day');
INSERT INTO plans (id, slug, name, price_cents) VALUES ('00000000-0000-0000-0000-0000000000b1', 'relink-plan', 'P', 0);
INSERT INTO badges (id, slug, name) VALUES ('00000000-0000-0000-0000-0000000000b2', 'relink-badge', 'B');
INSERT INTO question_papers (id, slug, title, exam_type, question_count, sort_order) VALUES ('00000000-0000-0000-0000-0000000000b3', 'relink-paper', 'QP', 'test', 1, 1);

CREATE TEMP TABLE seed_users(uid text, n int);
INSERT INTO seed_users VALUES ('user_relink_old', 1), ('user_relink_control', 2);
INSERT INTO users (id, email, full_name) VALUES
  ('user_relink_old', 'learner@relink.test', 'Relink Learner'),
  ('user_relink_control', 'control@relink.test', 'Control Learner');

INSERT INTO lesson_progress (user_id, academy_slug, technology_slug, section_slug, status) SELECT uid, 'devops', 'docker', 'overview', 'completed' FROM seed_users;
INSERT INTO bookmarks (user_id, academy_slug, technology_slug, section_slug, title) SELECT uid, 'devops', 'docker', 'overview', 'Docker' FROM seed_users;
INSERT INTO quiz_attempts (user_id, academy_slug, technology_slug, score, total) SELECT uid, 'devops', 'docker', 4, 5 FROM seed_users;
INSERT INTO recent_activity (user_id, activity_type) SELECT uid, 'lesson' FROM seed_users;
INSERT INTO practice_results (user_id, kind, item_id, score, total) SELECT uid, 'practice-set', 'argo', 3, 4 FROM seed_users;
INSERT INTO user_domain_preferences (user_id, academy_slug) SELECT uid, 'devops' FROM seed_users;
INSERT INTO paper_attempts (user_id, paper_id, question_order) SELECT uid, '00000000-0000-0000-0000-0000000000b3', '{}' FROM seed_users;
INSERT INTO progress (user_id, lesson_id) SELECT uid, '00000000-0000-0000-0000-0000000000e1' FROM seed_users;
INSERT INTO certificates (user_id, course_id, cert_code) SELECT uid, '00000000-0000-0000-0000-0000000000c1', 'RELINK-' || n FROM seed_users;
INSERT INTO xp_ledger (user_id, academy_id, amount, reason) SELECT uid, '00000000-0000-0000-0000-0000000000a1', 10, 'test' FROM seed_users;
INSERT INTO streaks (user_id) SELECT uid FROM seed_users;
INSERT INTO challenge_submissions (challenge_id, user_id) SELECT '00000000-0000-0000-0000-0000000000f1', uid FROM seed_users;
INSERT INTO user_badges (user_id, badge_id) SELECT uid, '00000000-0000-0000-0000-0000000000b2' FROM seed_users;
INSERT INTO subscriptions (user_id, plan_id) SELECT uid, '00000000-0000-0000-0000-0000000000b1' FROM seed_users;
INSERT INTO roadmap_progress (user_id, roadmap_slug, step_index) SELECT uid, 'devops', 1 FROM seed_users;
INSERT INTO social_connections (user_id, platform, external_id) SELECT uid, 'telegram', 'chat-' || n FROM seed_users;
INSERT INTO scheduled_posts (user_id, connection_id, content, scheduled_at)
  SELECT s.user_id, s.id, 'post', now() FROM social_connections s WHERE s.user_id IN (SELECT uid FROM seed_users);
INSERT INTO error_logs (user_id, message, source) SELECT uid, 'relink test', 'server' FROM seed_users;

-- Row counts for one user id, in every table whose FK references users(id)
-- (found from the catalog, so the test follows the schema), plus error_logs.
CREATE FUNCTION pg_temp.counts(p_uid text) RETURNS TABLE(tbl text, n bigint) LANGUAGE plpgsql AS $f$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.conrelid::regclass::text AS t, a.attname AS col
           FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
           WHERE c.contype = 'f' AND c.confrelid = 'public.users'::regclass
           UNION ALL SELECT 'error_logs', 'user_id'
           ORDER BY 1 LOOP
    tbl := r.t;
    EXECUTE format('SELECT count(*) FROM %s WHERE %I = $1', r.t, r.col) INTO n USING p_uid;
    RETURN NEXT;
  END LOOP;
END $f$;

CREATE TEMP TABLE before_old AS SELECT * FROM pg_temp.counts('user_relink_old');
CREATE TEMP TABLE before_ctl AS SELECT * FROM pg_temp.counts('user_relink_control');
CREATE TEMP TABLE orig_fk AS
  SELECT conrelid::regclass::text AS tbl, conname, pg_get_constraintdef(oid) AS def
  FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass;
CREATE TEMP TABLE orig_fn AS SELECT pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure) AS def;

DO $$
DECLARE empty text;
BEGIN
  SELECT string_agg(tbl, ', ') INTO empty FROM before_old WHERE n < 1;
  IF empty IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: seed missed tables: %', empty; END IF;
  RAISE WARNING 'PASS 1 seed: learner has rows in all % tables (% FK tables + error_logs)',
    (SELECT count(*) FROM before_old), (SELECT count(*) FROM orig_fk);
END $$;

-- ---------- 2. today's function: the bug ----------
SET ROLE service_role;
DO $$
BEGIN
  PERFORM relink_user_id('user_relink_old', 'user_relink_new');
  RAISE EXCEPTION 'TEST FAIL: current relink_user_id unexpectedly succeeded';
EXCEPTION WHEN foreign_key_violation THEN
  RAISE WARNING 'PASS 2 bug reproduced: current relink_user_id fails with 23503 (%)', SQLERRM;
END $$;
RESET ROLE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_temp.counts('user_relink_old') a JOIN before_old b USING (tbl) WHERE a.n <> b.n) THEN
    RAISE EXCEPTION 'TEST FAIL: failed relink changed data';
  END IF;
  RAISE WARNING 'PASS 2 failed call changed nothing (all counts identical)';
END $$;

-- ---------- 3. migration (twice) ----------
SET client_min_messages = warning;
\i /repo-docs/relink-user-id-cascade-migration.sql
\i /repo-docs/relink-user-id-cascade-migration.sql
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(o.tbl || '.' || o.conname, ', ') INTO bad
  FROM orig_fk o
  LEFT JOIN pg_constraint c ON c.conname = o.conname AND c.conrelid = o.tbl::regclass
  WHERE c.oid IS NULL
     OR c.confupdtype <> 'c'
     -- the only change allowed: " ON UPDATE CASCADE" inserted
     OR replace(pg_get_constraintdef(c.oid), ' ON UPDATE CASCADE', '') <> o.def;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: migration changed more than ON UPDATE: %', bad; END IF;
  IF (SELECT count(*) FROM synfra_migrations.relink_fk_backup) <> (SELECT count(*) FROM orig_fk) THEN
    RAISE EXCEPTION 'TEST FAIL: backup table has % rows, expected %',
      (SELECT count(*) FROM synfra_migrations.relink_fk_backup), (SELECT count(*) FROM orig_fk);
  END IF;
  IF EXISTS (SELECT 1 FROM synfra_migrations.relink_fk_backup b JOIN orig_fk o ON o.tbl::regclass = b.table_name::regclass AND o.conname = b.constraint_name WHERE b.definition <> o.def) THEN
    RAISE EXCEPTION 'TEST FAIL: saved originals differ from the real originals';
  END IF;
  RAISE WARNING 'PASS 3 migration: % FKs now ON UPDATE CASCADE, nothing else changed; 2nd run was a no-op; originals saved',
    (SELECT count(*) FROM orig_fk);
END $$;

-- ---------- 4. relink with the new function, as service_role ----------
SET ROLE service_role;
SELECT relink_user_id('user_relink_old', 'user_relink_new');
RESET ROLE;
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(format('%s (%s→%s)', b.tbl, b.n, a.n), ', ') INTO bad
  FROM before_old b JOIN pg_temp.counts('user_relink_new') a USING (tbl) WHERE a.n <> b.n;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rows not moved: %', bad; END IF;
  SELECT string_agg(tbl, ', ') INTO bad FROM pg_temp.counts('user_relink_old') WHERE n <> 0;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rows left on old id: %', bad; END IF;
  IF EXISTS (SELECT 1 FROM users WHERE id = 'user_relink_old') OR NOT EXISTS (SELECT 1 FROM users WHERE id = 'user_relink_new' AND email = 'learner@relink.test') THEN
    RAISE EXCEPTION 'TEST FAIL: users row not moved';
  END IF;
  SELECT string_agg(format('%s (%s→%s)', b.tbl, b.n, a.n), ', ') INTO bad
  FROM before_ctl b JOIN pg_temp.counts('user_relink_control') a USING (tbl) WHERE a.n <> b.n;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: control learner changed: %', bad; END IF;
  RAISE WARNING 'PASS 4 relink: all % tables moved to the new id with identical counts, 0 rows left on the old id, control learner untouched',
    (SELECT count(*) FROM before_old);
END $$;
-- 0 orphans anywhere: every FK row still points at an existing user.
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

-- ---------- 5. ON DELETE CASCADE unchanged ----------
DELETE FROM users WHERE id = 'user_relink_control';
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(tbl, ', ') INTO bad FROM pg_temp.counts('user_relink_control') WHERE n <> 0 AND tbl <> 'error_logs';
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: delete did not cascade: %', bad; END IF;
  RAISE WARNING 'PASS 5 ON DELETE CASCADE still removes every child row';
END $$;

-- ---------- 6. rollback ----------
\i /repo-docs/relink-user-id-cascade-rollback.sql
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(o.tbl || '.' || o.conname, ', ') INTO bad
  FROM orig_fk o LEFT JOIN pg_constraint c ON c.conname = o.conname AND c.conrelid = o.tbl::regclass
  WHERE c.oid IS NULL OR pg_get_constraintdef(c.oid) <> o.def;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: rollback did not restore: %', bad; END IF;
  -- Line endings only are normalised: a Windows checkout of
  -- docs/relink-user-id-fix.sql stores CRLF in the function body.
  IF replace((SELECT def FROM orig_fn), chr(13), '') <> replace(pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure), chr(13), '') THEN
    RAISE EXCEPTION 'TEST FAIL: function not restored word for word. expected: [%] got: [%]',
      (SELECT def FROM orig_fn), pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure);
  END IF;
  IF to_regnamespace('synfra_migrations') IS NOT NULL THEN RAISE EXCEPTION 'TEST FAIL: synfra_migrations still exists'; END IF;
  RAISE WARNING 'PASS 6 rollback: % constraints and the function restored word for word; schema removed', (SELECT count(*) FROM orig_fk);
END $$;
SET ROLE service_role;
DO $$
BEGIN
  PERFORM relink_user_id('user_relink_new', 'user_relink_newer');
  RAISE EXCEPTION 'TEST FAIL: after rollback, relink should fail again';
EXCEPTION WHEN foreign_key_violation THEN
  RAISE WARNING 'PASS 6 after rollback the old behaviour is back (23503)';
END $$;
RESET ROLE;

-- ---------- 7. re-apply after rollback ----------
\i /repo-docs/relink-user-id-cascade-migration.sql
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass AND confupdtype <> 'c') THEN
    RAISE EXCEPTION 'TEST FAIL: re-apply after rollback incomplete';
  END IF;
  RAISE WARNING 'PASS 7 migration re-applies cleanly after a rollback';
END $$;
SQL
echo "relink-cascade-test: ALL PASS ($(( ($(date +%s%N) - T0) / 1000000 )) ms, postgres $(q -At -c 'show server_version'))"
