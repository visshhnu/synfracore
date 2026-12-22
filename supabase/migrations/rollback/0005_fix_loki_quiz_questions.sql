-- =====================================================================
-- Rollback for 0005 — put the 6 Loki quiz rows back exactly as they were
-- =====================================================================
-- Restores every column (question, options, correct_index, explanation,
-- difficulty, slugs, created_at) of the 6 rows from
-- synfra_migrations.quiz_0005_backup, by id, then drops the backup.
-- One transaction. Aborts (nothing changes) unless the backup holds 6 rows
-- and each id still carries the 0005 question text — a row edited since
-- 0005 is not overwritten. No backup table: nothing to roll back (notice).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TEMP TABLE quiz_0005_new (src_line integer PRIMARY KEY, new_question text NOT NULL) ON COMMIT DROP;
INSERT INTO quiz_0005_new VALUES
  (35, 'Which agent collects logs for Loki today, now that Promtail has reached end of life?'),
  (37, 'What specific failure mode does the NoPodLogs alert (absent_over_time({namespace="production", app="payment-api"}[5m])) catch that most teams forget to write an alert for?'),
  (39, 'Older material calls Loki''s stack "PLG". What did the "P" stand for, and what does that job today?'),
  (42, 'What is the Ruler''s role in Loki, and what is it the equivalent of in the Prometheus ecosystem?'),
  (47, 'What is max_global_streams_per_user specifically a safety net against?'),
  (48, 'Why is single-binary Loki not the best fit for production at real scale?');

DO $$
DECLARE b record; rc integer;
BEGIN
  IF to_regclass('synfra_migrations.quiz_0005_backup') IS NULL THEN
    RAISE NOTICE '0005 rollback: no backup table: nothing to roll back';
    RETURN;
  END IF;
  IF (SELECT count(*) FROM synfra_migrations.quiz_0005_backup) <> 6 THEN
    RAISE EXCEPTION '0005 rollback: backup holds % rows, expected 6: aborting', (SELECT count(*) FROM synfra_migrations.quiz_0005_backup);
  END IF;
  FOR b IN SELECT k.*, n.new_question FROM synfra_migrations.quiz_0005_backup k JOIN quiz_0005_new n USING (src_line) LOOP
    UPDATE public.quiz_questions q
       SET academy_slug = b.academy_slug, technology_slug = b.technology_slug, section_slug = b.section_slug,
           question = b.question, options = b.options, correct_index = b.correct_index,
           explanation = b.explanation, difficulty = b.difficulty, created_at = b.created_at
     WHERE q.id = b.id AND q.question = b.new_question;
    GET DIAGNOSTICS rc = ROW_COUNT;
    IF rc <> 1 THEN RAISE EXCEPTION '0005 rollback: id % (seed line %) no longer has the 0005 text: aborting, nothing changed', b.id, b.src_line; END IF;
  END LOOP;
  -- Every restored row must now equal its backup, column for column.
  IF (SELECT count(*) FROM synfra_migrations.quiz_0005_backup k JOIN public.quiz_questions q ON q.id = k.id
       WHERE (q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.difficulty, q.created_at)
           = (k.academy_slug, k.technology_slug, k.section_slug, k.question, k.options, k.correct_index, k.difficulty, k.created_at)
         AND q.explanation IS NOT DISTINCT FROM k.explanation) <> 6 THEN
    RAISE EXCEPTION '0005 rollback: restored rows differ from the backup: aborting';
  END IF;
  DROP TABLE synfra_migrations.quiz_0005_backup;
  RAISE NOTICE '0005 rollback: 6 rows restored, backup dropped';
END $$;

COMMIT;
