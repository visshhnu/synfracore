-- Checks after migration 0006 (scratch only; RAISE = fail). Run by
-- scripts/db/test-migrations.sh.
SET client_min_messages = warning;
DO $$
BEGIN
  -- Backup: the 6 old rows, every column equal to the pre-migration snapshot.
  IF (SELECT count(*) FROM synfra_migrations.quiz_0006_backup) <> 6 THEN RAISE EXCEPTION 'backup does not hold 6 rows'; END IF;
  IF EXISTS (
    SELECT id, academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty, created_at
      FROM synfra_migrations.quiz_0006_backup
    EXCEPT
    SELECT * FROM synfra_test.q0006_before) THEN
    RAISE EXCEPTION 'backup rows differ from the rows before the migration';
  END IF;
  -- Same ids, new text, nothing else touched.
  IF (SELECT count(*) FROM public.quiz_questions) <> 9 THEN RAISE EXCEPTION 'row count changed'; END IF;
  IF (SELECT count(*) FROM public.quiz_questions q JOIN synfra_migrations.quiz_0006_backup b ON b.id = q.id
       WHERE (q.question, q.options, q.explanation) IS DISTINCT FROM (b.question, b.options, b.explanation)
         AND q.created_at = b.created_at AND q.section_slug = b.section_slug AND q.technology_slug = b.technology_slug) <> 6 THEN
    RAISE EXCEPTION 'the 6 ids do not all carry new text';
  END IF;
  IF EXISTS (SELECT * FROM public.quiz_questions EXCEPT SELECT * FROM synfra_test.q0006_before
             EXCEPT SELECT q.* FROM public.quiz_questions q JOIN synfra_migrations.quiz_0006_backup b ON b.id = q.id) THEN
    RAISE EXCEPTION 'a row other than the 6 changed';
  END IF;
  -- The outdated phrases from the 6 old rows are gone.
  IF EXISTS (SELECT 1 FROM public.quiz_questions q,
               unnest(ARRAY['%single biggest architectural difference%', '%What replaces Kubernetes'' PodSecurityPolicy%',
                            '%permits skipping the odd version%', '%allows skipping the odd version%',
                            '%per the certification guide%', '%nginx-ingress%', '%bitnami/nginx%']) AS p(pat)
              WHERE q.question ILIKE p.pat OR q.options::text ILIKE p.pat OR coalesce(q.explanation, '') ILIKE p.pat) THEN
    RAISE EXCEPTION 'outdated text left in a question, option or explanation';
  END IF;
  IF (SELECT count(*) FROM public.quiz_questions WHERE correct_index NOT BETWEEN 0 AND jsonb_array_length(options) - 1) > 0 THEN
    RAISE EXCEPTION 'a correct_index is out of range';
  END IF;
  -- The backup is not readable by the API roles.
  IF has_table_privilege('anon', 'synfra_migrations.quiz_0006_backup', 'SELECT')
     OR has_table_privilege('authenticated', 'synfra_migrations.quiz_0006_backup', 'SELECT') THEN
    RAISE EXCEPTION 'anon/authenticated can read the backup';
  END IF;
  RAISE WARNING 'PASS 0006: 6 rows backed up (equal to before) and updated in place (same ids); 3 control rows untouched; no outdated text; backup closed to anon/authenticated';
END $$;
