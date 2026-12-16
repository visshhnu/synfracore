# SynfraCore — Disaster Recovery Runbook

**Goal:** if the internet, Cloudflare, Supabase or Clerk disappear, SynfraCore
can be rebuilt from one backup kit, step by step, on:

- **A. A local machine with no internet** (offline mode).
- **B. Any Linux server or VPS, online** (Docker), such as a GoDaddy VPS, an AWS/Azure VM or an on-prem box.
- **C. Cloudflare again, on new accounts** (new Cloudflare, Supabase and Clerk).

All three use the **same kit** and the **same first restore steps**.

> **Shared hosting will not work.** cPanel-type "web hosting" plans run PHP
> sites, not a Node.js server with a database and background jobs. Target B
> needs a **VPS** or a real server where you can install Docker. A small VPS
> with 2 vCPU, 4 GB RAM and 40 GB disk is enough to run the site. Building
> the image needs about 6 GB of free RAM, so build it on a bigger machine or
> your own PC if the VPS is small.

---

## Owner responsibilities

Claude Code builds and maintains everything in this runbook. **The owner only:**

1. **Resets the Supabase database password once** and keeps it in the
   password manager (tracker item C1). The running site never uses this
   password, so resetting it doesn't affect the live site. Only the backup
   uses it.
2. **Exports the Clerk users** from the Clerk dashboard before each backup:
   Clerk Dashboard → the production instance → **Settings → User exports** →
   Export, then Download. The Dashboard export is available to workspace
   admins and owners and asks you to verify your identity first.
   **The CSV contains password digests and TOTP secrets.** The browser saves
   it in the Windows Downloads folder, which WSL sees as
   `/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv`. It goes straight into the backup command and is then deleted
   from Downloads. Never e-mail it or upload it anywhere unencrypted.
