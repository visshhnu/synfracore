# Database drift report — production vs repo, 2026-12-16

Scope: production Supabase (Postgres 17.6) public schema, as dumped by the
owner on 2026-12-16 (`supabase/schema/prod-schema-2026-12-16.sql`,
`pg_dump 17.12 --schema-only --schema=public --no-owner`, no data), compared
with every SQL file in the repo that defines schema. Production was not
touched; everything below was measured on throwaway Postgres 17 containers.

Result: **154 differences** at catalog level — 65 "prod has, repo missing",
22 "repo has, prod missing", 67 "both, different". Most are grants. The
material ones are F1–F9 below. All of them are resolved in the repo by
making `supabase/schema/baseline.sql` production's exact schema (proved
byte-identical by `npm run check:db-drift`); none required a production
change. Decisions left to the owner are marked **Owner decision**.

## 1. Method

- **Production side:** the dump, loaded as-is into an empty Postgres 17
  after `scripts/backup/sql/supabase-compat.sql` (Supabase roles,
  `auth.jwt()`), with that file's own default privileges removed so only
  the dump decides grants. `CREATE SCHEMA public` became
  `CREATE SCHEMA IF NOT EXISTS public` (every database has it); nothing
  else was edited. The load is byte-exact (the CRLF bytes inside two
  function bodies survive).
- **Repo side:** the same platform prelude, then every SQL file in the repo
  that contains DDL, oldest first (the restore-drill order, plus the three
  files that list skipped):
  `docs/synfracore-schema.sql`, `docs/learner-platform-schema.sql`,
  `docs/question-bank-schema.sql`, `docs/pyq-bank-schema.sql`,
  `docs/extend-pyq-exam-paper-types.sql`, `docs/extend-pyq-exam-paper-types-2.sql`,
  `docs/social-integrations-schema.sql`, `docs/error-logs-schema.sql`,
  `docs/slug-aliases-schema.sql`, `docs/government-schemes-schema.sql`,
  `docs/add-numeric-answer-type.sql`, `docs/add-paper-time-limit.sql`,
  `docs/add-question-subject-marking.sql`, `docs/rls-policies.sql`,
  `docs/grants-fix.sql`, `docs/relink-user-id-fix.sql`,
  `supabase/sql/2026-12-g0-progress.sql`, `supabase/sql/2026-12-e1-kv-store.sql`.
  All loaded with no errors (only "already exists, skipping" notices).
  - Not loaded, on purpose: the data-only files (`docs/*_seed.sql`,
    `docs/quiz-questions-*.sql`, `docs/backfill-hal-subjects.sql` — no DDL;
    the BCHHC seed files are off-limits and were not opened or loaded);
    the relink cascade proposal (`docs/relink-user-id-cascade-*.sql`, a
    proposal, not a record — now migration 0001, §4).
- **Comparison:** `scripts/db/schema-catalog.sql` on both databases (one
  normalised line per table, column, constraint incl. `DEFERRABLE` /
  `INITIALLY`, index, policy, table grant, function, function grant, schema
  grant, default privilege, trigger, type), diffed by
  `scripts/db/catalog-diff.mjs`. Function bodies are compared by md5 with
  CR removed plus a `crlf` flag, so a line-ending-only difference is still
  reported, labelled as such.
- "Repo source" in §3 is the file that defines the object (or its grant)
  on the repo side.

Not visible in a public-schema dump, so not compared (owner to confirm,
§5): event triggers, the `auth` / `storage` / `extensions` schemas,
extensions, roles and role attributes, publications (Realtime), and every
Supabase dashboard setting.

## 2. Material findings

**F1 — `relink_user_id()` body: both, different.** Production updates
`users`, then 7 tables (`user_domain_preferences`, `lesson_progress`,
`roadmap_progress`, `bookmarks`, `quiz_attempts`, `recent_activity`,
`paper_attempts`). The repo (`docs/relink-user-id-fix.sql`) has 3. Both are
`plpgsql`, `SECURITY INVOKER`, no `search_path`; grants equal
(EXECUTE: `service_role` only). Production's body has CRLF line endings
(pasted from Windows into the SQL Editor). It was changed by hand.

