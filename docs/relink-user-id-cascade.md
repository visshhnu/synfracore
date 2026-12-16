# relink_user_id() fix: ON UPDATE CASCADE — migration 0001 (APPLIED 2026-12-16)

Status: **applied to production on 2026-12-16 by the owner.** Written
2026-12-15 (E1 follow-up); re-based on production's real schema 2026-12-16
(`supabase/schema/baseline.sql`, from the owner's schema-only dump
`supabase/schema/prod-schema-2026-12-16.sql`).

**Apply record (2026-12-16, owner):**
- Ran the exact contents of `supabase/migrations/0001_relink_user_id_cascade.sql`
  in the Supabase SQL Editor. The editor warned that the new
  `synfra_migrations` backup tables have no RLS; "Run without RLS" was
  chosen — correct: that schema is private (not exposed by PostgREST,
  `anon`/`authenticated` revoked) and holds only the saved constraint
  definitions and function.
- Verified after: 17 foreign keys to `users(id)`, 17 `ON UPDATE CASCADE`,
  7 `DEFERRABLE` (step 3 check).
- 0001 header now reads `status: applied 2026-12-16`.
- Step 3.1 done 2026-12-16: dump `supabase/schema/prod-schema-2026-12-16b.sql`
  committed. `check:db-drift` against it does **not** pass: production's `relink_user_id(text,text)` body has no comment lines and
  CRLF line endings; 0001's body has two `--` comment lines and LF. The
  statements, `SET search_path` and grants are identical, so
  behaviour is the same (keys:
  17 cascading, 7 deferrable — match). So the step-3 "exact contents"
  above is not quite right: the editor run dropped the comments and
  added CR (needs verification of why). Options were: record
  production's body in a 0004, or re-create 0001's body via `psql -f`.
  Decided 2026-12-16: the latter, migration
  `supabase/migrations/0004_relink_user_id_exact_body.sql`, applied
  2026-12-16 with `psql -f`. Dump `supabase/schema/prod-schema-2026-12-16c.sql`:
  `check:db-drift` PASS, byte-identical. Step 3.1 is complete.
- **Still to do (owner):** 3.3 (logs / next kit) and 3.4.
- The rollback stays available
  (`supabase/migrations/rollback/0001_relink_user_id_cascade.sql`); it
  needs the `synfra_migrations` backup tables, so do not drop them.

Sections 1–5 below are the pre-apply analysis and runbook, kept as written
(the "Expected" values in step 1 describe production BEFORE 0001).

Files:
- `supabase/migrations/0001_relink_user_id_cascade.sql` — the migration
  (header line `-- status: proposed`).
- `supabase/migrations/rollback/0001_relink_user_id_cascade.sql` — the rollback.
- `scripts/backup/drill/relink-cascade-test.sh` — the test. It builds a
  throwaway Postgres 17 container from the baseline (production's schema
  and grants), takes no connection string and has no network.
- `npm run check:db-drift` — proves a production dump equals the baseline
  plus applied migrations (`docs/OPERATIONAL-GUIDE.md`, "Database schema:
  source of truth and monthly drift check").

## 1. The defect

`relink_user_id(old_id, new_id)` runs when a sign-in arrives with an
e-mail that already belongs to a `users` row under a **different** Clerk
id: an account deleted and re-created, a Clerk instance change, or an
e-mail change. It is called only from `lib/supabase/ensureUser.ts`, both
times through the service-role client (`createServiceRoleClient()` →
`.rpc("relink_user_id", { old_id, new_id })`, lines 95 and 167):
- `ensureUserRecord` → `tryRelinkByEmail` (dashboard, onboarding, admin,
  settings/social);
- `ensureUserRowExists` (`/api/ensure-user`, `/api/question-bank/start`,
  every progress write).

Production's state (baseline, dump of 2026-12-16):
- All **17** foreign keys to `users(id)` are `ON UPDATE NO ACTION`,
  `ON DELETE CASCADE`, with default names `<table>_user_id_fkey`.
- **7** are `DEFERRABLE INITIALLY DEFERRED`: `bookmarks`,
  `lesson_progress`, `paper_attempts`, `quiz_attempts`, `recent_activity`,
  `roadmap_progress`, `user_domain_preferences`.
- **10** are not deferrable: `certificates`, `challenge_submissions`,
  `practice_results`, `progress`, `scheduled_posts`, `social_connections`,
  `streaks`, `subscriptions`, `user_badges`, `xp_ledger`.
- The function updates `users`, then exactly those 7 tables. It is
  `plpgsql`, `SECURITY INVOKER`, no `search_path`; its body has CRLF line
  endings (pasted from Windows). EXECUTE: `service_role` only
  (`REVOKE ALL … FROM PUBLIC`, `GRANT ALL … TO service_role`).
- The repo's older `docs/relink-user-id-fix.sql` (3 deferrable keys,
  3-table body) is **not** what production runs; see
  `docs/db-drift-report-2026-12-16.md`.

