-- =====================================================================
-- Migration 0002 — slug_aliases: the slug-rename record table
-- status: applied 2026-12-16
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-16 by the owner (from main be30455).
-- Verified after: slug_aliases has 1 row (academy infrastructure -> devops).
-- Schema dump after: supabase/schema/prod-schema-2026-12-16b.sql; its
-- slug_aliases table, policy and grants match this file (check:db-drift).
-- Never edit this file.
-- Rollback: supabase/migrations/rollback/0002_slug_aliases.sql.
-- Test:     bash scripts/db/test-migrations.sh (scratch Postgres 17 only).
--
-- Why: CLAUDE.md's "Renaming a slug" procedure, step 2, inserts a row into
-- slug_aliases, but production has no such table (drift report
-- docs/db-drift-report-2026-12-16.md, F3) — the step fails today. The
-- table is defined in docs/slug-aliases-schema.sql (history, never run on
-- production). This migration creates it exactly as that file does, plus
-- explicit grants (production's default privileges would otherwise give
-- anon/authenticated ALL and service_role only REFERENCES, TRIGGER,
-- TRUNCATE, MAINTAIN).
--
-- What it creates:
--   * public.slug_aliases (id, slug_type, old_slug, new_slug, renamed_at),
--     UNIQUE (slug_type, old_slug) — same columns, defaults and constraint
--     names as docs/slug-aliases-schema.sql;
--   * RLS on, one policy "public reads slug aliases" (SELECT, everyone);
--   * grants: SELECT only, for anon, authenticated and service_role.
--     Renames are recorded by the owner in a reviewed migration (as the
--     table owner), never by the app, so nobody else may write;
--   * the one rename already known: academy infrastructure -> devops.
--
-- No application code reads this table yet. Idempotent; one transaction.
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS public.slug_aliases (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug_type   TEXT NOT NULL,          -- 'academy' | 'technology' | 'section'
    old_slug    TEXT NOT NULL,
    new_slug    TEXT NOT NULL,
    renamed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (slug_type, old_slug)
);

ALTER TABLE public.slug_aliases ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public reads slug aliases" ON public.slug_aliases;
CREATE POLICY "public reads slug aliases" ON public.slug_aliases FOR SELECT USING ( true );

-- Explicit grants (service_role GRANT rule, supabase/migrations/README.md).
REVOKE ALL ON TABLE public.slug_aliases FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON TABLE public.slug_aliases TO anon, authenticated, service_role;

INSERT INTO public.slug_aliases (slug_type, old_slug, new_slug)
VALUES ('academy', 'infrastructure', 'devops')
ON CONFLICT (slug_type, old_slug) DO NOTHING;

COMMIT;
