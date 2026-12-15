-- SynfraCore E1 — print the public schema's RLS state, policies and table
-- grants as runnable SQL (psql -At -f this-file > policies-and-grants.sql).
-- The schema dump already contains all of this; this file is a separate,
-- human-readable copy so the security rules can be reviewed or re-applied
-- on their own (for example onto a new Supabase project).

SELECT '-- RLS policies and grants exported ' || to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');

SELECT format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', c.relname)
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity
ORDER BY c.relname;

SELECT format('CREATE POLICY %I ON public.%I AS %s FOR %s TO %s%s%s;',
              p.policyname, p.tablename, p.permissive, p.cmd,
              array_to_string(p.roles, ', '),
              CASE WHEN p.qual IS NOT NULL THEN ' USING (' || p.qual || ')' ELSE '' END,
              CASE WHEN p.with_check IS NOT NULL THEN ' WITH CHECK (' || p.with_check || ')' ELSE '' END)
FROM pg_policies p
WHERE p.schemaname = 'public'
ORDER BY p.tablename, p.policyname;

SELECT format('GRANT %s ON TABLE public.%I TO %I;', string_agg(privilege_type, ', ' ORDER BY privilege_type), table_name, grantee)
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated', 'service_role')
GROUP BY table_name, grantee
ORDER BY table_name, grantee;

SELECT format('GRANT EXECUTE ON FUNCTION public.%I(%s) TO %I;', r.routine_name,
              pg_get_function_identity_arguments(p.oid), g.grantee)
FROM information_schema.routines r
JOIN pg_proc p ON p.proname = r.routine_name
JOIN pg_namespace n ON n.oid = p.pronamespace AND n.nspname = 'public'
JOIN information_schema.routine_privileges g
  ON g.specific_name = r.specific_name AND g.routine_schema = 'public'
WHERE r.routine_schema = 'public' AND g.grantee IN ('anon', 'authenticated', 'service_role')
ORDER BY 1;