Why it fails: the function's first statement is
`UPDATE users SET id = new_id`. For a learner with even one row in one of
the 10 not-deferrable tables, that `UPDATE` fails at once with SQLSTATE
**23503**, and the whole call rolls back. A learner with rows only in the
7 deferrable tables relinks fine (the function moves those rows before the
deferred check at commit). Reproduced in step 2 of the test.

What the learner sees:
- **Nothing is lost.** The old data stays under the old id.
- The learner is **stuck**: the new id has no `users` row, the dashboard
  shows the sync error, and new progress cannot be saved.

## 2. Is anyone affected? (report only)

### 2a. Workers logs — the last 7 days at most

Cloudflare keeps Workers Logs for **7 days**, and the Query Builder's
maximum time range is 7 days. Sources:
https://developers.cloudflare.com/workers/observability/logs/workers-logs/
(Limits: "Maximum log retention period | 7 days") and
https://developers.cloudflare.com/workers/observability/query-builder/
("Logs and traces are retained for seven days").

**A 30-day log search is not possible.** For anything older, use 2b.

`wrangler.jsonc` has no `observability` block. Cloudflare's page says
"You must add the observability setting for your Worker to write logs to
Workers Logs", so logs may be off, or on only through a dashboard setting
(needs verification — check step 1; listed in the drift report).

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
| Query 1 with another code (`42883` function missing, `42501` permission) | A different fault: the function or a grant is missing in production. |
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
- Each row is one learner. A learner with rows in any of the 10
  not-deferrable tables cannot be relinked by today's function.

The container name `synfracore-restore-db-1` is the one `restore.sh` creates
(compose project `synfracore-restore`).

## 3. The fix

`supabase/migrations/0001_relink_user_id_cascade.sql`, in one transaction:

1. Saves, before changing anything, the definition of every foreign key
   that references `public.users(id)` (`synfra_migrations.relink_fk_backup`)
   and the function exactly as it is, byte for byte, with its grants
   (`synfra_migrations.relink_fn_backup`). That schema is not exposed by
   PostgREST, `anon`/`authenticated` are revoked, and a public-schema dump
   does not include it.
2. Re-creates each of those foreign keys with **`ON UPDATE CASCADE`**. Name,
   columns, `ON DELETE CASCADE`, `MATCH` and `DEFERRABLE`/`INITIALLY` stay
   exactly as they are. The keys are found from the catalog, so a table
   added later is covered too.
3. Replaces `relink_user_id()` with one `UPDATE public.users SET id`
   (plus `SET search_path = public`). Postgres then moves every child row
   in every table atomically.
4. Restates the grants: EXECUTE for `service_role` only.
5. Aborts, and so changes nothing, if any foreign key to `users(id)` is
   still not cascading.

**`error_logs` is not updated.** The first version of this proposal (on
`main` until this change) also ran `UPDATE public.error_logs SET user_id`.
In production `service_role` has no UPDATE privilege on `error_logs`
(baseline: INSERT, SELECT, REFERENCES, TRIGGER, TRUNCATE, MAINTAIN), so
that statement failed **every** call with `permission denied for table
error_logs` (42501) — reproduced on the baseline on 2026-12-16. It would
have turned a rare failure into a total one. Old log rows keep the old id;
they are diagnostics only and have no foreign key.

Privileges — why the app's service-role RPC keeps working (tested on the
baseline's real grants, step 4):
- The function stays `SECURITY INVOKER`, so it runs as `service_role`,
  which has UPDATE on `users` (production: ALL) and EXECUTE on the function.
