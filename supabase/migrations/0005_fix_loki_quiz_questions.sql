-- =====================================================================
-- Migration 0005 — correct the 6 Promtail-era Loki quiz questions
-- status: applied 2026-12-22
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-22 by the owner (from main c4b4501), with
-- psql -f (docs/OPERATIONAL-GUIDE.md §4). verify/0005 before: 6 rows,
-- state old, no backup table. Output: COMMIT, NOTICE "0005: 6 rows backed
-- up and updated". verify/0005 after: the same 6 ids, state new, backup
-- table present. Schema dump after: supabase/schema/prod-schema-2026-12-22.sql;
-- check:db-drift PASS (719/719 objects, byte-identical). Never edit this
-- file.
--
-- Data-only migration (no schema change in public). Rollback:
-- supabase/migrations/rollback/0005_fix_loki_quiz_questions.sql.
-- Test: bash scripts/db/test-migrations.sh 0005 (scratch Postgres 17, with
-- scripts/db/migration-checks/0005.{pre,post,rollback-check}.sql).
--
-- Why: six devops/loki rows in public.quiz_questions, seeded from
-- docs/quiz-questions-datadog-loki-splunk.sql (lines 35, 37, 39, 42, 47,
-- 48), still teach what LESSON3 (main b32d110) corrected in the lessons:
-- Promtail as Loki's collector (end of life 2 March 2026 — Grafana Loki
-- docs, "Promtail agent"; Grafana Alloy replaces it), "P in PLG",
-- absent(rate(...)) (LogQL has absent_over_time), the Ruler as an
-- Alertmanager pairing, max_streams_per_user as the tenant cap (it is per
-- ingester; the tenant cap is max_global_streams_per_user — Loki
-- configuration reference, limits_config), and the deprecated loki-stack
-- chart. Sources checked 2026-12-22. The seed file is updated to the same
-- new text.
--
-- Matching: the ids are gen_random_uuid() values made when the seed ran on
-- production, so they are not in the repo. Each row is found by the
-- table's UNIQUE key (academy_slug, technology_slug, section_slug,
-- question) AND every other column's expected current text (options,
-- correct_index, explanation, difficulty); its id is saved in the backup,
-- and the UPDATE is WHERE id = <that id> AND the full old text again.
--
-- Safety:
--   - One transaction; lock_timeout 5s (row locks on 6 rows only).
--   - A database with no devops/loki quiz rows at all (fresh build from
--     baseline + migrations, before the seed) is left alone. Otherwise:
--   - All 6 rows must be exactly the old text (then they are changed) or
--     exactly the new text (then nothing happens: re-running is safe).
--     Anything else — a row missing, edited, or a mix of old and new —
--     RAISEs and the whole transaction rolls back: nothing changes.
--   - Before any UPDATE the 6 full rows (every column, ids and created_at
--     included) are saved to synfra_migrations.quiz_0005_backup (not
--     exposed by PostgREST; no access for anon/authenticated). The backup
--     must be empty first, else abort.
--   - Ids are not changed, so anything that refers to a question by id
--     keeps pointing at it.
--   - Final check: 6 rows with the new text, ids equal to the backup's,
--     none left with its full old text (line 42 keeps its question and
--     changes only options and explanation).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE SCHEMA IF NOT EXISTS synfra_migrations;
REVOKE ALL ON SCHEMA synfra_migrations FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA synfra_migrations FROM anon, authenticated';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS synfra_migrations.quiz_0005_backup (
  LIKE public.quiz_questions,
  src_line     integer     NOT NULL,
  backed_up_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);
REVOKE ALL ON synfra_migrations.quiz_0005_backup FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON synfra_migrations.quiz_0005_backup FROM anon, authenticated';
  END IF;
END $$;

-- Expected old text (verbatim from the seed file) and the new text.
CREATE TEMP TABLE quiz_0005_expect (
  src_line integer PRIMARY KEY,
  section_slug text NOT NULL,
  old_question text NOT NULL, old_options jsonb NOT NULL, old_correct_index integer NOT NULL,
  old_explanation text, old_difficulty text NOT NULL,
  new_question text NOT NULL, new_options jsonb NOT NULL, new_correct_index integer NOT NULL,
  new_explanation text, new_difficulty text NOT NULL
) ON COMMIT DROP;

