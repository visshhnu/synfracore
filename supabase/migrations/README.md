# Database migrations

Production's public schema = `../schema/baseline.sql` + every file here whose
header says `-- status: applied YYYY-MM-DD`, in number order.
`npm run check:db-drift -- <schema-only dump of production>` proves it.
Full process: `docs/OPERATIONAL-GUIDE.md` §4, "Database schema: source of
truth and monthly drift check".

Rule: **no SQL Editor changes to production except running a reviewed
migration file from this folder.**

Conventions:
- Name: `NNNN_short_name.sql`, numbered from `0001`, never renumbered.
- One change per file, one transaction (`BEGIN; … COMMIT;`), safe to re-run.
- Header: what and why, then exactly one status line:
  `-- status: proposed` until the owner has run it on production, then
  `-- status: applied YYYY-MM-DD` (in the PR that records the next dump).
- Rollback: `rollback/NNNN_short_name.sql`, no status line (the drift check
  never applies it).
- A new table needs explicit GRANTs for whatever the server code does with
  it: production's default privileges give `service_role` only REFERENCES,
  TRIGGER, TRUNCATE and MAINTAIN on new tables (baseline).
- Test it on a scratch database built from the baseline before it is
  reviewed (`scripts/db/scratch-lib.sh`; example:
  `scripts/backup/drill/relink-cascade-test.sh`).
- Never edit `../schema/baseline.sql` or a migration already `applied`.

| # | File | Status |
|---|---|---|
| 0001 | `0001_relink_user_id_cascade.sql` — ON UPDATE CASCADE on every key to `users(id)`; one-statement `relink_user_id()` (`docs/relink-user-id-cascade.md`) | **applied 2026-12-16** |

Apply log:
- **0001, 2026-12-16 (owner):** exact file contents run in the Supabase SQL
  Editor; "Run without RLS" chosen for the private `synfra_migrations`
  backup tables. Verified after: 17 foreign keys to `users(id)`, 17
  `ON UPDATE CASCADE`, 7 `DEFERRABLE`. Pending: a fresh schema-only dump
  committed and `npm run check:db-drift` PASS against baseline + 0001
  (until then, the 2026-12-16 pre-0001 dump correctly FAILS with 18
  differences).