**F2 — 4 foreign keys: both, different (deferrable flag).** `bookmarks`,
`lesson_progress`, `quiz_attempts`, `roadmap_progress` `*_user_id_fkey` are
`DEFERRABLE INITIALLY DEFERRED` in production, not deferrable in the repo.
The other 3 deferrable keys (`user_domain_preferences`, `recent_activity`,
`paper_attempts`) match `docs/relink-user-id-fix.sql:38-40`. So production
has 7 `INITIALLY DEFERRED` keys, the repo 3; none is `INITIALLY IMMEDIATE`.
Changed by hand together with F1. Migration 0001 is built on these 7
(§4).

**F3 — `slug_aliases`: repo has, prod missing** (table, 5 columns, 2
constraints, 2 indexes, 1 policy; `docs/slug-aliases-schema.sql`). No
application code reads it (searched `app/`, `lib/`, `components/`,
`scripts/`), but CLAUDE.md's slug-rename procedure step 2 inserts into it —
that INSERT would fail in production today. CLAUDE.md now says so.
**Owner decision:** create it via a reviewed migration before the next
slug rename, or drop the step. Not created here (this task records
production; it does not change it).

**F4 — `social_connections` Instagram columns: repo has, prod missing.**
`access_token`, `token_expires_at` and the widened CHECK
(`platform IN ('telegram', 'instagram')`) from
`docs/social-integrations-schema.sql:101-109` (2026-09-13 migration) are not
in production; production's CHECK is `platform = 'telegram'`.
`app/settings/social/instagram/callback/route.ts:59-60` writes both columns,
so connecting an Instagram account would fail in production (PostgREST
rejects unknown columns; the CHECK rejects the platform). Whether that
route is reachable in production depends on `INSTAGRAM_APP_ID` /
`INSTAGRAM_APP_SECRET` being set (needs verification). **Owner decision:**
apply as a migration, or treat Instagram as not launched.

**F5 — `kv_store`: repo has, prod missing — by design.**
`supabase/sql/2026-12-e1-kv-store.sql` is for the self-hosted target only
(E1); production uses Cloudflare KV. Not drift. It stays out of the
baseline; `restore.sh` applies it locally.

**F6 — `rls_auto_enable()`: prod has, repo missing.** An event-trigger
function (`SECURITY DEFINER`, `search_path = pg_catalog`) that enables RLS
on every new table in `public`. Nothing in the repo creates it. It looks
like Supabase's own helper for automatic RLS (needs verification); the
event trigger that calls it is outside a public-schema dump, so whether it
is active is unknown (§5). Now recorded in the baseline.

**F7 — table grants (105 of the 154 differences, incl. `kv_store`'s).**
- `anon` / `authenticated`: production grants **ALL** (SELECT, INSERT,
  UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN) on every table
  except `practice_results` (authenticated ALL, anon none). The repo grants
  SELECT, INSERT, UPDATE, DELETE on the tables in `docs/grants-fix.sql`
  and nothing on the 13 others (question bank, PYQ, error_logs,
  government_schemes, social tables). Row access is still governed by RLS
  (enabled on all 36 tables, identical 52 policies). TRUNCATE is not
  subject to RLS; PostgREST offers no TRUNCATE, so this is reachable only
  by SQL run as those roles (needs verification that nothing else exposes
  it). This matches Supabase's usual default privileges (needs
  verification); recorded as is.
- `service_role`: production grants ALL on 14 tables (incl. `users`,
  `lesson_progress`, `recent_activity`, `practice_results`, `paper_attempts`,
  the question-bank and PYQ tables, `government_schemes`), only SELECT
  (+ REFERENCES, TRIGGER, TRUNCATE, MAINTAIN) on 15, SELECT + UPDATE on 5
  (`bookmarks`, `quiz_attempts`, `roadmap_progress`, `scheduled_posts`,
  `user_domain_preferences`), and SELECT + INSERT on `error_logs` and
  `quiz_questions`. The repo grants it nothing on 20 tables (incl.
  `users`). `service_role` bypasses RLS, but not grants: server code using
  the service-role key can only do what this list allows.
  **`service_role` has no UPDATE on `error_logs`** — this is why the first
  relink proposal would have failed every call (§4).

