-- =====================================================================
-- Migration 0007 — correct 1 cloud quiz question (Lambda timeout + stem)
-- status: applied 2026-12-23
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-23 by the owner (from main d795c23), with
-- psql -f (docs/OPERATIONAL-GUIDE.md §4). verify/0007 before: 1 row,
-- state old, no backup table. Output: COMMIT, NOTICE "0007: 1 row backed
-- up and updated". verify/0007 after: the same id, state new, backup
-- table present. Schema dump after: supabase/schema/prod-schema-2026-12-24.sql;
-- check:db-drift PASS (719/719 objects, 0 differences). Never edit this
-- file.
--
-- Data-only migration (no schema change in public). Rollback:
-- supabase/migrations/rollback/0007_fix_cloud_lambda_quiz_question.sql.
-- Test: bash scripts/db/test-migrations.sh 0007 (scratch Postgres 17, with
-- scripts/db/migration-checks/0007.{pre,post,rollback-check}.sql).
-- Owner check before and after: verify/0007_fix_cloud_lambda_quiz_question.sql.
--
-- Why: one cloud row in public.quiz_questions (seed
-- docs/quiz-questions-cloud-strategy-foundations-security.sql line 34).
--   1. Its CORRECT option said Lambda stops "around 15 minutes". LESSON8
--      follow-up 2 (owner wording, 2026-12-23): up to 30 minutes for
--      on-demand Event Functions (since Nov 2026); Web Functions stay at 15
--      minutes; Lambda Managed Instances async/ESM up to 90 minutes.
--      Sources read 2026-12-23: docs.aws.amazon.com
--      lambda/latest/dg/configuration-timeout (Event Functions 1,800 s;
--      Managed Instances async and event source mapping 5,400 s) and
--      lambda/latest/dg/gettingstarted-limits (Web Functions request
--      timeout 3–900 s); the Nov 2026 announcement checked by the tech lead.
--   2. Its stem asked what rules FaaS out "for a simple, stateless,
--      short-duration API", which contradicts the answer (FaaS suits that
--      API; the duration limit rules out long-running or stateful work).
--      DB3 review (owner, 2026-12-23): the stem now says so.
-- Two columns change: question and options. correct_index (1), the other
-- options, explanation and difficulty stay. The seed file carries the new
-- text.
--
-- Scope: public.quiz_questions only. No question-bank table (questions,
-- question_options, question_answers, question_papers, paper_attempts,
-- attempt_responses) is read or written.
--
-- Matching: the id is a gen_random_uuid() value made when the seed ran on
-- production, so it is not in the repo. The row is found by the table's
-- UNIQUE key (academy_slug, technology_slug, section_slug, question) AND
-- every other column's expected current text (options, correct_index,
-- explanation, difficulty); its id is saved in the backup, and the UPDATE
-- is WHERE id = <that id> AND the full old text again. The question is part
-- of the UNIQUE key, so the migration first checks that no other row
-- already has the new key.
--
-- Safety:
--   - One transaction; lock_timeout 5s (a row lock on 1 row only).
--   - A database with no cloud/cloud-fundamentals quiz rows at all (fresh
--     build from baseline + migrations, before the seeds) is left alone.
--   - The row must be exactly the old text (then it is changed) or exactly
--     the new text (then nothing happens: re-running is safe). Anything
--     else — missing or edited — RAISEs and the transaction rolls back.
--   - Before the UPDATE the full row (every column, id and created_at
--     included) is saved to synfra_migrations.quiz_0007_backup (not
--     exposed by PostgREST; no access for anon/authenticated). The backup
--     must be empty first, else abort.
--   - The id is not changed.
--   - Final check: the id carries the new question and options; no row
--     keeps the old question or the old options.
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

CREATE TABLE IF NOT EXISTS synfra_migrations.quiz_0007_backup (
  LIKE public.quiz_questions,
  src          text        NOT NULL,
  backed_up_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);
REVOKE ALL ON synfra_migrations.quiz_0007_backup FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON synfra_migrations.quiz_0007_backup FROM anon, authenticated';
  END IF;
END $$;

