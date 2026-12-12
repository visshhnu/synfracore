-- ============================================================
-- SynfraCore G0 — learner progress that follows the user
-- File: supabase/sql/2026-12-g0-progress.sql
--
-- Run ONCE in the Supabase SQL editor (Dashboard -> SQL Editor -> New
-- query -> paste -> Run). It is idempotent: running it again changes
-- nothing. It only CREATEs/ALTERs ... IF NOT EXISTS, adds one policy by
-- name, and grants privileges. It never drops a table, a column or a row,
-- and it does not touch any existing policy on lesson_progress or
-- recent_activity.
--
-- Writes to these tables come from the server only (POST /api/progress,
-- POST /api/progress/sync) using the service-role key and the Clerk user
-- id taken from auth() — never from the request body. The dashboard reads
-- with the signed-in user's own Clerk JWT, so practice_results gets one
-- "read own rows" policy and no anon policy at all.
--
-- Requires: users(id TEXT) from docs/synfracore-schema.sql.
-- ============================================================

-- ---------- lesson_progress (exists if docs/learner-platform-schema.sql ran) ----------
CREATE TABLE IF NOT EXISTS lesson_progress (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    academy_slug    TEXT NOT NULL,
    technology_slug TEXT NOT NULL,
    section_slug    TEXT NOT NULL DEFAULT 'overview',
    status          TEXT NOT NULL DEFAULT 'in_progress',  -- in_progress | completed
    completed_at    TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Columns the G0 code relies on, in case an older version of the table exists.
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS status       TEXT NOT NULL DEFAULT 'in_progress';
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMPTZ NOT NULL DEFAULT now();
-- The upsert's conflict target. Same columns as the table's UNIQUE
-- constraint in learner-platform-schema.sql; a second, identical unique
-- index is harmless, and this guarantees one exists either way.
CREATE UNIQUE INDEX IF NOT EXISTS uq_lesson_progress_user_section
    ON lesson_progress (user_id, academy_slug, technology_slug, section_slug);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress (user_id);

-- ---------- recent_activity (exists if docs/learner-platform-schema.sql ran) ----------
CREATE TABLE IF NOT EXISTS recent_activity (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type   TEXT NOT NULL,
    academy_slug    TEXT,
    technology_slug TEXT,
    section_slug    TEXT,
    metadata        JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_recent_activity_user ON recent_activity (user_id, created_at DESC);

-- ---------- practice_results (new) ----------
CREATE TABLE IF NOT EXISTS practice_results (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind        TEXT NOT NULL CHECK (kind IN ('emr', 'daily', 'interview', 'practice-set', 'question-bank')),
    item_id     TEXT NOT NULL,
    score       INT  NOT NULL CHECK (score >= 0),
    total       INT  NOT NULL CHECK (total >= 1 AND score <= total),
    detail      JSONB,            -- sub-scores only (numbers/booleans), never free text
    client_ref  TEXT,             -- optional idempotency key; NULLs never conflict
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_practice_results_user_created ON practice_results (user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_practice_results_user_ref ON practice_results (user_id, client_ref);

-- ---------- RLS ----------
ALTER TABLE lesson_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE recent_activity  ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_results ENABLE ROW LEVEL SECURITY;

-- practice_results: the signed-in user may READ their own rows (dashboard).
-- No INSERT/UPDATE/DELETE policy: only the service role (server) writes.
DROP POLICY IF EXISTS "own practice results: read" ON practice_results;
CREATE POLICY "own practice results: read" ON practice_results
    FOR SELECT TO authenticated
    USING ( (select auth.jwt()->>'sub') = user_id );

-- ---------- Privileges ----------
-- Raw-SQL tables get no default grants (see docs/grants-fix.sql).
REVOKE ALL ON TABLE practice_results FROM anon;
GRANT SELECT ON TABLE practice_results TO authenticated;
GRANT ALL    ON TABLE practice_results TO service_role;
GRANT ALL    ON TABLE lesson_progress  TO service_role;
GRANT ALL    ON TABLE recent_activity  TO service_role;

-- ---------- Check (read-only; run after the above) ----------
-- SELECT table_name FROM information_schema.tables
--  WHERE table_schema = 'public'
--    AND table_name IN ('lesson_progress', 'recent_activity', 'practice_results');
-- Expect 3 rows.