**F8 — default privileges: prod has, repo missing (16) / both, different
(2).** Production: tables created by `postgres` get ALL for `anon` and
`authenticated` but only REFERENCES, TRIGGER, TRUNCATE, MAINTAIN for
`service_role`; functions and sequences created by `postgres` get nothing
extra. `supabase_admin`'s defaults (platform) grant ALL to all three roles.
The repo has only `docs/grants-fix.sql:58` (SELECT, INSERT, UPDATE, DELETE
to `anon`, `authenticated`). Consequence for future work: **a new table
gets no SELECT/INSERT/UPDATE/DELETE for `service_role` unless the migration
grants it** (written into `supabase/migrations/README.md`).

**F9 — whitespace and platform-only items.** `is_admin()`: same body, CRLF
in production, LF in the repo (both, different — line endings only).
`GRANT USAGE ON SCHEMA public TO postgres`: platform. Both kept exactly in
the baseline.

Everything else matched: all 36 production tables exist in the repo with
identical columns (types, NOT NULL, defaults), all other constraints and
all 84 production indexes are identical, all 52 policies are identical, and
RLS is on for every table on both sides.

## 3. Every difference (154)

Production = the 2026-12-16 dump. Repo = the files in §1 loaded in order. "—" = absent.

| Kind | prod has, repo missing | repo has, prod missing | both, different |
|---|---:|---:|---:|
| table | 0 | 2 | 0 |
| column | 0 | 11 | 0 |
| constraint | 0 | 3 | 5 |
| index | 0 | 4 | 0 |
| policy | 0 | 1 | 0 |
| grant | 46 | 1 | 58 |
| function | 1 | 0 | 2 |
| function_grant | 1 | 0 | 0 |
| schema_grant | 1 | 0 | 0 |
| default_acl | 16 | 0 | 2 |
| **total** | **65** | **22** | **67** |

### table (2)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 1 | `kv_store` | repo has, prod missing | — | rls=true force=false kind=r | supabase/sql/2026-12-e1-kv-store.sql |
| 2 | `slug_aliases` | repo has, prod missing | — | rls=true force=false kind=r | docs/slug-aliases-schema.sql |

### column (11)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 3 | `kv_store.expires_at` | repo has, prod missing | — | timestamp with time zone notnull=false default=- identity=- generated=- | supabase/sql/2026-12-e1-kv-store.sql |
| 4 | `kv_store.key` | repo has, prod missing | — | text notnull=true default=- identity=- generated=- | supabase/sql/2026-12-e1-kv-store.sql |
| 5 | `kv_store.updated_at` | repo has, prod missing | — | timestamp with time zone notnull=true default=now() identity=- generated=- | supabase/sql/2026-12-e1-kv-store.sql |
| 6 | `kv_store.value` | repo has, prod missing | — | text notnull=true default=- identity=- generated=- | supabase/sql/2026-12-e1-kv-store.sql |
| 7 | `slug_aliases.id` | repo has, prod missing | — | uuid notnull=true default=gen_random_uuid() identity=- generated=- | docs/slug-aliases-schema.sql |
| 8 | `slug_aliases.new_slug` | repo has, prod missing | — | text notnull=true default=- identity=- generated=- | docs/slug-aliases-schema.sql |
| 9 | `slug_aliases.old_slug` | repo has, prod missing | — | text notnull=true default=- identity=- generated=- | docs/slug-aliases-schema.sql |
| 10 | `slug_aliases.renamed_at` | repo has, prod missing | — | timestamp with time zone notnull=true default=now() identity=- generated=- | docs/slug-aliases-schema.sql |
| 11 | `slug_aliases.slug_type` | repo has, prod missing | — | text notnull=true default=- identity=- generated=- | docs/slug-aliases-schema.sql |
| 12 | `social_connections.access_token` | repo has, prod missing | — | text notnull=false default=- identity=- generated=- | docs/social-integrations-schema.sql |
| 13 | `social_connections.token_expires_at` | repo has, prod missing | — | timestamp with time zone notnull=false default=- identity=- generated=- | docs/social-integrations-schema.sql |