INSERT INTO quiz_0005_expect VALUES
  (35, 'overview',
   'What is Promtail''s role in the Loki stack?',
   '["The query language used to search logs", "The log collection agent -- the equivalent of Filebeat in an ELK stack", "The Grafana panel type used to display logs", "The alerting component that evaluates LogQL rules"]'::jsonb, 1,
   'Promtail is explicitly described as the log collection agent, analogous to Filebeat for ELK -- it ships logs, it doesn''t query or alert on them.', 'beginner',
   'Which agent collects logs for Loki today, now that Promtail has reached end of life?',
   '["LogQL, the Loki query language", "Grafana Alloy -- the log collection agent, the equivalent of Filebeat in an ELK stack", "The Grafana Logs panel", "The Ruler, which evaluates LogQL rules"]'::jsonb, 1,
   'Promtail reached end of life on 2 March 2026; Grafana Alloy is now Loki''s log collection agent, analogous to Filebeat for ELK -- it ships logs, it doesn''t query or alert on them.', 'beginner'),
  (37, 'overview',
   'What specific failure mode does the NoPodLogs alert (absent(rate({namespace="production", app="payment-api"}[5m]))) catch that most teams forget to write an alert for?',
   '["A specific error message appearing too often in logs", "The absence of expected log volume entirely -- a service that has silently stopped emitting anything at all, rather than emitting logs with bad content", "High memory usage on the Promtail DaemonSet", "A malformed JSON log line"]'::jsonb, 1,
   'The content calls this out directly: NoPodLogs is the alert teams forget to write because it fires on absence, catching a crash-looped or dead service that stopped logging entirely -- a different failure mode from bad-content alerting.', 'intermediate',
   'What specific failure mode does the NoPodLogs alert (absent_over_time({namespace="production", app="payment-api"}[5m])) catch that most teams forget to write an alert for?',
   '["A specific error message appearing too often in logs", "The absence of expected log volume entirely -- a service that has silently stopped emitting anything at all, rather than emitting logs with bad content", "High memory usage on the Grafana Alloy DaemonSet", "A malformed JSON log line"]'::jsonb, 1,
   'NoPodLogs is the alert teams forget to write because it fires on absence: absent_over_time() returns 1 only when the selector matched no log lines in the window, catching a crash-looped or dead service that stopped logging entirely -- a different failure mode from bad-content alerting.', 'intermediate'),
  (39, 'fundamentals',
   'What does the "P" stand for in the PLG stack (Loki''s stack)?',
   '["Prometheus", "Promtail", "Pipeline", "Parser"]'::jsonb, 1,
   'PLG stands for Promtail (collector) -> Loki (storage/query) -> Grafana (visualization) -- all three integrate natively.', 'beginner',
   'Older material calls Loki''s stack "PLG". What did the "P" stand for, and what does that job today?',
   '["Prometheus -- replaced by Grafana Mimir", "Promtail -- the log collector, replaced by Grafana Alloy after Promtail''s end of life in March 2026", "Pipeline -- replaced by loki.process", "Parser -- replaced by LogQL''s | json"]'::jsonb, 1,
   'PLG was Promtail (collector) -> Loki (storage/query) -> Grafana (visualization). Promtail reached end of life on 2 March 2026; the collector today is Grafana Alloy.', 'beginner'),
  (42, 'fundamentals',
   'What is the Ruler''s role in Loki, and what is it the equivalent of in the Prometheus ecosystem?',
   '["It routes logs to the correct index shard -- equivalent to a load balancer", "It evaluates LogQL rules and sends alerts on a schedule -- the logs equivalent of Prometheus''s rule evaluator/Alertmanager pairing", "It compresses log chunks before storage -- equivalent to gzip", "It authenticates incoming Promtail connections -- equivalent to an API gateway"]'::jsonb, 1,
   'The Ruler evaluates LogQL metric queries on a schedule and fires alerts, described explicitly as the logs equivalent of how Prometheus evaluates PromQL rules and alerts.', 'intermediate',
   'What is the Ruler''s role in Loki, and what is it the equivalent of in the Prometheus ecosystem?',
   '["It routes logs to the correct index shard -- equivalent to a load balancer", "It evaluates LogQL rules on a schedule and sends firing alerts to Alertmanager -- the logs equivalent of Prometheus''s rule evaluation", "It compresses log chunks before storage -- equivalent to gzip", "It authenticates incoming log-agent connections -- equivalent to an API gateway"]'::jsonb, 1,
   'The Ruler evaluates LogQL metric queries on a schedule, the way Prometheus evaluates PromQL rules, and sends firing alerts to Alertmanager -- it is not Alertmanager itself.', 'intermediate'),
  (47, 'intermediate',
   'What is max_streams_per_user specifically a safety net against?',
   '["Slow queries caused by an overly broad time range", "A label-cardinality mistake (like promoting request_id to a label) turning into a full Ingester OOM -- new streams are rejected once the cap is hit, rather than silently accepted", "Unauthorized users querying the Loki API", "Promtail sending duplicate log lines"]'::jsonb, 1,
   'max_streams_per_user is described as a blunt but effective cardinality safety net -- it surfaces a cardinality problem as an explicit rejection error instead of a slow-building memory crisis.', 'advanced',
   'What is max_global_streams_per_user specifically a safety net against?',
   '["Slow queries caused by an overly broad time range", "A label-cardinality mistake (like promoting request_id to a label) turning into a full Ingester OOM -- pushes that would create new streams are rejected (HTTP 429) once the tenant''s cap is hit, rather than silently accepted", "Unauthorized users querying the Loki API", "A log agent sending duplicate log lines"]'::jsonb, 1,
   'max_global_streams_per_user caps a tenant''s active streams across the cluster (default 5000; max_streams_per_user is the per-ingester version, off by default) -- it surfaces a cardinality problem as an explicit rejection error instead of a slow-building memory crisis.', 'advanced'),
  (48, 'intermediate',
   'Why is the loki-stack bundled Helm chart described as not the best fit for production at real scale?',
   '["It does not support Kubernetes at all", "It''s deliberately optimized for getting something running quickly, not for independently scaling ingestion load versus query load -- the distributed/microservices mode is the better fit at real scale", "It only supports a single log source", "It requires a paid Grafana Cloud subscription to function"]'::jsonb, 1,
   'The content explicitly frames loki-stack as fast-to-evaluate but not the production-scale answer, since it can''t independently scale ingestion versus query load the way microservices mode can.', 'intermediate',
   'Why is single-binary Loki not the best fit for production at real scale?',
   '["It does not support Kubernetes at all", "It runs every component in one process, so ingestion load and query load can''t be scaled independently -- the simple-scalable or microservices mode is the better fit at real scale", "It only supports a single log source", "It requires a paid Grafana Cloud subscription to function"]'::jsonb, 1,
   'Single-binary mode is fast to evaluate but can''t independently scale ingestion versus query load the way simple-scalable or microservices mode can. (The old loki-stack chart, which bundled it with Promtail, is deprecated.)', 'intermediate');

