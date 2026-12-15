# relink_user_id() fix: ON UPDATE CASCADE (proposal, not run)

Status: **proposed, not applied to production.** Nothing in this document
has been run against Supabase. Written 2026-12-15 (E1 follow-up).

Files:
- `docs/relink-user-id-cascade-migration.sql` — the migration.
- `docs/relink-user-id-cascade-rollback.sql` — the rollback.
- `scripts/backup/drill/relink-cascade-test.sh` — the test. It runs on a
  throwaway Postgres 17 container only, and takes no connection string.

## 1. The defect

`relink_user_id(old_id, new_id)` (`docs/relink-user-id-fix.sql`) runs when
a sign-in arrives with an e-mail that already belongs to a `users` row under
a **different** Clerk id. That happens when an account is deleted and
re-created, on a Clerk instance change, or on an e-mail change. The function
is called from `lib/supabase/ensureUser.ts`:
- `ensureUserRecord` → `tryRelinkByEmail` (dashboard, onboarding, admin,
  settings/social);
- `ensureUserRowExists` (`/api/ensure-user`, `/api/question-bank/start`,
  every progress write).

What the function does, and why it fails:
- It first runs `UPDATE users SET id = new_id`.
- All **17** foreign keys to `users(id)` are `ON UPDATE NO ACTION`.
- Only 3 of them are `DEFERRABLE`: `user_domain_preferences`,
  `recent_activity` and `paper_attempts`.
- So for a learner with even one row in any of the other 14 tables, the
  `UPDATE` fails with SQLSTATE **23503**, and the whole call rolls back.
  The other 14 are `progress`, `lesson_progress`, `practice_results`,
  `bookmarks`, `quiz_attempts`, `certificates`, `xp_ledger`, `streaks`,
  `challenge_submissions`, `user_badges`, `subscriptions`,
  `roadmap_progress`, `social_connections` and `scheduled_posts`.

What the learner sees:
- **Nothing is lost.** The old data stays under the old id.
- The learner is **stuck**:
  - the new id has no `users` row;
  - the dashboard shows the sync error;
  - new progress cannot be saved.
- Reproduced in step 2 of the test.

## 2. Is anyone affected? (report only)

### 2a. Workers logs — the last 7 days at most

Cloudflare keeps Workers Logs for **7 days**, and the Query Builder's
maximum time range is 7 days. Sources:
https://developers.cloudflare.com/workers/observability/logs/workers-logs/
(Limits: "Maximum log retention period | 7 days") and
https://developers.cloudflare.com/workers/observability/query-builder/
("Logs and traces are retained for seven days").

**A 30-day log search is not possible.** For anything older, use 2b.

`wrangler.jsonc` has no `observability` block. Cloudflare says Workers
created recently have it on by default, but an existing Worker without the
setting may not be writing logs at all (needs verification — check step 1).

1. Cloudflare dashboard → **Workers & Pages** → **synfracore** →
   **Observability**.
   - If there are no events at all, or it asks you to enable logs, nothing
     was stored. Go to 2b.
2. Open the **Query Builder** (Observability page) and set the time range
   to the **last 7 days**.
3. Query 1: filter `$metadata.message` **includes**
   `relink_user_id RPC failed`, or type the same text in the **Search** box.
   This one string matches both callers:
   - `relink_user_id RPC failed:` (dashboard path);
   - `ensureUserRowExists: relink_user_id RPC failed:` (progress path).
4. Query 2: same, with `ensureUserRecord failed`.
5. Query 3: same, with `tryRelinkByEmail threw`.

How to read the results:

| What you see | Meaning |
|---|---|
| Logs enabled, 0 events in all three queries | No learner hit this in the last 7 days. Says nothing about older. |
| Query 1 events whose error has `code: "23503"` and `… violates foreign key constraint "<table>_user_id_fkey" on table "<table>"` | **A stuck learner.** The error's `details` reads `Key (id)=(user_…) is still referenced from table …`: that is the learner's **old** id. Every page view logs it again, so count **distinct old ids**, not events. |
| Query 2 event with `code: "23505"` / `users_email_key`, right after a query 1 event | The same learner's dashboard showing the sync error. Not a second learner. |
| Query 1 with another code (`42883` function missing, `42501` permission) | A different fault: the function or its grant is missing in production. |
| Query 2 with codes other than 23505 | Unrelated to relink; investigate separately. |

