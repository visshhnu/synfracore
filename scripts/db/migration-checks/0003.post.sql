-- Checks after migration 0003 (scratch only; RAISE = fail). Run by
-- scripts/db/test-migrations.sh after 0003.pre.sql took a snapshot.
SET client_min_messages = warning;
DO $$
DECLARE missing text; extra text; removed int;
BEGIN
  -- expected now = snapshot minus anon/authenticated TRUNCATE, TRIGGER,
  -- REFERENCES and (PostgreSQL 17+) MAINTAIN
  WITH revoked AS (
    SELECT unnest(CASE WHEN current_setting('server_version_num')::int >= 170000
                       THEN ARRAY['TRUNCATE', 'TRIGGER', 'REFERENCES', 'MAINTAIN']
                       ELSE ARRAY['TRUNCATE', 'TRIGGER', 'REFERENCES'] END) AS p),
  now_acl AS (
    SELECT c.relname, x.grantee::regrole::text AS grantee, x.privilege_type
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
         aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f') AND x.grantee <> c.relowner),
  expected AS (
    SELECT * FROM test_snap.acl_0003
    WHERE NOT (grantee IN ('anon', 'authenticated') AND privilege_type IN (SELECT p FROM revoked)))
  SELECT (SELECT string_agg(relname || ':' || grantee || ':' || privilege_type, ', ') FROM (SELECT * FROM expected EXCEPT SELECT * FROM now_acl) a),
         (SELECT string_agg(relname || ':' || grantee || ':' || privilege_type, ', ') FROM (SELECT * FROM now_acl EXCEPT SELECT * FROM expected) b)
  INTO missing, extra;
  IF missing IS NOT NULL THEN RAISE EXCEPTION 'privileges lost that should stay: %', missing; END IF;
  IF extra IS NOT NULL THEN RAISE EXCEPTION 'privileges still there / added: %', extra; END IF;
  SELECT count(*) INTO removed FROM test_snap.acl_0003
  WHERE grantee IN ('anon', 'authenticated') AND privilege_type IN ('TRUNCATE', 'TRIGGER', 'REFERENCES', 'MAINTAIN');
  IF current_setting('server_version_num')::int >= 170000 AND
     (SELECT count(*) FROM test_snap.acl_0003 WHERE grantee IN ('anon', 'authenticated') AND privilege_type = 'MAINTAIN') = 0 THEN
    RAISE EXCEPTION 'test setup: snapshot has no MAINTAIN grants to remove';
  END IF;
  RAISE WARNING 'PASS 0003: % privilege grants removed (anon/authenticated TRUNCATE, TRIGGER, REFERENCES, MAINTAIN); every other grant on every table unchanged', removed;

  IF has_table_privilege('anon', 'public.academies', 'MAINTAIN')
     OR has_table_privilege('authenticated', 'public.lesson_progress', 'MAINTAIN') THEN
    RAISE EXCEPTION 'MAINTAIN still granted to anon/authenticated';
  END IF;
  IF NOT has_table_privilege('service_role', 'public.users', 'MAINTAIN') THEN
    RAISE EXCEPTION 'service_role MAINTAIN changed';
  END IF;
  IF NOT has_table_privilege('anon', 'public.academies', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.lesson_progress', 'SELECT, INSERT, UPDATE, DELETE')
     OR NOT has_table_privilege('service_role', 'public.users', 'TRUNCATE') THEN
    RAISE EXCEPTION 'API privileges changed';
  END IF;
  RAISE WARNING 'PASS 0003: MAINTAIN gone for anon/authenticated; anon SELECT, authenticated SELECT/INSERT/UPDATE/DELETE and service_role (incl. MAINTAIN) unchanged';
END $$;
-- A table created afterwards by postgres must not get the three either.
CREATE TABLE public.zz_0003_probe (id int);
DO $$ BEGIN
  IF has_table_privilege('anon', 'public.zz_0003_probe', 'TRUNCATE') OR has_table_privilege('anon', 'public.zz_0003_probe', 'TRIGGER')
     OR has_table_privilege('anon', 'public.zz_0003_probe', 'REFERENCES') OR has_table_privilege('authenticated', 'public.zz_0003_probe', 'TRUNCATE')
     OR has_table_privilege('authenticated', 'public.zz_0003_probe', 'TRIGGER') OR has_table_privilege('authenticated', 'public.zz_0003_probe', 'REFERENCES')
     OR has_table_privilege('anon', 'public.zz_0003_probe', 'MAINTAIN') OR has_table_privilege('authenticated', 'public.zz_0003_probe', 'MAINTAIN') THEN
    RAISE EXCEPTION 'a new table still gets TRUNCATE/TRIGGER/REFERENCES/MAINTAIN for anon/authenticated';
  END IF;
  RAISE WARNING 'PASS 0003: new tables no longer get TRUNCATE/TRIGGER/REFERENCES/MAINTAIN (default privileges)';
END $$;
DROP TABLE public.zz_0003_probe;
-- TRUNCATE as anon is refused for real.
SET ROLE anon;
DO $$ BEGIN
  BEGIN
    TRUNCATE public.academies;
    RAISE EXCEPTION 'anon could TRUNCATE';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RAISE WARNING 'PASS 0003: TRUNCATE as anon refused (42501)';
END $$;
RESET ROLE;
