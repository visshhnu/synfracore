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

1. In the Cloudflare dashboard, open **My Profile → API Tokens → Create Token**.
2. Next to **Create Custom Token**, click **Get started**.
3. **Token name:** `synfracore-github-deploy`.
4. **Permissions:** add exactly one row:
   **Account** · **Workers Scripts** · **Edit**.
5. **Account Resources:** **Include** · *your account* (the one that owns the
   `synfracore` Worker). Do not choose "All accounts".
6. **Zone Resources:** none. The workflows don't change routes or domains.
7. **Client IP filtering:** leave it empty (GitHub's runner IPs change on every run).
8. **TTL:** set an end date about 12 months out, and put a reminder in your
   calendar to rotate the token before then.
9. Click **Continue to summary**, then **Create Token**. Copy the token. It is
   shown only once. Never paste it into a chat, a file or the repo.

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
(code `10000`), edit the token and add **Account · Workers KV Storage ·
Read**, then run it again. If it still fails, add the rows the error names,
one at a time. Don't switch to the full template.

### 2. Add three repository secrets on GitHub

In the repo, open **Settings → Secrets and variables → Actions → Repository
secrets → New repository secret**. Add these three:

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | The token from step 1. |
| `CLOUDFLARE_ACCOUNT_ID` | Your account ID. In the Cloudflare dashboard, open **Workers & Pages**: the **Account ID** is in the right-hand panel. |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | The **same** value as in `~/synfracore-ip7-g/.env.local`. Copy it from the terminal straight into GitHub. |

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

**Why this matters now:** today's laptop build also copies the values in
`.env.local` into the Worker bundle. The Worker uses those copies as a
fallback when a key isn't set as a Worker secret. A GitHub build has no
`.env.local`, so that fallback is gone.

If either name is missing, add it from the WSL folder, **right after a
promote** (not between an upload and its promote):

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

These secrets stay in Cloudflare too, and CI never touches them:
`CERT_ID_SECRET`, `RESEND_API_KEY`, `DIGEST_SECRET`,
`CLERK_WEBHOOK_SIGNING_SECRET` and `TELEGRAM_BOT_TOKEN`. If one is missing,
the upload run shows a warning but continues.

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
