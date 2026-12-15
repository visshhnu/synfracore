-- ============================================================
-- SynfraCore E1 — kv_store: Postgres stand-in for Cloudflare KV (BLOG_KV)
-- File: supabase/sql/2026-12-e1-kv-store.sql
--
-- NOT needed for production on Cloudflare (BLOG_KV stays the store there).
-- Run it only when the app is hosted off Cloudflare with KV_BACKEND=postgres:
-- the Docker/VPS target or offline mode (docs/DISASTER-RECOVERY.md).
-- The restore script runs it automatically against the local database.
--
-- Idempotent: CREATE ... IF NOT EXISTS plus grants. Never drops anything.
-- service_role only: RLS is on and there are no policies, so the
-- publishable/anon key and signed-in users cannot read or write it.
-- ============================================================

CREATE TABLE IF NOT EXISTS kv_store (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    expires_at  TIMESTAMPTZ,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kv_store_expires ON kv_store (expires_at) WHERE expires_at IS NOT NULL;

ALTER TABLE kv_store ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE kv_store FROM anon, authenticated;
GRANT ALL ON TABLE kv_store TO service_role;