3. **Runs `npm run backup:full` on the schedule below.**
4. **Keeps every secret value in the password manager.** The kit itself
   holds secret *names* only. One password-manager entry holds:
   `CERT_ID_SECRET` (must survive any rebuild unchanged, or every issued
   certificate ID stops verifying), `CLERK_SECRET_KEY`,
   `CLERK_WEBHOOK_SIGNING_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, the Supabase
   DB password, the Session pooler connection string, `RESEND_API_KEY`,
   `DIGEST_SECRET`, `TELEGRAM_BOT_TOKEN` and `INSTAGRAM_APP_SECRET`.
5. **Keeps the kit passphrase apart from those secrets:**
   - in its **own** password-manager entry, not the secrets entry above, so
     one leaked entry never exposes both a kit and the key to open it; and
   - **one offline copy** — written on paper or on a drive that never
     connects to the internet — kept somewhere other than the external
     backup drive, so losing the password manager doesn't lock every kit.
6. **Copies each kit** to an external drive and one cloud location.
7. **Does one restore drill personally**, on target A, after the first real
   backup, following this runbook, and writes down anything unclear.

---

## 1. What a backup kit contains

One encrypted file, `synfracore-kit-YYYY-MM-DD.tar.gpg` (or `.tar.age`),
plus its `.sha256` and a `backup-log.txt` (timings only, no data).

| Folder in the kit | What | How it is restored |
|---|---|---|
| `code/` | `synfracore.bundle` holds **every branch and tag** (`git bundle --all`). Also `git-log.txt`, `refs.txt` and `main-hash.txt`. | `git clone -b main synfracore.bundle` |
| `deps/` | The official **Node.js Linux x64 tarball**, checked against nodejs.org's `SHASUMS256.txt` when it is saved. A full **npm cache**, already proved with `npm ci --offline` during the backup. `versions.json` records the Node and npm versions. | Unpack Node, then `npm ci --offline --cache` |
| `db/` | A `pg_dump` of schema `public`: schema-only, data-only, and a custom-format full dump (`public.dump`). `policies-and-grants.sql`, `row-counts.json` and `server-version.txt`. | `pg_restore`, then the row counts are compared with the manifest |
| `kv/` | `blog-kv.json` holds every `BLOG_KV` key and value. | `kv_store` table (offline and VPS) or `wrangler kv bulk put` (target C) |
| `clerk/` | `users.csv`, the Clerk dashboard export, if given. | Clerk user import (target C) |
| `config/` | `wrangler.jsonc`, `open-next.config.ts`, `next.config.ts`, `custom-worker.ts`, `proxy.ts`, the package files, the cron schedule, `env-names.txt`, and `secrets.template.env` (**names only, empty values**). | Reference when rebuilding |
| `images/` | The Docker images for the database stack (Postgres 17, PostgREST, nginx), so a restore needs no internet. | `docker load` |
| `manifest.json`, `SHA256SUMS` | Date, main hash, SHA-256 of every file, table row counts, KV key count, Clerk CSV row count, Node and npm versions. | Checked before anything is used |

**Not in the kit.** These are dashboard settings you rebuild by hand, as
described in chapter C:
- Cloudflare: the custom domain on the Worker, the DNS records, and the dashboard secrets.
- Supabase: project settings and the Third-Party Auth (Clerk) link.
- Clerk: instance settings, sign-in methods, the webhook endpoint, and the DNS records for `clerk.synfracore.com`.
- Resend: the sending domain.
- Telegram: the bot.

Supabase **Storage is not used** (no buckets), so there is nothing to back
up there.

**Encryption.** The kit is encrypted with `gpg --symmetric` (AES-256, SHA-512
key derivation). This is the default because `gpg` comes with Ubuntu/WSL. If
[`age`](https://github.com/FiloSottile/age) is installed (`sudo apt install
age`) and no `--passphrase-file` is given, `age -p` is used instead. The
backup decrypts the file once to check it **before** it deletes the plain
folder.

---

## 2. Making a backup

### Schedule

| When | Why |
| --- | --- |
| **Monthly**, first week of the month | Caps data loss at about one month. |
| **Before any database migration** — any SQL run against production (`docs/*.sql`, `supabase/sql/*.sql`, a dashboard SQL-editor change, a slug-rename backfill) | A migration is the most likely way to damage data; the kit made just before it is the way back. Name the folder `$(date +%F)-pre-<change>`. |
| Before a Clerk, Supabase or Cloudflare account/plan change | Same reason. |

A pre-migration kit counts as that month's kit only if it was a full run
(no `--skip-*`, no `--no-clerk`).


### One-time setup (WSL)

1. Use the native build folder (`~/synfracore-build`, see
   `docs/OPERATIONAL-GUIDE.md` §2). The backup only reads from it.
2. Docker Desktop must be running, with WSL integration on. The backup runs
   `pg_dump` from the `postgres:17-alpine` image, so the PostgreSQL client
   version always matches. Before dumping, a read-only pre-check prints the
   server's `SELECT version()` and stops with a clear message if the server
   is newer than 17 (pg_dump can't dump a newer server) or older than 15
   (the restore isn't drilled on it).
3. `npx wrangler login` (once) so the KV export can read `BLOG_KV`.
4. **Supabase Session pooler connection string.** In the Supabase dashboard,
   open the project, click **Connect** (top bar), and choose **Session
   pooler**. Copy the string that starts `postgresql://postgres.<project-ref>@aws-…pooler.supabase.com:5432/postgres`
   and put the DB password into it. Store the full string in the password
   manager. **Do not paste it into chat or into any file.**
   *Why the Session pooler:* the direct host `db.<ref>.supabase.co` is IPv6
   only, and WSL has no IPv6. Supabase's docs say to use the Session pooler
   (port 5432) for `pg_dump` over IPv4. The Transaction pooler (port 6543) is
   not suitable for dumps.

### Each backup

```bash
cd ~/synfracore-build && git pull --ff-only
# 1. Clerk: Dashboard → Settings → User exports → Export → Download (CSV)
# 2. Put the connection string in this shell only (paste from the password manager; it is not saved):
read -rs SUPABASE_DB_URL && export SUPABASE_DB_URL
# 3. Run the backup. gpg asks for the passphrase twice, then once more to check the file.
#    The first step is a read-only check: it prints the server's SELECT version()
#    and stops, before anything is dumped, if the server is outside PostgreSQL 15–17.
#    The browser saved the Clerk CSV on Windows; WSL sees Windows' Downloads under /mnt/c:
npm run backup:full -- --out ~/synfracore-backups/$(date +%F) --clerk-csv "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"
unset SUPABASE_DB_URL
rm "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"
```

Options: `--no-clerk` (if there is no export this time; recorded as missing),
`--skip-kv`, `--skip-images`, `--skip-db` (each recorded in the manifest),
and `--help`.

The backup **refuses** to write inside the repository, and refuses a
non-empty `--out` folder.

### Retention and copies (done by the owner; not automated)

- Keep the **last 6 monthly kits**. Delete the oldest when the 7th is made.
- Copy each `synfracore-kit-*.tar.gpg` **and** its `.sha256` to:
  1. an **external drive** that is unplugged when not in use, and
  2. **one cloud location**, such as personal cloud storage. The file is
     already encrypted.
- After copying, check the copy: `sha256sum -c synfracore-kit-YYYY-MM-DD.tar.gpg.sha256`.

---

## 3. Restore: the shared steps (all three targets)

Start from a **blank Linux x64 machine**. WSL2 Ubuntu counts. You need
`gpg` (or `age`), `tar`, `xz`, `git` and `sha256sum`, which Ubuntu has by
default. Docker (Docker Engine, or Docker Desktop with WSL integration)
installed **while you still have internet**.

> Install Docker while online: https://docs.docker.com/engine/install/ubuntu/
> (or Docker Desktop). Keep the installer on the external drive too.
> Everything after this point works with **no internet**.

`scripts/backup/restore.sh` runs steps 1–9 in order and stops at the first
problem:

```bash
bash restore.sh --kit /media/drive/synfracore-kit-YYYY-MM-DD.tar.gpg --into ~/synfracore-restore \
  --owner-id user_XXXXXXXX   # your Clerk user id (users.id), so offline mode shows YOUR progress
```

On a blank machine there is no repo yet. Copy `restore.sh` from any
checkout, or do steps 1–4 by hand as below, then run it from the restored
repo with `--into` an empty folder.

| # | Step | By hand |
|---|---|---|
| 1 | **Decrypt** the kit | `sha256sum -c kit.tar.gpg.sha256`, then `gpg -d kit.tar.gpg \| tar -x -C ~/synfracore-restore` (age: `age -d kit.tar.age \| tar -x …`) |
| 2 | **Check every file** | `cd kit && sha256sum -c --quiet SHA256SUMS` |
| 3 | **Install Node from the kit** | `mkdir node && tar -xJf kit/deps/node-v*-linux-x64.tar.xz -C node --strip-components 1 && export PATH=$PWD/node/bin:$PATH` |
| 4 | **Restore the code** | `git clone -b main kit/code/synfracore.bundle synfracore && cd synfracore`; check `git rev-parse HEAD` against `kit/code/main-hash.txt`; `node scripts/backup/manifest.mjs verify ../kit` |
| 5 | **Dependencies, no network** | `npm ci --offline --cache ../kit/deps/npm-cache --ignore-scripts` |
| 6 | **Local keys** | `node scripts/backup/make-local-keys.mjs .env.offline --offline --owner-id user_…` creates fresh random DB, PostgREST and JWT values. The file is gitignored. |
| 7 | **Database** | `gunzip -c ../kit/images/docker-images.tar.gz \| docker load`; `RESTORE_DIR=$PWD/../kit/db docker compose --env-file .env.offline -f deploy/docker/docker-compose.yml up -d --pull never db rest gateway`; `docker compose … exec -T db pg_restore -U postgres -d synfracore --no-owner /restore/public.dump`; run `supabase/sql/2026-12-e1-kv-store.sql`; compare counts: `node scripts/backup/compare-counts.mjs ../kit/manifest.json restored-counts.json` |
| 8 | **KV** | `node scripts/backup/kv-to-sql.mjs ../kit/kv/blog-kv.json \| docker compose … exec -T db psql -U postgres -d synfracore` (rate-limit and quota keys are skipped) |
| 9 | **Env from the password manager** | Only for what you want working: `CERT_ID_SECRET` (the **same** value as production, or certificate IDs change). Everything else stays empty offline. |

**Row counts must match.** Step 7 prints `row counts: OK — N tables, M rows
match the backup`. If any table differs, stop and keep the kit. `pg_restore`
reporting that `schema "public" already exists` is expected and harmless.

**How the database works off Supabase.** The app talks to Supabase through
its REST API (PostgREST), never with a direct Postgres connection. So the
local stack is the same three parts:
- `db`: Postgres 17, made Supabase-compatible by
  `scripts/backup/sql/supabase-compat.sql`, which provides the `anon`,
  `authenticated` and `service_role` roles and `auth.jwt()`. The RLS policies
  (`auth.jwt()->>'sub' = user_id`) work unchanged.
- `rest`: PostgREST.
- `gateway`: nginx, serving `/rest/v1/` like Supabase's URL.

All ports are bound to `127.0.0.1`.

*Alternative considered:* the Supabase CLI local stack (`supabase start`).
It also works offline once its images are pulled, but it runs about 10
containers (Auth, Storage, Realtime, Studio…) that this app doesn't use,
and it needs the CLI installed. The 3-container stack above is smaller, and
its images are saved in every kit.

---

## Chapter A — Offline, on a local machine (no internet)

After shared steps 1–8, with the database stack **running** (the build
prerenders pages that read the database):

```bash
cd ~/synfracore-restore/synfracore
SYNFRA_FONT_CACHE=../kit/deps/google-fonts npm run build:offline   # ~2 min; fonts from the kit, no download
npm run start:offline      # http://127.0.0.1:3000 — loopback only
```

**What offline mode is**
- **Sign-in:** Clerk can't run without the internet, so there is **one local
  owner user, always signed in**. Every page shows a small **"Offline mode —
  local only"** label, and the navbar shows "‹name› · offline". With
  `--owner-id` set to your real Clerk user id, the dashboard shows your own
  real progress from the restored database.
- **The guard:** the stand-in for Clerk (`lib/offline/`) is only compiled
  into a build started with `npm run build:offline`.
  `scripts/lib/build-target.mjs` (loaded by `next.config.ts`) fails **any
  other build**, including `pages:build` and OpenNext's own `npm run build`,
  if `OFFLINE_MODE` is set. At runtime the stand-in refuses to answer unless
  `OFFLINE_MODE=true` **and** `SYNFRA_BUILD_TARGET=offline`, and
  `start:offline` always binds to `127.0.0.1`. `npm run test:backup` (in
  predeploy) checks all of this.
- **Run method chosen:** `next build` (standalone) plus `next start`, through
  `build:offline` and `start:offline`.
  *Not* `wrangler dev --local` (Miniflare): it would mean running the
  Cloudflare build under Miniflare with a Clerk replacement inside the
  Worker bundle, and it would still need the database stack. The Node build
  is the same one target B ships in Docker, so one path is tested for both.

**Works offline:** every static page (home, academies, lessons, learn,
roadmaps, practice sets, EMR practice, interview prep, resume builder,
blog); the dashboard and progress with the local owner; saving progress,
mock exam results and question-bank attempts into the local database; blog
likes and comments (`kv_store`).

**Doesn't work offline (each one says so, or simply does nothing):**

| Feature | Offline behaviour |
|---|---|
| Sign-in, sign-up, account settings | Replaced by the local owner; the sign-in page explains this |
| AI assistant (`/api/ai`) | Answers "Offline mode — local only: the AI assistant needs the internet and is switched off." A model running on this machine can be used with `AI_BACKEND=openai-compatible` and `AI_OPENAI_BASE_URL=http://127.0.0.1:11434/v1` (an Ollama-style server). |
| Telegram scheduled posts | Not sent. The cron endpoint answers "Offline mode — local only" |
| E-mail (digest, subscribe) | Off: no `RESEND_API_KEY` |
| Analytics beacon | Off: no `NEXT_PUBLIC_CF_BEACON_TOKEN` |
| Clerk webhooks | Rejected; Clerk can't reach the machine |
| Certificates | 503, unless the **production** `CERT_ID_SECRET` is put in `.env.offline` |
| Avatar images, external links | Need the internet |

---

## Chapter B — Any Linux server / VPS (online, Docker)

The Cloudflare build is **not changed**. This is a second build of the same
code: `npm run build:node` (Next.js standalone output) inside
`deploy/docker/Dockerfile`. **Never** use this image or `build:node` for the
Cloudflare deploy; `test:backup` checks that the Dockerfile never runs
wrangler or OpenNext.

### B1. Database: choose one

- **B1a, Supabase cloud (same project, or a new one).** Easiest. Set
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
  `SUPABASE_SERVICE_ROLE_KEY` to the project's values. Don't run the `db`,
  `rest` or `gateway` services, and set `SUPABASE_INTERNAL_URL=` (empty) for
  the app. With a new project, import the dump first (chapter C, step C2).
- **B1b, self-hosted Postgres on the server.** Do shared steps 1–8 on the
  server, using `.env.selfhost` instead of `.env.offline`:
  `node scripts/backup/make-local-keys.mjs .env.selfhost`. Then:
  - Put PostgREST on the public domain, so browsers can reach `/rest/v1/`.
    The Caddyfile below does this, and `NEXT_PUBLIC_SUPABASE_URL` becomes
    `https://synfracore.com`.
  - **Clerk sessions must be trusted by PostgREST.** Set `PGRST_JWT_SECRET`
    to the JSON from `https://clerk.synfracore.com/.well-known/jwks.json`,
    because PostgREST accepts a JWKS. The Clerk session token must carry
    `"role": "authenticated"`, which Supabase's Clerk integration adds.
    *(needs verification: untested. The drill used the local HS256 keys.)*

### B2. KV, AI, cron, assets: what changes off Cloudflare

| Cloudflare piece | On a VPS | Switch |
|---|---|---|
| `BLOG_KV` (KV) | `kv_store` table in the same Postgres, through the service-role client (`lib/kv/postgresKv.ts`). Postgres was chosen over Redis because the database is already there, KV traffic is tiny, and one fewer service means one fewer thing to back up. | `KV_BACKEND=postgres`; run `supabase/sql/2026-12-e1-kv-store.sql` once |
| Workers AI (`AI` binding) | Off with a clear message, or any OpenAI-compatible endpoint | `AI_BACKEND=off` or `AI_BACKEND=openai-compatible`, plus `AI_OPENAI_BASE_URL`, `AI_OPENAI_MODEL`, `AI_OPENAI_API_KEY` |
| Cron Trigger (every 2 minutes) | System cron calls the same Telegram job over HTTP: `*/2 * * * * curl -fsS -m 60 -X POST -H "x-cron-secret: $(cat /etc/synfracore/cron-secret)" http://127.0.0.1:3000/api/cron/telegram-dispatch >/dev/null`. In Docker, run it from the host or from an `ofelia`-type scheduler container. | `CRON_SECRET` (at least 32 characters). Without it the route answers 404, which is how it stays inert on Cloudflare. |
| Static assets and prerendered pages | The Node server serves `.next` prerendered pages and `public/` itself. `next.config.ts` cache headers still apply. There is no Cloudflare CDN unless the DNS record is proxied (orange cloud), which also works in front of a VPS. Images were already unoptimised (`images.unoptimized`), so nothing changes there. | none |
| Server-side Supabase URL | The app container reaches the gateway by service name | `SUPABASE_INTERNAL_URL=http://gateway:8000` (compose default) |

