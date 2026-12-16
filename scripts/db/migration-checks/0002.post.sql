-- Checks after migration 0002 (scratch only; RAISE = fail). Run by
-- scripts/db/test-migrations.sh.
SET client_min_messages = warning;
DO $$
BEGIN
  IF to_regclass('public.slug_aliases') IS NULL THEN RAISE EXCEPTION 'slug_aliases missing'; END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.slug_aliases'::regclass) THEN RAISE EXCEPTION 'RLS off'; END IF;
  IF (SELECT count(*) FROM pg_policy WHERE polrelid = 'public.slug_aliases'::regclass) <> 1 THEN RAISE EXCEPTION 'expected exactly 1 policy'; END IF;
  IF (SELECT count(*) FROM public.slug_aliases) <> 1 THEN RAISE EXCEPTION 'expected exactly the 1 seeded row'; END IF;
  IF NOT has_table_privilege('anon', 'public.slug_aliases', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.slug_aliases', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.slug_aliases', 'SELECT') THEN
    RAISE EXCEPTION 'SELECT missing for anon/authenticated/service_role';
  END IF;
  IF has_table_privilege('anon', 'public.slug_aliases', 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN')
     OR has_table_privilege('authenticated', 'public.slug_aliases', 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN')
     OR has_table_privilege('service_role', 'public.slug_aliases', 'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN') THEN
    RAISE EXCEPTION 'a role other than the owner can write to slug_aliases';
  END IF;
  RAISE WARNING 'PASS 0002: table, RLS, 1 policy, seeded row; SELECT only for anon/authenticated/service_role';
END $$;
-- Real reads/writes as the API roles (RLS on).
SET ROLE anon;
DO $$ BEGIN
  IF (SELECT count(*) FROM public.slug_aliases) <> 1 THEN RAISE EXCEPTION 'anon cannot read through RLS'; END IF;
  BEGIN
    INSERT INTO public.slug_aliases (slug_type, old_slug, new_slug) VALUES ('academy', 'x', 'y');
    RAISE EXCEPTION 'anon could insert';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RAISE WARNING 'PASS 0002: anon reads 1 row, INSERT refused (42501)';
END $$;
RESET ROLE;