### constraint (8)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 14 | `kv_store.kv_store_pkey` | repo has, prod missing | — | p PRIMARY KEY (key) | supabase/sql/2026-12-e1-kv-store.sql |
| 15 | `slug_aliases.slug_aliases_pkey` | repo has, prod missing | — | p PRIMARY KEY (id) | docs/slug-aliases-schema.sql |
| 16 | `slug_aliases.slug_aliases_slug_type_old_slug_key` | repo has, prod missing | — | u UNIQUE (slug_type, old_slug) | docs/slug-aliases-schema.sql |
| 17 | `bookmarks.bookmarks_user_id_fkey` | both, different | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE | docs/learner-platform-schema.sql |
| 18 | `lesson_progress.lesson_progress_user_id_fkey` | both, different | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE | docs/learner-platform-schema.sql |
| 19 | `quiz_attempts.quiz_attempts_user_id_fkey` | both, different | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE | docs/learner-platform-schema.sql |
| 20 | `roadmap_progress.roadmap_progress_user_id_fkey` | both, different | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED | f FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE | docs/learner-platform-schema.sql |
| 21 | `social_connections.social_connections_platform_check` | both, different | c CHECK ((platform = 'telegram'::text)) | c CHECK ((platform = ANY (ARRAY['telegram'::text, 'instagram'::text]))) | docs/social-integrations-schema.sql |

### index (4)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 22 | `idx_kv_store_expires` | repo has, prod missing | — | CREATE INDEX idx_kv_store_expires ON public.kv_store USING btree (expires_at) WHERE (expires_at IS NOT NULL) | supabase/sql/2026-12-e1-kv-store.sql |
| 23 | `kv_store_pkey` | repo has, prod missing | — | CREATE UNIQUE INDEX kv_store_pkey ON public.kv_store USING btree (key) | supabase/sql/2026-12-e1-kv-store.sql |
| 24 | `slug_aliases_pkey` | repo has, prod missing | — | CREATE UNIQUE INDEX slug_aliases_pkey ON public.slug_aliases USING btree (id) | docs/slug-aliases-schema.sql |
| 25 | `slug_aliases_slug_type_old_slug_key` | repo has, prod missing | — | CREATE UNIQUE INDEX slug_aliases_slug_type_old_slug_key ON public.slug_aliases USING btree (slug_type, old_slug) | docs/slug-aliases-schema.sql |

### policy (1)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 26 | `slug_aliases.public reads slug aliases` | repo has, prod missing | — | cmd=r permissive=true roles=public using=true check=- | docs/slug-aliases-schema.sql |

