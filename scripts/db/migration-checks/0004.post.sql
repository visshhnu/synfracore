SET client_min_messages = warning;
-- After 0004 (scratch only): the body is 0001's (comments, no CR) and
-- EXECUTE is service_role only. Byte-for-byte equality with 0001 is
-- checked on the whole dump by 0004.after-applied.
DO $$
DECLARE src text; f regprocedure := 'public.relink_user_id(text, text)'::regprocedure;
BEGIN
  SELECT prosrc INTO src FROM pg_proc WHERE oid = f;
  IF position(E'\r' IN src) > 0 THEN RAISE EXCEPTION 'TEST FAIL: body still has CR'; END IF;
  IF position('-- Every foreign key to users(id) is ON UPDATE CASCADE (migration 0001),' IN src) = 0 THEN
    RAISE EXCEPTION 'TEST FAIL: 0001 comment lines missing';
  END IF;
  IF NOT has_function_privilege('service_role', f, 'EXECUTE')
     OR has_function_privilege('anon', f, 'EXECUTE')
     OR has_function_privilege('authenticated', f, 'EXECUTE') THEN
    RAISE EXCEPTION 'TEST FAIL: EXECUTE grants';
  END IF;
  RAISE WARNING 'PASS 0004: body = 0001 (comments, LF); EXECUTE service_role only';
END $$;