-- Expected old text (verbatim from the seed file, line 34) and the new text.
CREATE TEMP TABLE quiz_0007_expect (
  src text PRIMARY KEY,
  old_question text NOT NULL, new_question text NOT NULL,
  old_options jsonb NOT NULL, new_options jsonb NOT NULL,
  correct_index integer NOT NULL, explanation text, difficulty text NOT NULL
) ON COMMIT DROP;
INSERT INTO quiz_0007_expect VALUES
  ('csfs:34',
   'For a simple, stateless, short-duration API, what commonly rules out FaaS/serverless as the right choice?',
   'FaaS suits simple, stateless, short-duration APIs. What commonly rules FaaS/serverless out for other workloads?',
   '["FaaS cannot be used for APIs at all", "Most FaaS execution environments impose a hard duration limit (commonly cited around 15 minutes for AWS Lambda), which rules FaaS out for long-running or genuinely stateful requirements", "FaaS is always more expensive than IaaS for any workload", "FaaS requires managing the underlying OS, unlike IaaS"]'::jsonb,
   '["FaaS cannot be used for APIs at all", "Most FaaS execution environments impose a hard duration limit (on AWS Lambda: up to 30 minutes for on-demand Event Functions (since Nov 2026); Web Functions stay at 15 minutes; Lambda Managed Instances async/ESM up to 90 minutes), which rules FaaS out for long-running or genuinely stateful requirements", "FaaS is always more expensive than IaaS for any workload", "FaaS requires managing the underlying OS, unlike IaaS"]'::jsonb,
   1, 'FaaS platforms typically cap execution duration -- fine for short-lived stateless work, but a hard limiter for anything long-running or stateful.', 'intermediate');

DO $$
DECLARE e record; rc integer; rid uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions WHERE academy_slug = 'cloud' AND technology_slug = 'cloud-fundamentals') THEN
    RAISE NOTICE '0007: no cloud/cloud-fundamentals quiz rows in this database: nothing to correct';
    RETURN;
  END IF;
  SELECT * INTO e FROM quiz_0007_expect;

  -- 1. The row must be exactly the old text or exactly the new text.
  PERFORM 1 FROM public.quiz_questions q
   WHERE q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals' AND q.section_slug = 'intermediate'
     AND q.question = e.new_question AND q.options = e.new_options AND q.correct_index = e.correct_index
     AND q.explanation IS NOT DISTINCT FROM e.explanation AND q.difficulty = e.difficulty;
  IF FOUND THEN
    IF EXISTS (SELECT 1 FROM public.quiz_questions q WHERE q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals' AND q.section_slug = 'intermediate' AND q.question = e.old_question) THEN
      RAISE EXCEPTION '0007: both the old and the new question exist: aborting, nothing changed';
    END IF;
    RAISE NOTICE '0007: the row already has the new text: nothing to do';
    RETURN;
  END IF;
  SELECT q.id INTO rid FROM public.quiz_questions q
   WHERE q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals' AND q.section_slug = 'intermediate'
     AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.correct_index
     AND q.explanation IS NOT DISTINCT FROM e.explanation AND q.difficulty = e.difficulty;
  IF rid IS NULL THEN
    RAISE EXCEPTION '0007: the row from seed csfs:34 (cloud/cloud-fundamentals/intermediate) is neither the expected old text nor the new text: aborting, nothing changed';
  END IF;
  -- The question is part of the UNIQUE key: the new key must be free.
  IF EXISTS (SELECT 1 FROM public.quiz_questions q WHERE q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals' AND q.section_slug = 'intermediate' AND q.question = e.new_question) THEN
    RAISE EXCEPTION '0007: another row already has the new question: aborting, nothing changed';
  END IF;

  -- 2. Back up the full row first.
  IF EXISTS (SELECT 1 FROM synfra_migrations.quiz_0007_backup) THEN
    RAISE EXCEPTION '0007: synfra_migrations.quiz_0007_backup is not empty: aborting, nothing changed';
  END IF;
  INSERT INTO synfra_migrations.quiz_0007_backup
    (id, academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty, created_at, src)
  SELECT q.id, q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.explanation, q.difficulty, q.created_at, 'csfs:34'
    FROM public.quiz_questions q WHERE q.id = rid;
  GET DIAGNOSTICS rc = ROW_COUNT;
  IF rc <> 1 THEN RAISE EXCEPTION '0007: backed up % rows, expected 1', rc; END IF;

  -- 3. Update by id AND the full current (old) text.
  UPDATE public.quiz_questions q
     SET question = e.new_question, options = e.new_options
   WHERE q.id = rid
     AND q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals' AND q.section_slug = 'intermediate'
     AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.correct_index
     AND q.explanation IS NOT DISTINCT FROM e.explanation AND q.difficulty = e.difficulty;
  GET DIAGNOSTICS rc = ROW_COUNT;
  IF rc <> 1 THEN RAISE EXCEPTION '0007: update of id % touched % rows, expected 1', rid, rc; END IF;

  -- 4. Final check.
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions q JOIN synfra_migrations.quiz_0007_backup b ON b.id = q.id
                  WHERE q.question = e.new_question AND q.options = e.new_options AND q.correct_index = e.correct_index
                    AND q.explanation IS NOT DISTINCT FROM e.explanation AND q.difficulty = e.difficulty) THEN
    RAISE EXCEPTION '0007: final check failed: the id does not carry the new text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_questions q
              WHERE q.academy_slug = 'cloud' AND (q.question = e.old_question OR q.options = e.old_options)) THEN
    RAISE EXCEPTION '0007: final check failed: a row still has the old question or options';
  END IF;
  RAISE NOTICE '0007: 1 row backed up and updated';
END $$;

COMMIT;