### grant (105)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 27 | `academies.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 28 | `attempt_responses.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 29 | `attempt_responses.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 30 | `badges.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 31 | `bookmarks.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/learner-platform-schema.sql |
| 32 | `certificates.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 33 | `challenge_submissions.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 34 | `challenges.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 35 | `courses.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 36 | `error_logs.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 37 | `error_logs.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 38 | `government_schemes.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 39 | `government_schemes.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 40 | `lessons.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 41 | `modules.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 42 | `paper_attempts.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 43 | `paper_attempts.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 44 | `plans.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 45 | `progress.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 46 | `pyq_collections.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 47 | `pyq_collections.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 48 | `pyq_model_answers.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 49 | `pyq_model_answers.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 50 | `pyq_questions.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 51 | `pyq_questions.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 52 | `question_answers.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 53 | `question_answers.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 54 | `question_options.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 55 | `question_options.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 56 | `question_papers.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 57 | `question_papers.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 58 | `questions.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 59 | `questions.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 60 | `quiz_attempts.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/learner-platform-schema.sql |
| 61 | `quiz_questions.service_role` | prod has, repo missing | INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/learner-platform-schema.sql |
| 62 | `roadmap_progress.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/learner-platform-schema.sql |
| 63 | `scheduled_posts.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 64 | `scheduled_posts.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 65 | `social_connections.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 66 | `social_connections.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/grants-fix.sql:24-47 (+ default privileges) |
| 67 | `streaks.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 68 | `subscriptions.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 69 | `user_badges.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 70 | `user_domain_preferences.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/learner-platform-schema.sql |
| 71 | `users.service_role` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | docs/synfracore-schema.sql |
| 72 | `xp_ledger.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | — | docs/synfracore-schema.sql |
| 73 | `kv_store.service_role` | repo has, prod missing | — | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | supabase/sql/2026-12-e1-kv-store.sql |
| 74 | `academies.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 75 | `academies.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 76 | `attempt_responses.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 77 | `badges.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 78 | `badges.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 79 | `bookmarks.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 80 | `bookmarks.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 81 | `certificates.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 82 | `certificates.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 83 | `challenge_submissions.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 84 | `challenge_submissions.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 85 | `challenges.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 86 | `challenges.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 87 | `courses.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 88 | `courses.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 89 | `error_logs.service_role` | both, different | INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | INSERT,SELECT | docs/error-logs-schema.sql |
| 90 | `government_schemes.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/government-schemes-schema.sql |
| 91 | `lesson_progress.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 92 | `lesson_progress.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 93 | `lessons.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 94 | `lessons.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 95 | `modules.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 96 | `modules.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 97 | `paper_attempts.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 98 | `plans.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 99 | `plans.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 100 | `practice_results.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 101 | `progress.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 102 | `progress.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 103 | `pyq_collections.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/pyq-bank-schema.sql |
| 104 | `pyq_model_answers.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/pyq-bank-schema.sql |
| 105 | `pyq_questions.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/pyq-bank-schema.sql |
| 106 | `question_answers.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 107 | `question_options.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 108 | `question_papers.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 109 | `questions.service_role` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/question-bank-schema.sql |
| 110 | `quiz_attempts.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 111 | `quiz_attempts.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 112 | `quiz_questions.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 113 | `quiz_questions.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 114 | `recent_activity.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 115 | `recent_activity.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 116 | `roadmap_progress.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 117 | `roadmap_progress.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 118 | `scheduled_posts.service_role` | both, different | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | SELECT,UPDATE | docs/social-integrations-schema.sql |
| 119 | `social_connections.service_role` | both, different | MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE | SELECT | docs/social-integrations-schema.sql |
| 120 | `streaks.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 121 | `streaks.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 122 | `subscriptions.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 123 | `subscriptions.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 124 | `user_badges.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 125 | `user_badges.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 126 | `user_domain_preferences.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 127 | `user_domain_preferences.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 128 | `users.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 129 | `users.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 130 | `xp_ledger.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |
| 131 | `xp_ledger.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:24-47 (+ default privileges) |

### function (3)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 132 | `rls_auto_enable()` | prod has, repo missing | md5=6998ea6b4c2480f5d2e34b5dcf3f8d36 crlf=false | — | not in repo |
| 133 | `is_admin()` | both, different | md5=2746b4c99065fa5d63ab15abd8bea34f crlf=true | md5=2746b4c99065fa5d63ab15abd8bea34f crlf=false | docs/learner-platform-schema.sql:138 |
| 134 | `relink_user_id(text,text)` | both, different | md5=5baeb57486e80b5b95aedaa927c60a37 crlf=true | md5=8fe926aa0a70e61c04002d301bc0f57f crlf=true | docs/relink-user-id-fix.sql |

### function_grant (1)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 135 | `rls_auto_enable().PUBLIC` | prod has, repo missing | EXECUTE | — | not in repo |

### schema_grant (1)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 136 | `public.postgres` | prod has, repo missing | USAGE | — | platform (not in repo) |

### default_acl (18)

| # | Object | Category | Production | Repo (docs/ + supabase/sql/) | Repo source |
|---:|---|---|---|---|---|
| 137 | `postgres.S.postgres` | prod has, repo missing | SELECT,UPDATE,USAGE | — | platform (not in repo) |
| 138 | `postgres.f.postgres` | prod has, repo missing | EXECUTE | — | platform (not in repo) |
| 139 | `postgres.r.postgres` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | platform (not in repo) |
| 140 | `postgres.r.service_role` | prod has, repo missing | MAINTAIN,REFERENCES,TRIGGER,TRUNCATE | — | platform (not in repo) |
| 141 | `supabase_admin.S.anon` | prod has, repo missing | SELECT,UPDATE,USAGE | — | platform (not in repo) |
| 142 | `supabase_admin.S.authenticated` | prod has, repo missing | SELECT,UPDATE,USAGE | — | platform (not in repo) |
| 143 | `supabase_admin.S.postgres` | prod has, repo missing | SELECT,UPDATE,USAGE | — | platform (not in repo) |
| 144 | `supabase_admin.S.service_role` | prod has, repo missing | SELECT,UPDATE,USAGE | — | platform (not in repo) |
| 145 | `supabase_admin.f.anon` | prod has, repo missing | EXECUTE | — | platform (not in repo) |
| 146 | `supabase_admin.f.authenticated` | prod has, repo missing | EXECUTE | — | platform (not in repo) |
| 147 | `supabase_admin.f.postgres` | prod has, repo missing | EXECUTE | — | platform (not in repo) |
| 148 | `supabase_admin.f.service_role` | prod has, repo missing | EXECUTE | — | platform (not in repo) |
| 149 | `supabase_admin.r.anon` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | platform (not in repo) |
| 150 | `supabase_admin.r.authenticated` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | platform (not in repo) |
| 151 | `supabase_admin.r.postgres` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | platform (not in repo) |
| 152 | `supabase_admin.r.service_role` | prod has, repo missing | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | — | platform (not in repo) |
| 153 | `postgres.r.anon` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:58 |
| 154 | `postgres.r.authenticated` | both, different | DELETE,INSERT,MAINTAIN,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE | DELETE,INSERT,SELECT,UPDATE | docs/grants-fix.sql:58 |

## 4. What this branch changes (repo only; production untouched)

- `supabase/schema/prod-schema-2026-12-16.sql` — the recorded production
  dump, committed byte-for-byte (`.gitattributes` `-text`). Checked before
  committing: 0 `COPY`, 0 `INSERT`, 0 `setval`, no connection string, key,
  token, e-mail address, URL or IP; one schema (`public`).
- `supabase/schema/baseline.sql` — the dump made into an ordered,
  idempotent build-from-empty file (guard + one transaction + REVOKEs so
  existing default privileges cannot add grants). Proved: `check:db-drift`
  against the 2026-12-16 dump → PASS, `pg_dump` output byte-identical
  (2,636 lines), catalog 705 = 705 objects.
- `supabase/migrations/` — numbered migrations from now on.
  `0001_relink_user_id_cascade.sql` (status: proposed) replaces the
  `docs/relink-user-id-cascade-*.sql` proposal, rebuilt on production's
  real state:
  - the `UPDATE public.error_logs` line is removed — under production's
    grants it raised `permission denied for table error_logs` (42501) on
    **every** call, reproduced on the baseline;
  - tested by `scripts/backup/drill/relink-cascade-test.sh` on a scratch
    database built from the baseline (7 `INITIALLY DEFERRED` keys, 7-table
    body, real grants): ALL PASS, 8 steps, including the app's
    service-role RPC under production's table grants, `anon` /
    `authenticated` 42501, rollback byte-exact (CRLF included), and a
    schema round trip (migration + rollback = baseline, byte for byte).
- `npm run check:db-drift` (`scripts/db/`), the monthly owner step and the
  no-SQL-Editor rule: `docs/OPERATIONAL-GUIDE.md` §4 and §5.
- The E1 restore drill's fake production (`drill-source.sh`) is now built
  from the baseline (36 tables, = production) instead of the `docs/` files.
- The `docs/*.sql` schema files are kept unchanged, as history.

## 5. Non-database drift — for the owner to confirm

Things set outside the repo (dashboards) that the repo cannot see. Each
needs a look by the owner; nothing here was checked against a live
dashboard (no credentials, by design). Cloudflare quotes are from
https://developers.cloudflare.com/workers/wrangler/configuration/,
https://developers.cloudflare.com/workers/wrangler/commands/workers/ and
https://developers.cloudflare.com/workers/observability/logs/workers-logs/
(read 2026-12-16).

| # | Item | Repo says | Why it may differ | How to confirm |
|---:|---|---|---|---|
| N1 | Worker plain-text vars | `wrangler.jsonc` `vars`: 7 `NEXT_PUBLIC_*` + `AI_ASSISTANT_ENABLED`; no `keep_vars` | Docs: "If you change your environment variables in the Cloudflare dashboard, Wrangler will override them the next time you deploy"; for `versions upload`: "Wrangler will delete all vars before setting those found in the Wrangler configuration." A dashboard-only var lives only until the next deploy. | Dashboard → synfracore → Settings → Variables: plain vars must equal `wrangler.jsonc`. |
| N2 | Worker secrets | Not in repo, by design. Code reads: `CLERK_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `RESEND_API_KEY`, `DIGEST_SECRET`, `TELEGRAM_BOT_TOKEN`, `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `CERT_ID_SECRET` | Secrets are set by hand; "Secrets are never deleted by a deployment". The E1 names (`CRON_SECRET`, `KV_BACKEND`, `AI_BACKEND`, `AI_OPENAI_*`, `SUPABASE_INTERNAL_URL`, `OFFLINE_MODE`) must not be set on Cloudflare (ignored there anyway). | `npx wrangler secret list` (names only) — compare with this list; report extras or gaps. |
| N3 | Cron trigger | `triggers.crons: ["*/2 * * * *"]` (Telegram dispatch) | Deploys use `wrangler versions upload` + `versions deploy`. The docs describe `wrangler triggers deploy` as the step that "Apply[s] changes to triggers (Routes or domains and Cron Triggers) when using `wrangler versions upload`"; whether `versions deploy` applies crons is not stated (needs verification). | Dashboard → synfracore → Settings → Triggers → Cron: exactly `*/2 * * * *`. |
| N4 | Routes / custom domains | None in `wrangler.jsonc` | The production domain is attached in the dashboard. Docs: dashboard routes are overridden on deploy when config sets routes; with no route keys the behaviour is not stated. | Dashboard → Settings → Domains & Routes: list them. **Owner decision:** add to `wrangler.jsonc` (reviewed) or record here as dashboard-owned. |
| N5 | `workers.dev` subdomain | Not set (`workers_dev` absent) | May be enabled, exposing a second hostname (needs verification). | Same page: workers.dev on/off. |
| N6 | Workers Logs / observability | No `observability` block | Docs: "You must add the observability setting for your Worker to write logs to Workers Logs." If logs are on, that was set in the dashboard. | Dashboard → Observability: logs on? If yes, add `observability` to `wrangler.jsonc` (reviewed change). |
| N7 | Bindings | `BLOG_KV` (one namespace id), `AI`, `ASSETS` | Bindings added in the dashboard would be outside the repo. | Dashboard → Settings → Bindings: exactly these three. |
| N8 | Git-connected builds (Workers Builds) | CI (`.github/workflows/ci.yml`) validates only; deploys are manual (`docs/OPERATIONAL-GUIDE.md` §2) | A connected repo would build/deploy outside the documented process. | Dashboard → Settings → Build: not connected. |
| N9 | Event trigger for `rls_auto_enable()` | Not in repo (function only, §2 F6) | Created by Supabase or by hand. | SQL Editor, read-only: `SELECT evtname, evtevent, evtenabled, evtfoid::regproc FROM pg_event_trigger;` |
| N10 | Supabase project settings | CLAUDE.md: Third-Party Auth → Clerk; RLS via `auth.jwt()->>'sub'` | Dashboard-only: Third-Party Auth provider, Data API exposed schemas, network restrictions, SSL enforcement, backups/PITR, API keys (legacy-key open item). | Supabase dashboard; note values in OPERATIONAL-GUIDE §1. |
| N11 | Supabase extensions, roles | `supabase-compat.sql` assumes pgcrypto, uuid-ossp in `extensions` | Not in a public-schema dump. | SQL Editor, read-only: `SELECT extname, extversion FROM pg_extension ORDER BY 1;` |
| N12 | Clerk | Webhook to `/api/webhooks/clerk`; Supabase integration on | Dashboard-only: webhook URL and events, allowed origins, session-token settings for Supabase. | Clerk dashboard → Webhooks / Integrations. |
| N13 | Cloudflare zone | — | DNS records, redirect/cache rules, WAF/security settings are dashboard-only. | Export DNS records; list rules. |
| N14 | Resend | `RESEND_API_KEY` only | Sending-domain DNS verification is dashboard + DNS. | Resend → Domains: verified. |
| N15 | GitHub | — | Branch protection on `main`, Actions secrets/variables, default branch. | Repo → Settings. |
| N16 | `.env.example` | Lists 18 names | Missing the E1 / self-host names the code reads (`CRON_SECRET`, `KV_BACKEND`, `AI_BACKEND`, `AI_OPENAI_*`, `SUPABASE_INTERNAL_URL`, `OFFLINE_MODE`, `NEXT_PUBLIC_OFFLINE_*`); those are documented in `docs/DISASTER-RECOVERY.md` instead. Repo-internal doc gap, not production drift. | — (deferred) |