How the error object (the second `console.error` argument) is shown in the
Query Builder event view needs verification on the first real look.

### 2b. Backup-based check — any age, no logs needed

This shows every learner whose current Clerk id no longer matches their
data. It covers everyone stuck now, and everyone who will be stuck on their
next sign-in.
- **When:** after the first real backup.
- **Where:** against the **restored local copy** (Chapter A of
  `docs/DISASTER-RECOVERY.md`), never production. The Clerk CSV contains
  password digests and stays on the local machine.

```bash
cd ~/synfracore-restore/synfracore
# id + e-mail only (no password digests); columns: new_id,email
node scripts/backup/build-user-map.mjs ../kit/clerk/users.csv > /tmp/clerk-ids.csv
docker cp /tmp/clerk-ids.csv synfracore-restore-db-1:/tmp/clerk-ids.csv
docker exec -i synfracore-restore-db-1 psql -X -U postgres -d synfracore -v ON_ERROR_STOP=1 <<'SQL'
CREATE TEMP TABLE clerk(new_id text, email text);
\copy clerk FROM '/tmp/clerk-ids.csv' CSV HEADER
-- Learners whose Clerk id differs from their data's id (stuck, or will be at next sign-in)
SELECT c.new_id AS clerk_id, u.id AS data_id, u.email,
       (SELECT count(*) FROM lesson_progress lp WHERE lp.user_id = u.id) AS lessons
FROM clerk c JOIN users u ON lower(u.email) = lower(c.email)
WHERE u.id <> c.new_id
ORDER BY lessons DESC;
SQL
docker exec synfracore-restore-db-1 rm /tmp/clerk-ids.csv; rm /tmp/clerk-ids.csv
```

Reading:
- 0 rows = nobody is affected.
- Each row is one learner. `lessons > 0` means the current function cannot
  relink them.

The container name `synfracore-restore-db-1` is the one `restore.sh` creates
(compose project `synfracore-restore`).

## 3. The fix

`docs/relink-user-id-cascade-migration.sql`, in one transaction:

1. Saves the current definition of every foreign key that references
   `public.users(id)` in `synfra_migrations.relink_fk_backup`. That schema
   is not exposed by PostgREST, and `anon`/`authenticated` are revoked.
2. Re-creates each of those foreign keys with **`ON UPDATE CASCADE`**. The
   columns, `ON DELETE CASCADE`, `MATCH` and `DEFERRABLE`/`INITIALLY` stay
   exactly as they are. The keys are found from the catalog, so a table
   added later is covered too.
3. Replaces `relink_user_id()` with one `UPDATE users SET id`. Postgres then
   moves every child row in every table atomically. `error_logs.user_id`
   (no foreign key; diagnostic only) is updated explicitly. Grants stay
   `service_role` only.
4. Aborts, and so changes nothing, if any foreign key to `users(id)` is
   still not cascading.

Operational properties:
- `lock_timeout` is 5 s: if a table is busy, the migration stops instead of
  queueing behind live traffic.
- Re-running is a no-op.
- Each child table is locked (ACCESS EXCLUSIVE) and re-validated until
  COMMIT. That is seconds on current sizes.
- **Stuck learners heal by themselves.** At their next visit,
  `ensureUser` calls `relink_user_id` again, and it now succeeds. No
  per-user SQL is needed.

## 4. Runbook (owner, when approved)

### Step 0 — full backup first (mandatory)

Per the schedule in `docs/DISASTER-RECOVERY.md` §2, every production DB
migration is preceded by a **full** kit: no `--skip-*`, no `--no-clerk`.

```bash
cd ~/synfracore-build && git pull --ff-only
read -rs SUPABASE_DB_URL && export SUPABASE_DB_URL
npm run backup:full -- --out ~/synfracore-backups/$(date +%F)-pre-relink-cascade \
  --clerk-csv "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"
```

