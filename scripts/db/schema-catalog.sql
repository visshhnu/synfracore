-- =====================================================================
-- SynfraCore — normalised catalog of the public schema, one object per line:
--   kind <TAB> name <TAB> detail
-- Used by scripts/db/check-db-drift.sh (via scripts/db/catalog-diff.mjs)
-- to say WHAT differs ("prod has, repo missing" / "repo has, prod missing"
-- / "both, different"); the byte-level pg_dump diff is the actual gate.
-- Read-only. Runs on the scratch databases only.
-- Function bodies are compared by md5 with CR removed, plus a crlf flag,
-- so a line-ending-only change still shows up, labelled as such.
-- =====================================================================
\pset format unaligned
\pset tuples_only on
\pset fieldsep '\t'
SELECT k, n, regexp_replace(d, '\s+', ' ', 'g') FROM (
  SELECT 'table', c.relname,
         'rls=' || c.relrowsecurity || ' force=' || c.relforcerowsecurity || ' kind=' || c.relkind::text
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')
  UNION ALL
  SELECT 'column', c.relname || '.' || a.attname,
         format_type(a.atttypid, a.atttypmod) || ' notnull=' || a.attnotnull
         || ' default=' || coalesce(pg_get_expr(d.adbin, d.adrelid), '-')
         || ' identity=' || coalesce(nullif(a.attidentity::text, ''), '-')
         || ' generated=' || coalesce(nullif(a.attgenerated::text, ''), '-')
  FROM pg_attribute a
  JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f') AND a.attnum > 0 AND NOT a.attisdropped
  UNION ALL
  SELECT 'constraint', c.relname || '.' || co.conname, co.contype::text || ' ' || pg_get_constraintdef(co.oid)
  FROM pg_constraint co JOIN pg_class c ON c.oid = co.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
  UNION ALL
  SELECT 'index', i.indexrelid::regclass::text, pg_get_indexdef(i.indexrelid)
  FROM pg_index i JOIN pg_class c ON c.oid = i.indrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
  UNION ALL
  SELECT 'policy', c.relname || '.' || p.polname,
         'cmd=' || p.polcmd::text || ' permissive=' || p.polpermissive
         || ' roles=' || coalesce((SELECT string_agg(CASE WHEN r = 0 THEN 'public' ELSE r::regrole::text END, ',' ORDER BY 1)
                                   FROM unnest(p.polroles) r), '')
         || ' using=' || coalesce(pg_get_expr(p.polqual, p.polrelid), '-')
         || ' check=' || coalesce(pg_get_expr(p.polwithcheck, p.polrelid), '-')
  FROM pg_policy p JOIN pg_class c ON c.oid = p.polrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
  UNION ALL
  SELECT 'grant', c.relname || '.' || CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE x.grantee::regrole::text END,
         string_agg(x.privilege_type, ',' ORDER BY x.privilege_type)
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
       aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
  WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S') AND x.grantee <> c.relowner
  GROUP BY c.relname, x.grantee
  UNION ALL
  SELECT 'function', p.oid::regprocedure::text,
         'md5=' || md5(replace(pg_get_functiondef(p.oid), chr(13), ''))
         || ' crlf=' || (position(chr(13) IN pg_get_functiondef(p.oid)) > 0)
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
  UNION ALL
  SELECT 'function_grant', p.oid::regprocedure::text || '.' || CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE x.grantee::regrole::text END,
         string_agg(x.privilege_type, ',' ORDER BY x.privilege_type)
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace,
       aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
  WHERE n.nspname = 'public' AND x.grantee <> p.proowner
  GROUP BY p.oid, x.grantee
  UNION ALL
  SELECT 'schema_grant', 'public.' || CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE x.grantee::regrole::text END,
         string_agg(x.privilege_type, ',' ORDER BY x.privilege_type)
  FROM pg_namespace n, aclexplode(n.nspacl) x
  WHERE n.nspname = 'public'
  GROUP BY x.grantee
  UNION ALL
  SELECT 'default_acl', d.defaclrole::regrole::text || '.' || d.defaclobjtype::text || '.'
                        || CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE x.grantee::regrole::text END,
         string_agg(x.privilege_type, ',' ORDER BY x.privilege_type)
  FROM pg_default_acl d JOIN pg_namespace n ON n.oid = d.defaclnamespace, aclexplode(d.defaclacl) x
  WHERE n.nspname = 'public'
  GROUP BY d.defaclrole, d.defaclobjtype, x.grantee
  UNION ALL
  SELECT 'trigger', c.relname || '.' || t.tgname, pg_get_triggerdef(t.oid)
  FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND NOT t.tgisinternal
  UNION ALL
  SELECT 'type', t.typname, t.typtype::text
  FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typtype IN ('e', 'c', 'd')
    AND NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid = t.typrelid AND c.relkind <> 'c')
  UNION ALL
  SELECT 'comment', coalesce(c.relname, '') || '.' || d.objsubid, d.description
  FROM pg_description d JOIN pg_class c ON c.oid = d.objoid JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
) s(k, n, d)
ORDER BY 1, 2;