- The cascaded child updates are run by Postgres's referential-integrity
  triggers as the owner of each child table, so `service_role` needs no
  UPDATE on the child tables — it has none on `certificates`, `progress`,
  `xp_ledger` and seven others, and the relink still moves their rows.
- `anon` and `authenticated` get 42501 before and after.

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

Rule (docs/OPERATIONAL-GUIDE.md): no SQL Editor changes to production
except running a reviewed migration file from the repo. This is one.

### Step 0 — full backup first (mandatory)

Per the schedule in `docs/DISASTER-RECOVERY.md` §2, every production DB
migration is preceded by a **full** kit: no `--skip-*`, no `--no-clerk`.

```bash
cd ~/synfracore-build && git pull --ff-only
read -rs SUPABASE_DB_URL && export SUPABASE_DB_URL   # paste; not echoed
npm run backup:full -- --out ~/synfracore-backups/$(date +%F)-pre-relink-cascade \
  --clerk-csv "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"
```

- **Before going on, confirm the backup log shows:** the pre-check line
  `supported (PostgreSQL 15–17)`, the table and row counts, the decrypt
  check, and exit 0.
- Copy the kit and its `.sha256` to the external drive.
- Keep `SUPABASE_DB_URL` set for steps 1–3, then `unset` it.

### Step 1 — production must equal the baseline (read-only)

```bash
node scripts/backup/pg-env.mjs SUPABASE_DB_URL /tmp/pg.env    # URL never on a command line
docker run --rm --env-file /tmp/pg.env postgres:17-alpine \
  pg_dump --schema-only --schema=public --no-owner > supabase/schema/prod-schema-$(date +%F).sql
npm run check:db-drift -- supabase/schema/prod-schema-$(date +%F).sql
```

Expected: `check:db-drift: PASS`. That proves every table, key, grant and
function equals `supabase/schema/baseline.sql`, which means for this
migration:
- 17 foreign keys to `users(id)`, all `ON UPDATE NO ACTION`
  (`confupdtype` `a`) and `ON DELETE CASCADE` (`confdeltype` `c`), named
  `<table>_user_id_fkey`;
- 7 `DEFERRABLE INITIALLY DEFERRED` (`bookmarks`, `lesson_progress`,
  `paper_attempts`, `quiz_attempts`, `recent_activity`, `roadmap_progress`,
  `user_domain_preferences`), 10 not deferrable;
- the function: 7-table body (users + the 7 tables above), `plpgsql`,
  `SECURITY INVOKER`, no `search_path`;
- function grants `{postgres=X/postgres,service_role=X/postgres}`;
- `service_role` has UPDATE on `users`, none on `error_logs`.

Quick manual check of the same, if wanted:

```bash
docker run --rm -i --env-file /tmp/pg.env postgres:17-alpine psql -X -At <<'SQL'
SELECT conrelid::regclass, conname, confupdtype, confdeltype, condeferrable, condeferred
FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.users'::regclass ORDER BY 1;
SELECT proacl FROM pg_proc WHERE oid = 'public.relink_user_id(text,text)'::regprocedure;
SELECT pg_get_functiondef('public.relink_user_id(text,text)'::regprocedure);
SQL
```

**If check:db-drift fails, stop and report it.** Production has drifted
again and the test no longer describes it.

### Step 2 — apply, at a quiet time

Run the file from the repo, unchanged. Either paste the **whole** of
`supabase/migrations/0001_relink_user_id_cascade.sql` into the Supabase
**SQL Editor** and run it, or:

```bash
docker run --rm -i --env-file /tmp/pg.env -v "$PWD/supabase/migrations:/m:ro" postgres:17-alpine \
  psql -X -v ON_ERROR_STOP=1 -f /m/0001_relink_user_id_cascade.sql
```

- **On a lock timeout or any error:** nothing changed. Re-run later.
- **On a permission error on ALTER TABLE:** the role isn't the table owner
  (needs verification on Supabase). Run it from the SQL Editor, which uses
  `postgres`.

### Step 3 — verify, and record it in the repo