- **Before going on, confirm the backup log shows:** the pre-check line
  `supported (PostgreSQL 15–17)`, the table and row counts, the decrypt
  check, and exit 0.
- Copy the kit and its `.sha256` to the external drive.
- Keep `SUPABASE_DB_URL` set for step 1, then `unset` it.

### Step 1 — record the before state (read-only)

```bash
docker run --rm -i postgres:17-alpine psql "$SUPABASE_DB_URL" -X -At <<'SQL'
SELECT conrelid::regclass, conname, confupdtype, confdeltype, condeferrable
FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass ORDER BY 1;
SELECT pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure);
SQL
```

Expected:
- 17 rows, all `a` (NO ACTION) on update and `c` on delete;
- 3 of them deferrable;
- the function body from `docs/relink-user-id-fix.sql`.

**If production differs from this, stop and report it.** The test was run
against the repo schema, not the live one.

### Step 2 — apply, at a quiet time

Either paste `docs/relink-user-id-cascade-migration.sql` into the Supabase
**SQL Editor** and run it, or:

```bash
docker run --rm -i -v "$PWD/docs:/d:ro" postgres:17-alpine \
  psql "$SUPABASE_DB_URL" -X -v ON_ERROR_STOP=1 -f /d/relink-user-id-cascade-migration.sql
```

- **On a lock timeout or any error:** nothing changed. Re-run later.
- **On a permission error on ALTER TABLE:** the role isn't the table owner
  (needs verification on Supabase). Run it from the SQL Editor, which uses
  `postgres`.

### Step 3 — verify

1. Re-run the step 1 queries:
   - every row now shows `c` on update; delete actions and deferrable flags
     are unchanged;
   - the function is the new one-statement body.
2. Over the next days:
   - Workers logs (2a) should show **no new** `relink_user_id RPC failed`
     events;
   - re-running 2b on the next monthly kit should return 0 rows.
3. Run the CLAUDE.md post-deploy checks on production. Pay particular
   attention to the question-bank Start flow signed-in, which writes through
   `ensureUserRowExists`.

### Rollback

Run `docs/relink-user-id-cascade-rollback.sql` the same way as step 2.

What it does:
- restores every saved constraint and the previous function word for word;
- drops `synfra_migrations`;
- aborts if anything does not match.

Data needs no rollback: relinks done under the new function moved every
child row with the user, so the data is consistent under either version.
The last resort is the step 0 kit.

## 5. Test plan (scratch Postgres 17 only)

```bash
bash scripts/backup/drill/relink-cascade-test.sh
```

How it runs:
- It creates `postgres:17-alpine` as container `e1-relink-test`.
- It applies `supabase-compat.sql` and the same schema files as the restore
  drill, which include today's `relink_user_id`.
- It seeds one learner with **at least one row in every table that
  references `users(id)`, plus `error_logs`**, and a control learner.
- It checks each step below, stops at the first failure, and deletes the
  container on exit.

| Step | Check |
|---|---|
| 1 | The seeded learner has rows in all 18 tables (17 FK tables + `error_logs`). |
| 2 | Today's `relink_user_id`, called as `service_role`, fails with 23503 and changes nothing. This is the bug. |
| 3 | The migration, run **twice**, leaves 17 FKs `ON UPDATE CASCADE`. Each constraint differs from its original only by `ON UPDATE CASCADE`. The saved originals equal the real originals. |
| 4 | `relink_user_id` as `service_role` moves the learner. Every table has the same count under the new id, 0 rows remain on the old id, and there are 0 orphans anywhere. The control learner is unchanged. |
| 5 | Deleting a user still cascades to every child table. |
| 6 | Rollback restores all 17 constraints and the function word for word (line endings normalised), drops `synfra_migrations`, and the 23503 failure is back. |
| 7 | The migration applies cleanly again after a rollback. |

Result on 2026-12-15 (WSL2, Docker Desktop 29.2.1, PostgreSQL 17.12):
**ALL PASS**. The SQL ran in about 1.0 s, about 11 s including the
container start.

What the test can't prove:
- that production's constraints and function match the repo schema (step 1
  of the runbook checks this);
- the lock behaviour under live traffic.