### B3. Build and run

```bash
# On the server (or build on a PC and `docker save | ssh … docker load`):
cp .env.example .env.selfhost-app        # fill from the password manager (server secrets only)
# NEXT_PUBLIC_* values are compiled into the browser bundle, so pass them at build time:
export NEXT_PUBLIC_SUPABASE_URL=https://synfracore.com NEXT_PUBLIC_SUPABASE_ANON_KEY=... NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
APP_ENV_FILE=../../.env.selfhost-app docker compose --env-file .env.selfhost -f deploy/docker/docker-compose.yml --profile app up -d --build
```

The app listens on `127.0.0.1:3000`. Only the reverse proxy is public.

### B4. HTTPS and the domain (Caddy)

`deploy/docker/Caddyfile.example` gets automatic HTTPS from Let's Encrypt:

```bash
sudo apt install caddy
sudo cp deploy/docker/Caddyfile.example /etc/caddy/Caddyfile && sudo systemctl reload caddy
```

**DNS.** At the DNS host (Cloudflare DNS, or the registrar):
1. Lower the TTL of the `synfracore.com` and `www` records to 300 seconds a day ahead.
2. Point `A synfracore.com` (and `AAAA`, if the VPS has IPv6) at the VPS IP.
   Point `www` with a `CNAME` to `synfracore.com`.
