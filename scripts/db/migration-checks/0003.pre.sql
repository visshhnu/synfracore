SET client_min_messages = warning;
-- Snapshot before migration 0003 (scratch only), in a schema the
-- public-only dump does not include. Run by scripts/db/test-migrations.sh.
CREATE SCHEMA IF NOT EXISTS test_snap;
DROP TABLE IF EXISTS test_snap.acl_0003;
CREATE TABLE test_snap.acl_0003 AS
SELECT c.relname, x.grantee::regrole::text AS grantee, x.privilege_type
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace,
     aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f') AND x.grantee <> c.relowner;