## 6. Open decisions for the owner

**Follow-up (2026-12-16, after this report):** 0001 applied by the owner.
Approved on review, not run: 0002 (`slug_aliases`, decision 1), 0003
(revoke TRUNCATE / TRIGGER / REFERENCES and, on PostgreSQL 17+, MAINTAIN
from anon/authenticated, decision 3; MAINTAIN added on review). Decision 2:
Instagram is now "not configured" in code until a migration adding its
columns is applied (`lib/social/instagram.ts`,
`INSTAGRAM_DB_COLUMNS_APPLIED`). The service_role GRANT rule (F8) is
enforced by `npm run check:migrations`.

**Follow-up 2 (2026-12-16):** 0002 and 0003 applied by the owner. New
dump `supabase/schema/prod-schema-2026-12-16b.sql`: `check:db-drift`
FAILS with one difference — production's `relink_user_id(text,text)` body has no comment lines and
CRLF line endings; 0001's body has two `--` comment lines and LF. The
statements, `SET search_path` and grants are identical, so
behaviour is the same. All other
findings this report lists as fixed by 0001-0003 match the repo. Owner
decision: proposed migration 0004 re-creates 0001's exact body, run with
`psql -f`.

**Follow-up 3 (2026-12-16): closed.** 0004 applied by the owner with
`psql -f`. Dump `supabase/schema/prod-schema-2026-12-16c.sql`:
`check:db-drift` (applied migrations only) PASS — 719/719 objects, 0
differences, byte-identical. The relink_user_id difference is closed;
production equals `baseline.sql` + migrations 0001-0004.


1. F3 `slug_aliases`: create by migration, or drop CLAUDE.md step 2.
2. F4 Instagram columns: apply by migration, or record Instagram as not
   launched.
3. F7 / F8 grants: keep production's grants as recorded (the baseline does),
   or tighten them (`anon` TRUNCATE etc.) by a reviewed migration.
4. Migration 0001: approve and run per `docs/relink-user-id-cascade.md`.
5. §5 N1–N15: confirm each, and say which should move into `wrangler.jsonc`.
6. Whether content seed files (data) stay outside the "migrations only"
   rule (`docs/OPERATIONAL-GUIDE.md` §4 assumes they do).
