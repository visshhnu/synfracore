-- =====================================================================
-- ROLLBACK for supabase/migrations/0002_slug_aliases.sql — NOT RUN.
-- (Rollback files have no "status:" line: check:db-drift never applies them.)
-- =====================================================================
-- Drops public.slug_aliases — but only while it holds nothing except the
-- row 0002 itself inserted (academy infrastructure -> devops). If a real
-- rename has been recorded since, it refuses: that row is the only record
-- of what an old slug meant (CLAUDE.md, "Renaming a slug"). Export the
-- rows first and remove them deliberately if the rollback is still wanted.
-- One transaction.
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
  IF to_regclass('public.slug_aliases') IS NULL THEN
    RAISE NOTICE 'slug_aliases does not exist: nothing to roll back.';
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM public.slug_aliases
             WHERE NOT (slug_type = 'academy' AND old_slug = 'infrastructure' AND new_slug = 'devops')) THEN
    RAISE EXCEPTION 'slug_aliases holds recorded renames besides the 0002 row: refusing to drop it. Nothing changed.';
  END IF;
  DROP TABLE public.slug_aliases;
END $$;

COMMIT;