DO $$
DECLARE
  e record; v_id uuid; rc integer;
  n_old integer := 0; n_new integer := 0;
BEGIN
  IF (SELECT count(*) FROM quiz_0005_expect) <> 6 THEN RAISE EXCEPTION '0005: expected 6 rows in the expectation list'; END IF;

  -- A database with no devops/loki quiz rows at all (a fresh build from
  -- baseline + migrations, before any seed) has nothing to correct.
  -- Production has 20 such rows, so it never takes this path.
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE academy_slug = 'devops' AND technology_slug = 'loki') THEN
    RAISE NOTICE '0005: no devops/loki quiz rows in this database: nothing to correct';
    RETURN;
  END IF;

  -- 1. Every row must be exactly the old text or exactly the new text.
  FOR e IN SELECT * FROM quiz_0005_expect ORDER BY src_line LOOP
    PERFORM 1 FROM public.quiz_questions q
     WHERE q.academy_slug = 'devops' AND q.technology_slug = 'loki' AND q.section_slug = e.section_slug
       AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.old_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.old_explanation AND q.difficulty = e.old_difficulty;
    IF FOUND THEN n_old := n_old + 1; CONTINUE; END IF;
    PERFORM 1 FROM public.quiz_questions q
     WHERE q.academy_slug = 'devops' AND q.technology_slug = 'loki' AND q.section_slug = e.section_slug
       AND q.question = e.new_question AND q.options = e.new_options AND q.correct_index = e.new_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.new_explanation AND q.difficulty = e.new_difficulty;
    IF FOUND THEN n_new := n_new + 1; CONTINUE; END IF;
    RAISE EXCEPTION '0005: the row from seed line % (devops/loki/%) is neither the expected old text nor the new text: aborting, nothing changed', e.src_line, e.section_slug;
  END LOOP;

  IF n_new = 6 THEN
    RAISE NOTICE '0005: all 6 rows already have the new text: nothing to do';
    RETURN;
  END IF;
  IF n_old <> 6 THEN
    RAISE EXCEPTION '0005: mixed state (% old, % new): aborting, nothing changed', n_old, n_new;
  END IF;

  -- 2. Back up the 6 full rows first.
  IF EXISTS (SELECT 1 FROM synfra_migrations.quiz_0005_backup) THEN
    RAISE EXCEPTION '0005: synfra_migrations.quiz_0005_backup is not empty: aborting, nothing changed';
  END IF;
  INSERT INTO synfra_migrations.quiz_0005_backup
    (id, academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty, created_at, src_line)
  SELECT q.id, q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.explanation, q.difficulty, q.created_at, x.src_line
    FROM quiz_0005_expect x
    JOIN public.quiz_questions q
      ON q.academy_slug = 'devops' AND q.technology_slug = 'loki' AND q.section_slug = x.section_slug
     AND q.question = x.old_question;
  GET DIAGNOSTICS rc = ROW_COUNT;
  IF rc <> 6 THEN RAISE EXCEPTION '0005: backed up % rows, expected 6', rc; END IF;

  -- 3. Update each row by id AND its full current (old) text.
  FOR e IN SELECT x.*, b.id AS row_id FROM quiz_0005_expect x JOIN synfra_migrations.quiz_0005_backup b USING (src_line) LOOP
    UPDATE public.quiz_questions q
       SET question = e.new_question, options = e.new_options, correct_index = e.new_correct_index,
           explanation = e.new_explanation, difficulty = e.new_difficulty
     WHERE q.id = e.row_id
       AND q.academy_slug = 'devops' AND q.technology_slug = 'loki' AND q.section_slug = e.section_slug
       AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.old_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.old_explanation AND q.difficulty = e.old_difficulty;
    GET DIAGNOSTICS rc = ROW_COUNT;
    IF rc <> 1 THEN RAISE EXCEPTION '0005: update of seed line % (id %) touched % rows, expected 1', e.src_line, e.row_id, rc; END IF;
  END LOOP;

  -- 4. Final check.
  IF (SELECT count(*) FROM quiz_0005_expect x
        JOIN synfra_migrations.quiz_0005_backup b USING (src_line)
        JOIN public.quiz_questions q ON q.id = b.id
       WHERE q.question = x.new_question AND q.options = x.new_options AND q.correct_index = x.new_correct_index
         AND q.explanation IS NOT DISTINCT FROM x.new_explanation AND q.difficulty = x.new_difficulty) <> 6 THEN
    RAISE EXCEPTION '0005: final check failed: not all 6 ids carry the new text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_questions q JOIN quiz_0005_expect x
                ON q.section_slug = x.section_slug AND q.question = x.old_question AND q.options = x.old_options
               AND q.correct_index = x.old_correct_index AND q.explanation IS NOT DISTINCT FROM x.old_explanation
               AND q.difficulty = x.old_difficulty
              WHERE q.academy_slug = 'devops' AND q.technology_slug = 'loki') THEN
    RAISE EXCEPTION '0005: final check failed: a row still has its full old text';
  END IF;
  RAISE NOTICE '0005: 6 rows backed up and updated';
END $$;

COMMIT;
