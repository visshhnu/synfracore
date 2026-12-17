# Deploy from GitHub (GHA1, 2026-12-17)

Production deploys run on GitHub's servers instead of the laptop. The steps
are the same as before: **upload a version → check its preview URL →
promote it**. Each step is one button press in the Actions tab. Nothing goes
live until you run **promote**.

The laptop flow (OPERATIONAL-GUIDE §2) stays as the fallback. Use it if
GitHub Actions is down or out of minutes.

| Workflow | File | What it does |
|---|---|---|
| Deploy — upload version (not live) | `.github/workflows/deploy-upload.yml` | Builds a commit on `main` and uploads it as a new Worker version. **It never routes traffic.** |
| Deploy — promote version (goes live) | `.github/workflows/deploy-promote.yml` | Makes one uploaded version live at 100%. It is also the **rollback**. |

Only someone with write access to the repo (you) can start them. They never
run on a push or a pull request.

---

## One-time setup

### 1. Create the Cloudflare API token

These steps match the Cloudflare dashboard as it looked when the owner set
this up on 2026-12-17.

1. Open **My Profile → API tokens → Create token**.
2. Choose **Start from scratch** (a custom token).
3. **Token name:** `synfracore-github-deploy`.
4. **Policy type:** **Account policy**.
5. **Account:** your account (the one that owns the `synfracore` Worker).
6. **Permission:** **Workers Scripts** = **Edit**.
7. Add **nothing else**:
   - no zone policies and no user policies;
   - no client IP filter (GitHub's runner IPs change on every run);
   - no expiry.
8. Open the summary. It must show exactly this, and nothing more:
   **Entire `<account>` account / Workers Scripts: Edit**.
   If it shows anything else, go back and remove the extra rows.
9. Click **Create token**. Copy the token into your **password manager
   only**. It is shown once. Never paste it into a chat, a file or the
   repo.

**Do NOT pick the "Edit Cloudflare Workers" template.** It grants 13
permissions; this workflow needs one. Use that template only as a fallback,
if the first upload run fails with a permission error (see below).

Do not use the Global API Key.

**Why this scope:**
- Cloudflare's permission list describes Workers Scripts Edit as "Grants
  write access to Cloudflare Workers scripts", and Read as read access
  ([API token permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/)).
- Edit covers what the workflows do:
  - `wrangler versions upload` (the Worker code and its static assets);
  - `wrangler versions deploy`;
  - `wrangler deployments status`;
  - `wrangler secret list`, which returns names only.
- Cloudflare's GitHub Actions guide uses the broader **Edit Cloudflare
  Workers** template and says to scope it down "as much as possible"
  ([GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)).

**(needs verification)** The Worker binds a KV namespace (`BLOG_KV`) and
Workers AI. Cloudflare's docs don't say whether a version upload with those
bindings needs more than Workers Scripts Edit. The first upload run will
show it. If that run fails with an authentication or permission error
(code `10000`), first edit the token and add only the permission the
error names (for KV, likely **Account · Workers KV Storage · Read**), then
run it again. Fall back to the "Edit Cloudflare Workers" template only if
that doesn't fix it.

### 2. Add three repository secrets on GitHub

In the repo, open **Settings → Secrets and variables → Actions → Repository
secrets → New repository secret**. Add these three:

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | The token from step 1. |
| `CLOUDFLARE_ACCOUNT_ID` | Your account ID. In the Cloudflare dashboard, open **Workers & Pages**: the **Account ID** is in the right-hand panel. |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | The **same** value as in `~/synfracore-ip7-g/.env.local`. Get it as shown below. |

**Getting `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` without exposing it.** In
WSL, run:

```bash
grep '^NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=' ~/synfracore-ip7-g/.env.local | cut -d= -f2-
```

1. Copy the printed value **exactly**: no quotes, no leading or trailing
   spaces.
2. Paste it as the GitHub secret's value and save.
3. Run `clear` so the value doesn't stay on screen.

If nothing prints, the key is not in that file. Stop and find out why
before adding the secret: a new value would not match the laptop builds.
Never paste the value into a chat, a file or the repo.

`NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` must match the laptop's value, so that
laptop and GitHub builds encrypt server actions the same way. If the values
differ, a page left open across a deploy can fail when it next submits a
form.

Use **repository** secrets, not environment secrets. On GitHub Free, a
private repository cannot use Environments, and the repo is going private.
The approval step is that only you can start a run.

Nothing else is needed on GitHub:
- **Public build values:** the `NEXT_PUBLIC_*` values are read from
  `wrangler.jsonc` `vars` during the run. These are the same values the
  laptop's `.env.local` holds (checked by hash on 2026-12-17).
- **Other Worker secrets:** they stay in Cloudflare (step 3).

### 3. Check the Worker secrets in Cloudflare

From the WSL build folder, run:

```bash
npx wrangler secret list
```

This prints secret **names** only. You need these two:

- **`CLERK_SECRET_KEY`:** without it, sign-in protection is switched off.
- **`SUPABASE_SERVICE_ROLE_KEY`:** without it, progress saving, error
  logging and question-bank saving fail.

The upload workflow checks for both names. If either is missing, it stops
before building.

**Checked by the owner on 2026-12-17:** `wrangler secret list` showed these
six names (names only, no values):
- `CERT_ID_SECRET`
- `CLERK_SECRET_KEY`
- `CLERK_WEBHOOK_SIGNING_SECRET`
- `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`

Both required names are present.

`RESEND_API_KEY` and `DIGEST_SECRET` are not in that list. The upload run
will show a warning for each and continue. `/api/subscribe` and
`/api/digest` already handle a missing key without failing.

On the same day, the owner removed the Telegram cron with
`npx wrangler triggers deploy` (`"crons": []`, see OPERATIONAL-GUIDE §4,
"Cron Triggers").

**Why this matters:** a laptop build also copies the values in
`.env.local` into the Worker bundle. The Worker uses those copies as a
fallback when a key isn't set as a Worker secret. A GitHub build has no
`.env.local`, so that fallback is gone.

If a required name is ever missing, add it from the WSL folder, **right
after a promote** (not between an upload and its promote):

```bash
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

Each command prompts for the value; paste it at the prompt, not on the
command line. Adding a secret this way makes a new live version of the
**current** code, with the secret added.
**(needs verification)** wrangler refuses `secret put` if the newest
uploaded version isn't the live one. That is why it goes right after a
promote.

CI never touches any Worker secret. If an optional one
(`CERT_ID_SECRET`, `RESEND_API_KEY`, `DIGEST_SECRET`,
`CLERK_WEBHOOK_SIGNING_SECRET`, `TELEGRAM_BOT_TOKEN`) is missing, the
upload run shows a warning but continues.

### 4. Make the repo private (when you're ready)

Nothing in these workflows depends on the repo being public or private.

After the switch, every Actions run counts against the monthly allowance
(see **Minutes** below). That includes `ci.yml`, which runs on every push
to `main`.

---

## Every deploy

### A. Merge to `main` first

The upload workflow builds only commits that are on `main`. It refuses any
other commit.

### B. Upload (not live)

1. **Actions → Deploy — upload version (not live) → Run workflow**.
2. **Use workflow from:** `main` (runs from any other branch are refused).
3. **ref:** leave it as `main`, or paste a commit SHA from `main`.
4. **build_id_salt:** leave it empty (see "If a run fails").
5. Click **Run workflow**, then open the run.

The run does what the laptop did, in the same order:

```
npm ci → npm run predeploy → npm run pages:build → populateCache local → wrangler versions upload
```

Before building, it also checks the Worker secret names.

`populateCache local` runs through `scripts/ci/populate-cache-local.mjs`, with
no Cloudflare token (see "Why populateCache runs without a Cloudflare
session" below).

When it finishes, the run's **Summary** shows:
- the commit SHA;
- the **Version ID** (full UUID);
- the **Preview URL**;
- the asset upload line, e.g. `Uploaded 33 of 33 assets`;
- the exact inputs to paste into promote.

### C. Check the preview

Use the preview URL from the summary, exactly as in OPERATIONAL-GUIDE §2
Step 3 (the `chk` helpers and the browser checks). Nothing is live yet.

### D. Promote (goes live)

1. **Actions → Deploy — promote version (goes live) → Run workflow**, from `main`.
2. **version_id:** the full UUID from the upload summary.
3. **confirm:** type `PROMOTE`.

The run writes two things to its summary:
- **before:** the version that was live, which is your **rollback value**;
- **after:** the version that is live now (`wrangler deployments status`).

Then do the post-deploy checks in CLAUDE.md ("Deploying to production",
step 3) and OPERATIONAL-GUIDE §2 Step 5.

### Rollback

Run **Deploy — promote** again with `version_id` = the "before" version from
the promote summary. It takes about 2 minutes and nothing is rebuilt.

`npx wrangler deployments list` on the laptop also lists recent versions.

---

## If a run fails

| Where it stopped | What changed in Cloudflare | What to do |
|---|---|---|
| Validate inputs / "not on main" | Nothing | Fix the input, or merge to `main` first. |
| Worker secrets check | Nothing | Add the missing secret (setup step 3), then run again. |
| `predeploy` or `pages:build` | Nothing | Same as on the laptop: read the failing check, fix it on a branch, merge, and run again. |
| `check-build-id` "same ID, different client chunks" | Nothing | An input is missing from the build-ID hash. Run upload again with **build_id_salt** set to any new word (e.g. `r2`), and log a fix for `scripts/lib/build-id.mjs`. |
| `populateCache local (no Cloudflare session)` | Nothing | If the error says `open-next.config.ts` no longer uses the static-assets cache, the no-session path no longer applies: the config changed, so review the step before going on. If it says "copy incomplete", run upload again. |
| `wrangler versions upload` | Assets may be partly uploaded. Cloudflare stores them by content hash, so the next run only sends what's missing. **No traffic changes.** | Run upload again. |
| Summary step, after a successful upload | A version exists; it isn't live | Get the version ID from the upload step's log, or run `npx wrangler versions list` on the laptop. |
| Promote: before `versions deploy` | Nothing | Fix the input and run again. |
| Promote: during or after `versions deploy` | Possibly live | Run `npx wrangler deployments status` (laptop) to see what's live. Either run promote again or roll back. |
| Out of Actions minutes, or GitHub down | Nothing | Use the laptop flow (OPERATIONAL-GUIDE §2). |

Deploy runs never run in parallel. Both workflows share the concurrency
group `deploy-production`, and a running deploy is never cancelled. GitHub
keeps only **one** waiting run per group: if you start a third run while
one runs and one waits, the older waiting run is cancelled.

---

### Why populateCache runs without a Cloudflare session (2026-12-17)

**What failed.** The first GitHub upload run (50002672402, commit
`c7070ab`) passed `predeploy` and `pages:build`. It then failed at
`npx opennextjs-cloudflare populateCache local` with "Failed to start the
remote proxy session … In a non-interactive environment, it's necessary to
set a CLOUDFLARE_API_TOKEN".

**Why it needed Cloudflare at all.**
- **OpenNext asks wrangler for the env first.** `populateCache` calls
  OpenNext's `getEnvFromPlatformProxy()`, which calls wrangler's
  `getPlatformProxy()` (`@opennextjs/cloudflare` 1.20.19,
  `dist/cli/commands/populate-cache.js` line 39, and
  `dist/cli/commands/utils/helpers.js`). It passes no
  `remoteBindings: false`.
- **The AI binding is always remote.** wrangler 4.169 lists `ai` as "will
  never have a local simulator", so it is always remote. Its
  `getPlatformProxy()` starts a remote proxy session whenever the config
  has a remote binding (`wrangler-dist/cli.js`, `resolveBindingRemote` and
  `getPlatformProxy`). Cloudflare's docs say the same: "Workers AI has no
  local simulation"
  ([Workers AI bindings](https://developers.cloudflare.com/workers-ai/configuration/bindings/)).
- **No supported setting turns it off.** OpenNext 1.20.19 has no flag to
  skip the session, and `remote: false` can't apply to `ai`.
- **The command doesn't need that env.** With this repo's
  `staticAssetsIncrementalCache`, `populateCache local` only copies
  `.open-next/cache` into `.open-next/assets/cdn-cgi/_next_cache` (one
  `fs.cpSync`, `populateStaticAssetsIncrementalCache`). The env it gathers
  is used only by the R2/KV/D1 cache paths.

**The fix.**
- **What the wrapper runs.** `scripts/ci/populate-cache-local.mjs` runs
  the **same** OpenNext command, with its own documented `--config` flag
  ("Path to Wrangler configuration file"). That flag points at a temporary
  copy of `wrangler.jsonc` that keeps only `name`, `main`, the
  compatibility settings and `assets.directory`, with no bindings, so no
  remote session starts.
- **Its checks.** The wrapper:
  - refuses to run if `open-next.config.ts` stops using the
    static-assets cache, or adds a tag cache or queue;
  - fails if a remote session starts anyway;
  - checks that every cache file was copied.
- **Tested on 2026-12-17,** with no Cloudflare credentials available:
  - the plain command reproduced the CI error word for word;
  - the wrapper copied the cache with no session.
- **`check:workflows` pins this step.** It must be exactly
  `run: node scripts/ci/populate-cache-local.mjs`, with no env. It is the
  only entry with an empty list in an explicit per-step allowlist of
  secrets.

**Why the laptop never hit this.** `wrangler login` stores an OAuth
session on the laptop. Its scopes include `workers_scripts:write`,
`ai:write`, `account:read` and `user:read` (wrangler's `DefaultScopes`).
The laptop's `populateCache local` silently started the same remote proxy
session with those credentials. CI has no OAuth session and, by design, no
token in that step.

**The build step still opens the session.** `next.config.ts` calls
`initOpenNextCloudflareForDev()`, which also calls `getPlatformProxy()`.
The `pages:build` log of run 50002672402 shows "Establishing remote
connection..." with no error, using the token's Workers Scripts: Edit
alone. That is observed behaviour, not a documented guarantee: Cloudflare's
docs don't state the permission a remote proxy session needs **(needs
verification)**. So `pages:build` keeps the token in its env. Removing
the session from the build too (run `initOpenNextCloudflareForDev()` only
under `next dev`) would change `next.config.ts` and the build ID, so it
is left as a separate change.

## Minutes

**Allowance:** GitHub Free includes **$12 of Actions compute a month** for
private repositories. It is "expressed as a monetary amount, not a fixed
number of minutes". A standard Linux 2-core runner costs **$0.006 a
minute**, so $12 is about **2,000 minutes**. Public repositories are free.
Source: [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions),
read 2026-12-17.

**Estimated cost per run.** These are estimates from the laptop's timings;
nothing was measured on GitHub. The runner for a private repo has 2 cores,
probably slower than the laptop. Treat these as ranges.

| Step | Estimate |
|---|---|
| Checkout with full history (`.git` is about 50 MB) | under 1 min |
| `npm ci` (npm cache restored) | 1–2 min |
| Worker secrets check | under 0.5 min |
| `npm run predeploy` | 1–3 min (69 s on the Windows dev machine, 2026-12-17) |
| `npm run pages:build` | 3–8 min (the laptop took about 1m20s on 2026-08-30; the site has grown since, and the runner is slower) |
| `populateCache local` | under 1 min |
| `wrangler versions upload`, content-only (about 33 files) | about 1 min |
| `wrangler versions upload`, code change (about 4,950 files, about 1.7 GB) | 5–19 min (the laptop's 10–19 min is limited by home upload speed; GitHub's network is likely faster **(needs verification)**) |
| **Upload run, total** | **about 9–17 min** for content-only; **about 15–35 min** worst case |
| Promote run | about 2 min |
| `ci.yml` per push (measured on GitHub, Dec 2026: 54 s – 1 min 19 s) | about 1–2 min |

**Deploys that fit in 2,000 minutes a month:**
- **Typical**, with 15 min upload + 2 min promote = 17 min: about **110**.
- **Worst case**, with 35 + 2 = 37 min: about **50**.

`ci.yml` comes off the same allowance: 60 pushes a month is about 100 min.
That is far more than this site needs.

**Caching:**
- **npm cache** (`actions/setup-node` `cache: npm`, keyed on
  `package-lock.json`). `npm ci` restores packages from GitHub's cache
  instead of the npm registry. The expected saving is about 0.5–1 min a
  run **(needs verification)**. It doesn't change what gets built.
- **Build-ID ledger** (`~/.synfracore-build-ids.json`, a few KB). It is
  carried between runs, so that `check-build-id`'s "same ID, different
  chunks" check works in CI the same way it does on the laptop.
- **Not cached: Next's `.next/cache`.** The laptop flow deliberately deletes
  `.next` before every build. A stale `.next` caused two real incidents
  (CLAUDE.md, "Deploying to production"). CI starts clean every time, which
  keeps the same rule.

Cache storage is 10 GB per repository on Free.

---

## The build ID (why content-only deploys still upload about 33 files)

`scripts/lib/build-id.mjs` hashes:
- the tracked and untracked files (minus markdown, `docs/`, `scripts/`,
  `.github/` and `.env*`);
- the `NEXT_PUBLIC_*` values;
- the Node **major** version;
- `BUILD_ID_SALT`.

For the same commit, CI and the laptop give the same build ID:
- **Node:** CI uses Node **22**, from `.nvmrc`. The WSL folder runs Node
  22.23.2 (checked 2026-12-17).
- **`NEXT_PUBLIC_*` values:** CI reads them from `wrangler.jsonc`. They are
  identical to `.env.local` (compared by hash).
- **Workflow files:** `.github/` is excluded from the hash.
- **Untracked files:** none in CI. The WSL folder's only modified files are
  the four that `next build` rewrites, and all four are excluded or
  normalised.

So switching from the laptop to GitHub doesn't, by itself, force a full
re-upload. The GHA1 change itself does change the ID once, because it adds
`.nvmrc` and changes `package.json`. **(needs verification)** on the first
two CI runs: a content-only change should show about `Uploaded 33 of …`.

---

## Setup log

| Date | Step | Done by | Result |
|---|---|---|---|
| 2026-12-17 | Cloudflare API token created (custom, Account policy, Workers Scripts: Edit only) | Owner | Done; stored in the password manager |
| 2026-12-17 | GitHub repository secrets added (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`) | Owner | Done; `gh secret list` shows all 3 names, set 06:08–06:11 UTC (names only) |
| 2026-12-17 | `wrangler secret list` checked (names only) | Owner | 6 names present, both required ones included |
| 2026-12-17 | Telegram cron removed with `npx wrangler triggers deploy` | Owner | Done |
| 2026-12-17 | First GitHub upload (run 50002672402, commit `c7070ab`) | Owner | Failed at `populateCache local` (remote proxy session needs auth); fixed on branch `fix/gha1-populate-cache`, no token change needed |
| — | First GitHub upload and promote | Owner | Pending |