3. Remove the Worker's custom-domain route in Cloudflare, so the two don't
   fight over the name.
4. **Keep Clerk's own DNS records** (`clerk.`, `accounts.`, and the e-mail
   `CNAME`s). Clerk needs them on any host.
5. Open ports 80 and 443 in the VPS firewall. Caddy obtains the certificate
   on the first request.

**Clerk on a new host.**
- **Same domain** (synfracore.com): nothing to change in Clerk. The
  production instance is tied to the domain, not to Cloudflare.
- **New domain:** Clerk Dashboard → **Domains** → change the production
  domain, add the new DNS records Clerk shows, and update the allowed
  redirect origins. Rebuild the image with the new publishable key, and
  update the webhook endpoint (**Webhooks** →
  `https://<new-domain>/api/webhooks/clerk`).

---

## Chapter C — Rebuild online on new Cloudflare / Supabase / Clerk accounts

Do shared steps 1–5 (code and dependencies) first. Then:

1. **C1, Cloudflare:** new account → Workers. Edit `wrangler.jsonc`:
   - Create a KV namespace (`npx wrangler kv namespace create BLOG_KV`) and
     put its id in `kv_namespaces`.
   - Update `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     to the new project's values. `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` changes
     too if the Clerk account is new.
   - The `AI` binding and the cron trigger come back automatically on deploy.
     Workers AI needs no signup.
   - Load KV:
     `node -e 'const d=require("./kit/kv/blog-kv.json");console.log(JSON.stringify(d.keys.filter(k=>!/^(ratelimit|ai-daily-quota):/.test(k.name)).map(k=>({key:k.name,value:k.value,...(k.expiration?{expiration:k.expiration}:{})}))))' > kv-bulk.json && npx wrangler kv bulk put kv-bulk.json --binding BLOG_KV --remote`
2. **C2, Supabase:** new project, on the same Postgres major version or
   newer. Restore the data with the new project's **Session pooler** string:
   ```bash
   docker run --rm -i -v $PWD/kit/db:/db postgres:17-alpine pg_restore --no-owner -d "$NEW_DB_URL" /db/public.dump
   ```
   The policies and grants come with the dump. `db/policies-and-grants.sql`
   is the readable copy. Then:
   - compare the row counts (`row-counts.sql`) with `manifest.json`;
   - in **Authentication → Sign In / Providers → Clerk**, add the Clerk
     domain (see CLAUDE.md setup steps 2–3).
3. **C3, Clerk (new account):** new application → production instance on
   synfracore.com.
   - Activate the Supabase integration.
   - **Import the users** from `kit/clerk/users.csv` with Clerk's migration
     tooling. Password digests are included, so users keep their passwords
     (needs verification against Clerk's current import docs:
     https://clerk.com/docs/guides/development/migrating/overview).
   - Recreate the webhook to `/api/webhooks/clerk` and copy its signing
     secret.
4. **C4, Remap user ids. Do this before anyone signs in.** A new Clerk
   account gives every user a **new id**. `users.id` and every `user_id`
   column hold the old ones.
   - **Do not rely on `relink_user_id()`:** in production (baseline,
     2026-12-16) it updates `users.id` and only the 7 child tables whose
     foreign key is `DEFERRABLE INITIALLY DEFERRED`. For any user who has
     rows in `practice_results`, `progress`, `certificates` or another of
     the 10 tables whose foreign key is not deferrable, the call fails on
     that foreign key and rolls back completely (tested on a scratch
     database built from the baseline, 2026-12-16): nothing moves, the
     user keeps the old id, and the new sign-in can't save progress.
     (Migration 0001, applied 2026-12-16 — `docs/relink-user-id-cascade.md` —
     fixes this in production; a database restored from a kit taken
     before that date still has the old behaviour.)
   - Export the **new** account's users (CSV), then:
     ```bash
     node scripts/backup/build-user-map.mjs new-clerk-users.csv > new-ids.csv
     docker run --rm -i -v $PWD:/w -w /w postgres:17-alpine psql "$NEW_DB_URL" -v ON_ERROR_STOP=1 \
       -c "CREATE TEMP TABLE new_clerk_users(new_id text, email text)" \
       -c "\copy new_clerk_users FROM 'new-ids.csv' CSV HEADER" \
       -f scripts/backup/sql/remap-user-ids.sql
     ```
   - It matches users **by e-mail**, moves `users.id` and every referencing
     column in one transaction (foreign keys are dropped and restored
     exactly), and lists anyone it couldn't match.
   - If it reports that new ids "already exist", someone signed in first.
     Delete those empty new rows and run it again.
5. **C5, secrets:** `npx wrangler secret put <NAME>` for every secret in
   `kit/config/env-names.txt` that production uses (values from the
   password manager). **`CERT_ID_SECRET` must be the old value**, or every
   certificate ID changes.
6. **C6, deploy** with the normal process (`docs/OPERATIONAL-GUIDE.md` §2),
   attach the custom domain to the Worker, and do the post-deploy checks
   (CLAUDE.md "Deploying to production", step 3).

---

## 4. Verification checklist (every target)

| Check | Pass when |
|---|---|
| Home `/` | 200, real content |
| A lesson, e.g. `/academies/devops/docker/overview` | 200, lesson text |
| EMR practice, `/emr-practice` | 200, case list |
| A practice set, e.g. `/practice/<slug>` | 200, questions; **Check answers** works |
| Dashboard `/dashboard` | Offline: "Drill Owner"/your name with your progress. Online: after sign-in |
| Row counts | `compare-counts` printed OK |
| KV | `select count(*) from kv_store` equals the export's likes and comments |
| Offline label | "Offline mode — local only" visible (target A) |

---

## 5. Restore drill record

Repeat the drill after any change to `scripts/backup/`, `deploy/docker/`
or `lib/offline/`. The harness is in `scripts/backup/drill/`:
- `drill-source.sh` builds a **fake** "production": Postgres 17 made
  Supabase-like, the repo's schema files, made-up rows on `.test` e-mail
  addresses, and 4 sample KV keys in a local Miniflare store.
- `drill-restore.sh` restores and runs offline mode inside `unshare -rn`.

### Restore drill — 2026-12-15 (Claude Code, WSL2 Ubuntu 24.04, Docker Desktop 29.2.1)

**What was used.** Separate folders under `~/e1-drill`, never the repo.
Only fake data: 3 made-up users, 37 tables, 20 rows, 4 KV keys, and a
3-row fake Clerk CSV. Nothing touched production.

**How "network disabled" was done.** The restore and the running site were
inside `unshare -rn`, a network namespace with only loopback. Inside it,
curl to registry.npmjs.org fails. Docker still worked over its Unix socket.
Exactly two local ports were carried in through `netns-bridge.mjs`: the
database gateway, and the app port (for the browser check). The three
database-stack images were **deleted from Docker first**, so they had to
come from the kit.

| Step | Time | Result |
|---|---|---|
| Fake source (DB + KV) | 17s | 37 tables; 3 users; 4 KV keys |
| `backup:full` (online) | 2m35s | 495 MB encrypted kit; 2,863 files; decrypt check OK; plain folder deleted |
| — code bundle | 4s | 171 refs, 35 MB |
| — Node tarball + SHA-256 | 7s | v22.23.2, matches nodejs.org SHASUMS256 |
| — Google fonts | 2s | 1 font, 3 woff2 files |
| — npm cache + offline proof | 1m50s | 340 MB; `npm ci --offline` OK |
| — pg_dump / KV / Clerk / config / images | 2s / 4s / 0s / 0s / 6s | 37 tables, 20 rows / 4 keys / 3 rows / 29 names / 145 MB |
| — encrypt (gpg AES-256) | 18s | |
| **Restore, network disabled** (steps 1–9) | **2m46s** | |
| — decrypt, SHA-256 check, Node, code | 5s, 0s, 3s, 3s | 31/31 files match; main hash matches |
| — `npm ci --offline` | 36s | OK |
| — DB: images from kit, pg_restore, counts | 14s | **37 tables, 20 rows match the backup** |
| — KV → `kv_store` | 0s | 3 keys (the rate-limit key was skipped by design) |
| — `build:offline` (webpack, kit fonts) | 1m45s | OK |
| Offline site start | 1s | |

**Offline checks.** All of these ran inside the namespace, then again in
Chromium from outside:
- `/`, `/academies/devops/docker/overview`, `/emr-practice` and
  `/practice/argo-capa-practice` all returned 200 with content.
- `/dashboard` returned 200 as "Drill Owner", showing the restored progress
  (Docker — fundamentals, Kubernetes — overview, 80% quiz average). This was
  read through PostgREST and RLS with the local owner token.
- `/sign-in` explained offline mode.
- `/api/blog` returned the restored likes and comments from `kv_store`.
- The "Offline mode — local only" label was on every page, and there were
  0 page errors.

**Docker target (B) against the same restored sample database.**
- Image build: 5m32s; image size **2.7 GB** (mostly the 4,950 prerendered
  pages).
- Container start to first answer: **about 2.1s**.
- `/`, the lesson, `/emr-practice` and the practice set returned 200, with
  0 page errors in Chromium.
- Blog KV came through `SUPABASE_INTERNAL_URL` → gateway.
- `/api/cron/telegram-dispatch` returned 404 without `CRON_SECRET`.
- `/dashboard` returned 307 to `/sign-in`. This is expected: the drill had
  no Clerk server key, because the live Clerk keys only work on
  synfracore.com. **Signed-in Clerk on a VPS is untested** (needs
  verification on the real domain).

**User-id remap** (`remap-user-ids.sql`) was run on a copy of the restored
data, with a fake "new Clerk" CSV:
- 2 users were matched by e-mail (case-insensitive) and moved together with
  all their rows: lesson_progress 5, recent_activity 3, practice_results 2,
  bookmarks 2, quiz_attempts 2.
- 0 orphan rows; all 17 foreign keys were restored.
- The unmatched user was listed.

**What failed during the drill, and the fix (all now in the code):**
1. **The offline build needed the internet for a font.** `next/font/google`
   downloads Noto Sans Devanagari, used by the `/hi` pages, at build time.
   - Fix: the kit now saves the font CSS and woff2 files
     (`fonts-fetch.mjs`), and `build:offline` feeds them through Next's
     `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` hook.
   - Turbopack can't read a local font file, so that build uses webpack.
   - Production font loading is unchanged.
   - Caveat: Next documents the hook as a test hook, and the Next version is
     pinned. Re-run the drill after any Next upgrade.
2. **`tar` failed to restore file owners when run as root** (namespace or
   `sudo`). Fixed with `--no-same-owner`.
3. **Restored code was unreadable to the database container.** `umask
   077` made the init SQL files private. Code is now cloned with `umask 022`.
4. **The Docker `npm ci` failed on the lock file.** The repo's `.npmrc`
   (`legacy-peer-deps=true`) wasn't copied into the image. The Dockerfile
   now copies it, and `test:backup` checks this.
5. **`/api/ai` offline said "launching soon"** instead of the offline
   message. The offline check now runs first; it's still a no-op on
   Cloudflare.

### Re-run — 2026-12-15, commit 4e71e5a (after the compiled-in build target)

Re-run after the build target became compiled in and every E1 switch was
gated on `offCloudflare()`. The setup was the same as the first drill:
a fresh clone in `~/e1-drill`, fake data only, and the three
database-stack images deleted before the restore. Everything was deleted
afterwards.

| Step | Time | Result |
|---|---|---|
| `build:node` (public drill env only) | 2m27s | OK, 1.9 GB standalone, no raw `SYNFRA_BUILD_TARGET` left in server code |
| `build:offline` | 2m26s | OK, 1.9 GB standalone |
| Fake source | 18s | 37 tables, 3 users, 4 KV keys |
| `backup:full` | 2m37s | 495 MB kit, exit 0. Pre-check printed `PostgreSQL 17.12 …`, "supported (PostgreSQL 15–17)" |
| **Restore, network disabled** | **2m53s** | 31/31 files match; **37 tables, 20 rows match**; images loaded from the kit |
| Offline checks | — | `/`, lesson, `/emr-practice`, practice set, `/dashboard` (Drill Owner, Docker, Kubernetes, 80%) and `/sign-in` all 200. AI shows the offline message; `/api/blog` reads `kv_store`. In Chromium: 5 pages 200, offline label on every page, **0 page errors** |
| Docker image | 5m54s build, 2.7 GB, first answer 2.5s | 4 pages 200, 0 page errors. KV via `kv_store` works, which proves `offCloudflare()` is true in the node build. Cron without a secret returns 404. `/dashboard` returns 307 to `/sign-in` (no Clerk secret key in the drill, as before) |

**Still open.** Without a Clerk secret key, `/api/ai` in the Docker
target logs "auth() was called but Clerk can't detect usage of
clerkMiddleware()" and answers 401. Signed-in Clerk on a VPS stays
untested (needs verification on the real domain).
