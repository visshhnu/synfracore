-- After the 0006 rollback (scratch only; RAISE = fail). Run by
-- scripts/db/test-migrations.sh. The table must equal the pre-migration
-- snapshot row for row, every column, and the backup must be gone.
SET client_min_messages = warning;
DO $$
BEGIN
  IF EXISTS (SELECT * FROM public.quiz_questions EXCEPT SELECT * FROM synfra_test.q0006_before)
     OR EXISTS (SELECT * FROM synfra_test.q0006_before EXCEPT SELECT * FROM public.quiz_questions) THEN
    RAISE EXCEPTION 'rollback: quiz_questions differs from before the migration';
  END IF;
  IF to_regclass('synfra_migrations.quiz_0006_backup') IS NOT NULL THEN RAISE EXCEPTION 'rollback: backup table still exists'; END IF;
  RAISE WARNING 'PASS 0006 rollback: quiz_questions identical to before (all columns, same ids); backup dropped';
END $$;
