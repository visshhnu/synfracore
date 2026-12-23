-- =====================================================================
-- Rollback for 0007 — put the cloud Lambda quiz row back
-- =====================================================================
-- Restores every column (question, options, correct_index, explanation,
-- difficulty, slugs, created_at) of the row from
-- synfra_migrations.quiz_0007_backup, by id, then drops the backup.
-- One transaction. Aborts (nothing changes) unless the backup holds 1 row
-- and that id still carries the full 0007 text (new question and new
-- options) — a row edited since 0007 is not overwritten. No backup table:
-- nothing to roll back (notice).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE b record; rc integer;
  new_question text := 'FaaS suits simple, stateless, short-duration APIs. What commonly rules FaaS/serverless out for other workloads?';
  new_options jsonb := '["FaaS cannot be used for APIs at all", "Most FaaS execution environments impose a hard duration limit (on AWS Lambda: up to 30 minutes for on-demand Event Functions (since Nov 2026); Web Functions stay at 15 minutes; Lambda Managed Instances async/ESM up to 90 minutes), which rules FaaS out for long-running or genuinely stateful requirements", "FaaS is always more expensive than IaaS for any workload", "FaaS requires managing the underlying OS, unlike IaaS"]'::jsonb;
BEGIN
  IF to_regclass('synfra_migrations.quiz_0007_backup') IS NULL THEN
    RAISE NOTICE '0007 rollback: no backup table: nothing to roll back';
    RETURN;
  END IF;
  IF (SELECT count(*) FROM synfra_migrations.quiz_0007_backup) <> 1 THEN
    RAISE EXCEPTION '0007 rollback: backup holds % rows, expected 1: aborting', (SELECT count(*) FROM synfra_migrations.quiz_0007_backup);
  END IF;
  SELECT * INTO b FROM synfra_migrations.quiz_0007_backup;
  UPDATE public.quiz_questions q
     SET academy_slug = b.academy_slug, technology_slug = b.technology_slug, section_slug = b.section_slug,
         question = b.question, options = b.options, correct_index = b.correct_index,
         explanation = b.explanation, difficulty = b.difficulty, created_at = b.created_at
   WHERE q.id = b.id AND q.question = new_question AND q.options = new_options
     AND q.correct_index = b.correct_index AND q.explanation IS NOT DISTINCT FROM b.explanation
     AND q.difficulty = b.difficulty;
  GET DIAGNOSTICS rc = ROW_COUNT;
  IF rc <> 1 THEN RAISE EXCEPTION '0007 rollback: id % no longer has the full 0007 text: aborting, nothing changed', b.id; END IF;
  IF NOT EXISTS (SELECT 1 FROM synfra_migrations.quiz_0007_backup k JOIN public.quiz_questions q ON q.id = k.id
       WHERE (q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.difficulty, q.created_at)
           = (k.academy_slug, k.technology_slug, k.section_slug, k.question, k.options, k.correct_index, k.difficulty, k.created_at)
         AND q.explanation IS NOT DISTINCT FROM k.explanation) THEN
    RAISE EXCEPTION '0007 rollback: restored row differs from the backup: aborting';
  END IF;
  DROP TABLE synfra_migrations.quiz_0007_backup;
  RAISE NOTICE '0007 rollback: 1 row restored, backup dropped';
END $$;

COMMIT;
