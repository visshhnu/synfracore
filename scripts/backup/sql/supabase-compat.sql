-- ============================================================
-- SynfraCore E1 — make a plain PostgreSQL look enough like Supabase for
-- the app's dump to restore and for PostgREST to serve it.
-- File: scripts/backup/sql/supabase-compat.sql
--
-- Used ONLY on a self-hosted / offline database (docker-compose mounts it
-- into /docker-entrypoint-initdb.d, so it runs once, on an empty volume).
-- Never run it against the Supabase cloud project — those roles and the
-- auth schema already exist there.
--
-- Creates:
--   * the API roles the dump's GRANTs and RLS policies name:
--     anon, authenticated, service_role (BYPASSRLS), and authenticator
--     (the login role PostgREST connects as; it switches to the role in
--     the request's JWT);
--   * placeholder Supabase-internal roles some dumps mention in GRANTs, so
--     restoring does not stop on "role does not exist";
--   * auth.jwt(), auth.uid(), auth.role() reading the JWT claims PostgREST
--     puts in request.jwt.claims — the RLS policies use
--     (select auth.jwt()->>'sub') = user_id, exactly as on Supabase;
--   * the "extensions" schema with pgcrypto and uuid-ossp, which Supabase
--     table defaults may reference.
--
-- The authenticator password is set by the restore step from the local
-- .env.offline (ALTER ROLE ... PASSWORD), never stored in this file.
-- ============================================================

DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('CREATE ROLE %I NOLOGIN NOINHERIT', r);
    END IF;
  END LOOP;
  FOREACH r IN ARRAY ARRAY['supabase_admin','supabase_auth_admin','supabase_storage_admin',
                           'supabase_realtime_admin','supabase_replication_admin',
                           'supabase_read_only_user','dashboard_user','pgbouncer'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('CREATE ROLE %I NOLOGIN', r);
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticator') THEN
    CREATE ROLE authenticator LOGIN NOINHERIT;
  END IF;
END $$;

ALTER ROLE service_role BYPASSRLS;
GRANT anon, authenticated, service_role TO authenticator;

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated, service_role;

CREATE SCHEMA IF NOT EXISTS auth;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb
LANGUAGE sql STABLE AS $$
  SELECT coalesce(
    nullif(current_setting('request.jwt.claim', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')
  )::jsonb
$$;

CREATE OR REPLACE FUNCTION auth.uid() RETURNS text
LANGUAGE sql STABLE AS $$ SELECT auth.jwt() ->> 'sub' $$;

CREATE OR REPLACE FUNCTION auth.role() RETURNS text
LANGUAGE sql STABLE AS $$ SELECT auth.jwt() ->> 'role' $$;

GRANT EXECUTE ON FUNCTION auth.jwt(), auth.uid(), auth.role() TO anon, authenticated, service_role;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO service_role;
