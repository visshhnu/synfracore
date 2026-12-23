-- Checks after migration 0007 (scratch only; RAISE = fail). Run by
-- scripts/db/test-migrations.sh.
SET client_min_messages = warning;
DO $$
BEGIN
  IF (SELECT count(*) FROM synfra_migrations.quiz_0007_backup) <> 1 THEN RAISE EXCEPTION 'backup does not hold 1 row'; END IF;
  IF EXISTS (
    SELECT id, academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty, created_at
      FROM synfra_migrations.quiz_0007_backup
    EXCEPT
    SELECT * FROM synfra_test.q0007_before) THEN
    RAISE EXCEPTION 'backup row differs from the row before the migration';
  END IF;
  IF (SELECT count(*) FROM public.quiz_questions) <> 3 THEN RAISE EXCEPTION 'row count changed'; END IF;
  -- Same id; question and options changed; correct_index, explanation, difficulty, created_at, slugs kept.
  IF (SELECT count(*) FROM public.quiz_questions q JOIN synfra_migrations.quiz_0007_backup b ON b.id = q.id
       WHERE q.question IS DISTINCT FROM b.question AND q.options IS DISTINCT FROM b.options
         AND (q.correct_index, q.difficulty, q.created_at, q.section_slug, q.technology_slug, q.academy_slug)
           = (b.correct_index, b.difficulty, b.created_at, b.section_slug, b.technology_slug, b.academy_slug)
         AND q.explanation IS NOT DISTINCT FROM b.explanation) <> 1 THEN
    RAISE EXCEPTION 'the id does not carry a new question and new options with every other column kept';
  END IF;
  IF EXISTS (SELECT * FROM public.quiz_questions EXCEPT SELECT * FROM synfra_test.q0007_before
             EXCEPT SELECT q.* FROM public.quiz_questions q JOIN synfra_migrations.quiz_0007_backup b ON b.id = q.id) THEN
    RAISE EXCEPTION 'a row other than the target changed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_questions WHERE options::text ILIKE '%around 15 minutes for AWS Lambda%' OR question ILIKE 'For a simple, stateless, short-duration API%') THEN
    RAISE EXCEPTION 'old stem or 15-minute Lambda text left';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions q JOIN synfra_migrations.quiz_0007_backup b ON b.id = q.id
                  WHERE q.question LIKE 'FaaS suits simple, stateless, short-duration APIs.%'
                    AND q.options->>1 ILIKE '%Event Functions%' AND q.options->>1 ILIKE '%Web Functions%' AND q.options->>1 ILIKE '%90 minutes%') THEN
    RAISE EXCEPTION 'new stem or the three-part Lambda wording missing';
  END IF;
  IF (SELECT count(*) FROM public.quiz_questions WHERE correct_index NOT BETWEEN 0 AND jsonb_array_length(options) - 1) > 0 THEN
    RAISE EXCEPTION 'a correct_index is out of range';
  END IF;
  IF has_table_privilege('anon', 'synfra_migrations.quiz_0007_backup', 'SELECT')
     OR has_table_privilege('authenticated', 'synfra_migrations.quiz_0007_backup', 'SELECT') THEN
    RAISE EXCEPTION 'anon/authenticated can read the backup';
  END IF;
  RAISE WARNING 'PASS 0007: 1 row backed up (equal to before) and updated in place (same id; question + options changed, rest kept); 2 control rows untouched; no old text; backup closed to anon/authenticated';
END $$;
