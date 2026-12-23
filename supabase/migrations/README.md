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
- **service_role GRANT rule** (enforced by `npm run check:migrations`, which
  runs inside `test:backup` in predeploy): every table a migration creates
  in `public` must, in the same file, `ENABLE ROW LEVEL SECURITY` and name
  `service_role` in an explicit `GRANT … TO … service_role` (or an explicit
  `REVOKE … FROM … service_role` if it must have nothing). Production's
  default privileges give `service_role` only REFERENCES, TRIGGER, TRUNCATE
  and MAINTAIN on new tables (baseline), so without a grant the server code
  gets 42501. The same check enforces numbering, one status line, and a
  rollback per migration.
- Test it before review: `bash scripts/db/test-migrations.sh [NNNN …]`
  (Docker, scratch only; default = every `proposed` migration). It builds
  the state the migration was written against (baseline + migrations
  below it), applies it twice, runs `scripts/db/migration-checks/NNNN.pre.sql`
  / `.post.sql` if present, rolls back and requires the public schema to be
  byte-identical to before, re-applies, and finally applies everything in
  order. Optional hooks: `NNNN.before-dump` (a repo path to a dump the
  pre-migration and rolled-back states must equal byte for byte) and
  `NNNN.after-matches-repo` (after the migration, the schema must equal
  baseline + the migrations below NNNN). 0004 uses both: its pre hook puts
  production's CRLF body in place, so the test starts from the
  2026-12-16b dump exactly.
- Data migrations: a schema dump can't show that rows came back, so add
  `NNNN.rollback-check.sql` (run right after the rollback; RAISE = fail)
  and seed the rows the migration expects in `NNNN.pre.sql`. 0005 and 0006 do.
- `verify/NNNN_short_name.sql`: an optional read-only check for the owner
  (`BEGIN READ ONLY; … ROLLBACK;`), run with the same `psql -f` command
  before and after applying.
- Never edit `../schema/baseline.sql` or a migration already `applied`.

| # | File | Status |
|---|---|---|
| 0001 | `0001_relink_user_id_cascade.sql` — ON UPDATE CASCADE on every key to `users(id)`; one-statement `relink_user_id()` (`docs/relink-user-id-cascade.md`) | **applied 2026-12-16** |
| 0002 | `0002_slug_aliases.sql` — creates `slug_aliases` (drift report F3) so CLAUDE.md's slug-rename step 2 works; SELECT only for anon/authenticated/service_role; seeds infrastructure → devops | **applied 2026-12-16** |
| 0003 | `0003_revoke_anon_authenticated_ddl_privileges.sql` — revokes TRUNCATE, TRIGGER, REFERENCES and (PostgreSQL 17+) MAINTAIN from anon/authenticated on every public table and in the postgres default privileges (drift report F7/F8); everything else unchanged | **applied 2026-12-16** |
| 0004 | `0004_relink_user_id_exact_body.sql` — re-creates `relink_user_id()` with 0001's exact body (production stored it without the comments and with CRLF via the SQL Editor); EXECUTE service_role only, checked. Rollback restores production's CRLF body (stored `-text`) | **applied 2026-12-16** (`psql -f`) |
| 0005 | `0005_fix_loki_quiz_questions.sql` — data only: corrects the 6 Promtail-era devops/loki rows in `quiz_questions` (seed lines 35, 37, 39, 42, 47, 48) in place, same ids; full rows saved to `synfra_migrations.quiz_0005_backup` first; aborts unless all 6 are exactly the old text (or all already the new text). Rollback restores every column from the backup, then drops it. Check: `verify/0005_fix_loki_quiz_questions.sql` | **applied 2026-12-22** (`psql -f`) |
| 0006 | `0006_fix_k8s_openshift_quiz_questions.sql` — data only: corrects 6 devops quiz rows flagged by the LESSON4 scan (openshift-python-shell lines 47, 48, 68, 76; docker-kubernetes line 43; terraform-ansible-helm line 83) in place, same ids; full rows saved to `synfra_migrations.quiz_0006_backup` first; aborts unless all 6 are exactly the old text (or all already the new text). Rollback restores every column from the backup (refusing a row edited since), then drops it. Check: `verify/0006_fix_k8s_openshift_quiz_questions.sql` | **applied 2026-12-23** (`psql -f`) |
| 0007 | `0007_fix_cloud_lambda_quiz_question.sql` — data only: corrects 1 cloud quiz row (cloud-strategy-foundations-security line 34, whose correct option said Lambda stops "around 15 minutes") in place, same id; `question` and `options` change (the stem is reworded so it agrees with the corrected answer; owner Lambda wording, LESSON8 follow-up 2); aborts if another row already holds the new question (UNIQUE key); full row saved to `synfra_migrations.quiz_0007_backup` first; aborts unless the row is exactly the old text (or already the new text). No question-bank table is touched. Rollback restores every column from the backup (refusing a row edited since), then drops it. Check: `verify/0007_fix_cloud_lambda_quiz_question.sql` | **applied 2026-12-23** (`psql -f`) |

