-- SynfraCore E1 — exact row count of every table in the public schema,
-- as one JSON object {"table": count, ...}. Used at backup time (written
-- to manifest.json) and again after a restore, to prove nothing was lost.
SELECT coalesce(json_object_agg(table_name, cnt ORDER BY table_name), '{}'::json)
FROM (
  SELECT t.table_name,
         (xpath('/row/c/text()',
                query_to_xml(format('SELECT count(*) AS c FROM public.%I', t.table_name), false, true, '')))[1]::text::bigint AS cnt
  FROM information_schema.tables t
  WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
) s;