1. A new dump must now match the baseline **plus** 0001:
   ```bash
   docker run --rm --env-file /tmp/pg.env postgres:17-alpine \
     pg_dump --schema-only --schema=public --no-owner > supabase/schema/prod-schema-$(date +%F)-after-0001.sql
   npm run check:db-drift -- supabase/schema/prod-schema-$(date +%F)-after-0001.sql --with-proposed
   rm -f /tmp/pg.env; unset SUPABASE_DB_URL
   ```
   Expected: PASS. Without `--with-proposed` it must FAIL with exactly 18
   differences (17 keys + the function) — that is the migration.
2. In a PR: change 0001's header to `-- status: applied YYYY-MM-DD` and
   commit the after-0001 dump. From then on, `check:db-drift` without
   flags passes again.
3. Over the next days:
   - Workers logs (2a) should show **no new** `relink_user_id RPC failed`
     events;
   - re-running 2b on the next monthly kit should return 0 rows.
4. Run the CLAUDE.md post-deploy checks on production. Pay particular
   attention to the question-bank Start flow signed-in, which writes through
   `ensureUserRowExists`.

### Rollback

Run `supabase/migrations/rollback/0001_relink_user_id_cascade.sql` the same
way as step 2.

What it does:
- restores every saved constraint, and the previous function byte for byte
  (CRLF included) with its grants;
- drops its two backup tables, and `synfra_migrations` only if nothing else
  is left in it;
- aborts if anything does not match.

After a rollback, set 0001's header back to `status: proposed` (with a
dated note) in the same PR as the new dump; that dump then passes
`check:db-drift` against the baseline again. The test proves this byte for byte (step 8).

Data needs no rollback: relinks done under the new function moved every
child row with the user, so the data is consistent under either version.
The last resort is the step 0 kit.

## 5. Test plan (scratch Postgres 17 only)

```bash
bash scripts/backup/drill/relink-cascade-test.sh
```

How it runs:
- It starts its own `postgres:17-alpine` container with no network.
- It builds production's schema from `supabase/schema/baseline.sql` (+ any
  migration already `applied`), with `supabase-compat.sql` providing the
  Supabase roles. Real grants, real deferrable flags, real function body.
- It seeds one learner with **at least one row in every table that
  references `users(id)`, plus `error_logs`**, one learner with rows only
  in the 7 deferrable tables, and a control learner.
- It stops at the first failure and deletes the container on exit.

| Step | Check |
|---|---|
| 0 | The database is production's state: 17 keys, 7 `DEFERRABLE INITIALLY DEFERRED`, 7-table body with CRLF, `service_role` UPDATE on `users` but not on `error_logs`/`certificates`. |
| 1 | The full learner has rows in all 18 tables (17 key tables + `error_logs`). |
| 2 | Production's function, called as `service_role`: the full learner fails with 23503 (`certificates_user_id_fkey`) and nothing changes — the bug; the deferrable-only learner relinks. |
| 3 | The migration, run **twice**: 17 keys `ON UPDATE CASCADE`, each differing from its original only by that clause (7 still `INITIALLY DEFERRED`); originals saved; function grants unchanged (EXECUTE: `service_role` only). |
| 4 | `relink_user_id` as `service_role` **with production's grants** moves both learners: same counts under the new ids in all 17 tables, 0 left on the old ids, 0 orphans, control unchanged; `error_logs` stays on the old id; `anon` and `authenticated` get 42501. |
| 5 | Deleting a user still cascades to every child table. |
| 6 | Rollback restores all 17 constraints, the function byte for byte (CRLF) and its grant, drops `synfra_migrations`; the 23503 failure is back. |
| 7 | The migration applies cleanly again after a rollback. |
| 8 | On a second, empty database: `pg_dump` of the public schema after migration + rollback is byte-identical to the baseline, and the migration alone changes only the 17 keys and the function. |

Result on 2026-12-16 (Windows 11 / Git Bash, Docker 29.2.1, PostgreSQL
17.12): **ALL PASS**, about 28 s including two container databases.
Since 0001 is applied, the test builds the pre-0001 state explicitly
(`scratch_expected … before:0001`), so it keeps testing the migration
against what it was written for.

What the test can't prove:
- that production still equals the baseline on the day (runbook step 1,
  `check:db-drift`, proves it);
- the lock behaviour under live traffic;
- table ownership on Supabase (ALTER TABLE needs the owner; needs
  verification — see step 2).