How to apply a proposed migration (owner): full backup first
(`npm run backup:full`), `check:db-drift` PASS on a fresh dump, run the
exact file with `psql -f` (exact command: `docs/OPERATIONAL-GUIDE.md` §4,
"Running a migration with psql -f"; not the SQL Editor — see the 0001 note
below), take a new dump,
`check:db-drift -- <dump> --with-proposed` PASS, then a PR that marks it
`status: applied YYYY-MM-DD`, commits the dump and adds an apply-log line.
The SQL Editor's "no RLS" warning for `synfra_migrations.*` backup tables
is expected: that schema is private; choose "Run without RLS".

Apply log:
- **0001, 2026-12-16 (owner):** exact file contents run in the Supabase SQL
  Editor; "Run without RLS" chosen for the private `synfra_migrations`
  backup tables. Verified after: 17 foreign keys to `users(id)`, 17
  `ON UPDATE CASCADE`, 7 `DEFERRABLE`. Pending: a fresh schema-only dump
  committed and `npm run check:db-drift` PASS against baseline + 0001
  (until then, the 2026-12-16 pre-0001 dump correctly FAILS with 18
  differences).
  **Correction (2026-12-16b dump):** what ran was not byte-for-byte this
  file: production's `relink_user_id(text,text)` body has no comment lines and
  CRLF line endings; 0001's body has two `--` comment lines and LF. The
  statements, `SET search_path` and grants are identical, so
  behaviour is the same. This is the one remaining `check:db-drift`
  difference. Owner decision 2026-12-16: re-create 0001's body (option b)
  with migration 0004, run via `psql -f`; closed by 0004 (below). 0001
  itself is not edited.
- **0002, 2026-12-16 (owner, from main be30455):** verified after:
  `slug_aliases` has 1 row (academy infrastructure → devops).
- **0003, 2026-12-16 (owner, from main be30455):** verified after: 292
  grants saved in `synfra_migrations.grants_0003_backup` (284 table
  grants: anon 35 tables × 4, authenticated 36 × 4; + 8 default-privilege
  rows — same count as the scratch test), anon TRUNCATE false, anon SELECT
  true, authenticated UPDATE true.
- **Dump after 0001-0003:** `../schema/prod-schema-2026-12-16b.sql`.
  `check:db-drift` against it: FAIL, 1 difference (the 0001 function
  body above); 0002 and 0003 match the repo exactly.
- **0004, 2026-12-16 (owner, from main fce2cb2):** run with `psql -f`
  (OPERATIONAL-GUIDE §4); output BEGIN, SET, CREATE FUNCTION, REVOKE,
  GRANT, DO, DO, COMMIT.
- **Dump after 0001-0004:** `../schema/prod-schema-2026-12-16c.sql`.
  `check:db-drift` against it (no `--with-proposed`): **PASS**, 719/719
  objects, 0 differences, byte-identical. Production = repo.
- **0005, 2026-12-22 (owner, from main c4b4501):** run with `psql -f`.
  `verify/0005` before: 6 rows, state old, no backup table. Output ends
  COMMIT with NOTICE "0005: 6 rows backed up and updated". `verify/0005`
  after: the same 6 ids, state new, backup table present.
- **Dump after 0001-0005:** `../schema/prod-schema-2026-12-22.sql`.
  `check:db-drift` against it, with and without `--with-proposed`:
  **PASS**, 719/719 objects, 0 differences, byte-identical (0005 is data
  only; the public schema is the same as the 2026-12-16c dump apart from
  pg_dump's per-run `\restrict` lines).
- **0006, 2026-12-23 (owner, from main c05af02):** run with `psql -f`.
  `verify/0006` before: 6 rows, state old, no backup table. Output ends
  COMMIT with NOTICE "0006: 6 rows backed up and updated". `verify/0006`
  after: the same 6 ids, state new, backup table present.
- **Dump after 0001-0006:** `../schema/prod-schema-2026-12-23.sql`.
  `check:db-drift` against it, with and without `--with-proposed`:
  **PASS**, 719/719 objects, 0 differences (0006 is data only; the file
  differs from the 2026-12-22 dump only in pg_dump's per-run `\restrict`
  lines).
- **0007, 2026-12-23 (owner, from main d795c23):** run with `psql -f`.
  `verify/0007` before: 1 row, state old, no backup table. Output ends
  COMMIT with NOTICE "0007: 1 row backed up and updated". `verify/0007`
  after: the same id, state new, backup table present.
- **Dump after 0001-0007:** `../schema/prod-schema-2026-12-24.sql`.
  `check:db-drift` against it, with and without `--with-proposed`:
  **PASS**, 719/719 objects, 0 differences (0007 is data only; the file
  differs from the 2026-12-23 dump only in pg_dump's per-run `\restrict`
  lines).
