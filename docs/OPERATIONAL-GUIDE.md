# SynfraCore — Operational Guide

This is the practical reference: how the platform is built, how to deploy it
safely, how to author premium exam content without corrupting data, and
where to look for more detail. It's meant to be picked up cold — by a future
session, a new collaborator, or anyone explaining the system to someone
else.

For the detailed engineering history (audits, incidents, rollout logs), see
`docs/audit/` — this document is the short, current version of "how things
actually work," not a replacement for that history.

---

## 1. Architecture Overview

**What this is**: a single-account, multi-"academy" learning platform
(DevOps, Cloud, Healthcare Coding, Exam Prep, Entrepreneurship & Business
Ventures, and ~17 more — 22 academies total, 260 technologies, verified
against `lib/data/academies.ts` directly), covering both technology and
non-technology (competitive exams, healthcare, life essentials,
government-scheme financing) content under one product.

**The actual current stack** — this matters because some older docs
describe a stack that hasn't been true since mid-2026:

| Layer | Technology | Notes |
|---|---|---|
| Frontend | Next.js (App Router) | TypeScript throughout |
| Hosting/Deploy | **Cloudflare Workers**, via `@opennextjs/cloudflare` | **Not** `@cloudflare/next-on-pages`, **not** a Cloudflare Pages project. Migrated 2026-07-19 — see `docs/audit/07-roadmap-final.md` Part 4l for the full cutover record. |
| Edge bindings (`wrangler.jsonc`) | `BLOG_KV` (KV), `AI` (Workers AI), `ASSETS`; Cron Trigger **paused** 2026-12-17 (`"crons": []`, see "Cron Triggers" in §4) | **No D1 binding exists.** Several older docs say the OpenNext adapter uses D1 — verified against `wrangler.jsonc` directly, 2026-12-07: it doesn't. The incremental cache is OpenNext's **read-only static-assets cache** (`open-next.config.ts`, since 2026-11-25): prerendered pages are served from `ASSETS` (live `x-opennext-cache: HIT`, PERF1 `docs/perf/slow-pages-2026-12.md`). There is no R2/KV/D1 cache, so ISR `revalidate` has no writable store — pages change only on deploy. (Corrected 2026-12-17: this row used to say no incremental cache was configured.) |
| Primary database | **Supabase (Postgres only)** | Supabase's own Auth is **not** used — see below |
| Auth | **Clerk** | Issues the session JWT; Supabase trusts it via native Third-Party Auth (not the deprecated JWT-template method) |
| Payments | Razorpay (India) + Stripe (global) | Not yet integrated |
| AI | **Cloudflare Workers AI** (native `env.AI` binding, `llama-3.1-8b-instruct-fp8-fast`) | Replaced the Anthropic Claude API 2026-09-11 to remove per-token cost — see Section on `/api/ai` below. Gated behind `AI_ASSISTANT_ENABLED` (defaults closed for a fresh local setup), currently **live in production** |

**Auth model, precisely**: Clerk issues the JWT. Supabase trusts it
directly (Authentication → Sign In / Providers → Clerk in the Supabase
dashboard). The `users.id` column is Clerk's user ID as **TEXT**, not a
Postgres UUID. Every RLS policy checks `auth.jwt()->>'sub'` — never
`auth.uid()`, which only works with Supabase's own native auth.

**The request gate is `proxy.ts`** (renamed from `middleware.ts` in
Cleanup 1, Next.js 16 — any doc still saying `middleware.ts` is stale).
It runs Clerk's middleware on every request except paths matched by its
own `PUBLIC_STATIC_PREFIXES` list, which it checks first and routes
straight through a no-op `fallbackMiddleware` instead:
`/academies`, `/blog`, `/roadmaps`, `/learn`, `/careers`, `/career`,
`/certifications`, `/about`, `/privacy`, `/terms`, `/contact`,
`/community`, `/interview`, `/labs`, `/projects`, `/pyqs`,
`/troubleshooting`, `/search`, `/ai-assistant`, `/resume-builder`,
`/practice`, `/emr-practice`, `/daily`, `/hi` (plus `/` itself). These are
the fully-static, never-`auth()`/`headers()`/`cookies()`-server-side pages
— see `CLAUDE.md`'s "Middleware invariant" section for the rule on adding
a new one. **`/question-bank` is deliberately NOT in this list** — its
catalog page (`app/question-bank/page.tsx`) calls Clerk's `auth()` (not
`currentUser()` — a cheap, no-Backend-API-call read of the already-present
session token) to show "Continue" vs. "Start" per paper for a signed-in
visitor, so it still needs the real middleware to run. See the
`/question-bank` perf fix (commit `60e5058`,
`reports/question-bank-static-plan.md`) for why `auth()` and not
`currentUser()` specifically.

**Supabase API keys**: the public key the app ships with
(`NEXT_PUBLIC_SUPABASE_ANON_KEY` — confusingly named now; it's the
*publishable* key) is already in the new `sb_publishable_…` format, not
the legacy `anon` JWT (`eyJ…`). Supabase is deprecating the legacy
`anon`/`service_role` JWT key format in early 2027; legacy keys keep
working until Supabase actually disables them
(supabase.com/docs/guides/getting-started/api-keys). **Open item**: check
whether `SUPABASE_SERVICE_ROLE_KEY` (set only in `.env.local`/Cloudflare
secrets, not committed) is still a legacy `eyJ…` key, and if so, plan a
move to a new `sb_secret_…` key before legacy keys are disabled. New
secret keys must be sent via the `apikey` header and don't work from a
browser (they're not a JWT, so they can't be used as a client-side anon
key either). `lib/supabase/serviceRole.ts`'s `createServiceRoleClient()`
calls `@supabase/supabase-js`'s `createClient(url, key)` directly, which
always sends `key` via the `apikey` header already (confirmed in the
installed `@supabase/supabase-js@2.110.0`'s own source) — so swapping the
`SUPABASE_SERVICE_ROLE_KEY` env var value from an `eyJ…` key to an
`sb_secret_…` key should need **no code change** in this repo. This
wasn't tested end-to-end against a real `sb_secret_…` key this session —
confirm with a real key in a non-production environment before relying on
it.

**The Supabase database password is not used by the running app at
all.** The app only ever talks to Supabase over HTTPS via
`NEXT_PUBLIC_SUPABASE_URL` + the publishable key (client-side) or the
service-role key (server-side) — verified: no `postgres://`/`DATABASE_URL`
anywhere in app code or `.github/workflows/ci.yml`. The DB password is
only needed for direct Postgres tooling (`pg_dump`, `psql`, the E1 backup
job). Resetting it in Supabase Dashboard → Database → Settings does not
affect the live site.

**If you find a doc that describes Cloudflare Pages, `wrangler.toml`, or
`wrangler pages deploy`**: it's stale. The real config file is
`wrangler.jsonc`, and the real deploy command is `wrangler deploy` (see
Section 2). `README.md` and `CLAUDE.md` are the two files that should
always reflect the current stack — if either drifts, fix it there, not just
here.

**Content storage**: markdown files under `public/content/{academy}/
{technology}/{section}.md`, indexed by a generated registry
(`lib/content/index.ts`, built by `scripts/generate-content-registry.mjs`
— see Section 7's registry-regen rule). Two parallel content systems exist
for exam-prep material: `/academies/{academy}/{technology}/{section}` (the
main academy system) and `/learn/{board}/{subject}/{chapter}` (a
chapter-wise system for board/competitive exams, backed by
`lib/data/education.ts`) — the same subject can legitimately have content
in both, they're not duplicates of each other. A third, standalone system,
`/schemes` (`app/schemes/page.tsx` + `components/schemes/SchemeNavigator.tsx`),
is not nested under `/academies` at all — it's a public Scheme Navigator
backed by the `government_schemes` table (`docs/government-schemes-schema.sql`,
`lib/supabase/governmentSchemes.ts`), independently tracking financing-scheme
freshness (verified-date-driven `fresh`/`due-for-review`/`stale` badges,
computed live, never stored) separately from each scheme's own operational
`status` (active/closing-soon/expired/superseded/phase-transition) — the two
signals are intentionally orthogonal, not duplicates of each other.

---

## 2. Deploy Process

**From GitHub (GHA1, 2026-12-17) — the primary path once the owner has done
its one-time setup:** the same three steps (upload → preview check →
promote) run as two manual GitHub Actions workflows,
`deploy-upload.yml` and `deploy-promote.yml`. They start only on
`workflow_dispatch`, build only commits that are on `main`, and never
route traffic until promote is run. Owner setup, the run steps, rollback
and the "failed halfway" table: `docs/DEPLOY-FROM-GITHUB.md`.
One-time setup as actually done on 2026-12-17 (token screens, secrets, setup log): `docs/DEPLOY-FROM-GITHUB.md`, "One-time setup" and "Setup log".
`check:workflows` (Section 3) keeps them dispatch-only, read-only and
SHA-pinned. The steps below are the **laptop fallback**. Use them when
GitHub Actions is down or out of minutes. They stay valid.

One difference matters. A laptop build copies `.env.local` into the Worker
bundle, and OpenNext's `next-env.mjs` uses those values for any key the
Worker env lacks. A GitHub build has no `.env.local`. So
`CLERK_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` must exist as Worker
secrets (`npx wrangler secret list`), and the upload workflow refuses to
build without them. Keep them set there for laptop builds too.

This is the real process currently in use, not the rsync-from-`/mnt/d` +
plain `wrangler deploy` flow described in older docs/CLAUDE.md — that flow
is superseded by the version-based staged rollout below. The underlying
lessons it was built from are unchanged and still apply here: build from a
native filesystem (never a Windows-mounted drive), copy `.env.local` fresh
every time, and always read the `wrangler.jsonc` diff before deploying —
see the two real incidents that produced those rules (homepage outage from
a Windows-mounted-drive build; a Clerk key regression from a stale
`.env.local`) in `docs/audit/07-roadmap-final.md`.

### Step 1 — CC branch, review, fast-forward to `main`

Claude Code works on a branch, pushes it, the tech lead reviews it, then CC
fast-forwards `main` with `git merge --ff-only` (never a merge commit).
**Never run two CC sessions against the same working folder in parallel** —
one session's branch switch or working-tree edit can stomp the other's.

### Step 2 — Build, from the one build folder

The owner builds in WSL, always from the **same, single** build folder —
`~/synfracore-ip7-g`, a native (non-`/mnt/d`) git clone — with the VPN
switched off (a Cloudflare connect timeout during the build is the usual
symptom of VPN interference; see the failure list below):

```bash
git fetch origin && git checkout main && git reset --hard origin/main && git log --oneline -1
rm -rf .next .open-next
npm ci
npm run predeploy
npm run pages:build
npx opennextjs-cloudflare populateCache local
npx wrangler versions upload
```

`npm run predeploy` is the full build-guards gate — see Section 3 for every
check it runs. `npm run pages:build` regenerates the content registry,
content dates, EMR codes, and the daily-question pool, then runs
`opennextjs-cloudflare build`. `wrangler versions upload` uploads a new,
**not-yet-live** Worker version and prints a preview URL and a version ID —
nothing a visitor to synfracore.com sees changes at this point.

Because this build folder is reused (not re-cloned each time), there is no
separate "copy `.env.local` fresh" rsync step — `~/synfracore-ip7-g/.env.local`
is the one real copy, and `NEXT_PUBLIC_*` values are still baked into the
client bundle from whatever is in it at build time, independent of
Cloudflare's dashboard secrets (which only affect server-side runtime
reads). If `.env.local` there is ever edited, treat it with the same care
the old rsync-copy step was written to enforce.

If `wrangler.jsonc` changed, diff it before continuing — its `vars` block
is easy to corrupt silently:

```bash
git diff -- wrangler.jsonc
```

### Step 3 — Preview check, on the versioned preview URL

Check the just-uploaded, not-yet-promoted version at its own preview URL —
`https://<id>-synfracore.vishvibeofficial.workers.dev`, where `<id>` is the
version ID `wrangler versions upload` printed. Two small curl helpers make
this quick to repeat:

```bash
BASE="https://<id>-synfracore.vishvibeofficial.workers.dev"

# chk <path> [expected_code=200] — asserts the status code and shows a
# snippet of the body, so a 200-with-an-error-page doesn't slip through.
chk() {
  local path="$1" expected="${2:-200}" code
  code=$(curl -s -o /tmp/chk_body -w "%{http_code}" "$BASE$path")
  if [ "$code" != "$expected" ]; then
    echo "FAIL $path — expected $expected, got $code"; return 1
  fi
  echo "OK   $path — $code"; head -c 200 /tmp/chk_body; echo
}

# nochk <path> — just prints the status code with no pass/fail assertion,
# for paths where the "right" code depends on auth state (e.g. a protected
# route redirecting signed-out) rather than always being 200.
nochk() {
  curl -s -o /dev/null -w "%{http_code}\n" "$BASE$1"
}

chk "/"
chk "/academies/devops/docker/overview"
nochk "/question-bank"
```

Two things curl can't catch, worth checking manually every time:

- **The Clerk `live` publishable key doesn't load the sign-in form on a
  `workers.dev` preview domain** (Clerk ties the key to the production
  domain) — so sign-in/sign-out is verified on production right after
  promoting (Step 4), not here.
- **Client-rendered widgets don't appear in curl output** — the homepage's
  exam-countdown cards, for example, only render after the page hydrates in
  a real browser. Check those in a browser against the preview URL, not via
  curl.

### Step 4 — Promote

```bash
npx wrangler versions deploy <id>@100% -y
```

This makes the version live on synfracore.com. **Rollback** is the exact
same command with the previous version's ID. Keep a short log of the last
few live version IDs so a rollback target is always at hand — verify the
real IDs with `npx wrangler deployments list` where possible; otherwise
mark an entry "from deploy logs" rather than guessing:

| Deploy | Version ID |
|---|---|
| D2 | `21c7b5a0` |
| D3 | `4f6a9cfe` |
| Cleanup-1 | `1d493c3e` |
| QB-1 | `86503151` |
| D4 | `592c9e4c` |

*(table above is from deploy logs, not independently re-verified against
`wrangler deployments list` this session — no Cloudflare auth was
available; re-verify before trusting it for an actual rollback.)*

### Step 5 — Post-deploy verification on production

Sign in on synfracore.com, open `/dashboard`, and start one question-bank
paper. This is in addition to, not instead of, the "all of these, every
time" checklist already in `CLAUDE.md`'s "Deploying to production" section
(homepage 200, a nested content page 200, the question-bank Start flow,
sign-in/sign-out, the Academies dropdown actually expanding) — that
checklist is unchanged by this process rewrite.

### Common failures and fixes

- **Cloudflare connect timeout during the build** — almost always the VPN;
  turn it off and retry from the `npm run pages:build` step.
- **A `docker:26-dind` CSS warning during the build** — harmless; it's a
  warning, not a failure, specific to production builds (`next dev` runs
  in webpack mode and doesn't hit it).
- **The placeholder `P` URL mistake** — a leftover placeholder value
  (e.g. a `P`-prefixed example URL) accidentally shipped as a real link;
  worth a quick grep over whatever changed before trusting a deploy that
  touched links/URLs.

### Build ID — when it changes, and how to force a new one (2026-12-13)

**Why it exists:** Next writes its build ID into every prerendered page,
and OpenNext stores about 4,700 page files as static assets. With Next's
random build ID every page file changed on every build, so each deploy
re-uploaded about 4,950 assets (about 1.7 GB, about 19 minutes) even when
nothing had changed. wrangler only uploads assets whose content hash is
new, so `next.config.ts` now sets `generateBuildId` from
`scripts/lib/build-id.mjs`.

**How the ID is built:** it is a SHA-256 over every tracked or untracked
(not git-ignored) file, excluding:
- markdown (`*.md`, including all of `public/content/**`);
- `docs/`, `reports/` and `scripts/`;
- the two generated, server-only date files (`lib/content/last-updated.ts`
  and `lib/content/source-dates.ts`);
- the check-only `data/fact-corrections.json`,
  `data/security-safety-allowlist.json` and `data/content-expansion.json`;
- `next-env.d.ts` and every `.env*` file (secret values are never hashed).

`tsconfig.json` counts only through the compiler options that change the
bundle (`baseUrl`, `paths`, `jsxImportSource` and the decorator flags),
because `next build` rewrites the rest of the file during the build.

It also covers the `NEXT_PUBLIC_*` values and the Node major version. CRLF
line endings are normalised, so a Windows checkout and the WSL folder
agree.

- **The ID changes on:** any change to code, config, `lib/data/**`,
  `public/` assets outside `public/content`, `package-lock.json`, a
  `NEXT_PUBLIC_*` value, the Node major version, or a markdown file being
  **added or removed** (that regenerates `lib/content/index.ts`, which the
  client bundle imports).
- **The ID stays the same on:** edits to existing markdown files, and
  check-only data. Only the pages that render that markdown change, plus
  `sitemap.xml` (its lastmod) and the `.md` asset itself.
- **To force a new ID** without a code change (for example to make every
  open tab do a full reload): build with `BUILD_ID_SALT=<anything new>
  npm run pages:build`.
- **Guard:** `pages:build` ends with `scripts/check-build-id.mjs`. It fails
  when:
  - `.next/BUILD_ID` is missing or not the deterministic format;
  - recomputing the ID twice doesn't give the build's ID;
  - the route cache is stored under a different ID;
  - the same ID was built before with different client chunks or server
    actions.

  The guard keeps a ledger at `~/.synfracore-build-ids.json`, outside the
  rsync'd folder. If the last check fails, an input is missing from the
  hash: set `BUILD_ID_SALT`, rebuild, and add the input to `build-id.mjs`.
  `npm run test:build-id` (part of `predeploy`) pins these rules.

**Measured (three clean local builds, 2026-12-13):** each build has 7,994
assets after `populateCache local` (the deploy step that copies the route
cache into `.open-next/assets/cdn-cgi/_next_cache`), 4,937 of them
route-cache files.
- **Build with no change:** 0 page files differ. 33 `__fetch` cache
  entries (184 KB in total) still differ, because they are Supabase
  responses saved with their per-request headers (`date`, `cf-ray`,
  request ID).
- **One markdown edit:** only that page's cache file, `sitemap.xml` and
  the `.md` asset differ, plus the same 33 fetch entries.

Before this change, every deploy uploaded about 4,950 files (about 1.7 GB).

**Why client navigation stays correct after a content-only deploy:**
- **Navigation fetches fresh content.** A soft navigation fetches the
  target page's RSC payload from the server, which serves it from the new
  deploy's route cache. The new content arrives even though the build ID
  is unchanged.
- **The open tab's JavaScript still fits.** The payload references client
  chunks by content-hashed file names. A content-only deploy has the same
  chunk set, which the ledger check proves, so the chunks the tab already
  loaded match the payload.
- **Code changes still force a reload.** A new ID still makes old tabs do
  a full reload on their next navigation, exactly as before.
- **The one caveat is unchanged:** Next's in-memory router cache can show
  a page the tab already visited for up to 5 minutes (the default
  `staleTimes.static`). Pages are served with `cache-control: max-age=0,
  must-revalidate`, so a reload always shows the new version.

**Sitemap:** `app/sitemap.ts` sets each page's `lastModified` from its last
git change, never from the build time:
- content pages use `lib/content/last-updated.ts`;
- other pages use `lib/content/source-dates.ts`, both written by
  `generate:content-dates`;
- a page with no known date has no `lastModified`.

So `sitemap.xml` only changes when a page did.

---

## 3. Build Guards

Every script `npm run predeploy` runs, in the order it runs them (real
script names from `package.json`, as of this writing). This is the single
gate every branch must pass before it can be fast-forwarded to `main`.

1. **`validate:roadmaps`** — a roadmap step's `techLinks` must resolve to a
   real Technology, every step must have a matching link, and no two
   different steps may resolve to the same URL ("collapsed steps"). Guards
   against roadmap steps silently dead-ending at `/academies`.
2. **`validate:content-quality`** — guards against the 2026-07-11
   contamination incident: ~49 bulk-generated files that had carried
   scraped chatbot-widget UI chrome and (in one case) a real person's
   personal data, plus broken code blocks and mid-sentence cutoffs.
3. **`validate:no-hardcoded-stats`** — guards against NF-6: marketing pages
   once hardcoded stat literals (890+ technologies, 11 academies, etc.)
   that drifted from the real counts; stats must compute from live data.
4. **`validate:content-fences`** — guards against an unbalanced code-fence
   edit (found twice during the Phase 3 visual-depth rollout, 2026-08-27)
   silently turning the rest of a section into unfenced plain text.
5. **`validate:interview-bank`** — structural validator for
   `lib/data/interview-bank/*.ts`; catches a dangling lesson key or a
   duplicated id that would otherwise fail silently at runtime.
6. **`check:interview-overlap`** — checks every interview-bank entry's
   question/answer/lookFor text against the whole content corpus; IP-5's
   review found real overlap this way.
7. **`test:jd-match`** — regression harness for `lib/interview/jdMatch.ts`
   + `skills.ts` (JD-1), asserting real matcher behavior on fixed JDs.
8. **`test:mis-sql`** — re-executes every SQL answer in the MIS-executive
   interview bank (IP-6 §C) against a fresh load of the real dataset.
9. **`test:mis-excel`** — the Excel/Sheets equivalent of `test:mis-sql`
   (IP-6 review round 2); formulas reimplemented in JS, checked against
   hand-derived expected values.
10. **`test:resume-parse`** — regression tests for the Resume Builder's
    pure parsing/export/JD-match logic (IP-7 Part F).
11. **`check:resume-offline`** — static scan confirming the Resume Builder
    stays AI-free and network-free, as it was built to be (IP-7 Part F).
12. **`test:seo-overrides`** — proves `lib/data/seoOverrides.ts` changes
    exactly the metadata it should and nothing else (Phase-B1 Part 1.3).
13. **`test:fact-corrections`** — unit test proving correction-matching in
    `scripts/lib/fact-corrections.mjs` is context-gated, not bare-value
    (Phase-B1 Part 2).
14. **`check:facts`** — PE-1 Part 2: a `:::simple` box enrichment must
    never change a page's actual facts (numbers, codes, URLs, code-block
    text) versus `origin/main`. **Safety removals (SEC1b Part A,
    2026-12-12):** when content is deleted because it is unsafe to publish
    (e.g. antivirus-bypass code), its `data/fact-corrections.json` entry uses
    `kind: "safety-removal"` and `oldSha256` (the SHA-256 of the exact
    removed fact) instead of `old`, plus a safe verbatim `context` line from
    the old file and a `date`, so the audit trail never re-stores the unsafe
    text. `test:fact-corrections` covers the matching rules.
    **SEC1b Part F (2026-12-13):** a whole content file deleted on purpose
    (for example an unreachable draft) needs a `kind: "file-deletion"`
    entry. It carries `oldSha256`, the SHA-256 of the file's full old text
    with LF line endings, so it pins exactly the file that was removed, plus
    a `context` reason and a `date`, and never `old`/`new`. `check:facts`
    still fails the deletion if `lib/content/index.ts` maps any route to
    that file.
    **SEC1 (2026-12-12):** `check:facts` also
    runs `check:cert-facts` (`scripts/check-cert-facts.mjs`, also runnable
    alone), which guards `lib/data/certFacts.ts`, the security
    certification facts (CompTIA Security+/PenTest+/CySA+, CEH, OSCP+,
    eJPT, PNPT, HTB CPTS). Every source must be https on the provider's own
    domain. `verifiedOn` warns at 90 days and fails at 180, like
    `check:exam-dates`. Domain weights must sum to 100. An unknown fact
    must use the `CHECK_OFFICIAL` text ("check the official site"); guess
    words such as "~", "approx", "expected" and "TBD" fail.
    **SEC1b Part D (2026-12-13):** every certFacts entry now has `aliases`
    (the names the cert goes by in lessons) and may have `courseVersion`
    (CEH: "v13 (CEH AI)"). `check:cert-facts` also scans
    `public/content/security/**/*.md`: a `$` amount within 60 characters of
    one of a cert's aliases, on the same line, must appear in that cert's
    certFacts entry. Otherwise it fails. To quote a new price, add it to
    certFacts with its official source first; otherwise write "Check the
    official site".
15. **`check:icd10-sitewide`** — scans every healthcare content file (now
    including `lib/data/quizzes.ts`, per Cleanup-1) for any ICD-10-CM-
    looking token and fails on anything that isn't a real FY2027 code or a
    valid prefix of one (PE-1 review round 2, item 6).
16. **`generate:emr-codes`** — regenerates the Practice EMR's code-lookup
    JSON before the EMR validator below runs against current data.
17. **`validate:emr-cases`** — guards Practice EMR case data for medical
    accuracy and the "generic, clearly fictional" rule (Phase-D2 Part 2).
    The Excludes1 warning here is expected until the CDC's Excludes1
    tabular data file is added — see Section 5's maintenance calendar.
    **EMR v3 (2026-12-12) added check 10 (OASIS / Plan of Care / SDOH)**,
    for every case that has a `review` (the run prints "EMR v3 review:
    n/10 case(s) have it"; a case without one is reported, not failed,
    while the cases are written one at a time). The review pages must show
    only billable codes, no SDOH code, no undocumented diagnosis word and
    no answer-giveaway word (`V3_GIVEAWAY`: consistent, flag, error,
    missing, should, measurable, query, fix, Z55–Z65 …). Every item needs
    `whyPlain` (1–3 sentences, ≤ 30 words each), `source`,
    `correctAction` ("no action" exactly when consistent; on OASIS,
    "fix code" only for M1021/M1023), and evidence quotes found on one
    line of the cited page. A clinician flag's `nextStep` must ask
    "Please review" and must not be leading. Per case: 6–10 OASIS items,
    7–10 POC locators, 2–5 seeded findings in total. Every OASIS `source`
    cites its item's first page in the OASIS-E2 Guidance Manual
    (`V3_MANUAL_PAGES`, CMS, effective 2026-04-01 — printed page numbers
    equal PDF page numbers; verified 2026-12-12 against the downloaded
    PDF); every POC `source` that cites 42 CFR 484.60(a)(2) names the
    locator's sub-item (`V3_CFR_SUBITEM`: 10 (x), 11/13 (i), 14 (iii), 15
    (xi), 16 (ix), 17 (xvi), 18A (vii), 18B (viii), 19 (ii), 21 (iv), 22
    (xiv)). Key rules: M1021 = the coding key's primary and never V/W/X/Y;
    M1023 = the required secondaries; the printed M1021/M1023 rows and POC
    Locators 11/13 must agree with the item's status (equal to the key ⇔
    consistent); a V–Z code row has no symptom control rating ("—");
    M1028 agrees with the codes, or with documentedDiagnoses on a query case
    (diabetes → 2, PVD/PAD → 1, else 3); M1033 "10" is exclusive (a
    flagged M1033 may leave its key to the clinician); M1311 never counts
    Stage 1; O0110 uses the instrument's row ids (C1 oxygen ⇔ Z99.81, J1
    dialysis ⇔ Z99.2, Z1 none, exclusive); K0520 is A/B/C/D or Z. SDOH
    interview answers must be printed as OASIS-E2 responses ("2 –
    Sometimes", "0 – Yes", "A – Patient lives alone"), with the number
    matching the label; codes are billable, follow the mapping, are
    screened positive only by B1300/D0700 2/3/4, M1100 row A or **A1255 = 0
    (Yes — 0 means Yes in A1255)**, their screen line is on the excerpt,
    and are never primary. **Updated 2026-12-16 (fix/emr-sdoh-rules): the
    answer is a screen; the code follows the documentation.** Every key
    code cites a documented problem/risk line (`evidence`, never the OASIS
    answer row) that describes its problem, plus guideline I.C.21.c.17 and
    its FY 2027 ICD-10-CM Index entry (`lib/emr-practice/sdohRules.ts`,
    shared with `test:emr-v3`). A screen-positive answer with no documented
    problem is "not coded" and its reason gives the rule (I.C.21.c.17; for
    D0700 loneliness, R45.89 + provider documentation + flag to the
    clinician). Once all 10 cases have a review, the set must keep at
    least one case with zero OASIS findings, one with zero POC findings,
    and each SDOH pattern (Z60.2 with a documented need for help, M1100
    row A with no documented problem → not coded, Z59.82 from A1255 = 0,
    Z60.4 from D0700 = 3 with documented isolation, D0700 positive for
    loneliness only → not coded, Z55.6 from B1300 = 4, A1255 = 7 declined
    → no code). The
    review keys are locked in the snapshot's `reviewCases` (same
    `--update-answer-key-snapshot` procedure). Mutation-tested on
    2026-12-12: 10 planted defects, all caught; the fix round added 14 more
    (A1255 0 = Yes, response format, scale label, manual page, CFR
    sub-item, O0110 row id, rating on a Z code, printed M1021 and Locator
    11 vs status, the set-wide coverage, M1028 on the query case, K0520
    letter, too few locators), all caught.
    **EMR v2.1 (2026-12-09) added three rules:**
    - *Answer-key lock.* Every case's answer key (primary, secondary,
      acceptAlso, queryNeeded) must equal
      `scripts/emr-answer-key-snapshot.json`, taken from `main` 2911e87
      before v2.1. Packet pages and the medication review can never change
      an answer. To change a key on purpose: edit the case, run
      `node scripts/validate-emr-cases.mjs --update-answer-key-snapshot`,
      and say so in the task report.
    - *Packet pages.* 8–14 pages per case, with one fax cover (its
      "Pages: N" must equal the real number of faxed pages), face sheet,
      vitals flowsheet (3–5 readings), progress note, visit schedule,
      duplicate, and one blank or unreadable page. An added page may not
      contain an ICD-10-CM code pattern, or a diagnosis word
      (`DIAGNOSIS_TERMS` in the script) that is not in the case's
      `documentedDiagnoses`. Each `documentedDiagnoses` entry must itself
      be found in the original documents. `DIAGNOSIS_TERMS` is a tripwire
      list, not a full medical dictionary — a human still reads new pages.
    - *Medication review.* One entry per medicine, same order as the
      Medication Profile; reason ≤ 30 words; `sourceDoc` is a real packet
      page (the citation is that field — the old "reason names its source
      page" rule was removed in the fix round, 2026-12-09). A "supported"
      entry needs `supports` from `documentedDiagnoses` and an
      `evidence` quote that is found word-for-word on that page. A
      "no-documented-dx" entry needs `absentTerms`; on any entry that has
      them, none may appear anywhere in the packet — so "not documented" is
      checked, not assumed.
    - *Query wording (fix round, 2026-12-09).* A `queryWorthy: true` entry
      must accept "no-documented-dx" or have a `supports` entry, and its
      reason must contain the word "query". No other reason may contain
      "query" — the rest say "don't code it from the medicine".
    - *Start-of-care dates (fix round, 2026-12-09).* The visit date is read
      from "Visit date YYYY-MM-DD" in the SOC/ROC visit note. On a non-ROC
      case every "Start of care:" / "start of care requested" date on an
      added page must equal it, and so must `patient.socDate` (shown in the banner and queue, and the base for Due — fixed 2026-12-09; case-09, a ROC, keeps its original SOC 2027-02-01). On a ROC case `patient.rocDate` must equal
      it, and every "Resumption of care:" date must too. A non-ROC case may
      not have `rocDate`.
18. **`check:academy-mapping`** — guards against academy mis-grouping
    between the content filesystem layout and the academy that actually
    serves it on the live site (Phase-A Part 1); its "Check 4" is a
    live-route content regression guard specifically.
19. **`validate:practice`** — schema, answer-position balance, and
    domain-weight coverage for every `lib/data/practice/sets/*.ts` file
    (Phase-B2 Part 2).
20. **`validate:quizzes`** — structural validator for the 141-question
    `lib/data/quizzes.ts` bank, which had no checks at all before
    Cleanup-1.
21. **`check:python-blocks`** — every fenced ` ```python ` block in content
    must at least parse as valid Python (Phase-C1).
22. **`check:stale-ai-code`** — flags hard-coded, eventually-deprecated
    chat-model ids and pre-v1 LangChain import paths in code examples
    (Phase-C1/C2).
23. **`check:no-verify-todo`** — `public/content/ai/**` may never contain a
    "(needs verification)" marker or TODO; volatile facts must be rewritten
    as reader guidance with a real citation instead (Phase-C2).
24. **`test:stats-ml`** — recomputes every worked number in the Statistics
    and Machine Learning content independently, via its own from-scratch
    math implementation (Phase-C4 Part 3).
    PRAC1 C1 (2026-12-30): also every computed number in the
    `statistics-practice` set — fixtures in
    `scripts/fixtures/stats-practice-examples.json` name the questions
    that use them; each value must appear in those questions, and any
    number in an answer or explanation must be a stem input, a listed
    convention (0.05, 1.96, 68, 95 …) or a linked fixture.
25. **`test:exam-math`** — recomputes every worked number in the Railway/
    Teaching/Police exam-prep content (now including the `*.hi.md` Hindi
    twins, which the file-walk's `.endsWith(".md")` filter already
    matches) and the exam-strategy practice set (Phase-C5 Part 4).
26. **`check:sitemap-learn`** — guards that every real `/learn` content
    page has a matching `app/sitemap.ts` entry — closes the exact gap
    CC-TASK-PHASE-C5-FIX found (~309 missing `/learn` pages).
27. **`test:marketing-math`** — the Marketing-content equivalent of
    `test:stats-ml`/`test:exam-math` (Phase-C6 Part 3).
28. **`generate:daily-pool`** — builds the static `/daily` question pool
    from already-checked practice sets, ahead of the test below that reads
    its shape (Phase-D3 Part 1).
29. **`test:daily`** — unit tests for `lib/daily/engine.ts`'s pure daily-5
    selection and streak logic (Phase-D3 Part 3).
30. **`check:exam-dates`** — guards `data/exam-dates.json`: official-domain
    sourcing only, a 90-day warn / 180-day fail staleness gate, and every
    `links` entry resolving to a real route (Phase-D3 Part 4).
31. **`check:roadmap-links`** — guards that every roadmap `nextSteps` href
    and every `/career` hub card link resolves to a real route (Phase-D1).
32. **`test:qb-status`** — proves the batched attempt-status reducer
    (`pickAttemptStatuses()`) returns exactly what the old per-paper calls
    would have (QB-1 Fix 2 equivalence test).
33. **`check:hindi`** — structural guard for the 8 hand-written `/hi` Hindi
    pilot pages: English twin exists, number/`<!-- example: id -->` tag
    parity, sentence length, Devanagari-letter percentage, hreflang wiring
    (Phase-D4 Part 4).
34. **`test:emr-input`** — tests the Practice EMR's forgiving ICD-10-CM
    code entry (`lib/emr-practice/normalizeIcdCode.ts`): trim/uppercase,
    comma-as-decimal, leading 1/0 typed for I/O, a missing dot, and
    multi-code detection (`fix(emr-practice)`, cf60396).
35. **`check:overclaims`** — guards against marketing overclaims about
    SynfraCore itself in user-facing files ("most comprehensive", "#1",
    "trusted by", "Crack Every Exam", "Get Hired", "Expert-written", job or
    pass guarantees). Factual uses about something else go in the script's
    `ALLOW` list with a reason (T1/T1b). **Also guards pricing wording
    (P1):** `app/about/page.tsx` and `app/terms/page.tsx` may say
    "everything … is free" only together with the launch-period sentence
    ("free for signed-in users during our launch period and may need a
    paid plan later"). **Figures (LESSON16–18, owner decision 2027-01-01):**
    (1) *Growth and market size* — a growth word within 40 characters of
    "N%/year" (per year, annually, YoY, CAGR), CAGR next to
    market/industry/sector, or a crore/billion/trillion amount next to
    market/industry/sector/economy fails unless the same line names a
    source and a year ("Source: NASSCOM, 2025"); no label makes these
    pass. (2) *Pay* — shorthand (₹8L, ₹56K, ₹1Cr, $45K) or full-amount
    ranges (₹48,480+, $45,000-$67,000) on a pay line (salary, CTC,
    stipend, package, compensation, earn…, wage, basic pay, emoluments,
    pay scale/level, /mo, per month, LPA) pass only when their block — the
    fenced code box or blank-line paragraph — carries "Approx. … as of
    <Month> <year>" (house label: "Approx. ranges as of Jan 2027; varies
    by city, company and experience."), or the line names a pay rule with
    a year (Pay Commission/CPC, SNJPC, PRC, Bipartite Settlement,
    notification, Regulations, Rules, Act) or a source with a year.
    Government pay uses the pay-rule form. Productivity and benchmark
    figures (charts/day, clean-claim %, days in AR) carry the same label
    by convention; the check does not detect them. Worked-example amounts
    go in `PAY_ALLOW` with a reason. Fenced blocks are scanned for these
    two rules. `--self-test` runs 31 in-memory cases.
36. **`check:page-trust`** — guards `data/page-trust.json`, the data
    behind the "Sources · Last checked · Expert review" line
    (`components/trust/TrustLine.tsx`): every path is a real route, every
    source is https, dates are valid and not in the future, `preparedBy`
    is null or a non-empty string, `reviewer` is null or a real
    `{ name, credential }` (T1/T1b).
37. **`test:premium`** — keeps the launch-period switch, the access check
    and the labels in step (P1). While
    `PREMIUM_FREE_DURING_LAUNCH` (`lib/billing/config.ts`) is true:
    `hasActivePremiumAccess("any")` must be true and `premiumLabel()`
    must return the "Free during launch" wording. If the flag is ever
    false: the labels must say "needs a premium plan" **and**
    `hasActivePremiumAccess()` must no longer let everyone in — so the
    flag cannot be flipped before a real subscription lookup exists. Also
    fails if a question-bank UI file hard-codes a premium label instead of
    calling `premiumLabel()`. **EMR v2.1 Part 6** added the two messages
    in the "no access" box on `/pyq-bank/[slug]`: signed out →
    `pyqSignInPrompt()` ("Sign in (free) to see the full model answers —
    premium is free during launch."), signed in without access →
    `premiumLabel(false).note`. The old "unlock full model answers" texts
    must not come back.
38. **`generate:icd-search`** — writes the Practice EMR Code Search data,
    `public/data/icd10/A.json … Z.json` (one file per first letter), from
    `data/icd10cm/fy2027-billable-codes.tsv` and
    `fy2027-instructional-notes.json`. Runs in `pages:build` and
    `predeploy`, right after `generate:emr-codes`. The 26 files are
    committed, like `public/data/emr-codes.json`. Sizes on 2026-12-09:
    74,879 codes, 8,484 KiB raw / 637 KiB gzip in total; the largest file
    is `S.json` at 3,388 KiB raw / 207 KiB gzip. The script prints these
    on every run — if the total grows a lot, look before deploying.
39. **`test:icd-search`** — tests the Code Search
    (`lib/emr-practice/icdSearch.ts`) against the generated files: the
    files hold every TSV code exactly once with the same description and
    every instructional note; "diabetes kidney" returns E11.22 in the top
    10; "I13" returns I13.0 first; "pressure ulcer sacral stage 3" returns
    L89.153; an empty query returns nothing; never more than 50 results.
    `test:emr-input` (item 34) also grew in v2.1: it now covers the
    medication-review scoring, the due-date maths, the packet builder, and
    proves the coding score takes no medication input.

40. **`test:progress`** (G0, 2026-12-12) — proves every number in the
    learner-progress feature by fixture: the sync merge is union-only (no
    delete, no downgrade of a completed row, duplicates ignored, the
    2,000-row cap), the API body validation (bad or unregistered slug →
    400, score > total → 400, free text in `detail` → 400, a `userId` in
    the body → 400, over 4 KB → 413, counted in bytes), the dashboard %
    complete (rounded down, capped at 100) and the UTC streak (month end,
    year end, leap day, gap day, "nothing yet today"). It also proves every
    REAL EMR case id, practice-set slug, interview role × level and Daily
    track passes the id rules in `lib/progress/itemIds.ts` — so adding a
    case, set or role can't be silently rejected by the API.
41. **`check:static-no-auth`** (G0, 2026-12-12) — protects the Workers
    CPU fix. Starting from `app/page.tsx`, `app/layout.tsx` and every
    file under a `PUBLIC_STATIC_PREFIXES` route in `proxy.ts`, it follows
    local imports transitively and fails if any reachable file imports
    `auth`/`currentUser` from `@clerk/nextjs/server` or
    `headers`/`cookies` from `next/headers`, printing the import chain.
    Runs in `predeploy` **and at the start of `pages:build`**, so a build
    itself fails. A public page reaches the account only through Clerk's
    client `useAuth()` and `POST /api/progress`.
    PREP13 (2026-12-25): it also tests `proxy.ts`'s `config.matcher`:
    every file under `public/downloads/` and four fixed SOC downloads
    (including `auth.log`) must skip the proxy, so a download never runs
    Clerk, while `/`, `/prep/soc`, `/dashboard` and a question-bank
    page must still run it. The matcher now excludes
    `log|json|jsonl|pcap` too (this also fixed the AI-DevOps workbook's
    `app.log`, which used to go through Clerk).
42. **`test:emr-v3`** (EMR v3, 2026-12-12) — proves the Steps 3–5 scoring
    (`lib/emr-practice/reviewScoring.ts`) on every case with a `review`:
    perfect answers (100%), flag-everything (earns only the real clinician
    flags), all-consistent, miss-everything, partial (right status, wrong
    action = no point) and SDOH over-coding (−1 per wrong code, floor 0,
    each wrong code explained) — 284 checks across all 10 cases. Also
    proves the packet gating: no review
    page before Submit to QA, review pages last, earlier page numbers
    unchanged. Runs in `predeploy` after `test:emr-input`.
43. **`test:security-safety`** (SEC1b Part C, 2026-12-13) — mutation test
    for the security-safety pattern library
    (`scripts/lib/security-safety-patterns.mjs`). It plants one violation per
    Level 1 group, in a code block and in inline code, plus Level 2 and
    scope-line cases, **in memory only**. It proves the false positives stay
    clean: the word "keylogger" in prose, a container `/bin/sh -it`, a tool
    named alone in inline code, a lab nmap scan. It also proves no file
    under `public/content` changed, via a SHA-256 of the tree before and
    after. Since the SEC1b follow-up (2026-12-13) it also loads the real
    `lib/data/labs/security.ts` and, in memory only, plants a command step
    in a template literal, a command in a one-line `"..."` string, a
    command on its own line inside a multi-line template literal, and a
    Level 2 description, each of which must be caught at the right line;
    the before/after SHA-256 now covers all of `lib/data/` too. It also
    plants a command and a Level 2 sentence inside a real `blogPosts.ts`
    body string, and proves that a tool word and an attack verb in two
    different sentences of one string are not Level 2.
44. **`check:security-safety`** (SEC1b Part C, 2026-12-13) — scans ALL of
    `public/content` and, since the SEC1b follow-ups (2026-12-13), every
    TypeScript data file under `lib/data/**/*.ts` (82 files: labs, blog
    posts, interview banks, practice sets, quizzes, EMR cases, roadmaps,
    navigation and the rest). These go through `scanTsText`: Level 1 on
    every raw line and every string literal, Level 2 per sentence of
    prose-like strings:
    - **Level 1**, never allow-listed: attack/bypass signatures and
      offensive tool commands in fenced or inline code. The groups are AMSI
      tampering, Defender tampering, payload/handler, credential dumping,
      reverse-shell one-liners, phishing kits, keylogger code (code only,
      never the word), AD credential attacks, MITM/poisoning, brute
      force/spraying, SQL injection tool, password cracking, exploitation
      frameworks, and remote download-and-execute (SEC1 Stage 2,
      2026-12-13).
    - **Remote download-and-execute** applies to every page, not only
      security pages. It catches a fetch piped into a shell or interpreter,
      a fetch run through `$( )`/`<( )`, and a download followed within a
      few lines by `chmod +x` and a local run. The only exemption is a
      download whose every URL starts, at a URL boundary, with a prefix in
      `OFFICIAL_INSTALLERS` (`scripts/lib/security-safety-patterns.mjs`):
      vendors' own documented installers (Helm, nvm, Flux, Istio, Azure CLI,
      Docker, Ollama, Datadog and others). Add a prefix only for a vendor's
      own installer, after tech-lead review, never for a third-party script.
    - **Level 2**: a tool or target word plus an attack verb in one prose
      sentence, or a banned phrase. It fails unless the file is in
      `data/security-safety-allowlist.json` (`file`, `reason`,
      `reviewedOn`; the tech lead reviews every entry).
    - **Scope line**: every security technology's `overview.md`, read from
      `lib/data/academies.ts`, must contain "Only test systems you own or
      have written permission to test." So must each path in
      `SCOPE_REQUIRED_EXTRA`, where SEC1 track pages go.

    **Every pattern is assembled from fragments at runtime.** Never write a
    full attack or bypass signature into any file, command line or scratch
    file: endpoint protection on the build machine flags it (real
    incident, 2026-12-12). Split every new pattern into pieces.

    Output names the file, line, level and group only, never the matched
    text. Allowed in security code blocks: recon/scanning only (nmap
    discovery/port/version, dig/whois/nslookup, `curl -I`, gobuster/ffuf
    directory mode, tcpdump on your own interface), aimed at the lab
    placeholder `10.10.10.5` (`10.10.10.0/24`; `lab.example` for name
    lookups) with the scope line.
    PREP13 (2026-12-25): also every prep-workbook run file
    (`lib/data/prep/*/runs/**`: scripts, rules, records) and every
    practice download (`public/downloads/prep/**`, binaries skipped),
    each scanned whole as one code block, so a command in a `.py`, `.sh`,
    `.yml`, `.json` or `.log` file meets the same rules as a fenced block
    in a lesson (202 files on 2026-12-25, all clean). The SOC workbook's
    files must use only documentation IPv4 ranges (RFC 5737).
45. **`test:build-id`** (upload fix, 2026-12-13) — temp-folder tests for
    `scripts/lib/build-id.mjs`. They check that the same inputs give the
    same ID, and that markdown edits, the generated date files, check-only
    data, Next's own `next-env.d.ts`/`tsconfig.json` rewrites, CRLF line
    endings and non-public env values all keep it. They also check that a
    code, `lib/data`, `tsconfig` `paths` or `NEXT_PUBLIC_*` change, or
    `BUILD_ID_SALT`, gives a new ID. Its sibling `check:build-id` runs at
    the end of `pages:build`, not in `predeploy` (see "Build ID" in
    Section 2).
46. **`check:workflows`** (GHA1, 2026-12-17) — `scripts/check-workflows.mjs`
    checks every `.github/workflows/*.yml`. It fails if:
    - a deploy workflow (`deploy-*.yml`), or any workflow that reads a
      secret, gains a trigger other than `workflow_dispatch`;
    - top-level permissions are not exactly `contents: read`;
    - a `uses:` is not pinned to a full commit SHA;
    - a deploy workflow loses its `deploy-production` concurrency group or
      its main-only guard;
    - a `run:` interpolates `${{ secrets.* }}` or `${{ inputs.* }}`
      directly, or turns on `set -x`;
    - either deploy workflow is missing.
    - a step gets a secret that `STEP_SECRET_ALLOWLIST` doesn't list for it
      (a per-step list of allowed secret names). The `populateCache` step is
      pinned as secret-free: it must run
      `node scripts/ci/populate-cache-local.mjs` with no env (2026-12-17 fix).

    Its `--self-test` plants each violation in memory (never on disk) and
    must see it caught.
47. **`test:deploy-helpers`** (GHA1, 2026-12-17) — unit tests for
    `scripts/ci/deploy-helpers.mjs`. That script derives the public build
    values from `wrangler.jsonc`, checks Worker secret names, and writes
    the upload and promote summaries.
48. **`test:dashboard-speed`** (PERF4, 2026-12-17) — runs the real
    `/dashboard` read path (`loadDashboard()` in `lib/progress/dashboard.ts`)
    with real supabase-js against an in-memory stand-in. The stand-in
    simulates 250 ms per DB round trip and the Worker limit of 6
    connections waiting for headers. It proves the screen data is identical
    to the old order, including the no-Clerk-user, no-session-id and relink
    cases. It also proves the reads no longer wait behind Clerk and the
    upsert (2 round trips in a row instead of Clerk + 3).
49. **`check:prep`** (Prep workbooks Phase 1, 2026-12-18) —
    `scripts/check-prep.mjs` gates `lib/data/prep/**`: schema (ids,
    types with a renderer, levels, https sources, verification status and
    date; a `volatile` item can't be only "author-reviewed"), item/term
    counts against the source README's "Item counts" (`EXPECTED` in the
    script), workbook links (route resolver), every ICD-10-CM token against
    FY 2027 (a code family needs a trailing dash, e.g. `Z59.1-`), SDOH item
    → code pairs against `SDOH_ITEM_CODE` in `lib/emr-practice/sdohRules.ts`
    (one rule with EMR v3), a personal-data denylist of SHA-256 hashes
    (`scripts/prep/pii-denylist.json`; reports item + field, never the
    value), and no 10-word run copied from `public/content` or the
    interview banks. `--self-test` plants each violation in memory only.
    Owner helper: `node scripts/check-prep.mjs --hash-file <path outside
    the repo>` prints hashes for names listed in that file.
    Phase 2 (2026-12-19) adds: note and chart schema; every section in
    `EXPECTED` must exist; chart codes billable and their descriptions
    equal to the FY 2027 list (`lib/data/prep/codeDescriptions.ts`, kept
    in sync: `node scripts/check-prep.mjs --write-code-descriptions`);
    the I69.352 / I69.353 trap (both valid; chart c06 must use I69.353);
    every internal link resolves; each workbook's mock test
    (`EXPECTED_MOCK`) exists, has its count and premium label, keeps every
    answer position at or under 40 %, and passes the SDOH and denylist
    checks.
    Phase 3 (MIS, 2026-12-19) adds: the ICD-10-CM, SDOH and I69 checks
    run only on workbooks marked `healthcare: true` (MIS ids such as S01
    or P14 look like ICD categories); `task` schema (question, solution
    code, a well-formed stored output or an expected result) and `{code}`
    blocks; exact SQL task ids S01–S26 + S11b, each with a SQLite version
    (code, `same`, or why none); "run-verified" only on a task with a
    stored output, "not-executed" only with a cited source; the stored run
    outputs (`lib/data/prep/mis/sql-results.json`, `py-results.json`) equal
    the source workbook's `build/*_results.json` byte for byte; every
    download exists, matches its listed size, is under 25 MiB, equals the
    source practice file, is listed (no stray file in the folder) and its
    text passes the denylist; every section is in exactly one print part.
    The copying check skips code and stored output (shared idioms), not prose.
    Phase 4 (Excel & VBA, 2026-12-19) adds: exact ids for the Excel tasks
    (E01–E15), basics (R01, V01–V08) and both lab sections (L01–L16);
    a task needs solution code OR a click path (an Excel pivot is all
    clicks); "data-checked" only on a task with an expected result;
    every item that shows VBA code is "code-reviewed" (or
    needs-verification) and vice versa; `excel-vba/answers.json` equals
    the source's `build/answers.json` byte for byte.
50. **`test:prep-sql`** (Prep workbooks Phase 3, 2026-12-19) —
    `scripts/test-prep-sql.mjs` loads the downloadable MIS CSVs
    (`public/downloads/prep/mis/*.csv`) into an in-memory `node:sqlite`
    database (`scripts/lib/load-prep-mis-db.mjs`), runs each SQL task's
    SQLite version (`TaskItem.sqlite`: own code, or the MySQL query itself
    when `same`) and compares it with the stored MariaDB output
    (`scripts/lib/compare-results.mjs`: numbers within half a unit of the
    stored value's last decimal; rows that tie on the ORDER BY keys in
    `ORDER_KEYS` may come in any order; LIMIT queries run without their
    LIMIT). 26 of 27 run (S26 is EXPLAIN: engine-specific, listed, not
    run). Also re-counts `MIS_DATASET_FACTS` (the numbers "Start here"
    states) from the CSVs. `--self-test` mutates stored outputs in memory.
51. **`test:prep-excel`** (Prep workbooks Phase 4, 2026-12-19) —
    `scripts/test-prep-excel.mjs` reads the downloadable practice files
    (`public/downloads/prep/excel-vba/`, with the dependency-free
    `scripts/lib/read-xlsx.mjs`) and recomputes in JS every value in
    `answers.json` (fails if the data gives anything else), then checks
    that each "data-checked" Excel task and each lab that says its
    numbers are recomputed states exactly those numbers (`expectations`;
    Lab 2's totals and E11's FY are recomputed directly; Lab 16's UDF
    outputs come from a line-by-line JS transcription of the lab's VBA;
    Lab 3's 120 clean rows / 3 duplicates from a JS transcription of
    CleanRawDump on the Raw_Dump sheet),
    and that every procedure in a lab's VBA (except the UserForm Lab 12
    and event Lab 14) is verbatim in `All_VBA_Macros.bas`. Excel and VBA
    are never executed: the page says so. `--self-test` mutates the data,
    answers and page text in memory.
52. **`check:dynamic-prefetch`** (PERF5, 2026-12-19) —
    `scripts/check-dynamic-prefetch.mjs`: every `<Link>` in `app/` and
    `components/` whose href can reach a page rendered on demand
    (`DYNAMIC_ROUTES`: /admin, /dashboard, /onboarding, /pyq-bank,
    /question-bank (+ papers, attempts, results), /schemes,
    /settings/social, /sign-in, /sign-up) must have `prefetch={false}`.
    Next.js prefetches a visible link; for a dynamic page that is a real
    Worker request the user may never click (measured 19 Dec: the
    dashboard load ran beside `admin?_rsc` 2.04 s and `onboarding?_rsc`
    2.24 s). Literal and template hrefs are matched against the list; an
    expression href (`href={item.href}`) needs `prefetch={false}` or an
    `EXPRESSION_ALLOW` entry saying why it only reaches static pages
    (stale entries fail). With a build present, `DYNAMIC_ROUTES` must
    equal the on-demand pages in `.next` (prerender + app-paths
    manifests), so a page that turns dynamic later cannot be missed.
    `--self-test` plants violations in memory.
53. **`test:dashboard-insights`** (DASH2, 2026-12-19) — the dashboard v2
    maths (`lib/progress/insights.ts`, `lib/progress/dashboardView.ts`)
    against fixtures (`lib/progress/dashboardFixture.ts`): 7-day trends
    (UTC days), the 30-day chart and its streak days, practice stats and
    areas (≥ 5 answers), the score series and pass marks, every
    next-best-step rule in order, and that the Ask-AI prompt carries no
    name, email, id or date. Capped reads (DASH2 review): when the
    practice read hits its 100-row limit (`lib/progress/readLimits.ts`)
    the practice tile, the weakest-area reason and the AI prompt say
    "(last 100)"; when the 1,000-row activity read hits its limit and
    its oldest row falls inside a window, that window's figures (30-day
    chart, active-days trend, streak) say "(last 1,000 activities)".
    Checked on the view and on the rendered DashboardScreen HTML. The
    lessons and prep 7-day trends (DASH2 fix 3) count
    `lesson_progress.completed_at` from the same uncapped read, so synced
    ticks count and they are never capped; the 30-day chart stays on
    `recent_activity`. Titles (DASH2 fix 4): every dashboard card shows
    real titles from the content registry (`lib/progress/titles.ts`) and
    the generated practice-set / interview-role map
    (`lib/data/titles.generated.ts`, `npm run generate:dashboard-titles`;
    this test fails if it is stale); the acronym map is the fallback only.
    Learning paths (Phase 8): the "path" rule comes after the mock rules
    and before the prep-section rule, and only once a learner has started
    a path's lessons AND another kind of step.
54. **`check:paths`** (Learning paths Phase 8, 2026-12-20) — every
    learning path (`lib/data/paths/index.ts`) points at content that
    exists: lesson sections in the content registry, prep workbook
    `printParts`, Practice EMR case ids, `/practice` mock sets, a real
    roadmap (used by one path only, and linking back via
    `pathForRoadmap`), and a certificate only where the career track has
    a mock exam. Steps must run lessons → prep → emr → mock with no unit
    repeated. `--self-test` plants each violation in memory and confirms
    it is caught. The progress maths (`lib/paths/progress.ts`) and this
    browser's done-checks (`components/paths/pathLocal.ts`, the
    `synfra_practice_best_<set>` key PracticeRunner writes) are tested
    in `test:progress`.
55. **`test:prep-devops`** (Prep workbooks Phase 9, 2026-12-20) — runs the
    28 bash and Git tasks of `/prep/devops` for real (Node
    `child_process`, a fresh temp folder, an isolated Git identity, no
    network, no Docker) and compares each output byte for byte with
    `lib/data/prep/devops/build-results.json`. Same result on Windows
    (Git Bash) and Linux. The 44 one-time runs are not repeated: the test
    compares the SHA-256 of the code on the page with the code that ran.
    It also runs `bash -n`, parses all YAML, checks the Jenkinsfile
    structure (no Groovy or HCL parser in the repo) and fails if the
    "Simulated output" label leaves `components/tech/LabEnvironment.tsx`.
    - Changed a bash/Git solution:
      `node scripts/prep/devops-runs.mjs --build`, then read the JSON diff.
    - Changed a Linux, Docker, Kubernetes, Terraform or PromQL solution:
      `node scripts/prep/devops-runs.mjs --once <id>`. It needs Docker and
      three throwaway containers: `pw-tb` (docker CLI, kubectl, kind,
      terraform, promtool, actionlint, bash, git; started with the Docker
      socket and `--network host`), the image `pw-linux` (Ubuntu 24.04 with
      procps, iproute2, lsof, dnsutils, curl, python3), and a kind cluster
      named `pw`. Delete them afterwards. Never part of a build.
56. **`test:labs`** (LAB1, 2026-12-20) — the 23 DevOps labs
    (`lib/data/labs/devops.ts`). Offline; only `bash -n` is executed. A lab
    with a `run` record ("Run by the SynfraCore team on … (date)") must
    still have the code that was run (SHA-256 in
    `scripts/labs/devops-lab-runs.json`), and every run date must have a
    "Tested by the SynfraCore team on …" line in `LAB_TESTED_LINES`
    (`components/tech/LabEnvironment.tsx`) that states that same date; the
    lab page shows the line for its own run date (TRUST2; per date since
    LESSON5, 2026-12-23, when k8s-lab-2 and k8s-lab-3 were re-run). YAML
    files and JSON request bodies inside the steps must parse, and the
    patterns fixed in LAB1 must not return (Compose `version:`, Node 20,
    DynamoDB locking, Filebeat `log`, the old Helm and Bitnami repositories,
    a mounted Docker socket), nor (LESSON5) `kubectl exec -t/-it` piped
    into another command or an nginx tag older than 1.28. 13 in-memory
    self-tests.
    - Changed a lab's code: run the lab again, update its `run` text, then
      `node scripts/test-labs.mjs --write-hashes`. Never write hashes for
      code that was not run. A re-run on a new date or setup needs a
      `LAB_TESTED_LINES` entry for that date (the other labs keep theirs).
57. **`check:trust-wording`** (TRUST2, 2026-12-22) — SynfraCore speaks as
    "we / the SynfraCore team", founded by Vishnu B (named only as Founder on
    /about and in the JSON-LD). Fails on status wording ("coming soon",
    "check back soon", "launching soon", "stay tuned", "not yet written",
    "our experts are writing", "built by a practitioner", "startup phase")
    in `app/`, `components/`, `lib/`, `proxy.ts`, `public/content/**/*.md`
    and `public/llms.txt`; and on identity wording ("one person", "solo",
    "early stage", "beta", "being prepared", "being developed", "under
    construction", "work in progress") in the site code only, because lessons
    use those legitimately (analogies, git stash, CKD stage). Legitimate
    lesson uses in `lib/` are allow-listed by file + phrase + line pattern in
    the script (EMR "help from one person", the Terraform lock, interview
    answers, …). 14 in-memory self-tests.
    - Instead of promising content: hide the empty block, or point to
      related content. Unwritten academy sections are not listed anywhere
      (`getWrittenSectionsForTechnology` in `lib/data/navigation.ts`) and
      their URLs redirect to the technology page.
    - Never add team-member names, a team size or a department list.
58. **`check:sitemap-tabs`** (TRUST2 review, 2026-12-22) — every academy
    tab URL in `app/sitemap.ts` must be a written tab
    (`getWrittenSectionsForTechnology`, the same list the tab navigation and
    the section route's `generateStaticParams` use). With a build present,
    each must also be prerendered under `.next/server/app`; without one that
    part is skipped and the output says so. LESSON1 (2026-12-22): the lists
    must match exactly — every written tab must be in the sitemap too,
    including the labs tabs that hold interactive labs only (59 on
    2026-12-22; the sitemap now builds its tab list from
    `getWrittenSectionsForTechnology`). 6 in-memory self-tests.
59. **`check:lesson-facts`** (LESSON1, 2026-12-22) — the lesson pages for
    Docker, Jenkins, Helm, Terraform and the ELK Stack (every `.md` under
    `public/content/{devops,infrastructure}/<tech>/`, served and shadowed
    copies) must not bring back the outdated facts LAB1 and LESSON1 fixed:
    Compose `version:` line and `docker-compose` (allowed only in a line
    that says "older"), Node 18/20/21/23/25 images, `dynamodb_table`, the
    Helm `stable` repository, Bitnami charts/images, Elastic 5–8 images or
    apt repositories, the Filebeat `log` input, Kibana "index patterns"
    (allowed with "formerly"), `npm --production`, a mounted Docker socket,
    Java 8/11/17 for Jenkins and `openjdk` images, the Helm 3 installer,
    `docker:` images before 29, old Docker/Compose sample versions, Helm
    `--atomic` and a bare `--dry-run` in code, and a wrong rolling-update
    default. 47 in-memory self-tests. Sources, checked 2026-12-22: Docker
    Compose file reference (version and name; application model), Docker
    Engine 29 release notes, Node.js release schedule, Terraform S3 backend
    and the v1.11 changelog, Helm chart-repository deprecation blog, Helm
    overview (Helm 4 flag renames) and `helm install`, bitnami/containers
    issue 83267, Elastic Filebeat log and filestream inputs, Kibana data
    views and its data views API, Elastic Logstash geoip and ECS pages,
    Jenkins Java support policy and Linux install page, Kubernetes
    Deployments, Amazon EKS Kubernetes versions.
    - LESSON2 (2026-12-22): covers every technology folder under
      `public/content/{devops,infrastructure}/` (48), not just the five.
      The Docker-socket rule now allows a `:ro` mount (Datadog's and
      Promtail's documented setup) and still fails a read-write one.
    - LESSON2, Ingress NGINX: the community `ingress-nginx` controller was
      retired in March 2026 (no releases, bug fixes or security fixes;
      Kubernetes blog 2025-11-11 and the Steering/SRC statement 2026-01-29).
      Any lesson (all of `public/content`), lab (`lib/data/labs`) or
      workbook (`lib/data/prep`) that names it, uses its
      `nginx.ingress.kubernetes.io/*` annotations or `ingressClassName:
      nginx`, must carry the retirement note ("**Ingress NGINX retired (March
      2026).**", with sources, Gateway API as the current path, and the
      separate, maintained F5 NGINX Ingress Controller named). Lines about
      F5's controller or NGINX Gateway Fabric, and lines that themselves say
      "retired in March 2026", pass. 61 in-memory self-tests in all.
    - LESSON3 (2026-12-22), Promtail: Promtail reached end of life on
      2 March 2026 (Grafana Loki docs, "Promtail agent"). Any lesson, lab or
      workbook file (same scope as the ingress check) that names Promtail
      must carry the end-of-life note ("**Promtail end of life (2 March
      2026).**", with sources and the `alloy convert` command). No
      line-level escape. Four Loki rules join the per-line set: compactor
      `shared_store:` in code (removed in Loki 3.0), the deprecated
      `grafana/loki-stack` and `grafana/promtail` charts (allowed on a line
      that says "deprecated"), LogQL `absent(rate(…))` (use
      `absent_over_time`), and `| unwrap x |` (unwrap must close the
      pipeline inside a range function). Sources, checked 2026-12-22: Loki
      Promtail page, Alloy "Migrate from Promtail", Loki 3.0 upgrade guide,
      Loki schema and retention docs, loki-stack and promtail chart READMEs,
      LogQL docs. Review fix: `max_streams_per_user` is per ingester (default
      0, off); a line naming it must say so or name
      `max_global_streams_per_user`, the per-tenant cluster-wide cap (default
      5000; Loki configuration reference, `limits_config`). 23 rules, 80
      in-memory self-tests. Against origin/main
      before LESSON3 it reports 119 problems (99 Promtail without the note).
    - LESSON4 (2026-12-22), Kubernetes and OpenShift: 11 `K8S_RULES` run
      line by line on every lesson, lab and workbook file (same scope as the
      ingress check): API versions no longer served (extensions/v1beta1,
      apps/v1beta1-2, networking.k8s.io/v1beta1, policy/v1beta1,
      batch/v1beta1, autoscaling/v2beta1-2, discovery.k8s.io/v1beta1,
      flowcontrol v1beta1-3, rbac v1beta1); PodSecurityPolicy/PSP unless the
      line says removed/1.25; dockershim unless removed/1.24; in-tree volume
      keys (awsElasticBlockStore, azureDisk, azureFile, cinder,
      gcePersistentDisk, vsphereVolume, portworxVolume, cephfs, rbd,
      glusterfs); `kubectl get endpoints|ep` without EndpointSlice on the
      line; componentstatuses unless "deprecated"; `--raw /healthz`;
      DeploymentConfig unless "deprecated"/"legacy"; `restricted` called the
      default SCC (unless restricted-v2/v3, 4.10/4.11, older/before);
      `tekton.dev/v1beta1`; `external-secrets.io/v1beta1`. Sources, checked
      2026-12-22: Kubernetes deprecation guide, PodSecurityPolicy page,
      dockershim FAQ, volume types reference (removed in-tree drivers),
      EndpointSlice and Endpoints v1 pages, API health endpoints page;
      openshift-docs (the docs.redhat.com source; the site refused automated
      fetches) enterprise-4.11, 4.14, 4.19 and 4.22 release notes and
      modules; Tekton Pipelines deprecations; External Secrets v1beta1
      guide. Checked on a kind cluster (Kubernetes v1.37.0, kind v0.33.0,
      kubectl v1.37.4) by the SynfraCore team on 2026-12-22: none of those
      API versions is served; `kubectl get endpoints` warns "v1 Endpoints is
      deprecated in v1.33+", `kubectl get componentstatuses` warns "v1
      ComponentStatus is deprecated in v1.19+"; Tekton Pipelines v1.19.0 has
      no ClusterTask; the external-secrets 3.0.0 CRDs serve only v1. Against
      main before LESSON4 it reports 30 problems in 22 files.
    - LESSON5 (2026-12-23) adds three Tekton rules: `ClusterTask` (any
      case) unless the line says removed/deprecated/gone/no longer/replaced;
      `hub.tekton.dev` unless "shut down"; `storage.googleapis.com/
      tekton-releases`. Sources, checked 2026-12-23: Tekton Pipelines
      v1.0.0 release notes ("remove clustertask support", #8601) and
      deprecations page (deprecated v0.41.0); Tekton cluster resolver docs;
      openshift-docs `pipelines-docs-1.25` (ClusterTask removed in
      OpenShift Pipelines 1.17; Red Hat tasks in `openshift-pipelines`);
      the archived `tektoncd/hub` README (hub.tekton.dev shut down
      2026-01-08) and the `tektoncd/catalog` README (use Artifact Hub);
      Tekton install docs (`infra.tekton.dev`; the old
      storage.googleapis.com `latest` paths served pipeline v1.6.0 and
      dashboard v0.63.1 that day). Run by the SynfraCore team on 2026-12-23
      on kind v0.33.0 (Kubernetes v1.37.0): the five `infra.tekton.dev`
      URLs installed Pipelines v1.19.0, Triggers v0.37.5, Dashboard v0.75.0
      and Chains; every changed Tekton YAML block passed `kubectl apply
      --dry-run=server`; the FAQ's cluster-resolver Pipeline ran and
      succeeded; a `kind: ClusterTask` taskRef is refused by the admission
      webhook. 37 rules in all, 131 in-memory self-tests.
    - LESSON6 (2026-12-23) adds four rules: `kaniko` (any case) unless the
      line says archived (GoogleContainerTools/kaniko archived, last commit
      2025-06-03); Cilium `kubeProxyReplacement` `strict`/`partial`/
      `disabled` (removed in Cilium 1.15; v1.20.6 values accept true or
      false); Kustomize `bases:` (deprecated v2.1.0) and
      `patchesStrategicMerge:`/`patchesJson6902:` (deprecated v5.0.0) at
      the start of a line; `tkn pipelinerun|taskrun rerun` (tektoncd/cli has
      no such command; use `tkn pipeline start --use-pipelinerun`). None had
      a hit outside the lines LESSON6 fixed. 41 rules in all, 146 in-memory
      self-tests. Run records: `scripts/labs/runs/2026-12-23/lesson6-*.txt`.
    - LESSON7 (2026-12-23) adds three checks, run on lessons, labs and
      workbooks. (1) `istioScan`: a `networking`/`security`/
      `telemetry.istio.io` `v1alpha*`/`v1beta1` apiVersion whose `kind:`
      (read from the next lines) has a v1 version. Istio 1.32.2 (released
      2026-12-17) serves and stores v1 for DestinationRule, Gateway,
      ServiceEntry, Sidecar, VirtualService, WorkloadEntry, WorkloadGroup,
      AuthorizationPolicy, PeerAuthentication, RequestAuthentication and
      Telemetry (`manifests/charts/base/files/crd-all.gen.yaml`; istio.io
      "Istio's v1 APIs", 1.22). EnvoyFilter (v1alpha3 only) and ProxyConfig
      (v1beta1 only) pass. (2) `istioctl install … profile=production`:
      there is no such profile (1.32.2 ships ambient, default, demo, empty,
      minimal, openshift, openshift-ambient, preview, remote, stable;
      istio.io recommends `default` for production). (3) A bpftrace
      `kprobe:` program that reads named `args` (kprobes only have
      `arg0`, `arg1`…; bpftrace's `tcpconnect.bt` casts `arg0`). Rule (3)
      found one more instance, in `devops/ebpf/intermediate.md`, and fixed
      it. 44 checks in all, 159 in-memory self-tests. Run records:
      `scripts/labs/runs/2026-12-23/lesson7-*.txt`.
    - LESSON8 (2026-12-23) adds the cloud scope: 26 `CLOUD_RULES` plus
      `kubenetScan`, run on every `public/content/cloud/**/*.md` file and
      every workbook file (`lib/data/prep`), and 2 `LAMBDA_RULES` run on
      every lesson, lab, workbook, mock set, interview bank and
      `lib/data/blogPosts.ts` (owner wording, below). Each fact was read on
      2026-12-23: Azure AD is Microsoft Entra ID (learn.microsoft.com
      `entra/fundamentals/new-name`; "formerly Azure AD" passes); EKS
      standard support 1.35–1.37 (`eks/latest/userguide/kubernetes-versions`)
      and AKS GA 1.35–1.37 (`aks/supported-kubernetes-versions`), so a
      Kubernetes version below 1.35 fails; kubenet retires 31 March 2028
      (a file naming kubenet must carry the note); Azure NPM on Linux ends
      30 September 2028; AKS pod-managed identity add-on supported through
      September 2025; Basic SKU public IPs and Basic Load Balancer retired
      30 September 2025; Log Analytics agent retired 31 August 2024; Azure
      Blueprints retires 31 January 2027; Application Gateway v1 retired
      28 April 2026; the aws-auth ConfigMap is deprecated (access entries);
      accounts created on or after 1 October 2024 cannot create launch
      configurations; CloudWatch Events is EventBridge; AWS SSO is IAM
      Identity Center (26 July 2022); retired/retiring VM sizes (NCv3
      retired 2025-09-30; Dv2/DSv2 2028-05-01; Fsv2 and B-series v1
      2028-11-15; Dv3/Dsv3/Ev3 2029-11-15) and previous-generation EC2
      types (M4, C4, R4 …); RDS MySQL 5.7 and PostgreSQL 11–13 only on
      Extended Support; Terraform provider pins below aws 6 / azurerm 5 /
      google 8 (registry: 6.75.0, 5.16.0, 8.12.0); Karpenter v1alpha5/
      v1beta1 or a 0.x chart (latest 1.15.5); AWS SOA/SCS/SAP/DVA-C02 (now
      -C03); AZ-500 (retired 31 August 2026), AZ-204 (retired) and AZ-400
      (retires 1 February 2027) without saying so; the pre-July-2025
      "750 hours of t2.micro" free tier; `az aks upgrade
      --node-image-upgrade-only` (the flag is `--node-image-only`). 243
      in-memory self-tests. Run record:
      `scripts/labs/runs/2026-12-23/lesson8-karpenter.txt`.
    - LESSON9 (2026-12-23) adds 4 `AI_RULES` on the same scope as
      `LAMBDA_RULES`, each read on 2026-12-23: (1) shut-down OpenAI model ids
      (developers.openai.com `api/docs/deprecations`: gpt-4o and gpt-4o-mini
      shut down 14 January 2027, replacement gpt-6-luna; o1, o3-mini, o4-mini,
      gpt-4, gpt-4-turbo and gpt-3.5-turbo 23 October 2026; o3 11 December
      2026; dall-e-2/3 12 May 2026); bare `o1`/`o3`/`gpt-4` only as a quoted
      or `model=` id, so prose and Python names pass; (2) retired Claude ids
      (platform.claude.com `model-deprecations`: Claude 1/2/Instant/3/3.5/3.7,
      Sonnet 4 and 4.5, Opus 4 and 4.1); (3) retired AI certifications: AWS
      MLS-C01 (last exam 31 March 2026), Microsoft AI-102 (retired), AI-900
      (retired 30 June 2026, replaced by AI-901), TensorFlow Developer
      Certificate (exam closed); (4) `vllm.entrypoints.openai.api_server`
      (the vLLM docs use `vllm serve`). A line passes when it says the item
      is shut down, retired or replaced. 285 in-memory self-tests.
    - LESSON9b (2026-12-23) adds a 5th `AI_RULES` entry: a Claude reply read
      as `.content[0].text` (or `.content[0]["text"]`) fails. Current Claude
      models think by default and a thinking block can come first
      (platform.claude.com thinking configuration page, read 2026-12-23), so
      code joins the text blocks by type:
      `"".join(b.text for b in response.content if b.type == "text")`. A
      line that says "instead of" / "do not" passes, so prose that names the
      old pattern can explain it. 289 in-memory self-tests.
    - LESSON10 (2026-12-27) adds 13 `SECURITY_RULES` on the same scope as
      `LAMBDA_RULES`: Azure Security Center / Azure Defender / Azure
      Sentinel and Azure AD (now site-wide, not only cloud), M365 Defender
      (Microsoft Learn: Microsoft Defender XDR), Chronicle (Google Security
      Operations), Elastic SIEM (Elastic Security), "Elastic Security
      Analyst" (Elastic Certified SIEM Analyst), "SC-200 Sentinel Analyst"
      (Microsoft Certified: Security Operations Analyst Associate), RFC 7489
      without "obsolete" (RFC 9989, May 2026; RFC 9990/9991 for reports),
      Defense Evasion as a current tactic (Stealth TA0005 + Defense
      Impairment TA0112 since v19, current v20.2), the revoked IDs T1070.001 /
      T1562.001 / T1562.008 (→ T1685.005 / T1685 / T1685.002), "RBI DPDP", DPDP
      "evolving", and NIST "4 phases" without the SP 800-61 revision. Each
      passes when the line gives the rename. Sources: Microsoft Learn, Google
      SecOps and Elastic pages and NIST CSRC (read 2026-12-25), RFC 9989
      (read 2026-12-25 and 2026-12-27), attack.mitre.org content v20.2
      (read 2026-12-27). 323 in-memory self-tests.
    - LESSON11 (2026-12-28) adds 26 `DATA_RULES` plus `dataFileScan` on the
      same scope, for the PREP14 deprecation scan D1–D25: Airflow 2
      `airflow webserver` / `airflow users create` / `AIRFLOW_VERSION=2.x`,
      the `airflow.operators` / `airflow.sensors` / `airflow.decorators` /
      `airflow.models` / `from airflow import DAG` imports (Airflow 3:
      `airflow.sdk` and `airflow.providers.standard`), `schedule_interval=`
      (not TimescaleDB's `schedule_interval =>`) and an "old default" catchup;
      DAS-C01 / AWS Certified Data Analytics and DP-203 / Azure Data Engineer
      Associate named as current; a YAML `zookeeper:` key and "KRaft default
      in Kafka 3"; Spark on "Java 8, 11 or 17"; pandas 3 removals (chained
      `df['col'].fillna(..., inplace=True)`, `fillna(method=)`, `.applymap(`,
      `infer_datetime_format=`) and the unverified `fuzzymatch` API; a dbt
      `tests:` key in dbt files, "dbt Cloud" without the dbt platform name,
      "dbt Analytics Engineer"; BigQuery flat-rate / Flex Slots and `$5/TB`;
      the BigQuery page's "50-60 MCQ | 2 hours | 70%" line; ExamTopics (an
      exam-dump site) unless the line warns against dumps; unsourced
      PL-300 / DP-900 / Oracle SQL / 1Z0-071 prices and `$10/user/month`;
      QuickSight without "AWS Quick Sight"; "Download Python 3.1x" pins. A
      cloud-data-warehouses lesson naming Synapse must name Microsoft Fabric.
      Each passes when the line names the old form as old. Sources: Airflow
      docs (Upgrading to Airflow 3, release notes; read 2026-12-27) and the
      Airflow 3.4.1 package (imports and CLI definition, checked 2026-12-28);
      Strimzi 1.4.0 docs and the kafka-persistent / kafka-with-dual-role-nodes
      examples, Kafka downloads (4.4.0) and Kafka 4.0 docs; Spark 4.3.0 docs;
      pandas whatsnew 2.0/2.1/3.0 and a run on pandas 3.1.2; dbt docs
      (data_tests, versions, dbt platform); BigQuery pricing and editions;
      the AWS, Microsoft Learn and Google Cloud certification pages; the AWS
      Quick Sight page; all read 2026-12-27/28. 393 in-memory self-tests.
    - LESSON11b (2026-12-28) adds `certFactScan` on every
      `public/content/**/certification.md`: a line with a pass mark ("70%
      pass", "passing score 700", "700/1000", a "| 70%+ |" cell) or a fee
      ("$", "Rs.", "₹", "USD", "INR" before a number) needs a dated source on
      the same line ("read 2026-12-27"), or the page needs the
      "_Last verified: … against official sources._" line. A "verify against
      the official guide" hedge is not a source; the neutral wording is "Check
      the exam format and fee on the official site". Security-page fees stay
      with check:cert-facts. The 219 lines already there on 2026-12-28 (68
      pages) are in `data/cert-facts-baseline.json` (file + SHA-256 of the
      trimmed line, no text): a hit not in the baseline fails, and a baseline
      entry that no longer matches fails as stale, so the list only shrinks.
      409 in-memory self-tests.
    - LESSON11c (2026-12-28) cleared the baseline: `data/cert-facts-baseline.json`
      is `[]` and `certFactScan` runs strict. The rule now skips code fences
      with a language tag (shell `$1`, SQL placeholders), counts a bare "70%"
      cell only as the last cell of a 3+ cell row (2-cell domain-weight rows
      are not pass marks), reads "| Passing Score | 70% |", "75% passing
      grade" and "100 USD", and skips arithmetic marked "worked example"
      (built on figures cited with their date elsewhere on the page). 418
      in-memory self-tests.
    - LESSON13 (2026-12-29) adds `TESTING_RULES` on the same
      lesson/lab/workbook/mock/blog/interview files: `--reporter junit` unless
      the line names Vitest, Playwright or a junit reporter package (Mocha
      has none built in), `coverage-summary.json` unless the line says
      `json-summary` or that the default reporters don't write it, and
      `k6 run … --stage`/`-s` (stages belong in the script, next to the
      thresholds). `testingFileScan` checks the fenced blocks of every lesson
      `.md`: a file with a k6 example must say to test only systems you own
      or have written permission to test; a block that imports `k6/http`
      must set `thresholds`; 100+ virtual users or an hour-plus run needs the
      laptop caveat; and a block that uses a `node:*-alpine` image and pipes
      to or runs `python3 -c` fails unless it installs python3 or uses a
      Python image. Sources read 2026-12-29: mochajs.org, jestjs.io
      configuration, vitest.dev reporters, Grafana k6 options reference,
      thresholds and "Running large tests", nodejs/docker-node
      `24/alpine3.25/Dockerfile`; behaviour confirmed by running Mocha
      12.0.3, Jest 30.5.2, Vitest 5.1.2 and k6 v2.4.0 locally. 433 in-memory
      self-tests.
    - LESSON14 (2026-12-29) adds a Blue Ocean line rule to `TESTING_RULES`:
      a line naming Blue Ocean must say it is deprecated (jenkins.io "Blue
      Ocean status", read 2026-12-29: deprecated since July 2026, no further
      security fixes or functionality updates; Pipeline Graph View named as
      the maintained alternative). A line about "Blue Ocean strategy" (the
      business term) is skipped. The self-test total now also counts the
      LESSON13 testing cases, which ran but were left out of the sum: 465
      in-memory self-tests.
    - LESSON15 (2026-12-30) adds `HEALTH_RULES` (7 line rules) and
      `healthFileScan` on the healthcare lessons (`public/content/healthcare`,
      not `mock-exams`), the Home Health and HCC & E/M workbooks and the
      interview banks: "3 key components" unless the line says pre-2021/
      pre-2023 or replaced (AMA CPT E/M changes effective 2023-01-01);
      "more HCCs = more payment"; FY 2026 as the current ICD-10-CM year
      (revisit when FY 2028 starts on 2027-10-01); an unsourced N–M
      charts/day benchmark; the 2021 office time ranges as current
      (current descriptors give minimums, CY 2027 PFS final rule); "2 stable
      chronic" as Low MDM; history codes said to feed risk adjustment. File
      checks: 99417 needs G2212 (CY 2021 PFS final rule), and a lesson page
      naming HCC three or more times must name V28 (CY 2027 Rate
      Announcement). Checked against origin/main: the rules flag every
      D1–D5, D8, D9 and D10 line the PREP17 scan reported. 498 in-memory
      self-tests.
    - LESSON19 (2027-01-02) adds `SRE_RULES` (10 line rules) and
      `sreFileScan` (3 fenced-block checks) on the DevOps lesson pages
      (`public/content/{devops,infrastructure}`), from the PREP18 scan
      (`docs/review/PREP18-deprecation-scan.md`). Line rules (code only
      where marked): `source_match`/`target_match(_re)` (code), PagerDuty
      `service_key` (code), `api_url`/`slack_api_url` set from `$VAR`
      (code), a recording-rule name that keeps `_total` or drops the
      `_seconds` unit (code), "Fault Injection Simulator" unless the line
      says renamed/formerly, a `litmus-operator*.yaml` URL, Opsgenie without
      its April 5, 2027 end-of-support date (LESSON19b), `prom/*` or
      `grafana/*` images on `:latest`, and Chaos Monkey without Spinnaker.
      Block checks: `match`/`match_re` inside an Alertmanager config (a
      fence with `route:` and `receiver:`, so Istio/Traefik `match:` is not
      flagged), the deprecated filter-processor form (`traces: span:`
      etc.), and a Collector config in a bash fence. Checked against
      origin/main: the rules report 69 problems on the old files, covering
      every group in the scan. The labs are not scanned: `grafana-lab-1`
      has a stored run record (see §9, LESSON19). LESSON19b (2027-01-02)
      adds `appImageScan` on every lesson page (`public/content/**`): an
      example app image (myapp, my-app, myreport, batch, batch-app,
      my-batch-job, processor, private-api, migrate) deployed on `:latest`
      in an `image:` field or an `--image` flag (Kubernetes docs, Images:
      avoid `:latest` when deploying). Vendor tool images and
      scan/tag/history commands are not matched. On the LESSON19 commit it
      reports the 19 lines fixed in LESSON19b, and the Opsgenie rule the 10
      lines without the date. 550 in-memory self-tests.
60. **`test:prep-k8s-openshift`** (Prep workbooks Phase 10, 2026-12-22) —
    the Kubernetes & OpenShift workbook's honesty gate (owner rule: runs
    come first; a "Run by the SynfraCore team on … (date)" label exists only
    where a stored run record does). Run records live in
    `lib/data/prep/k8s-openshift/runs/`: `kind-records.json` (one real run
    of each `runs/kind/<id>.sh` on a throwaway kind cluster), `build-records.json`
    (the snapshot tasks, `runs/build/<id>.sh`) and `dry-run-records.json`
    (every YAML heredoc through `kubectl apply --dry-run=server`). Each
    record is `{ sha, command, output, exit, engine, date }`. The gate
    re-runs the snapshot tasks byte for byte on every predeploy (bash and awk
    on the downloadable `pods.txt`/`events.txt`/`nodes.txt`, no cluster);
    checks that every kind script has a record with exit 0, a non-empty
    output and the SHA-256 and text of the script on disk; fails on error
    text in an output unless that task exists to show the error; parses
    every YAML block and requires its passing server dry run; runs `bash -n`;
    and checks that the workbook shows exactly the recorded tasks as run.
    17 in-memory self-tests. `check:prep` adds the page side
    (`RUN_RECORDS`): an item that claims a run needs a record for its id
    that exited 0, the code and output shown must equal the record's, the
    label must name the record's engine and `(date)`, and definitions,
    glossary items, notes and Q&A can never claim a run (8 more self-tests).
    - Changed a kind task: `node scripts/prep/k8s-openshift-runs.mjs --kind
      <id> --kubeconfig <file>` and then `--dry-run --kubeconfig <file>`
      (needs Docker, a kind cluster with 1 control-plane and 2 worker nodes
      named `kp`, the image `alpine/k8s:1.37.4` on the `kind` network, and
      the one-time `setup` task for Envoy Gateway). Read the JSON diff.
      Delete the cluster afterwards. Never part of a build.
    - Changed a snapshot task: `node scripts/prep/k8s-openshift-runs.mjs --build`.
    - The runner passes the script in an environment variable with stdin at
      /dev/null: fed on stdin, `kubectl run -i` swallowed the rest of the
      script (found and fixed during the first run, 2026-12-22).
61. **`check:yaml-blocks`** (LESSON6, 2026-12-23) — every YAML code block a
    learner can copy must parse: each ```yaml / ```yml fence in
    `public/content/**/*.md` (found the way `SectionContent.tsx` finds
    fences), each lab step in `lib/data/labs/*.ts` with `language: "yaml"`
    and each workbook `CodeBlock` in `lib/data/prep/**/*.ts` with
    `lang: "yaml"`. Uses the `yaml` package's `parseAllDocuments`, so
    several documents separated by `---` are fine. Skipped only when the
    info string / language says so after the word yaml: `yaml fragment`
    (pieces of files shown side by side: a cheat sheet, a list of
    alternatives) or `yaml template` (Helm/Go template source, YAML only
    after `helm` renders it); the page labels those blocks "YAML FRAGMENT" /
    "YAML TEMPLATE". 16 in-memory self-tests. On origin/main 58b4594 it
    reported 52 of 574 blocks failing (50 of 562 lesson blocks in 40 files,
    2 of 12 lab/workbook blocks): 13 Helm templates (one a lab step), 5
    with several documents and no `---`, 2 holding two separate files (now
    split), 11 with shell or other code inside the YAML (one a lab step that
    is a bash heredoc), 4 that were not YAML (Python, HCL, HTTP+JSON, a
    plain list), 15 snippet collections, one real error (`"\\."` in a
    double-quoted Argo CD annotation) and the Tekton cheat sheet
    (rewritten). LESSON6 fixed or marked all 52.
    - Writing a new block: if it is a whole file, it must parse; split shell
      commands into a ```bash block; mark it `fragment` only when it really
      is a set of pieces.
62. **`check:content-debris`** (LESSON7, 2026-12-23) — no page-import
    debris in `public/content/**/*.md`. Some lessons were imported from an
    older HTML site, and the import left the page header behind
    (breadcrumb "A › B", level badges run together as "BeginnerEngineer…",
    `#sec-…` links to anchors that don't exist here, "⚡**Title**"), "…Copy"
    captions over code blocks whose code was lost, filter buttons, icon
    cards flattened into lone emoji lines, and pages cut off mid-word. Other
    pages had a stub pasted above the real page. Checked outside code
    blocks, with fences and headings found the way `SectionContent.tsx`
    finds them: `empty-code`, `breadcrumb` (a bare "A › B" line or "›" in
    a heading; bold cross-references such as "See **Ethical Hacking ›
    Intermediate › …**" are fine), `level-run-on`, `sec-anchor`,
    `copy-caption`, `emoji-title`, `emoji-only`, `filter-list`,
    `multiple-h1`, `dup-heading` (the same heading twice in a row),
    `dup-section` (a heading repeated with the same first three lines),
    `indented-fence` (a ``` with spaces before it renders as text, the code
    as loose paragraphs), `deep-heading` (`#####`+; the renderer draws #
    to ####), `cut-off-end` (the last line is a table row with no closing
    "|", or ends in a word used nowhere else in the lessons that starts a
    word used at least 5 times: "witho" → without) and `stray-char`
    (U+FFFD or a zero-width character outside `inline code`). 27 in-memory
    self-tests. On origin/main 0576779 it found 67 problems in 20 files: 32
    indented fences (16 blocks in 9 files), 6 cut-off pages (eBPF, FluxCD,
    crop-science, banking-rbi, ca-intermediate, sebi-nism), 6 emoji-only
    lines, the ebpf/fluxcd/tekton header debris (3 breadcrumbs, 3 emoji
    titles, 3 run-on level lines, 3 `#sec-` link rows, 3 repeated
    headings), 2 "…Copy" captions over 2 empty code blocks, 1 filter list,
    2 second H1s and 1 pasted duplicate section. LESSON7 fixed all 67. Not
    counted by the guard but fixed in the same pass: the second duplicate
    in `ai/llm-engineering/overview.md`, the generic template appended to
    `exams/gate-ece/overview.md`, and `#### ` headings, which the renderer
    showed as a paragraph starting "#### " (69 in 17 files, live on
    production 2026-12-23); `SectionContent.tsx` now draws them as <h4>
    (checked in `test:simple-block`).
    - The `cut-off-end` check only sees a cut in the file's last word. A
      page that stops after a whole word needs a reader to notice.
63. **`test:prep-cloud`** (Prep workbooks PREP11, 2026-12-23) — the Cloud
    Engineer (AWS + Azure) workbook's honesty gate, same owner rule as
    guard 60. Records live in `lib/data/prep/cloud/runs/`:
    `localstack-records.json` (one run of each `runs/localstack/<id>.sh`
    with AWS CLI 2.44.7 against LocalStack 4.14.0, restarted before each
    task), `moto-records.json` (`runs/moto/<id>.sh` against moto 5.2.7 with
    IAM enforcement on) and `iac-records.json` (each `runs/iac/<id>.tf` or
    `.bicep` through `terraform fmt -check && terraform init -backend=false
    && terraform validate`, or `az bicep build`; these records carry
    `check`). The gate checks every script/file against its record (exit 0,
    SHA-256 and text, engine and ISO date, non-empty output), fails on AWS
    error text unless the task exists to show it (id05, t04, t05, t06, s08),
    refuses a `check` on a run record and a wrong validator on an IaC
    record, runs `bash -n`, and checks that the page shows every run as
    `run-verified`, every IaC file as `validated`, and nothing else as
    either. 22 in-memory self-tests. `check:prep` adds the page side
    (`RUN_RECORDS.cloud`): a `validated` item needs a record with `check`
    and a "Validated by … with <engine> on <date>: `<check>`" method; a
    run record never backs a validation and a validation record never
    backs a run (7 more self-tests).
    - Changed a task: `node scripts/prep/cloud-runs.mjs --localstack <id>`
      (or `--moto <id>`, `--iac <id>`). Needs Docker and the network
      `synfra-ls`; images `localstack/localstack:4.14.0`,
      `motoserver/moto:5.2.7`, `amazon/aws-cli:2.44.7`,
      `hashicorp/terraform:1.17.3`, `mcr.microsoft.com/azure-cli:2.94.1`.
      Read the JSON diff. Remove the containers afterwards. Never part of a
      build.
    - **LocalStack is pinned to 4.14.0 on purpose**: it is the last
      open-source image; newer `localstack/localstack` images need an auth
      token. Its open-source image has no ELB v2, Auto Scaling, RDS, ECS,
      EKS, Organizations or Budgets, and does not enforce IAM: those items
      are "Reviewed against AWS docs, not executed", and IAM-deny tasks run
      on moto instead.
    - **moto does not enforce permissions boundaries** (checked by running
      it, 2026-12-23: a delete the boundary should block succeeded), so id06
      is reviewed, not run.
64. **`check:lab-python`** (LESSON9b, 2026-12-23) — every Python lab step
    in `lib/data/labs/*.ts` compiles. The script loads each lab file with
    esbuild, takes every step with `language: "python"` plus any
    `cat > x.py << 'EOF'` heredoc inside a shell step, and runs Python's
    `compile()` on it (source fed as UTF-8 on stdin). Why: a `\n` inside a
    TS template literal becomes a real newline and splits a Python string
    across two lines, which does not compile (LESSON9 fixed 4 such lines in
    `ai.ts`, LESSON9b 6 in `data.ts`). Unlike `check:python-blocks`, it
    FAILS when no Python 3 is found (tries python3, python, py), because
    skipping would hide exactly this defect. 6 in-memory self-tests (3 bad,
    3 good). 15 Python sources at LESSON9b. `devops.ts` has 41 `\n` but
    all in ordinary double-quoted JS strings, where `\n` is the intended
    line break: reviewed, no change.
65. **`test:prep-ai-devops`** (Prep workbooks PREP12, 2026-12-23) — the AI
    for DevOps (AIOps, MLOps & LLMOps) workbook's honesty gate, same owner
    rule as guard 60. Records live in `lib/data/prep/ai-devops/runs/`,
    written by `scripts/prep/ai-devops-runs.mjs`:
    - `build-records.json`: the 10 Python tasks in `runs/build/*.py`
      (standard library only, on the downloadable practice files in
      `public/downloads/prep/ai-devops/`). This gate **re-runs every one on
      every predeploy** in a fresh temp folder and fails when the output is
      not byte-for-byte the stored one, or when no Python 3 is found
      (python3, python, `py -3`). Refresh: `--build`.
    - `ollama-records.json`, `mlflow-records.json`, `kind-records.json`:
      scripts in `runs/ollama`, `runs/mlflow`, `runs/kind` run once on a
      local engine (Ollama 0.40.25 in Docker on CPU with the pinned
      `granite4.2:3b` / `qwen3.5:0.8b`; MLflow 3.19.0; a kind cluster).
      A record must have exit 0, non-empty output, an engine, an ISO date
      and the SHA-256 and text of the script on disk; error text fails. A
      script with no record is allowed, but the page must then show it as
      `code-reviewed` with its code, from `runs/scripts.json` (refresh
      with `--scripts`; the gate fails when it and the scripts disagree).
    - `bash -n` on every script, and the page shows exactly the tasks with
      usable records as `run-verified`. 23 in-memory self-tests.
      `check:prep` adds the page side (`RUN_RECORDS["ai-devops"]`).
    - Changed a once-run task: `node scripts/prep/ai-devops-runs.mjs
      --ollama <id>` (or `--mlflow <id>`, `--kind <id> --kubeconfig
      <file>`). Needs Docker, the network `synfra-ai` with the `ollama`
      (and `mlflow`) containers, or the kind network. Model answers and
      timings change from run to run: read the JSON diff and the item's
      after-note, which quotes them. Never part of a build.
    - GPU-only and paid-API items (`docTask`) are labelled "Reviewed
      against docs, not executed" and never get a record.
66. **`test:ai-request`** (APP1, 2026-12-23) — the `/ai-assistant` page
    no longer sends a `model` field to `/api/ai` (LESSON9 open item (3)):
    `app/api/ai/route.ts` reads only `system` and `messages` and pins
    its own model (`AI_MODEL`) and `max_tokens` (`AI_MAX_TOKENS`). The
    request body and the reply reading now live in
    `lib/ai/assistantRequest.ts` (pure; the system prompt and every reply
    text are byte-identical to before). The gate checks the client source
    (no `model:`, no Claude id, body and reply only through that module),
    checks the body's keys (`max_tokens`, `system`, `messages`), then
    bundles the REAL route with esbuild, with Clerk `auth()`, the
    Cloudflare context and KV replaced by in-memory stubs (no network, no
    model call): a signed-in request reaches the AI binding with the
    route's own model and max_tokens and the system prompt first, and the
    reply text comes back; a body that still carries `model` gives the
    identical AI call; signed-out (401), flag off and quota-hit replies read
    correctly. 14 in-memory self-tests. Not changed: the client still sends
    `max_tokens: 1000`, which the route also ignores (left as is; out of
    APP1's scope).
67. **`test:prep-soc`** (Prep workbooks PREP13, 2026-12-25) — the SOC
    Analyst & Blue Team workbook's honesty and safety gate. Blue team only
    (detect, triage, investigate, contain, report); synthetic data only.
    Records live in `lib/data/prep/soc/runs/`, written by
    `scripts/prep/soc-runs.mjs`; the practice files are generated by
    `scripts/prep/soc-data.mjs` (fixed seed 20261225):
    - `build-records.json`: the 25 log tasks in `runs/build/` (22 Python
      standard library, 3 bash with grep/awk/sort). This gate **re-runs
      every one on every predeploy** against freshly generated practice
      files in a temp folder and fails unless the output is byte-for-byte
      the stored one (no Python 3 = fail). Refresh: `--build`.
    - The 15 files in `public/downloads/prep/soc/` must equal
      `generate()` byte for byte. Regenerate: `node
      scripts/prep/soc-data.mjs`, then `--build`.
    - `sigma-records.json`: the 4 Sigma rules in `runs/sigma/`, checked
      and converted with sigma-cli 3.1.0 (pySigma 1.5.1, Splunk backend
      2.1.0, Kusto backend 1.0.1) in a scratch venv, under a file name
      made from the title. Clean = exit 0 and "0 issues"; `check` must be
      exactly what the runner would run today, and every step in it (and
      no other) must appear in the output. Owner decision 2026-12-25: sq09
      is converted to SPL and KQL; sq10–sq12 to SPL only (the Kusto
      backend has no table for Windows Security event ids or CloudTrail; no
      custom pipeline), and the page says "Kusto conversion not supported
      by this backend". Refresh: `--sigma <path to sigma>`, then
      `--scripts`.
    - Synthetic data: every IPv4 in the downloads and run files is in
      192.0.2.0/24, 198.51.100.0/24 or 203.0.113.0/24, every IPv6 in
      2001:db8::/32, every domain example.com/.net (allowed by name: the
      schema identifiers `*.amazonaws.com` and `audit.k8s.io`); the only
      SHA-256 in `iocs.csv` is the harmless lab file's.
    - The page: `run-verified` exactly for the build tasks (a bash label
      exactly for `.sh`), `validated` exactly for Sigma records with a
      headline that says "not run in a SIEM" and names KQL only when a
      Kusto conversion ran; every SPL/KQL/ES|QL query (`code-reviewed`)
      says "not executed". 34 in-memory self-tests. `check:prep` adds the
      label side (`RUN_RECORDS.soc`), and `check:security-safety` now scans
      every prep run file and download as one code block, with the SOC
      files held to the documentation IPv4 ranges.
68. **`test:prep-data-engineer`** (Prep workbooks PREP14, 2026-12-27) — the
    Data Engineer workbook's honesty gate. Synthetic data only (SynfraMart:
    customer ids, example.com addresses, no names); pip packages only.
    Records live in `lib/data/prep/data-engineer/runs/`, written by
    `scripts/prep/de-runs.mjs`; the practice files (and the dbt and DAG
    zips) are generated by `scripts/prep/de-data.mjs` (fixed seed
    20261108, `--write` to regenerate):
    - The 12 files in `public/downloads/prep/data-engineer/` must equal
      `generate()` byte for byte.
    - `build-records.json`: the 40 tasks in `runs/build/` (39 Python on
      DuckDB 2.0.1, pandas 3.1.2, Polars 2.2.0 and PyArrow 27.0.0 on
      Python 3.14.6; 1 node:sqlite). Each script's SHA-256 and text must
      equal its record. The node:sqlite task is **re-run on every
      predeploy** when Node's SQLite version matches the record. The Python
      tasks are re-run byte for byte when `PREP_DE_PYTHON` points at a
      Python with the recorded versions; otherwise the gate prints a note
      and skips the re-run (predeploy needs no data packages). Refresh:
      `PREP_DE_PYTHON=<python> node scripts/prep/de-runs.mjs --build`.
    - `once-records.json`: 3 dbt runs (dbt-core 1.12.8, dbt-duckdb 1.12.0)
      and 3 table-format runs (deltalake 1.7.0, pyiceberg 0.12.0), run once
      (their logs carry timings). The gate compares each script's SHA-256,
      runs `bash -n` on the dbt scripts, and checks the dbt project and
      practice files still hash to `once-inputs.json`. Refresh: `--once`.
    - `airflow-records.json`: the 3 DAG files of `synframart_dags.zip`,
      parsed with `ast` and imported with apache-airflow 3.4.1 (records
      carry `check`): `validated`, never run. Refresh:
      `PREP_DE_AIRFLOW_PYTHON=<python> node scripts/prep/de-runs.mjs --airflow`
      (Windows: a direct import works; `DagBag` needs `fcntl`).
    - Every e-mail address in the downloads and records is @example.com;
      no local user path in any record.
    - The page: `run-verified` exactly for build + once records,
      `validated` exactly for Airflow records (headline "Never scheduled or
      run"); every `code-reviewed` item says "not executed"; the Kafka
      example output says it is illustrative. 30 in-memory self-tests.
      `check:prep` adds the label side (`RUN_RECORDS["data-engineer"]`).
    - Spark could not run on the build machine: the pip runtime `jdk4py`
      lacks the `jdk.incubator.vector` module Spark 4 asks for, and no
      full JDK is installed. Spark tasks are reviewed against the Spark
      4.3.0 docs, not executed.
69. **`test:prep-ai-engineer`** (Prep workbooks PREP15, 2026-12-28) — the
    Agentic & Applied AI Engineer workbook's honesty gate. Synthetic data
    only (the SynfraCore Helpdesk of the fictional SynfraNotes app:
    organisation ids, user ids with example.com addresses); pip packages
    only; no Docker, no paid API call, no hosted model. Records live in
    `lib/data/prep/ai-engineer/runs/`, written by `scripts/prep/aie-runs.mjs`;
    the practice files are generated by `scripts/prep/aie-data.mjs` (fixed
    seed 20261228, `--write` to regenerate):
    - The 8 files in `public/downloads/prep/ai-engineer/` must equal
      `generate()` byte for byte, and the MCP server shown on the page
      (`mcp-server.ts`) must equal `helpdesk_mcp_server.py`.
    - `build-records.json`: the 27 tasks in `runs/build/` (Python 3.14.6
      with rank-bm25 0.2.2, NumPy 2.5.5, jsonschema 4.26.0 and the MCP
      Python SDK `mcp` 2.4.1; the MCP tasks start the helpdesk server over
      stdio). Each script's SHA-256 and text must equal its record; they
      are re-run byte for byte when `PREP_AIE_PYTHON` points at a Python
      with the recorded versions, otherwise the gate prints a note and
      skips the re-run. Refresh:
      `PREP_AIE_PYTHON=<python> node scripts/prep/aie-runs.mjs --build`.
    - `once-records.json`: 3 embedding and reranking tasks (fastembed
      0.10.0 on ONNX Runtime 1.32.0, faiss-cpu 1.16.1; models
      BAAI/bge-small-en-v1.5 and Xenova/ms-marco-MiniLM-L-6-v2, CPU only),
      run once. The gate compares each script's SHA-256, and the practice
      files must still hash to `inputs.json`. Refresh: `--once` (set
      `AIE_MODEL_CACHE` to a model cache folder outside the repo).
    - 9 tasks are scripted (fixed model replies or fixed answer files):
      each must carry "Run with a scripted model, not a real LLM", and no
      other task may.
    - Every e-mail address in the downloads and records is @example.com;
      no local user path in any record.
    - The page: `run-verified` exactly for build + once records; every
      `code-reviewed` item (hosted model and agent SDK code) says "not
      executed". 29 in-memory self-tests. `check:prep` adds the label side
      (`RUN_RECORDS["ai-engineer"]`); `.py` joins the static-file matcher in
      `proxy.ts` and `check:static-no-auth`'s fixed downloads.
    - No local LLM ran (no native Ollama on the build machine; Docker is
      out of scope): local-LLM items are reviewed, not run.
70. **`test:prep-qa-automation`** (Prep workbooks PREP16, 2026-12-29) — the
    QA & Test Automation workbook's honesty gate. Every task runs against
    "the practice app" (`lib/data/prep/qa-automation/practice-app/`: a tiny
    synthetic shop, Node.js 22+, no dependencies, 127.0.0.1:3300 only; two
    example.com users). Records live in `lib/data/prep/qa-automation/runs/`,
    written by `scripts/prep/qa-runs.mjs`; the downloads are the practice-app
    files plus the practice CI workflow (`scripts/prep/qa-data.mjs --write`):
    - The 6 files in `public/downloads/prep/qa-automation/` must equal the
      practice-app files and `ci-workflow.ts` byte for byte, and ci04's code
      must be that workflow. The workflow is a practice file only: the gate
      fails if it ever appears in this repository's `.github/workflows`.
    - `build-records.json`: 9 node:test tasks (Node.js v24.16.0 and the
      built-in fetch), **re-run on every predeploy** against the practice app
      started on port 3300. Same Node.js version: output compared byte for
      byte; another version: exit code and every test and count line (a
      failing `todo` test prints ⚠ on Node.js 24 and ✖ on 22; `testLines`
      treats them as the same). Must pass on the `.nvmrc` Node.js version
      (CI) before push (PREP-WORKBOOK-METHOD §4 rule 6).
    - `py-records.json`: 5 pytest tasks (Python 3.14.6, pytest 9.2.0, httpx
      0.29.0, jsonschema 4.26.0), re-run byte for byte when `PREP_QA_PYTHON`
      has the recorded versions, otherwise skipped with a note.
    - `once-records.json`: 19 tasks run once on 2026-12-29: Playwright
      (@playwright/test 1.66.1, Chromium 161.0.8219.4 headless shell,
      @axe-core/playwright 4.14.1), Vitest 5.1.2, Selenium 4.55.0 with
      Selenium Manager and Microsoft Edge 159.0.4402.78 (headless), and k6
      v2.4.0 (≤ 30 s, ≤ 10 VUs, localhost). The gate compares each script's
      SHA-256, and the practice app must still hash to `app-hash.json`.
      Refresh: `QA_NODE_PROJECT=<folder with the pinned package.json
      installed> PREP_QA_PYTHON=<python> K6_BIN=<k6> QA_EDGE_VERSION=<edge>
      node scripts/prep/qa-runs.mjs --once`.
    - The planted behaviour stays as taught: BUG-1 (`validateQty(11)` is
      true), BUG-2 (a new order returns 200, not 201; seen in the re-run
      td06/ap09 output) and the flaky seeds 1, 4 and 7 of 1–10.
    - Every e-mail address in the downloads and records is @example.com;
      no local user path in any record.
    - The page: `run-verified` exactly for build + py + once records; every
      `code-reviewed` item says "not executed"; 221 items. 33 in-memory
      self-tests. `check:prep` adds the label side
      (`RUN_RECORDS["qa-automation"]`); `mjs`, `ts` and `yml` join the
      static-file matcher in `proxy.ts` and `check:static-no-auth`'s fixed
      downloads. `tsconfig.json` and `eslint.config.mjs` exclude the
      practice app and run scripts (they belong to the learner's own
      project with Playwright installed, not to this app).
71. **`test:prep-hcc-em`** (Prep workbooks PREP17, 2026-12-29) — the Risk
    Adjustment (HCC) & E/M workbook's gate (`scripts/test-prep-hcc-em.mjs`):
    - Counts: 16 sections (the 15 charts span `charts` and `charts-2` for
      page weight), 187 items, mock 40 with the premium label.
    - ICD-10-CM: `data/hcc-em/icd10cm-order-2027-subset.txt` is verbatim
      lines of the CDC FY 2027 order file (source URL, file date and the
      full file's SHA-256 in `data/hcc-em/provenance.json`); every code the
      workbook names must be in it, billable when a chart keys it, with the
      short description equal to `codeDescriptions.ts`.
    - HCC: every `hcc.ts` claim (43) must equal the V28 HCC set in
      `data/hcc-em/v28-2027-midyear-final-subset.csv` (verbatim lines of the
      CMS 2027 Midyear/Final ICD-10-CM mapping CSV, FY 2027 scope checked from
      its title row; SHA-256 in `provenance.json`). Every code the workbook
      names is in the subset or listed in `absentCodes`. HCC labels and
      hierarchy drops equal `data/hcc-em/v28-labels-2024.tsv` (CY 2024 Rate
      Announcement tables).
    - E/M: `lib/data/prep/hcc-em/em.ts` (a teaching aid: MDM 2-of-3 and
      office time thresholds) is tested over all 64 combinations plus data,
      time, 99417 and G2212 cases (G2212 from 69 min with 99215, 89 min with
      99205); every chart's stored level must equal the
      computed one; chart findings must carry their own label (not the Home
      Health "OASIS / POC findings").
    - CPT/HCPCS: every number must be listed in
      `data/hcc-em/pfs2027-codes.json` with where it was found (CY 2027 PFS
      final rule text or the AMA 2023 E/M PDF).
    - Review gate: while the workbook is `status: "review"`, the mock and
      path are too and all three are absent from the listed registries,
      cards, `/interview`, the sitemap, hubs and navigation; the six page
      files set `REVIEW_ROBOTS`. Launched (PREP17 launch, 2027-01-01): no
      status on any of the three (launched together), all listed, the path
      on roadmap `risk-adjustment-coder` (which shows it), a review record
      on every section, and the `/interview` card, both coder roadmaps'
      cards and the Home Health workbook's link shown.
    - The reviewer pack (`docs/review/PREP17-coder-review.md`, generated by
      `scripts/prep/hcc-em-review-pack.mjs`) must list every item id.
    - 42 in-memory self-tests (launched-state plants, review-state plants
      on an in-memory copy, and stubbed modules). Passes on Node 22
      (`.nvmrc`) and Node 24.
72. **`check:practice-quality`** (PRAC1, 2026-12-30) — answer fairness for
    every set in `lib/data/practice/sets/` (standalone sets, prep mocks and
    the cybersecurity mock exam; `scripts/check-practice-quality.mjs`):
    - Per set, the correct option may be the strict longest in at most 35%
      of questions and the strict shortest in at most 35%; no stored
      position may be correct in more than 40%.
    - No "all / none / both / neither of the above (these)" option, and no
      option that names another by position ("both A and B", "option 2",
      "the first two options"), unless the question sets
      `fixedOptions: true` (rewriting is preferred).
    - No explanation that names an option by position ("option A", "the
      first choice"): `components/practice/PracticeRunner.tsx` shuffles
      question and option order on every attempt.
    - Every question stem stands alone: none leans on another question
      ("On the same dataset…", "from the previous two questions", "see
      question 4"), since question order moves too.
    - No question, option or explanation contains `<!--` (added with the
      PRAC1 marker fix): practice text renders as plain text, so a
      fixture marker would show to learners. Practice fixture links live in
      `scripts/fixtures/practice-fixture-links.json` (read by
      `test:marketing-math` and `test:exam-math` through
      `scripts/lib/practice-fixture-links.mjs`) and, for statistics, in
      `scripts/fixtures/stats-practice-examples.json`.
    - Prints every set's numbers and its three worst questions (correct
      option length ÷ average distractor length).
    - Ratchet: `data/practice-quality-baseline.json` holds the sets still
      over 35% with their measured percentages. A baselined set may not get
      worse, and an entry for a set that now passes (or no longer exists) is
      stale and fails. Since PRAC1 C5 (2027-01-01) it is `[]`: every set
      passes the rules strictly, and a new entry needs owner approval.
    - 46 in-memory self-tests. Passes on Node 22 (`.nvmrc`) and Node 24.
73. **`check:practice-code`** (PRAC1 C4, 2026-12-31): output fixtures for
    the code questions in `typescript-practice` and `nodejs-practice`
    (`scripts/check-practice-code.mjs`, fixtures and README in
    `scripts/fixtures/practice-code/`).
    - Every question whose answer is a compiler result or program output
      has a snippet and a `manifest.json` entry. On every build:
      - TypeScript snippets are type-checked or emitted with the pinned
        `typescript` package (5.9.3).
      - Node snippets are run on the current Node and compared with that
        major's stored output. Node 22 (`.nvmrc`) and Node 24 both have
        stored outputs; on any other major the run step is skipped and
        reported.
    - It fails when:
      - an output differs from its fixture;
      - the correct option is no longer the manifest's `answer`;
      - a fixture is missing, or a file there is not listed in the
        manifest.
    - `--write` regenerates the fixtures for the current major. It runs
      each snippet three times and refuses output that is not
      deterministic.
    - Node runtime warning lines (`ExperimentalWarning`,
      `DeprecationWarning`, `MaxListenersExceededWarning`, `Warning: …`
      and the `(Use \`node --trace-warnings ...\`)` hint) are dropped
      before comparing, as in PREP-WORKBOOK-METHOD §4 rule 6: whether
      they print differs between Node versions. No answer may depend on
      one.
    - 12 in-memory self-tests, including a run with and without a
      warning. Passes on Windows and on native Linux, on both Node
      22.24.0 and Node 24.16.0.
74. **`test:practice-numbers`** (PRAC1 C5, 2027-01-01): proof for every
    number in the practice questions added from C5 on
    (`scripts/test-practice-numbers.mjs`, data in
    `scripts/fixtures/practice-numbers.json`).
    - `newFrom` names, per set, the first question the guard covers
      (older questions keep their own guards: `test:marketing-math`,
      `test:exam-math`, `test:stats-ml`).
    - `fixtures`: each entry names its questions, an operation (sum,
      ratio, percent change, expected value of a guess, precision,
      recall, F1, RMSE, cosine, MRR, nearest-rank percentile, chunk
      count, and others) and its inputs. The guard recomputes it, rounds
      it, and the value must appear in the linked question.
    - `sourced`: a value taken from an official page, with the https URL
      and the date it was read (YYYY-MM-DD).
    - For every covered question, each number in the correct option and
      the explanation must come from the stem, a small set of constants
      (0–5, 10, 100, 1000), a linked fixture's value or inputs, or a
      sourced value. Signs are ignored, so "−0.25" in text matches a
      fixture value of -0.25.
    - 12 in-memory self-tests (`--self-test`). Passes on Node 22
      (`.nvmrc`) and Node 24.
75. **`test:prep-sre`** (Prep workbooks PREP18, 2027-01-02) — the SRE
    workbook's honesty gate. Every task runs against "the practice service"
    (`lib/data/prep/sre/practice-service/`: a fictional payments API and
    telecom alarm pipeline, Node.js 22+, no dependencies, 127.0.0.1:3400
    only; a stdlib fault proxy on 127.0.0.1:3410 that refuses other
    targets). Records live in `lib/data/prep/sre/runs/`, written by
    `scripts/prep/sre-runs.mjs`; the downloads are the practice files
    (`scripts/prep/sre-data.mjs --write`, which also writes
    `practice-text.ts`, the three files shown in full on the page):
    - The 7 files in `public/downloads/prep/sre/` and `practice-text.ts`
      must equal the practice files; al02, al11 and ob07 must show
      `slo-rules.yml`, `alertmanager.yml` and `otelcol.yml` exactly.
    - `build-records.json`: 14 node:test tasks (Node.js v24.16.0),
      **re-run on every predeploy** against `slo-math.mjs` and the service.
      Same Node.js version: byte for byte; another: exit code and every
      test and count line.
    - `tool-records.json` (8: promtool 3.17.0 unit tests of the burn-rate
      rules; amtool 0.35.1 check-config and route tests; inhibition on a
      real Alertmanager 0.35.1 on 127.0.0.1), `py-records.json` (15
      coding-round files, Python 3.14.6 + pytest 9.2.0) and
      `chaos-records.json` (2): re-run byte for byte when
      `PREP_SRE_TOOLS` / `PREP_SRE_PYTHON` have the recorded versions,
      otherwise SHA-256 only with a note.
    - `once-records.json` (3, 2027-01-02): OpenTelemetry Python SDK 1.46.2
      → otelcol-contrib 0.167.0 (file exporter) and two k6 v2.4.0 runs
      (≤ 20 s, ≤ 10 VUs, 127.0.0.1): script SHA-256 only.
      `practice-hash.json` holds the practice files' hashes at the runs.
    - Numbers: 38 claims (`NUMBER_CLAIMS`, `MOCK_CLAIMS`) tie every number
      an answer or mock question quotes to a record's test or output.
    - Safety: every URL in the practice files, downloads, records and the
      page's code is 127.0.0.1, localhost or example.com; chaos and k6
      scripts keep their localhost-only guard; every chaos/load task and
      the chaos and capacity intros say 127.0.0.1.
    - 46 in-memory self-tests. Passes on Node 22 (`.nvmrc`) and Node 24.
76. **`test:prep-senior-platform`** (Prep workbooks PREP19, 2027-01-02) —
    the Senior DevOps & Platform Engineer workbook's honesty gate. Records
    live in `lib/data/prep/senior-platform/runs/`, written by
    `scripts/prep/senior-platform-runs.mjs`; the downloads are generated
    from the same files by `scripts/prep/senior-platform-data.mjs --write`
    (starters with the answer removed, read-code files unchanged, a
    README). No Docker, no network, no paid service.
    - The 57 files in `public/downloads/prep/senior-platform/` must equal
      `generate()` byte for byte.
    - `py-records.json` (39: py01–py30, rc03–rc10, fl01; Python 3.14.6 +
      pytest 9.2.0): re-run byte for byte when `PREP_SP_PYTHON` has the
      recorded versions, otherwise SHA-256 only with a note. rc03–rc10
      must show the buggy version as `XFAIL` (strict) and the fix as
      `PASSED`.
    - `sh-records.json` (17: sh01–sh15, rc01–rc02; recorded on Ubuntu
      24.04 with GNU bash 5.2.21, GNU Awk 5.2.1, GNU sed 4.9, GNU grep 3.11
      and jq 1.8.1; outputs also checked identical under mawk): re-run on
      Linux/macOS when bash and jq are on PATH (`PREP_SP_TOOLS` first).
      Same engine: byte for byte; another: exit 0 required, a changed
      output is a note. On Windows: SHA-256 only.
    - Design: every number in the design section is a value in
      `lib/data/prep/senior-platform/design-fixture.ts` or 0–6.
    - Labs ol02–ol15 (Red Hat Developer Sandbox): `code-reviewed`,
      "not executed", against the OpenShift 4.18 docs, "Example output".
    - E-mail only @example.com, no local path or error text in a record,
      the page claims exactly the records, 196 items, a 40-question mock.
    - Starter links (PREP19c/d): every workbook link into the downloads
      folder points at a file that exists, and every task with a download
      file named after its id (py/, sh/, read-code/) links that file.
    - 48 in-memory self-tests. Passes on Node 22 (`.nvmrc`) and Node 24.
77. **`check:prep-nav`** (NAV1 workbook wayfinding, 2027-01-02) — for all
    14 prep workbooks, from `lib/data/prep/nav.ts` (the helper the pages
    use):
    - Data: unique section slugs; the Prev/Next chain from section 1 visits
      every section once, in order; each section is "Section N of M" with
      N = its place; the last section's finish step starts with the
      workbook's `/practice` mock (the set must exist), plus any "Mock B"
      section.
    - Built HTML (when `.next/server/app` has a NAV1 build; an older build
      is a note): each section page shows the right "Section N of M", the
      top strip and the "All sections" menu, and links its neighbours; the
      last section links every finish mock and the workbook home; a banner
      over 300 characters is collapsed into "About the practice setup"; the
      workbook home is numbered and has a "Start:" link.
    - `NO_NAV1` (in `nav.ts`): pages that would go over their page-weight
      limit with NAV1 (today only `hcc-em/v28-py2027`, owner decision
      2027-01-02: never raise the limit for NAV1). They must show no strip
      and no menu; every other section page must show both. The bottom
      Prev/Next stays everywhere.
    - 28 in-memory self-tests. Passes on Node 22 (`.nvmrc`) and Node 24.

**Not in `predeploy`, run separately as standalone reports**:
`audit:readability` (readability scoring) and `report:worker-size` (warns
at 75% of the 64 MiB budget — see Section 1) are both diagnostic reports,
not build-failing gates.

---

## 4. Features and Where They Live

Quick pointers into the codebase for product-level features that aren't
covered by the architecture overview above.

- **Prep workbooks** (`/prep`, Phase 1 2026-12-18) — interview prep
  workbooks: Workbook → Sections → Items, typed data in
  `lib/data/prep/<workbook>/<section>.ts` (model: `lib/data/prep/types.ts`;
  registry: `lib/data/prep/index.ts`). Home Health: 15 sections, 125
  items (Phase 1 `doubts` + `glossary`; Phase 2, 2026-12-19, the rest
  to README parity — plan, workflow, OASIS, POC, 15 coding rules, SDOH,
  10 OASIS items, 10 practice charts, 22 + 22 Q&A, 9 HR, company round,
  2-week plan), plus `/prep`, `/prep/home-health` and the
  noindex `/prep/home-health/print`. All static (`/prep` is in
  `PUBLIC_STATIC_PREFIXES`; `check:static-no-auth` covers it).
  - **Ticks** use G0 unchanged, under the pseudo-academy `prep`:
    localStorage `synfra_progress_prep_<workbook>_<itemId>`, and
    `lesson_progress` (`prep`, `<workbook>`, `<itemId>`) when signed in
    (`components/prep/usePrepTicks.ts` → `useSaveProgress`; signed-out
    ticks sync on sign-in through `ProgressSync`). `/api/progress` and
    `/api/progress/sync` accept them through `withPrepItems`
    (`lib/progress/prepProgress.ts`) — only ids that exist in the data.
    No new table, column or result kind. Item ids are stored in the DB:
    **never rename one once live** (same rule as slugs, see CLAUDE.md).
  - **Try-first**: each item is a closed `<details>` (works without JS);
    search, level filter and hide-done run in the browser
    (`components/prep/PrepSectionList.tsx`). Item bodies are rendered on
    the server (`PrepItemBody.tsx`, react-markdown, raw HTML off).
  - **Verification** is per item: `source-checked` / `code-list-checked`
    / `run-verified` show "Checked <date>"; `needs-verification` shows
    "Needs verification — recheck against current source"; `volatile`
    items show "Last checked". Gate: `check:prep` (guard 49).
  - **Print**: `/prep/<workbook>/print` lifts the site-wide print block
    (`app/globals.css` "PRINT PROTECTION") for that page only, through
    the shared `components/print/PrintException.tsx`. It shows the
    "Premium · Free during launch" label (`PremiumBadge`, label only).
  - **Phase 2 item types**: `note` (blocks of markdown or `{table}` data;
    no remark-gfm, so tables are data, rendered by `PrepItemBody`; notes
    open by default) and `chart` (excerpt, task, closed "Show answer key"
    with codes, findings and scoring; open on the print view). A chart
    links to its `/emr-practice/<case>` (`emrCase`), never duplicates
    it. Shared item styles are CSS classes (`.prep-*` in
    `app/globals.css`), not inline styles, to keep page weight down.
    Sources and the last-checked date: `lib/data/prep/home-health/sources.ts`.
  - **Mock test**: a normal practice set
    (`lib/data/practice/sets/prep-home-health-mock.ts`, 40 questions,
    `/practice/prep-home-health-mock`) linked from the workbook home
    (`PrepWorkbook.mockTest`). Answer positions are balanced at load by
    `lib/data/practice/balanceAnswerPositions.ts` (seeded by the set slug,
    deterministic). `premiumLabel: true` shows the badge. It is in the
    daily-pool healthcare track (`scripts/generate-daily-pool.mjs`).
- **Printable pages vs copy protection** (2026-12-18): `app/globals.css`
  hides everything in print (`body * { display: none !important }` + a
  "protected" notice). A page whose printing is a feature renders
  `<PrintException scope=".class" />` (`components/print/PrintException.tsx`):
  only that area and its ancestors print. In use on `/prep/<wb>/print`
  (`.prep-print`), `/resume-builder` (`.resume-print-area`, "PDF (print)")
  and `/roadmaps/<slug>/certificate` (`.sc-certificate`). The override
  resets `display` to the browser default inside the area, so flex rows
  there need `className="print-flex"`; `.no-print` hides an element.
  Before 2026-12-18 the resume and certificate printed only the notice
  (their own print CSS only reset `visibility`). Every other page keeps
  the copy protection.
  - **Source material** (converted once, never shipped):
    `docs/source-material/prep-workbooks/`. Never serve its
    `reference.html` files (outdated SDOH text). Healthcare SDOH content
    must follow `lib/emr-practice/sdohRules.ts`.
  - **MIS workbook** (Phase 3, 2026-12-19, `/prep/mis`, data in
    `lib/data/prep/mis/`): 16 sections, 159 items — start here, SQL
    basics, 27 SQL tasks (two sections, S01–S13 + S11b and S14–S26), 24 SQL Q&A, Power Query notes, 5 PQ labs, 13 PQ
    Q&A, Power BI notes (model, date table, measure sets), 22 PBI Q&A,
    Python basics (incl. SQL → pandas table), 14 Python tasks, 15 Python
    Q&A, senior round (incl. KPI table), 12 scenarios, 4-week plan — and
    the 40-question `/practice/prep-mis-mock` (daily-pool data track).
    - **`task` item type**: question → (click path) → closed "Show
      solution" with code blocks (prop-less `CopyCodeButton` copies the
      sibling `<pre>`, so code is not sent twice), the stored output of a
      real run (result tables or text) or the expected result, then notes
      and the SQLite version. Open on the print view. Search covers the
      question only, not code. SQL and Python outputs come only from
      `sql-results.json` / `py-results.json` (MariaDB 10.11 / pandas 3.0.5
      runs, never typed by hand: `sqlOutput()` / `pyOutput()` in
      `lib/data/prep/mis/sources.ts`). Power Query M and DAX are
      `not-executed` ("Written from Microsoft docs, not executed").
    - **Downloads**: `public/downloads/prep/mis/` (14 files, 2,664,516 bytes in all;
      copied unchanged from the source practice files; `README.md` in the
      folder), listed in `lib/data/prep/mis/downloads.ts` with sizes and
      shown on the workbook home with the premium label. Static assets,
      served before the Worker runs; `proxy.ts`'s matcher also skips
      `.sql`/`.bas` (as it already did `.csv`/`.xlsx`/`.md`).
    - **Print parts**: a workbook with `printParts` prints as
      `/prep/<wb>/print/<part>` (noindex); `/prep/<wb>/print` then lists
      the parts. MIS has 4 (SQL S01–S13; SQL S14–S26 + Q&A; Power Query +
      Power BI; Python + senior + plan), each lighter than the homepage,
      because one page would be too heavy (page weight = Worker CPU).
      Home Health got the same split on 2026-12-19 (its one print page was
      599 KB, the heaviest on the site): 4 parts (plan to plan of care;
      coding rules + SDOH + OASIS items; practice charts; interview, HR,
      company round + study plan), 187–230 KB each. Item ids unchanged.
  - **Excel & VBA workbook** (Phase 4, 2026-12-19, `/prep/excel-vba`, data
    in `lib/data/prep/excel-vba/`): 9 sections, 89 items — Excel first
    (intro, shortcuts, version note), 15 Excel tasks, setup (Developer
    tab, file types, macro security incl. Mark of the Web / Unblock,
    editor tour, import .bas), macro recorder lesson + 8 VBA basics, 16
    labs in two sections (1–8, 9–16 incl. UserForm L12 and events L14),
    28 Q&A, 10 scenarios incl. HR, 3-week plan — and the 30-question
    `/practice/prep-excel-vba-mock` (daily-pool data track). Converted
    once from `build/content_vba.py` (which reads hard-coded
    `/home/claude/vba` paths; never run by this site). Statuses:
    Excel tasks `data-checked` ("Expected result re-checked against the
    practice data; formula not run in Excel", via `test:prep-excel`);
    VBA `code-reviewed` ("Reviewed line by line, not executed in Excel").
    Downloads: `public/downloads/prep/excel-vba/` (workbook, 3 monthly
    files, `All_VBA_Macros.bas` shipped with CRLF endings for the VBA editor's
    Import File (`.gitattributes` `-text`; check:prep fails if it is not
    CRLF-only and compares text downloads with the source after
    normalising line endings), README; 166,012 bytes in all). Print in 4
    parts (Excel; basics + labs 1–8; labs 9–16; interview + plan).
  - **DevOps Engineer workbook** (Phase 9, 2026-12-20, `/prep/devops`, data
    in `lib/data/prep/devops/`): 15 sections, 192 items (83 tasks), and the
    40-question `/practice/prep-devops-mock` (daily-pool tech-ai track).
    Source: this site's DevOps content, rewritten; changing facts read in
    official docs on 2026-12-20. 28 tasks re-run on every build, 44 run
    once, 11 reviewed but not executed (Jenkins, GitHub Actions, Argo CD).
    Download: `practice-setup.sh` (`sh` is in the `proxy.ts` static-file
    list). Print in 6 parts. Learning path: `/paths/devops-engineer`.
    Guard: `test:prep-devops` (55). The existing labs were audited in
    `docs/devops-labs-audit-2026-12-20.md` (fixed in LAB1, same date;
    guard `test:labs`, 56).
  - **Kubernetes & OpenShift Engineer workbook** (Phase 10, 2026-12-22,
    `/prep/k8s-openshift`, data in `lib/data/prep/k8s-openshift/`): 16
    sections, 182 items, and the 40-question
    `/practice/prep-k8s-openshift-mock`. Intermediate → Advanced. Source:
    this site's Kubernetes, OpenShift, Helm, Argo CD and networking lessons,
    rewritten; the DevOps workbook is linked for the basics, not repeated.
    Kubernetes tasks were run first, on kind (Kubernetes v1.37.0, kind
    v0.33.0, Helm v4.3.3, Envoy Gateway v1.10.1), and every "Run by" label
    is generated from a run record (guard 60). OpenShift items were reviewed
    against the Red Hat docs source (openshift-docs `enterprise-4.22` and
    `enterprise-5.0`, 2026-12-22) and are marked not executed. Gateway API
    is taught as the current way in; Ingress as the older API with the
    retirement note; Routes as OpenShift's own. Downloads: `pods.txt`,
    `events.txt`, `nodes.txt` (a saved broken namespace) and `README.md`
    (`txt` added to the `proxy.ts` static-file list). Print in 7 parts.
    Learning path: `/paths/kubernetes-openshift-engineer` (roadmap
    `platform-engineer`). Entry points: the Kubernetes, OpenShift and Helm
    technology pages now show this workbook (the Kubernetes page showed
    the DevOps one before); the platform-engineer roadmap shows both the
    DevOps and this workbook (owner review, 2026-12-23: `PREP_ENTRY_LINKS`
    takes a list); `/interview` shows 4 workbook cards instead of 3.
  - **Entry points** (Phase 5, 2026-12-19; owner decision: the home is
    under Interview). `/interview` opens with a "Prep workbooks" section
    (one card per workbook: title, `tagline`, item count). The navbar's
    Interview link has a small menu (Interview Hub, Prep workbooks) on
    desktop hover/focus and an indented "Prep workbooks" link in the phone
    drawer; both render only once opened (PERF2 pattern), so no page's
    server HTML carries them. Callout cards on the pages listed in
    `lib/data/prep/entryPoints.ts` (`PREP_ENTRY_LINKS`: the healthcare-coder,
    data-analyst and mis-executive roadmaps, the home-health-coding, mis-overview,
    mis-executive and excel technology pages), and a line on every
    `/emr-practice/<case>` page to its practice chart (read from the
    charts' `emrCase`, c01–c10). check:prep (check 10) fails if an entry
    page does not resolve, a workbook has no entry point, or an EMR case
    matches other than exactly one chart. Dashboard: a "Prep workbooks"
    card (ticked / total per workbook) from the same `lesson_progress`
    read (`prepRows` in `lib/progress/dashboard.ts`; no new query —
    `test:dashboard-speed` still counts 1 upsert + 7 reads).
  - Decisions (owner, 2026-12-18): HR = 9 items; SQL/Python show verified
    stored output (CI re-runs the SQLite versions with `node:sqlite`; no
    sql.js, no MariaDB job, no Python job); mock tests + downloads carry the
    label "Premium · Free during launch" (label only, no gating).

- **Learning paths** (`/paths`, Phase 8 2026-12-20) — one page per job role
  (`/paths/mis-executive`, `/paths/home-health-coder`; MIS runs the
  Beginner Excel & VBA workbook and mock before the MIS ones) that orders content
  that already exists: academy lessons → prep workbook parts → Practice
  EMR cases → mock tests (→ a career-track certificate, only where one
  exists; none yet). Data: `lib/data/paths/index.ts`; resolved at build
  time by `lib/paths/resolve.ts` into compact steps; progress maths in
  `lib/paths/progress.ts` (the bar = the average of each step's fraction
  done, so part-done steps count; a step's done mark and "N of M steps
  fully done" need 100%; Resume = the first unfinished unit of the first
  unfinished step).
  - Static pages (`/paths` is in `PUBLIC_STATIC_PREFIXES`). Progress comes
    from this browser only (`components/paths/pathLocal.ts`): lesson and
    prep ticks (G0 keys; ProgressSync writes a signed-in learner's account
    ticks back into them), Practice EMR case state (attempts > 0) and
    `synfra_practice_best_<set>`, which PracticeRunner now writes when a
    whole set is finished (outside the sync prefix: never uploaded). A
    mock finished signed-in on another device does not show on the path
    page (needs a sync change; in the §9 backlog).
  - Links: `/prep` and `/interview` (a "Learning paths by job role"
    strip), and the matching roadmap (`pathForRoadmap`). Dashboard: the
    next-best-step "path" rule, from the existing `lesson_progress` and
    `practice_results` reads (no new query). Guard: `check:paths` (54).

- **Cybersecurity & Ethical Hacking track** (SEC1 Stage 2, 2026-12-13) —
  a career track, not a topic list, at `/roadmaps/cybersecurity-ethical-hacking`
  (linked from the `security-engineer` roadmap's "Learn" card).
  - **Data:** `lib/data/tracks/cybersecurity.ts` lists the modules. Each
    module has a slug, an SEO title of 47 characters or fewer, a level, a
    `contentPath` and a `practiceDomain`. `contentPath` is a markdown
    lesson under its home topic's folder, so Level 1 is under
    `public/content/security/ethical-hacking/track/`.
  - **Pages:** `app/roadmaps/[slug]/[module]/page.tsx` renders each module
    as a fully static page with `dynamicParams = false`. The page shows the
    scope line, the TrustLine, the lesson (through
    `components/tracks/TrackLesson.tsx`, the same renderer as the academy
    pages) and the module's practice questions. Those questions are the
    level's practice set (`cybersecurity-level-1`, 60 questions;
    `cybersecurity-level-2`, 80 questions; `cybersecurity-level-3`, 60 questions
    since PRAC1 C5) filtered by `domain`. Lessons load through `lib/tracks/loadLesson.ts` and are not
    in `lib/content/index.ts`.
  - **Roadmap steps:** each step has an optional `href` to its module page.
    `techLink` stays required and names the topic page the module builds
    on, so `validate:roadmaps` is unchanged. `check:roadmap-links` checks
    every step `href`. The shared route resolver
    (`scripts/lib/route-resolver.mjs`) knows module paths, and only those
    whose lesson file exists.
  - **Guards:**
    - every lesson is in `SCOPE_REQUIRED_EXTRA` (`check:security-safety`);
    - **lab-only targets** (Level 2, 2026-12-14): in any lesson under
      `public/content/security/ethical-hacking/track/`, a recon or scanning
      command (Nmap, `dig`, `curl`, `smbclient` and similar — the list is
      `RECON_TOOLS` in `scripts/lib/security-safety-patterns.mjs`, built from
      fragments) may name only 10.10.10.0/24, 127.0.0.1, `lab.example` or a
      name under it. Anything else is a Level 1 failure. Ping and traceroute
      are not checked (Module 5's isolation test pings an outside address on
      purpose). `test:security-safety` plants outside targets in memory only;
      they use reserved documentation names and addresses;
    - every lesson is in `data/content-expansion.json`, because these are
      new files;
    - each module page is in the sitemap, dated by its lesson file.
  - **Module 4 (law):** IT Act 2000 Sections 43 and 66 are summarised from
    the India Code PDF (`data/page-trust.json` has the source).
  - **Level 2 sources:** Module 8 uses CVSS v4.0 (FIRST) and CISA's KEV
    catalog. BOD 26-04 (10 June 2026) superseded BOD 19-02 and BOD 22-01; KEV
    status is one of its four risk factors. The Module 8 score (8.7) came
    from FIRST's open-source v4.0 calculator code, commit c5b0d40. Module 9 uses
    top10.owasp.org/2025. Module 10 uses NIST SP 800-63B-4 (July 2025) and
    the OWASP Password Storage Cheat Sheet. Modules 11–12 use Microsoft Learn
    (event titles, LAPS, Protected Users, gMSA). Module 13's sample report is
    for a fictional company; its scores also came from that calculator code.
    All of these are in `data/page-trust.json`. Re-check them when FIRST,
    CISA, OWASP, NIST or Microsoft publish a new version.
  - **Level 3 sources (2026-12-14):**
    - Module 14 quotes each cloud provider's own pages: the AWS, Azure and
      Google Cloud shared-responsibility pages; the AWS penetration-testing
      policy; Azure's pen-testing page and Microsoft's Rules of Engagement;
      the Google Cloud Security FAQ; and the CloudTrail, Azure activity log
      and Cloud Audit Logs docs.
    - The Google FAQ is older guidance (it still names Stackdriver), so
      re-check it first.
    - Free-tier terms are deliberately not stated.
    - Module 15 uses MITRE ATT&CK content v20.1: 14 technique pages were
      checked, and none is deprecated. It uses only the Windows event IDs
      already verified in Levels 1–2.
    - Module 16 uses NIST SP 800-115, CVSS v4.0, KEV, NVD and the OWASP Top
      10:2025. It is lab-only (10.10.10.0/24) and gives no platform
      walkthroughs.
    - Module 17 gives **no salary figures**, because none could be checked
      against a current, dated source; it says "salaries vary; check
      current job listings". Certification facts stay on the certification
      page, backed by `certFacts.ts`.
    - Re-check Module 14 before each engagement: provider testing rules
      and permitted-service lists change.
  - **To add a module:**
    1. Write the lesson (goal, lesson, lab, detect and fix, checklist, scope
       line).
    2. Add the module to `cybersecurity.ts`, a step with `href` to both
       `navigation.ts` and `roadmapDetails.ts` (labels must match), and the
       file to `SCOPE_REQUIRED_EXTRA` and `content-expansion.json`.
    3. Add 10 questions with the module's `practiceDomain` to the level's
       practice set.
  - **Module ticks (2026-12-14, branch `feat/track-progress`):**
    - Each module page has G0's `ProgressTracker` ("Mark this module as
      complete").
    - A tick is stored exactly like a section tick, under the pseudo-academy
      `roadmaps`:
      - localStorage key: `synfra_progress_roadmaps_<track>_<module>`;
      - `lesson_progress` row: `("roadmaps", <track>, <module>)`.
    - So `useSaveProgress`, the retry queue and the one-time browser sync
      work unchanged. No SQL migration is needed.
    - `/api/progress` and `/api/progress/sync` accept a section when it is
      either content (`hasContent`) or a real module in
      `lib/data/tracks`. This is `withTrackModules` in
      `lib/progress/trackProgress.ts`.
    - `roadmaps` is not an academy, so these rows never change an
      academy's % complete.
    - The track page shows "x of N modules complete"
      (`components/tracks/TrackProgressBar.tsx`, client-side). N comes from
      the track data, so it works for 13, 17 or any other count.
    - The dashboard shows a "Career tracks" card with each touched track's %.
    - Finishing a module's 10 questions saves a `practice-set` result for
      the level's set, with `detail.module` set to the module number. The
      dashboard titles it "… — module N".
    - The pages stay static (`check:static-no-auth`). `test:progress` pins
      the maths and validation.
    - Renaming a module slug orphans its ticks, exactly like a section
      rename (see CLAUDE.md, "Renaming a slug").
  - **Mock exam and certificate (2026-12-14/15, branch `feat/sec1-mock-cert`,
    merged to main 2026-12-15; not deployed yet — set CERT_ID_SECRET first):**
    - Mock exam: `/roadmaps/<track>/mock-exam` (static page plus the
      client component `components/tracks/MockExamRunner.tsx`). It has 60
      new original questions in
      `lib/data/practice/sets/cybersecurity-mock-exam.ts` (15 from
      Level 1, 32 from Level 2, 13 from Level 3; no question text is shared
      with the 200 module questions, 170 before PRAC1 C5). The time limit is 90 minutes. The
      exam is scored by level and by module, with an explanation for every
      question.
      - The set is listed in `mockExamSets`, NOT `practiceSets`. So
        `validate:practice` checks it, but it has no untimed `/practice`
        page and is not in the Daily pool.
      - The attempt in progress is kept in sessionStorage, so a reload
        keeps the same clock. When time runs out, the answers are
        submitted automatically.
      - A signed-in finish saves one `practice-set` result through
        `useSaveProgress`, with `detail` {level1, level2, level3,
        minutes} and a `clientRef` set to the attempt's start time. No
        new result kind and no migration are needed.
    - Certificate: `/roadmaps/<track>/certificate`. It is a static shell
      (noindex) plus `components/tracks/CertificateView.tsx`.
      - Signed-in users only. `GET /api/certificate/<track>` checks two
        things with the user's own RLS-scoped client: all modules ticked
        in `lesson_progress`, and the best mock result in
        `practice_results` is at or above `mockExam.passPct` (70).
      - The response holds no name or email. The name comes from the
        Clerk profile in the browser.
      - The certificate ID is `SC-<code>-xxxx-xxxx-xxxx`: 12 hex
        characters of HMAC-SHA-256(CERT_ID_SECRET, userId:track). It stays
        the same each time and contains nothing personal. Without the
        secret, nobody can work an ID out from a user id.
      - **Owner step (once, before the certificate goes live):** run
        `npx wrangler secret put CERT_ID_SECRET` and paste a long random
        value of at least 32 characters, for example the output of
        `openssl rand -hex 32`. It is a Workers secret: never put it in
        the repo, in `wrangler.jsonc` vars or in chat. For local work, add
        it to `.env.local`.
      - **The value must never change.** A new value changes every
        certificate ID ever issued, and every ID already shared stops
        matching.
      - If the secret is missing or shorter than 32 characters,
        `/api/certificate` returns 503. It never falls back to a plain
        hash. `test:mock-cert` pins this.
      - The URL holds only the track slug.
      - Wording: "SynfraCore course completion — not an industry
        certification".
      - A mock exam taken while signed out is not counted.
      - Public certificate-ID lookup is on the backlog (it needs a
        stored-certificates table).
    - `npm run test:mock-cert` (in predeploy) pins the set's shape,
      scoring, the saved body, the eligibility boundaries and the
      certificate ID.
    - Premium split: a proposal only, not applied; the owner's answers are
      recorded in `docs/proposals/sec1-premium-split.md`. Server-side
      mock marking is REQUIRED before payments go live.
  - **Backlog (logged 2026-12-14):**
    1. **Done (branch `fix/sec-backlog-1`):** `pen-testing/notes.md`'s
       Active Directory and privilege-escalation blocks are now concept →
       practise → detect → fix tables. Tool names stay only in study lists.
    2. **Done (same branch):** `ethical-hacking/projects.md` now has five
       lab-only portfolio projects: lab build, scan-and-report, password
       policy review, log detection, and a CVSS-prioritised findings table.
       - Removed text is logged in `data/fact-corrections.json` as
         hash-only `safety-removal` entries.
       - Both files are on the content-expansion list.
    3. **Done (same branch, after review):** `pen-testing/notes.md`'s
       "Web Application Testing" block is now a concept → practise
       (PortSwigger Web Security Academy labs) → detect → fix table, with
       no injection or XSS test strings. Its removed text is logged as
       hash-only `safety-removal` entries.
- **Career Tracks** — a roadmap's `nextSteps` block
  (`lib/data/roadmapDetails.ts`) is the live career-guidance content;
  `/careers/[role]` (`app/careers/[role]/page.tsx`) is now a permanent
  (308) redirect to the matching `/roadmaps/<slug>` page, for the 5 roles
  it used to serve directly.
- **Practice EMR** — `/emr-practice`, case data in `lib/data/emr/cases/*.ts`,
  the client-side ICD-10-CM code lookup at `public/data/emr-codes.json`
  (generated by `generate:emr-codes`, see Section 3).
  **EMR v2.1 (2026-12-09)** made the demo feel like a real chart, without
  changing any answer key:
  - **Referral packet** — each case is now a 14-page packet: the 7
    original documents plus 7 added pages (fax cover, face sheet, vitals
    flowsheet, progress note, a duplicate, a blank or unreadable page,
    the agency's visit schedule). Added pages live in each case's
    `packet` array; `lib/data/emr/packetPages.ts` builds the fax cover,
    face sheet, duplicate, blank and unreadable pages;
    `lib/emr-practice/packet.ts` merges everything into one ordered list.
    A duplicate page stores no text — it is copied from the original at
    build time, so the two can't drift. The viewer is
    `components/emr-practice/PacketViewer.tsx`: page list, "Page X of Y",
    scanned-paper look, "Received via fax" stamp, and find-in-packet
    with highlight and next/previous. It does **not** take over the
    browser's Ctrl+F: focus it with "/" (when not typing in a box) or
    Ctrl+Shift+F (Cmd+Shift+F on Mac); a hint next to the box says so. The agency and every
    phone number, address and member ID are fictional (`555-01xx`).
  - **`documentedDiagnoses`** — a required list per case of every
    diagnosis the original documents state. It is the only set of
    diagnoses an added page may mention, and the choices in the
    medication review. Documented is not the same as coded (case-10's
    GERD is documented and not coded).
  - **Code search** — a panel (button or Ctrl+K,
    `components/emr-practice/CodeSearchPanel.tsx`) that searches all
    74,879 FY2027 billable codes by words or by code. The data files
    (`public/data/icd10/*.json`) load only when the panel is first
    opened. The detail card shows "use additional code" and "code first"
    notes — the only note types our data has. It says plainly that
    Excludes1, Includes, Excludes2 and "code also" notes are not loaded,
    and that real coders start in the Alphabetic Index. "Use this code"
    fills the coding row the learner last clicked into.
  - **Typed-code lookup (fix round, 2026-12-09)** — a code typed into a
    coding row is looked up first in `emr-codes.json` (this chart's
    codes). If it isn't there, only that code's first-letter file
    (`public/data/icd10/<letter>.json`) is loaded
    (`lib/emr-practice/icdChunks.ts`, shared cache with code search). A
    real code shows its official description plus "(not in this chart's
    answer codes)"; anything else shows "Not a valid FY2027 ICD-10-CM
    code". Logic: `describeTypedCode` in `lib/emr-practice/icdSearch.ts`,
    tested by `test:icd-search`.
  - **Medication review** — a second tab in the right pane
    (`components/emr-practice/MedicationReview.tsx`, scoring in
    `lib/emr-practice/medicationScoring.ts`). For each medicine: supported
    by a documented diagnosis (pick which), or "No matching diagnosis
    documented — don't code it from the medicine". An entry may set
    `queryWorthy: true` when a query could change the codes; its feedback
    then adds "Here a query could change the codes — send one." Only
    case-03 alendronate (possible osteoporosis → M80, I.C.13.d.2) and
    case-08 furosemide have it. Shown as
    "Medication review: x/y", never mixed into the coding score. Some
    entries have `alsoAccept` where the chart honestly allows two
    readings. **These answers are written from the chart text and have
    not been reviewed by a certified coder** (`reviewedBy: null`).
  - **Due date and timer** — the work queue has a "Due" column (start of
    care + 2 days; for a ROC episode, `patient.rocDate` + 2 — case-09's
    ROC 2027-02-22 is due 2027-02-24) and a fixed "Demo date" (`lib/emr-practice/demoDate.ts`,
    2027-02-21) so charts are overdue or not in a stable way; a locked
    chart is never shown as overdue. Overdue text uses `--danger-text` (`app/globals.css`: #F87171 dark, #DC2626 light) so it passes 4.5:1 contrast in both themes; the queue table has a 900px minimum width and scrolls sideways inside its own box on phones and tablets. The case header has a "Time on
    chart" timer: browser-only, counts while the tab is visible, saved in
    `localStorage` with the draft, stops when the chart is locked. The
    result shows "You took N min".
  - **EMR v3 (2026-12-12): OASIS review, Plan of Care review, SDOH.**
    Three tabs after Coding and Medications, shown only on a case with
    `review` (`lib/data/emr/cases/case-NN-review.ts`; types under
    "EMR v3" in `lib/data/emr/types.ts`; the fixed draft lines come from
    `lib/data/emr/reviewPages.ts`). All 10 cases have one (case-01
    approved with fixes 2026-12-12; cases 02–10 written the same day and
    awaiting full tech-lead review). Every review stays
    `reviewedBy: "pending"` until a working coder signs off.
    - The tabs and two agency drafts (OASIS-E2 excerpt, CMS-485-style Plan
      of Care) unlock after the first Submit to QA. The drafts show
      diagnosis codes, so `buildPacket(c, { includeReview })` adds them
      only then, at the end of the packet, under "Agency drafts for
      review"; no earlier page is renumbered.
    - Step 3 OASIS / Step 4 POC: per item, Consistent or Inconsistent, and
      for Inconsistent the action (flag to the clinician / fix the code).
      The coder never changes an OASIS answer. 1 point per item with the
      right status and action; consistent items count too.
    - Step 5 SDOH: code rows with the same typed-code lookup and Code search
      (Ctrl+K fills the SDOH row last clicked). +1 per right code, −1 per
      wrong code, floor 0. Rule (updated 2026-12-16, fix/emr-sdoh-rules;
      collapsed hint "screen first, then code what is documented"): B1300/
      D0700 2/3/4, M1100 row A and A1255 = 0 (Yes) are positive SCREENS;
      the code follows the documented problem (I.C.21.c.17). B1300 + needs
      help with health information → Z55.6; D0700 + documented social
      isolation → Z60.4 (FY 2027 Index: Isolation, social; Tabular
      inclusion term "Social isolation"); D0700 + loneliness only → no
      code, flag to the clinician (Index: Loneliness → R45.89, a symptom
      code that needs provider documentation — the I.B.14 exception covers
      Chapter 21 only); M1100 lives alone + documented risk or unmet need →
      Z60.2, living alone by itself → no code; A1255 + documented transport
      problem → Z59.82. A1255 is the reverse of B1300/D0700: 0 = Yes, 1 =
      No (OASIS-E2 change table p. 1; manual pp. 50–51). Any 7 (declines)
      or 8 (unable) is never coded or filled in from other sources.
      Feedback "Show me" links open the documented problem line first.
    - Feedback per item: ✅/❌, your answer vs the key, Why, "Show me"
      (opens the packet page and highlights the evidence line —
      `PacketViewer.goToQuote`), Source, and what a senior coder does
      next. Summary card: Coding · Medications · OASIS · POC · SDOH ·
      Overall (plain average of the five) and 3 learning points.
    - Saving: answers in `localStorage` with the draft. "Submit review"
      also sends one G0 result (kind `emr`, score = overall, `detail`:
      coding, medCorrect, medTotal, oasis, poc, sdoh, overall, locked — the
      8-key limit). The dashboard reads it as "overall 78% — coding 100%,
      medications 80%, OASIS 75%, POC 67%, SDOH 0%".
    - Every case page says "Practice data — fictional patients." Each
      review says "Reviewed by a working coder: pending" until a senior
      coder signs off (tracker D1).
    - **How to add a seeded finding:** in the case's `-review.ts`, put
      the wrong value on the draft page (no giveaway words — the validator
      lists them), add or change the item with `status: "inconsistent"`,
      the action, a 1–3 sentence `whyPlain` that names the page, an
      `evidence` quote copied exactly from one line of each page it
      cites, `source`, and a non-leading `nextStep` ("Please review
      …"). Keep 2–5 findings per case, and cite the manual page
      (`V3_MANUAL_PAGES`) or the CFR sub-item. Then run `npm run
      validate:emr-cases` (it will fail on the review-key lock), re-run it
      with `--update-answer-key-snapshot`, say so in the report, and run
      `npm run test:emr-v3`.
- **Daily 5** — `/daily`, reading the build-time-generated
  `public/data/daily-pool.json` (or the per-track
  `daily-pool-<track>.json` files once the pool is large enough to split),
  unlocking on an IST calendar day via `lib/daily/engine.ts`.
- **Exam countdowns** — `data/exam-dates.json`, surfaced on `/daily` and
  `/learn`/roadmap countdown cards; guarded by `check:exam-dates`.
- **The Hindi pilot** — `/hi/learn/[board]/[subject]/[chapter]`, reading
  the 8 hand-written `*.hi.md` twin files next to their English `.md`
  source, with `alternates.languages` hreflang wiring on both the Hindi
  page and its English twin.
- **The marketing academy** — `slug: "marketing"` in
  `lib/data/academies.ts` ("Digital Marketing & Growth" — SEO, Ads,
  Analytics, Content, Email).
- **Statistics/ML** — `public/content/data/statistics/**` and
  `public/content/ai/machine-learning/**`, with every worked number
  independently recomputed by `test:stats-ml` (Section 3).
- **The `/learn` boards (railway/teaching/police)** — chapter content
  backed by `lib/data/education.ts`; each board's overview page
  (`app/learn/[board]/page.tsx`) renders that board's subjects/chapters
  and, where they exist, links to that board's Hindi-pilot pages.
- **The sitemap `/learn` loop** — `app/sitemap.ts` walks every real
  `/learn/{board}/{subject}/{chapter}` key the content registry serves,
  guarded against drift by `check:sitemap-learn`.
- **The resume builder** — `/resume-builder`, fully offline (no AI call,
  no network request) — see `lib/resume-builder/`,
  `components/resume-builder/`, guarded by `check:resume-offline`.
- **The premium gate — "Premium, free during launch" (P1, 2026-12-08)** —
  owner decision: the papers marked `question_papers.is_premium` stay
  marked premium, stay **free for any signed-in user** for the launch
  period (expected 1–2 years, until payments are ready), and the site says
  so openly. Core lessons stay free forever.
  - **The one switch**: `PREMIUM_FREE_DURING_LAUNCH` in
    `lib/billing/config.ts` (`true` today). `lib/billing/access.ts`'s
    `hasActivePremiumAccess()` returns true while it is on; the gate is
    still enforced server-side in `app/api/question-bank/start/route.ts`
    (sign-in required to start any paper — unchanged).
  - **Labels**: `premiumLabel()` in the same file returns the badge and
    note text for the current flag state. UI must call it, never hard-code
    the words: `components/question-bank/PremiumBadge.tsx` (used by
    `PaperCard.tsx` and the paper page; links to `/premium`),
    `app/question-bank/[paperSlug]/page.tsx` (note under the paper
    details; `PremiumSignInPrompt.tsx` shows "Sign in (free) to start
    this premium paper." to signed-out visitors), and the
    `/question-bank` header.
  - **`/premium`** (`app/premium/page.tsx`) — static page explaining
    what is free forever, what is Premium, what is planned, and why it is
    free now. Its premium-paper count and exam-type list come from
    `getPaperCatalog()` through the anonymous Supabase client
    (`lib/supabase/public.ts`) **at build time** — the number refreshes
    on each deploy, not per request. If that query fails during a build
    the page still builds, without a number. Listed in
    `PUBLIC_STATIC_PREFIXES` (`proxy.ts`), `app/sitemap.ts` and
    `lib/data/seoOverrides.ts`. Its "tell me when plans start" box is
    the existing Weekly Digest form (`/api/subscribe`) — there is no
    separate list.
  - **Same wording everywhere**: About (premium paragraph) and Terms
    (Pricing) carry the same four sentences; guarded by `check:overclaims`
    (Section 3, item 35). `test:premium` (item 37) guards the flag,
    access check and labels.
  - **No database change was made for this**, and none is needed:
    `is_premium` values are untouched. BCHHC rows are untouched — they
    only pick up the new badge text like every other premium paper.
  - **`/pyq-bank`** uses the same badge and note
    (`app/pyq-bank/page.tsx`, `app/pyq-bank/[slug]/page.tsx`) and the
    same `hasActivePremiumAccess()` check for model answers.
  - **BCHHC is not named on `/premium`**: the exam list there leaves out
    any `exam_type` starting with `bchhc` (owner decision). Those papers
    still count in the total.
  - **Ending the launch period** (not before payments are live), in this
    order: (1) write the real subscription lookup in
    `lib/billing/access.ts`; (2) set the flag to `false`; (3) rewrite
    `/premium`, the About paragraph and Terms Pricing (billing,
    cancellation, refunds) and announce it on `/premium` first, as that
    page promises; (4) run `test:premium` and `check:overclaims`.
    Setting the flag to `false` alone changes the labels but does not
    lock anything — `test:premium` fails the build in that state.

- **Learner progress that follows the user (G0, 2026-12-12).** Signed in,
  lesson ticks and practice scores are saved to the account; signed out,
  everything works exactly as before (localStorage only, no network call).
  - **Database:** `supabase/sql/2026-12-g0-progress.sql` — run it ONCE in
    the Supabase SQL editor (Dashboard → SQL Editor → New query → paste →
    Run). (Done: `practice_results` is in the 2026-12-16 production dump,
    so it is part of `supabase/schema/baseline.sql`; production grants
    `authenticated` ALL on it, not the SELECT this file grants — see the
    drift report.) Idempotent: re-running changes nothing. It creates
    `practice_results` (new), makes sure `lesson_progress` and
    `recent_activity` exist with the columns the code uses, enables RLS,
    adds one "read own rows" policy on `practice_results` (no anon
    policy, no write policy) and grants. It never drops anything. Check:
    the commented query at the bottom returns 3 rows. **Until it is run,
    the feature is inert, not broken:** writes return 500 and stay in
    localStorage; the dashboard shows its empty states.
  - **API (the only new dynamic routes):** `POST /api/progress` — one
    write: `{ type: "section" | "result" | "activity", ... }`, validated
    by `lib/progress/validate.ts` (slugs must be in the content registry,
    numbers range-checked, 4 KB max), 401 when signed out, 415 unless
    the body is `application/json` (blocks cross-site form posts), 60 writes/min
    per user per isolate (in-memory — **not** the KV limiter: KV's free
    plan allows 1,000 writes/day for the whole account and a per-tick KV
    write would starve blog likes and /api/subscribe). `POST
    /api/progress/sync` — the one-time merge after sign-in: union only,
    never deletes or downgrades a row, 2,000 rows per call (the client
    chunks), KV-rate-limited (20/hour per user), returns every completed
    section. Both take the user id from the Clerk session
    (`getAuthSafely()`), never from the body, and write with the service
    role (`lib/progress/server.ts`). There is no GET route: the dashboard
    is already dynamic and reads server-side with the user's own JWT.
  - **Write paths** (all through `lib/progress/useSaveProgress.ts`, never
    blocking the UI): Mark complete / un-complete
    (`components/tech/ProgressTracker.tsx`) → section; EMR Submit to QA →
    result `emr` with `detail` coding %, medication correct/total,
    attempt, locked; Daily 5 finish → result `daily` (`clientRef` makes a
    repeat a no-op); interview session results → result `interview`;
    practice set with every question checked → result `practice-set`.
    The section quiz already wrote `quiz_attempts` + a `quiz_attempted`
    activity row, so it is unchanged. Question-bank scores are already in
    `paper_attempts`, so they are **not** copied to `practice_results`;
    the submit route only adds a `practice_completed` activity row. Every
    server write also records `recent_activity`. A failed write
    (network, 429, 5xx) is queued in `synfra_progress_pending` and retried
    once on the next page load; the feature's own localStorage copy is
    never touched.
  - **Sync on sign-in:** `components/progress/ProgressSync.tsx` (root
    layout, renders nothing). First load after sign-in in a browser (no
    `synfra_progress_synced_<userId>` flag): sends the browser's lesson
    ticks, EMR best scores, Daily 5 scores and interview best scores
    (`lib/progress/local.ts`) to `/api/progress/sync`, then writes every
    completed section back into localStorage, so a second device shows
    the ticks. The resume builder, theme and blog likes are never read.
  - **Dashboard** (`app/dashboard/page.tsx`): "Continue where you left
    off" = the last 3 distinct places from `recent_activity`; a streak =
    UTC days in a row with any activity (tooltip explains: today counts
    once you do something, yesterday's streak stands until midnight UTC,
    a whole empty day resets it); "Progress by domain" = completed
    sections ÷ the academy's registered sections
    (`getSectionTotalsByAcademy()` in `lib/content/index.ts`, mirrored in
    the generator template), shown only for academies the user touched,
    "<1%" when something is done but under 1%; "Practice results" = the
    last 5 (e.g. "EMR case 3 — coding 80%, medications 100%"). The two
    card rows now wrap on phones. No XP, levels or badges (that's G1).
  - **Dashboard v2** (DASH2, 2026-12-19): the markup is
    `components/dashboard/DashboardScreen.tsx` (props only); the page only
    loads data. Everything shown is computed by `buildDashboardView()`
    (`lib/progress/dashboardView.ts`, maths in `lib/progress/insights.ts`)
    from the same 7 reads — two of them read more of the same rows:
    `practice_results` limit 5 → 100 (`PRACTICE_RESULTS_LIMIT`; the list
    still shows 5) and `recent_activity` also selects `activity_type,
    academy_slug` (`getActivityLog`). `lesson_progress` also yields
    `completedKeys`. No new table, query or migration;
    `test:dashboard-speed` still counts 1 upsert + 7 reads.
    - **Stats row**: lessons completed (real academies only), streak
      (+ active days this week), practice questions answered + average
      (question-count results: practice sets, Daily 5, question bank —
      not EMR/interview 0–100 scores), prep items ticked. Each shows
      "±n vs last week" (last 7 UTC days vs the 7 before) from the
      activity log / result dates; numbers come from the newest 1,000
      activity rows and 100 results.
    - **Charts** (`components/dashboard/Charts.tsx`): hand-made inline SVG,
      server-rendered, no library. 30-day activity bars (streak days in
      amber), progress rings (domains, prep workbooks, career tracks), a
      score trend (practice sets + question bank, newest 20) with the pass
      mark where one exists (career-track mock exams, 70%). Each has an
      aria-label and a visually hidden table. Colours are theme variables;
      repeated styles are classes in one `DASH_CSS` stylesheet (keeps HTML
      and its RSC copy small).
    - **Your next best step** (rule-based, `nextBestStep`): 1. resume the
      newest Continue lesson not completed; 2. the weakest practice area
      (lowest average, ≥ 5 answers) → its set; 3. a mock not yet taken in
      a started career track or prep workbook; 4. the prep section with the
      fewest ticks (by share) in a started workbook; 5. a first step. One
      reason line ("Your lowest score is …, 52% over 25 answers.").
    - **Ask AI about my progress**: a link to `/ai-assistant#ask=<prompt>`
      (counts and topic names only: no name, email, id or date; a URL hash
      never reaches a server). The assistant pre-fills the box and clears
      the hash; nothing is sent until the learner presses Send. No AI call
      on page load.
    - **Empty state**: a "Start here" card (academy, practice set or Daily
      5, prep workbook) when there is no activity, result or progress.
    - **Loading**: `app/dashboard/loading.tsx` shows a skeleton of this
      layout the moment the link is clicked.
    - **Page weight**: `/dashboard` is dynamic, so `check:page-weight`
      measures it from a fixture render of the same component —
      `npm run build:dashboard-fixture` (a local node build with
      `SYNFRA_DASHBOARD_FIXTURE=1`, which adds the `fixture.tsx` page
      extension so `app/fixture/dashboard/page.fixture.tsx` and `/new`
      become routes; `next.config.ts` refuses the flag for the Cloudflare
      build, which never contains them). After a normal build the check
      says "/dashboard not measured" instead of failing.
  - **Privacy page** says it in one line: "When you are signed in, your
    learning progress and practice scores are saved to your account so
    they follow you across devices." The browser-storage section was
    corrected to say this data is never sent *when signed out*.
  - **How to verify (after deploy + the SQL):** sign in → tick "Mark
    Complete" on any lesson → open `/dashboard` in another browser (sign
    in there too) → the academy appears under "Progress by domain" and the
    lesson under "Continue"; open the lesson in that browser → the tick
    shows (after the first page load there). Finish an EMR chart → it
    appears under "Practice results". Signed out, tick a lesson → DevTools
    Network shows no `/api/progress` call.
  - **Rollback:** revert the merge commit and redeploy. The tables can
    stay — nothing reads them once the code is gone, and nothing else
    depends on them. Users' localStorage is unaffected either way.

---

### Disaster recovery: backup kit, offline mode and portable hosting (E1, 2026-12-15)

Full runbook: **`docs/DISASTER-RECOVERY.md`** (owner responsibilities at
the top). This is the summary.

- **Backup:** `npm run backup:full` (`scripts/backup/backup-full.sh`) is
  run by the owner in WSL, monthly. It writes one encrypted kit OUTSIDE the
  repo. The kit holds the git bundle (every branch and tag), the Node
  tarball and npm cache, a pg_dump of `public` with row counts, the BLOG_KV
  export, the Clerk CSV, config, secret names, the stack images, and
  manifest.json and SHA256SUMS.
  - Encryption is gpg AES-256 (age if it is installed).
  - The DB URL comes from `SUPABASE_DB_URL` (the Session pooler string)
    and is never printed or stored.
  - Secret values live in the password manager only.
- **Restore:** `scripts/backup/restore.sh` decrypts the kit, checks
  SHA-256, installs Node from the kit, clones the code, runs
  `npm ci --offline`, starts local Postgres 17 + PostgREST + gateway
  (`deploy/docker/docker-compose.yml`), runs `pg_restore` with a row-count
  comparison, loads the KV data, and builds offline.
- **Three run targets, one code base. The Cloudflare build is unchanged**
  (every switch below is unset there):
  - `SYNFRA_BUILD_TARGET=offline` + `OFFLINE_MODE=true` (`npm run
    build:offline` / `start:offline`): Clerk is replaced by one local
    owner (`lib/offline/`, via a bundler alias). The label "Offline mode —
    local only" is shown, and the server binds to 127.0.0.1 only.
  - `SYNFRA_BUILD_TARGET=node` (`npm run build:node`,
    `deploy/docker/Dockerfile`): Next standalone output for any Linux VPS,
    with real Clerk.
  - **Guard:** `scripts/lib/build-target.mjs` (loaded by `next.config.ts`)
    fails any build where `OFFLINE_MODE` is set, unless it was started by
    `npm run build:offline`. `test:backup` checks this.
- **Adapters, all defaulting to Cloudflare behaviour:**
  - `KV_BACKEND=postgres` uses the `kv_store` table
    (`supabase/sql/2026-12-e1-kv-store.sql`; not needed on Cloudflare).
  - `AI_BACKEND=off|openai-compatible` (`lib/ai/backend.ts`).
  - `CRON_SECRET` enables `POST /api/cron/telegram-dispatch` for a system
    cron; it answers 404 without the secret.
  - `SUPABASE_INTERNAL_URL` is the server-side Supabase URL inside Docker.
- **New Clerk account:** run `scripts/backup/sql/remap-user-ids.sql`
  before anyone signs in. `relink_user_id()` can't re-link a user who
  has progress (see Known-Open Items).
- **Cloudflare can't switch these on:** `next.config.ts` compiles the build
  target into the bundle (`SYNFRA_BUILD_TARGET`, "cloudflare" for
  `pages:build`), and every switch above is gated on `offCloudflare()`
  (`lib/runtime/target.ts`). The Cloudflare build **fails** if
  `OFFLINE_MODE=true` or any other E1 variable is set in its build env, or
  appears in `wrangler.jsonc` `vars` / `env.<name>.vars`
  (`scripts/lib/build-target.mjs`). A variable added later in the
  Cloudflare dashboard can't fail a build that already happened; it is
  ignored at runtime instead.
- **Guards:** `npm run test:backup` (in predeploy). The restore drill
  (`scripts/backup/drill/`) needs Docker and is run by hand. It is not in
  predeploy.

### Database schema: source of truth and monthly drift check (2026-12-16)

**Owner decision (2026-12-16): GitHub is the single source of truth for
everything, including the database schema.** Production had been changed
by hand (relink_user_id's body, 4 deferrable keys, grants, a helper
function) and no longer matched the repo's SQL files. Full list:
`docs/db-drift-report-2026-12-16.md`.

- **Production = `supabase/schema/baseline.sql` + every
  `supabase/migrations/NNNN_name.sql` whose header says
  `-- status: applied YYYY-MM-DD`, in number order.**
  - `baseline.sql` is production's public schema exactly as dumped on
    2026-12-16 (`supabase/schema/prod-schema-2026-12-16.sql`, schema only,
    no data): 36 tables, 17 keys to `users(id)` (7 `DEFERRABLE INITIALLY
    DEFERRED`), 52 policies, every grant, 3 functions. Idempotent (does
    nothing if `public.users` exists), one transaction, for an EMPTY
    Postgres 17 only (scratch, self-host, DR). Never run it on production.
  - `supabase/migrations/NNNN_name.sql`: numbered from `0001`, one change
    each, one transaction, header line `-- status: proposed` until the
    owner has run it on production, then `-- status: applied <date>` in
    the PR that records the next dump. Rollbacks live in
    `supabase/migrations/rollback/NNNN_name.sql` (no status line).
    Production's default privileges give `service_role` only REFERENCES,
    TRIGGER, TRUNCATE, MAINTAIN on new tables, so **a migration that adds
    a table must GRANT what the server code needs explicitly** — enforced
    by `npm run check:migrations` (in predeploy via `test:backup`), with
    RLS required too. Scratch test before review:
    `bash scripts/db/test-migrations.sh` (apply twice, checks, byte-exact
    rollback, `NNNN.rollback-check.sql` for data migrations, re-apply). Current list and apply log:
    `supabase/migrations/README.md` (0001, 0002 `slug_aliases` and 0003
    anon/authenticated TRUNCATE/TRIGGER/REFERENCES/MAINTAIN revoke: all
    applied 2026-12-16).
  - **State on 2026-12-16 (after 0001-0003):** schema-only dump
    `supabase/schema/prod-schema-2026-12-16b.sql` (pg_dump 17.12 of
    17.6; no data rows, no secrets). `npm run check:db-drift --
    supabase/schema/prod-schema-2026-12-16b.sql` **FAILS with exactly one
    difference** (catalog: 719 objects both sides, 1 different):
    production's `relink_user_id(text,text)` body has no comment lines and
    CRLF line endings; 0001's body has two `--` comment lines and LF. The
    statements, `SET search_path` and grants are identical, so
    behaviour is the same. Cause: the text run in
    the SQL Editor for 0001 was not byte-for-byte the file (why the
    comments went missing is (needs verification); the CRLF points to a
    Windows clipboard paste). Everything 0002 and 0003 changed matches the
    repo. Owner decision (2026-12-16): option (b), migration
    `0004_relink_user_id_exact_body.sql` re-creates 0001's exact body.
  - **State on 2026-12-16 (after 0001-0004) — production = repo.** 0004
    applied by the owner with `psql -f` (from main fce2cb2; output BEGIN,
    SET, CREATE FUNCTION, REVOKE, GRANT, DO, DO, COMMIT). Dump
    `supabase/schema/prod-schema-2026-12-16c.sql` (no data, no secrets).
    `npm run check:db-drift -- supabase/schema/prod-schema-2026-12-16c.sql`
    (no `--with-proposed`): **PASS**, 719/719 catalog objects, 0
    differences, public schema byte-identical (2686 lines). The
    relink_user_id difference is closed. From here, any difference the
    monthly check reports is new drift.
  - **Line endings count.** `check:db-drift` compares bytes, CR
    included. Since 2026-12-16 its dumps are filtered inside the
    container (`scratch_dump` in `scripts/db/scratch-lib.sh`): a
    Windows/MSYS `grep` silently drops CR bytes, which hid line-ending
    differences before; the diff display shows CR as `<CR>`. To keep a
    function body byte-exact, run migrations that contain one with
    `psql -f <file>` rather than pasting into the SQL Editor.
  - `docs/*-schema.sql`, `docs/add-*.sql`, `docs/extend-*.sql`,
    `docs/rls-policies.sql`, `docs/grants-fix.sql`,
    `docs/relink-user-id-fix.sql` and `supabase/sql/2026-12-g0-progress.sql`
    are **history**: what was run in the past, not what production is.
    Do not run them against production. `supabase/sql/2026-12-e1-kv-store.sql`
    stays: it is for the self-hosted target only (`kv_store` is not in
    production by design).
  - Content seed files (`docs/*_seed.sql`, `docs/quiz-questions-*.sql`,
    the §6 seed scripts) are data, not schema; they are not migrations
    (needs owner confirmation that they stay outside the rule below).
- **The rule: no SQL Editor changes to production except running a
  reviewed migration file from the repo.** Write the change as the next
  `supabase/migrations/NNNN_name.sql` (+ rollback), get it reviewed and
  merged, test it on a scratch database built from the baseline (see
  `scripts/backup/drill/relink-cascade-test.sh` for the pattern), take a
  full backup, run the file unchanged with `psql -f` (below; the SQL
  Editor stored 0001's function body with its comments dropped and CRLF
  line endings, so it is not byte-exact), then record it (next point). Read-only queries (the
  monthly premium-demand count, the checks in runbooks) are fine.
- **Running a migration with `psql -f` (owner).** In WSL, in a working
  copy of the merged `main` (`/mnt/d/synfracore` or the build folder;
  git checks migrations out with LF line endings, `.gitattributes`
  `eol=lf`), after a full backup (`npm run backup:full`):
  ```bash
  cd /mnt/d/synfracore && git switch main && git pull --ff-only
  MIG=NNNN_name.sql                                     # the reviewed file, by name
  read -rs SUPABASE_DB_URL && export SUPABASE_DB_URL     # Session pooler string, from the password manager; not echoed
  node scripts/backup/pg-env.mjs SUPABASE_DB_URL /tmp/pg.env   # libpq env file, 0600: the URL is never on a command line
  docker run --rm --env-file /tmp/pg.env \
    -v "$PWD/supabase/migrations:/migrations:ro" postgres:17-alpine \
    psql -X -v ON_ERROR_STOP=1 -f "/migrations/$MIG"
  rm -f /tmp/pg.env; unset SUPABASE_DB_URL
  ```
  - `-X` skips any `.psqlrc`; `ON_ERROR_STOP=1` stops at the first
    error, and each migration is one transaction, so an error changes
    nothing. Expected output ends with `COMMIT`; `ROLLBACK` or an
    `ERROR` line means nothing was applied.
  - The folder is mounted read-only; psql reads the file's exact bytes.
  - Then take a new schema dump (next point) and run
    `npm run check:db-drift -- <dump> --with-proposed`; it must PASS.
    Then a PR marks the migration `status: applied <date>` and commits
    the dump.
  - First used for 0004 on 2026-12-16: output BEGIN … COMMIT, then
    `check:db-drift` PASS (byte-identical, CR included).
- **Monthly owner step (same day as the backup): dump the schema and run
  the drift check.** In WSL, in your working copy (`/mnt/d/synfracore`)
  or the build folder:
  ```bash
  read -rs SUPABASE_DB_URL && export SUPABASE_DB_URL   # Session pooler string, pasted from the password manager; not echoed
  node scripts/backup/pg-env.mjs SUPABASE_DB_URL /tmp/pg.env   # libpq env file, 0600: the URL is never on a command line
  docker run --rm --env-file /tmp/pg.env postgres:17-alpine \
    pg_dump --schema-only --schema=public --no-owner > supabase/schema/prod-schema-$(date +%F).sql
  rm -f /tmp/pg.env; unset SUPABASE_DB_URL
  npm run check:db-drift -- supabase/schema/prod-schema-$(date +%F).sql
  ```
  - These are the flags of the recorded 2026-12-16 dump (public schema
    only, `Owner: -`, grants included, no data; pg_dump 17.12 is what
    `postgres:17-alpine` ships today).
  - **PASS:** production equals baseline + applied migrations. Commit the
    dump (`supabase/schema/prod-schema-*.sql`, stored byte-for-byte by
    `.gitattributes`) in a small PR, or delete it — either is fine.
  - **FAIL:** someone changed production outside a migration, or a
    migration was run but not marked `applied`. The output lists every
    difference ("prod has, repo missing" / "repo has, prod missing" /
    "both, different") and the pg_dump diff. Decide which side is right,
    then either write a migration that makes production match the repo,
    or record production's change as a new migration marked `applied`.
    Never edit `baseline.sql`.
- **What check:db-drift does** (`scripts/db/check-db-drift.sh`, Docker,
  ~20 s): one throwaway `postgres:17-alpine` with no network; database 1 =
  Supabase-like roles (`scripts/backup/sql/supabase-compat.sql`) +
  baseline + applied migrations; database 2 = the same roles + your dump;
  then `pg_dump` of both with the same flags and a byte-for-byte diff (only
  the per-dump `\restrict` key lines and the "Dumped from/by" version lines
  are ignored), plus a catalog comparison that names each difference
  (`scripts/db/schema-catalog.sql`, `scripts/db/catalog-diff.mjs`). It
  never connects to production, takes no connection string, and refuses a
  file with data rows, sequence values or a connection string. Exit 0 =
  same, 1 = different, 2 = bad input. `--with-proposed` also applies the
  `proposed` migrations (used right after running one). Not in predeploy
  (it needs your dump); `test:backup` (in predeploy) checks its wiring.
- **Verified 2026-12-16:** PASS against the recorded dump; FAIL (1
  difference each, correctly named) when a dump copy had one key's
  `DEFERRABLE` removed, an extra grant, one policy removed, or a function
  body's CRLF changed to LF; refused a dump with a `COPY` block;
  `--with-proposed` reports exactly migration 0001's 17 keys + function.
- **Not covered by a public-schema dump** (owner to confirm separately;
  listed in the drift report): the event trigger that calls
  `public.rls_auto_enable()`, the `auth`/`storage`/`extensions` schemas,
  roles, Supabase dashboard settings (Third-Party Auth for Clerk, Data
  API exposed schemas, network restrictions, backups/PITR).

### Cron Triggers (Telegram dispatch paused 2026-12-17)

- **State:** `wrangler.jsonc` has `"triggers": { "crons": [] }`. The
  Telegram/Instagram posting features are not in use, and the
  every-2-minutes cron ran the Worker ~720 times a day for nothing. Paused,
  not deleted: `custom-worker.ts`'s `scheduled()` handler and
  `/api/cron/telegram-dispatch` are unchanged.
- **Why an empty array and not a deleted block:** Cloudflare: "If the
  `crons` property is an empty array then all the Cron Triggers are
  removed. If the `triggers` or `crons` property are `undefined` then the
  currently deploy[ed] Cron Triggers are left in-place"
  ([Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/));
  "To disable a Cron Trigger, set `crons = []`. Commenting out the `crons`
  key will not disable a Cron Trigger"
  ([Wrangler configuration, Triggers](https://developers.cloudflare.com/workers/wrangler/configuration/)).
- **Applying a trigger change (owner):** `wrangler triggers deploy` is the
  command that "Appl[ies] changes to triggers (Routes or domains and Cron
  Triggers) when using `wrangler versions upload`"
  ([Wrangler commands](https://developers.cloudflare.com/workers/wrangler/commands/workers/)).
  Cloudflare's pages for `versions upload` / `versions deploy` (§2) do not
  mention cron triggers, so do not rely on the normal deploy to apply them.
  From the build folder, after the merge:
  ```bash
  git diff HEAD~1 -- wrangler.jsonc        # read it (CLAUDE.md checklist step 2)
  npx wrangler triggers deploy --dry-run --show-diff
  npx wrangler triggers deploy
  ```
  Then check: Cloudflare dashboard → Workers & Pages → synfracore → the
  Triggers settings list no Cron Trigger. Dashboard fallback: Triggers →
  ⋯ next to the cron → Delete (Cloudflare: a Worker managed with Wrangler
  should manage its crons in the config file, so prefer the command).
- **Turn it back on:** set `"crons": ["*/2 * * * *"]`, review the diff, run
  `npx wrangler triggers deploy`. The handler also needs
  `TELEGRAM_BOT_TOKEN` and `SUPABASE_SERVICE_ROLE_KEY` (it skips without
  them).

### Measuring page speed (PERF1, 2026-12-16)

Full findings: `docs/perf/slow-pages-2026-12.md`. Short version: pages
are served from the prerendered cache (`x-opennext-cache: HIT`); most of
the delay seen from India is the network path to the European Cloudflare
data centre this site is served from, not the Worker.

- **Script (read-only, public GETs only):** `bash scripts/perf/measure.sh`
  (WSL or Git Bash). Defaults: 5 URLs × 3 runs; `RUNS=5` or your own
  paths as arguments (`bash scripts/perf/measure.sh / /blog`).
- **How to read it:**
  - `colo:` line — the data centre serving synfracore.com vs
    cloudflare.com from your connection. Different (e.g. CDG vs BLR) means
    every request crosses continents; check from a second ISP too.
  - `/cdn-cgi/trace (edge only)` — never runs the Worker: the network
    floor. If this is slow, the site is not the cause.
  - Per page: `ttfb` (first byte), `total`, `bytes` (compressed, as a
    browser gets them), and `x-opennext-cache`. **HIT** is expected on
    every public page; MISS or missing on a prerendered page means the
    deploy's cache step went wrong (§2 Step 2: `populateCache local`
    before `versions upload`).
  - Warm block — one reused connection. Page `ttfb` minus the trace's
    `ttfb` there is roughly the Worker's own time (~0.05–0.2 s on
    2026-12-16).
  - Always send `Accept-Encoding` when measuring by hand
    (`curl -H 'Accept-Encoding: br, gzip'`): without it the homepage is
    360 KB instead of ~47 KB and the total time is not what visitors see.
- **Worker CPU and wall time (owner, read-only):** Cloudflare dashboard →
  Workers & Pages → synfracore → Metrics: CPU Time and Wall Time per
  execution (quantiles), Errors → Invocation Statuses ("Exceeded CPU Time
  Limits" = error 1102; Free plan limit 10 ms CPU per request).
- **Real visitors:** Cloudflare dashboard → Web Analytics → synfracore.com
  (Core Web Vitals, by country).
- When to run: after any change aimed at speed (before/after, same time of
  day, same connection), and alongside the monthly checks if visitors
  report slowness.
- **Page-weight budget (PERF2, 2026-12-16):** `npm run check:page-weight`
  reads `.next/server/app` and fails when `/`, `/academies`, `/privacy`,
  `/academies/devops/linux/fundamentals` or
  `/roadmaps/cybersecurity-ethical-hacking` (plus, since 2026-12-18, `/prep`,
  `/prep/home-health`, its `doubts`, `glossary` and `print` pages, and
  since 2026-12-19 `practice-charts`, `coding-rules`,
  `interview-questions`, `sdoh` and `/practice/prep-home-health-mock`, and
  for MIS `/prep/mis`, `sql-tasks`, `sql-tasks-advanced`, `python-tasks`, its
  four `print/<part>` pages and `/practice/prep-mis-mock`, Home
  Health's four `print/<part>` pages, and for Excel & VBA
  `/prep/excel-vba`, `excel-tasks`, both lab sections, its four
  `print/<part>` pages and `/practice/prep-excel-vba-mock`, and since
  2026-12-22 every `/prep/k8s-openshift` page, since 2026-12-23 every
  `/prep/cloud` and `/prep/ai-devops` page with their mocks and paths, since
  2026-12-25 every `/prep/soc` page with `/practice/prep-soc-mock` and
  `/paths/soc-analyst`, since 2026-12-27 every `/prep/data-engineer` page
  (hub, 17 sections, print index, eight print parts) with
  `/practice/prep-data-engineer-mock` and `/paths/data-engineer`, (hub, 16 sections, print
  index, seven print parts), `/practice/prep-k8s-openshift-mock` and
  `/paths/kubernetes-openshift-engineer` — a print part grows with every new
  section in it, so raise its budget in the same reviewed change; every
  print part is kept lighter than `/`) grows past
  `scripts/perf/page-weight-budget.json` + 10 % (raw HTML, inline RSC, .rsc).
  Runs at the end of `pages:build` (a heavier page stops the build before
  upload) and in predeploy when build output exists. To accept a deliberate
  increase: `node scripts/check-page-weight.mjs --write-budget` after a
  build, in a reviewed change. `--measure` prints the table.
- **Navbar menus:** the Academies mega-menu and phone drawer render on first
  open, not in server HTML; `npm run test:navbar-menus` checks that (in
  predeploy). With a running build: `BASE_URL=http://localhost:3000 node
  scripts/test-navbar-menus.mjs --browser` opens them in Chromium (hover,
  click, keyboard, Escape, phone drawer, hit-test, no hydration errors).
- **Hydration errors from real visitors (React #418):** logged to
  `error_logs` since PERF2 (`ErrorLogListener`, layout effect). Read-only
  owner query (SQL Editor):
  ```sql
  select created_at, route, (user_id is not null) as signed_in,
         left(user_agent, 120) as ua, left(message, 160) as message
  from error_logs
  where message ilike '%#418%' or message ilike '%hydrat%'
  order by created_at desc limit 50;
  ```
  **Send limits — the KV budget:** each `/api/log-error` POST costs one
  Cloudflare KV write (the per-IP rate-limit counter, `lib/rateLimit.ts`),
  and Workers Free allows 1,000 KV writes per day for the account. A
  hydration error on every page view could use up the day's writes and break
  the other KV features (rate limits, blog). So `lib/errorLog.ts` sends the
  same message + route at most once per browser session (sessionStorage key,
  short hash; in-memory fallback when storage is blocked) and at most 3 logs
  per page load. `npm run test:error-log-limits` (in predeploy) checks both.
  Consequence when reading `error_logs`: one row = one browser session that
  saw that error on that page, not one page view.

## 5. Recurring Maintenance Calendar

- **Every 90 days**: re-verify every entry in `data/exam-dates.json` —
  `check:exam-dates` warns at 90 days since `lastVerified` and fails the
  build at 180 days.
- **Every 90 days**: re-verify `lib/data/certFacts.ts` against each
  `sourceUrl`/`extraSources` page and bump `verifiedOn`.
  `check:cert-facts` (inside `check:facts`) warns at 90 days and fails the
  build at 180. Known dated changes to re-check: CEH Blueprint v6 on
  1 Feb 2027 (v5 retires 2 Nov 2027) and Security+ V7 (SY0-701) English
  retirement on 11 Jun 2027.
- **Every October**: the ICD-10-CM fiscal-year update — add the new FY
  codes file, then re-run `check:icd10-sitewide` and `validate:emr-cases`
  against it.
- **Monthly, and before any production DB migration (owner)**: the E1
  backup — Clerk user export, then
  `npm run backup:full -- --out ~/synfracore-backups/$(date +%F) --clerk-csv "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"`
  in the WSL build folder, then copy the encrypted kit + `.sha256` to the
  external drive and the cloud location; keep the last 6.
  `docs/DISASTER-RECOVERY.md` §2 has the exact steps.
- **Monthly, same day as the backup (owner)**: the schema drift check —
  `pg_dump --schema-only --schema=public --no-owner` of production into
  `supabase/schema/prod-schema-$(date +%F).sql`, then
  `npm run check:db-drift -- <that file>`. Exact commands and what to do
  on FAIL: §4, "Database schema: source of truth and monthly drift check".
  Rule: no SQL Editor changes to production except running a reviewed
  migration file from `supabase/migrations/`.
- **Monthly**: review Search Console.
- **Monthly: fast-moving AI facts** (LESSON9 open item (5), added PREP12
  2026-12-23). Read each against its official page and fix the lessons,
  labs and fact-corrections entry when it moved:
  - OpenAI image and speech model ids used in `public/content/ai/**` and
    `lib/data/labs/ai.ts`: gpt-image, gpt-transcribe, gpt-realtime-2.1,
    and the tts-1 / tts-1-hd (6 January 2027) and whisper-1 (26 February
    2027) shutdowns (developers.openai.com `api/docs/models`,
    `api/docs/deprecations`, and the image-generation and speech-to-text
    guides).
  - The AWS MLA-C01 last day (13 January 2027) and the ME1-C02 / MLA-C02
    general-availability date (TBD on 2026-12-23).
  - The AI-DevOps workbook's pinned local models (`granite4.2:3b`,
    `qwen3.5:0.8b`) and engine versions: `lib/data/prep/ai-devops/sources.ts`.
  - The SOC workbook's changing facts (PREP13), all in
    `lib/data/prep/soc/`: the MITRE ATT&CK version (v20.2 on 2026-12-25;
    releases twice a year, IDs get revoked: check the tactic split
    "since v19" and the revoked T1070.001/T1562.008/T1562.001 mapping),
    Microsoft product names (Entra ID, Sentinel, Defender XDR, Defender
    for Cloud), the DMARC RFC (RFC 9989, May 2026), the CERT-In
    Directions and the DPDP Rules phase-in, the SC-200 credential name
    (its English version changes on 19 January 2027), the ISC2 CC exam
    outline, and the sigma-cli version in `scripts/prep/soc-runs.mjs`.
    Still needs verification (official pages unreadable on 2026-12-25):
    ISO/IEC 27001:2022 details (co05), the UAE IA Regulation (co06), the
    Saudi NCA ECC edition (co07) and the Splunk certification names.
  - The Data Engineer workbook's changing facts (PREP14), all in
    `lib/data/prep/data-engineer/sources.ts` and the sections citing it:
    Airflow (3.4.1; CronTriggerTimetable default for cron strings,
    Deadline Alerts experimental), Spark 4.3.0 (Java 17/21/25), dbt-core
    1.12.8 and the dbt platform name, Kafka 4.4.0, AWS Glue versions
    (6.1 / 6.0 default; 0.9–2.0 end of life 1 April 2026), Redshift Python
    UDF end of support (30 June 2026), Data Pipeline maintenance mode,
    Google Cloud's renamed Dataproc and Composer, Pub/Sub Lite turn-down
    (31 January 2027), BigQuery on-demand price, Snowflake Time Travel
    limits, Databricks Lakeflow names, and the certification codes (DEA-C01,
    DP-700, DP-203 retired 31 March 2025, SnowPro COF-C03 / DEA-C02).
    Still needs verification: cp01's names not re-read (MWAA, Purview,
    Dataplex, OneLake catalog, Fabric Real-Time Intelligence), the
    DAS-C01 retirement date, the Databricks Professional question count
    (59 vs 60) and the dbt certification name.
  - The AI Engineer workbook's changing facts (PREP15), all in
    `lib/data/prep/ai-engineer/sources.ts` and the sections citing it, read
    2026-12-28: Claude model ids and prices (Haiku 5.5, Sonnet 5.6, Opus 5.6,
    Fable 5.2), caching multipliers and minimums, Batch API discount, the
    sampling parameters removed in API version 2026-10-21; OpenAI model ids,
    the Assistants API shutdown (26 August 2026) and gpt-4o / gpt-4.1
    shutdown (14 January 2027); Gemini on aistudio.google.com and the
    `google-genai` SDK; the MCP specification 2026-07-28 (no handshake;
    sampling, roots and logging deprecated; HTTP+SSE deprecated) and the MCP
    Python SDK 2.4.1 (`MCPServer`); agent framework versions and AutoGen
    archived (20 November 2026); the OWASP Top 10 for LLM Applications 2026
    and for Agentic Applications 2026; the OpenTelemetry GenAI conventions
    (Development); EU AI Act dates after the AI Omnibus; NIST draft SI RMF
    2.0 (comments until 8 February 2027); AWS, Google Cloud and Microsoft AI
    certifications. Still needs verification (pages unreadable on
    2026-12-28): India (MeitY), UAE and Saudi AI rules, the MLA-C01
    successor code, and whether the LangChain community vector stores are
    deprecated.
  - The QA & Test Automation workbook's changing facts (PREP16), all in
    `lib/data/prep/qa-automation/sources.ts` and the sections citing it,
    read 2026-12-29: Playwright (locators, auto-waiting, storage state,
    fixtures, route mocking, traces, sharding, reporters, the test runner
    CLI), Selenium 4 (Selenium Manager, waits, BiDi, Grid 4), Appium 2+
    drivers, Vitest and Jest, pytest, JSON Schema, k6 v2 (thresholds,
    scenarios, stages), Locust, Cypress, WCAG 2.2 and axe-core rule ids,
    GitHub Actions (`actions/*@v7`, permissions, artifacts), and the ISTQB
    pages: CTFL v4.0 (40 questions, pass 26, 60 minutes), CTAL-TA v4.0,
    CTAL-TAE v2.0, CT-AI v2.0 (v1.0 English until 21 April 2027,
    non-English until 21 October 2027), CT-GenAI v1.1. Re-run the 19 once
    records (§3, guard 70) when Playwright, Vitest, Selenium or k6 changes a
    major version. Still needs verification: the CTFL v4.0 syllabus wording
    of the seven principles (fd10), Playwright UI/debug/codegen flags
    (pw16), cloud-grid capabilities (se09), Jenkins and GitLab CI keywords
    (ci12), `--repeat-each` / `--fail-on-flaky-tests` (fl04) and visual
    comparison options (ax07); no CTFL v3.1.1 retirement date found.
- **Monthly: check premium demand** (P1). Run this read-only query in the
  Supabase SQL editor. It counts attempts started in the last 30 days on
  premium vs free papers. BCHHC is left out by `exam_type`; it returns
  counts only and reads no question or answer data. Keep the numbers
  month by month — they are the evidence for when (and whether) paid
  plans are worth building.
  ```sql
  -- Read-only. Premium vs free paper attempts, last 30 days. Counts only.
  SELECT
    CASE WHEN qp.is_premium THEN 'premium' ELSE 'free' END AS paper_kind,
    COUNT(*)                    AS attempts_started,
    COUNT(pa.submitted_at)      AS attempts_submitted,
    COUNT(DISTINCT pa.user_id)  AS learners,
    COUNT(DISTINCT pa.paper_id) AS papers_used
  FROM paper_attempts pa
  JOIN question_papers qp ON qp.id = pa.paper_id
  WHERE pa.started_at >= now() - interval '30 days'
    AND qp.exam_type NOT ILIKE 'bchhc%'
  GROUP BY 1
  ORDER BY 1;
  ```
- **Before early 2027**: the Supabase legacy-key check (Section 1) — do
  it before Supabase actually disables legacy `eyJ…` `anon`/`service_role`
  keys.
- **Reviews pending** (not time-boxed, but don't let them go stale): a
  certified medical coder's review of the Practice EMR cases
  (`reviewedBy` field), and a native Hindi reader's review of the 8 `/hi`
  pilot pages (`reviewedBy: null` in their front-matter today).

---

## 6. Content-Authoring Pipeline for Premium Exam Papers

This is the proven, repeatable process for building a full mock exam paper
(SSC, Banking, JEE, NEET, HAL, CPT, CCS-style). Follow it in order — every
step exists because skipping it once caused a real bug earlier in this
engagement.

### Step 1 — Research the real exam pattern first

Before writing a single question, confirm the actual current official
structure: section count, question count per section, marks, negative
marking, time limit. Use live web search against official or
authoritative sources (the exam body's own site, or well-established prep
platforms citing it) — never assume a pattern from memory or invent one.
Tag anything you're not fully certain of as `(needs verification)` rather
than stating it as settled fact (see Section 7's evergreen-content rule).

### Step 2 — Author questions in a data file, not raw SQL

Write a `<key>-data.mjs` file (pattern: `docs/{exam}-build/{key}-data.mjs`)
exporting `PAPER` (metadata: slug, title, exam_type, question count, time
limit, marking scheme) and `SECTIONS` (an array of `{name, subject,
sourceNote, questions}`, where each question is `{topic, stem, options,
correct, explanation}` for MCQ, or `{topic, stem, answerType: "numeric",
numericAnswer, explanation}` for numeric-entry).

### Step 3 — Generate SQL with placeholder UUIDs

```bash
node docs/{exam}-build/gen.mjs {key}
```
This produces `docs/{key}_seed.sql` with `{{TOKEN}}` placeholders instead
of real UUIDs, and runs several checks automatically: within-file
duplicate-stem detection, a distractor-language sanity scan (flags phrases
like "cannot"/"never"/"impossible" landing on the *correct* answer, since
that's a common authoring mistake), and quote-balance checking. **Read its
output before continuing** — don't just check the exit code.

### Step 4 — Fill real UUIDs

```bash
node scripts/fill-seed-uuids.mjs docs/{key}_seed.sql
```
Every `{{TOKEN}}` gets a fresh, real UUID, consistently substituted
everywhere it appears in the file.

### Step 5 — Cross-file collision check

```bash
node docs/{exam}-build/collision_check.mjs {key}
```
Checks the new file's UUIDs against **every UUID already live in
production** (`question_papers`, `questions`, `question_options`) — not
just other files in the same batch. This exists because of a real incident
where two papers independently reused option UUIDs; a within-file-only
check would never have caught it.

### Step 6 — Stem-registry dedup check

```bash
node docs/{exam}-build/check-stems.mjs {key}
```
Checks question text against a persistent registry of every stem ever
written for that exam family, catching near-duplicate questions across
papers written in different sessions.

### Step 7 — Apply to production

```bash
node docs/{exam}-build/seed.mjs {key}
```
Applies the SQL directly via the Supabase service-role client, in
foreign-key-safe order. Confirm the row counts in its output match what
you expect (papers/questions/options/answers) before moving on.

### Step 8 — Register the exam type

If this is a new `exam_type`, add it to `examTypeGroupMap` in
`lib/data/navigation.ts` so the paper groups correctly on the
`/question-bank` catalog page.

### Step 9 — Verify live, same as any deploy

Fetch the new paper's page directly (expect 200), confirm the catalog
shows the new group, and confirm the Start button is present and
(for an unauthenticated check) correctly redirects to sign-in.

**A note on `quiz_questions` (the simpler, in-lesson quiz system)**: this
is a different, simpler table (auto-generated UUIDs via Supabase insert, no
`question_papers`/`question_options` join) — Steps 3-4's UUID-placeholder
machinery doesn't apply. The equivalent integrity check there is a direct
stem-duplicate check against the live DB for that specific technology,
which is small enough to write as a one-off script per batch.

---

## 7. Standing Content Policies

**The evergreen-content rule** (from `CLAUDE.md`'s content-volatility
tiering): content is either *Stable Core* (CS fundamentals, math, core
language syntax — audit only if an error is flagged) or *Volatile Core*
(cloud APIs, medical coding guidelines, exam formats, certification
pricing, health/financial figures). Volatile Core content must carry a
`(needs verification — recheck against current source)` tag rather than
being stated as settled fact. This isn't optional politeness — it's the
line between "the site is honest about what might have changed" and "the
site silently goes stale." When in doubt about whether something counts as
volatile, err toward tagging it.

**The BCHHC exam-bank permanent exclusion**: never read, edit, or query the
BCHHC (Board Certified Home Health Coder) mock-exam question bank — the 10
mock exam papers, or their backing `question_papers`/`paper_attempts` data.
This is a standing, permanent exclusion, not scoped to whichever batch
first raised it. It extends to **new** `quiz_questions` content too — both
`healthcare/bchhc-prep` and `healthcare/mock-exams` are off-limits for any
new quiz-question authoring, even though `quiz_questions` isn't the
exam-bank table system. The markdown content tabs for `bchhc-prep` (its
overview/fundamentals/certification/advanced pages) remain normal, in-scope
work — only the actual exam questions and their DB-backed data are
off-limits. **Linking to** `bchhc-prep`'s existing pages (e.g. from a
roadmap) is fine; touching its backing data is not.

**The exam-prep lighter-grounding rubric variant**: the standard
depth-rubric (Tier 0 = ground "why does this exist" with a real-world
analogy, assume zero prior background, define every term inline) applies
to most academies — but the exam-prep cluster (`exams`, `central-exams`,
`state-psc`, `professional-certs`) uses a **lighter** variant. A learner
searching for exam-prep content has already decided to take that exam —
don't spend space re-explaining why the exam exists. Technical terms
specific to the subject matter still need definitions (same zero-jargon
discipline), but the "why does this exist" framing isn't required.
Visual components (`FlowDiagram`, `ConceptBoxGrid` for exam-stage
timelines and syllabus breakdowns) are still fully in scope either way.

**Sourcing discipline**: exam patterns, marking schemes, brand/trademark
terms, and any other externally-verifiable fact are researched from real,
official, or clearly authoritative sources (the exam body's own site,
a vendor's own documentation/brand pages) — never assumed from memory,
never scraped from a competing platform's content. When a specific figure
or claim can't be confirmed against a real source, it gets the
`(needs verification)` tag rather than being stated as fact. This applies
equally to exam patterns (Section 6) and to anything trademark-sensitive
(e.g. verifying AWS's and Microsoft's actual published icon-usage terms
directly, rather than assuming what's probably allowed).

**Content-registry regen gate**: whenever a change touches
`lib/content/index.ts`, regenerate it with the real generator —
```bash
npm run generate:content-registry
```
— run from a native filesystem path (same requirement as the deploy
checklist), then diff the result against whatever was there before. Never
hand-patch this file directly; it's generated, and a manual edit can drift
from what the generator would actually produce in ways that are easy to
miss in review.

**Slug renames**: renaming a technology/academy/section slug requires four
things, not just the code change — see `CLAUDE.md`'s "Renaming a slug"
section for the full procedure (insert a `slug_aliases` row, backfill every
user-data table referencing the old slug, add a `next.config.ts` redirect).
Skipping the backfill step silently orphans real user data.

---

## 8. Where to Find Things

`docs/audit/` holds the detailed engineering history — numbered
roughly chronologically, each covering a distinct phase or topic:

| File | Covers |
|---|---|
| `01-architecture.md` | Original architecture/code-organization audit (folder structure, component design, technical debt) |
| `02-security.md` | Auth/security audit (Clerk+Supabase RLS design, API routes, secrets handling, dependency risk) |
| `03-performance-seo-a11y.md` | Rendering strategy, caching, Core Web Vitals, SEO metadata, accessibility |
| `04-data-scalability.md` | DB schema design, query patterns, scalability readiness |
| `05-operations.md` | Logging, monitoring, CI/CD readiness, testing coverage |
| `06-roadmap.md` | **Deprecated** — superseded by `07-roadmap-final.md`, kept for historical detail only |
| `07-roadmap-final.md` | The big one — consolidated roadmap, incident history (including the deploy-checklist-originating incidents), the OpenNext/D1 migration record, comprehension-audit methodology |
| `08-databases-comprehension-audit.md` | Databases academy content-comprehension pass |
| `09-contentscope-classification.md` | 63-technology content classification/tiering pass |
| `10-devops-retroactive-comprehension-audit.md` | DevOps academy retroactive content audit |
| `10-phase3-visual-depth-rollout.md` | The depth-rubric + visual-component rollout across academies (defines the standard and exam-prep rubric variants referenced in Section 7) |
| `11-healthcare-retroactive-comprehension-audit.md` | Healthcare academy retroactive content audit |
| `12-practice-exam-coverage-rollout.md` | Practice-exam-paper coverage tracker (future-initiative sizing) |
| `13-brand-logo-rollout.md` | Real brand-logo icon rollout — simple-icons (55 entries) and the official AWS/Azure Architecture Icons (14 entries) |
| `14-roadmap-tree-redesign.md` | Roadmap branching-UI redesign — pilot, full audit of all 27 roadmaps, and the shipped forks/track-groups |
| `15-backlog-prioritization.md` | Value-per-effort ranking of a specific backlog sweep, including several premises that turned out stale on direct verification |

Two other docs live at `docs/` top level:
- `PROJECT_SUMMARY.md` — a higher-level product summary
- `question-bank-runbook.md` — operational notes specific to the
  question-bank/exam-paper system

**When picking up a task**: check this guide first for the general
process, then the specific `docs/audit/` file for detailed history if you
need it. Don't assume an old audit doc's "still open" claims are current —
several turned out to be already resolved (see `15-backlog-prioritization.md`
for examples) simply because the doc wasn't updated after the work
happened. Verify against the live site/current code before trusting a
tracker's claim, especially an older one.

---

## 9. Current Known-Open Items (as of 2026-12-07)

This section is a snapshot, not a permanent record — update it as items
get resolved or as new ones surface, rather than letting it go stale the
way some older tracker docs did. The full history behind every closed item
below stays in `docs/audit/` and this file's own git history — this
section only keeps a one-line pointer per closed item, not the full
writeup.

### Closed (2026-09-04 through 2026-09-17)

- Sign-in redirect race (Symptom 8) / nested dynamic-route 404 (Symptom 9)
  — resolved by the 2026-07-19 D1/OpenNext cutover; the hydrate-then-404
  mechanism never reproduced since (74+ attempts).
- Healthcare content batch (contamination cleanup, Batches 3-4, pre-2022
  OASIS corrections) — see `docs/audit/11-healthcare-retroactive-
  comprehension-audit.md`.
- `upsc-ias` optional-subject build (6 subjects, 330 PYQ+model-answer
  questions) and the UPSC Mains core GS papers/Prelims that followed it —
  new `pyq_collections`/`pyq_questions`/`pyq_model_answers` schema,
  `/pyq-bank` routes.
- `state-psc-officer`/`telecom-engineer`/`banking-finance-analyst` roadmap
  forks built and deployed.
- Sentry re-activation decision: held on the free tier (not a size-limit
  call — see the correction in Section 1/this doc's size-limit history);
  self-hosted error logging (`error_logs` table, `lib/errorLog.ts`,
  `instrumentation.ts`'s `onRequestError`) built as the practical
  replacement, live in production.
- AI backend swap, Anthropic → Cloudflare Workers AI — live, see
  Section 1's stack table.
- Phase 2 social integrations: **Telegram** fully built and tested; its
  every-2-minutes cron is **paused since 2026-12-17** (not in use yet — see
  "Cron Triggers" in §4).
  **Instagram** deliberately paused mid-build (not abandoned) — OAuth
  helper and callback route are committed but inert (missing secrets, no
  R2 bucket, migration SQL never applied); resume steps are in
  `docs/social-integrations-schema.sql`'s "MIGRATION (2026-09-13)"
  section if/when this is picked back up.
- UI polish, static social-link icons, a 3-commit performance batch
  (image optimizer fix, Navbar CLS fix, PNG→WebP), a beginner-accessibility
  rewrite of two Overview tabs, the exam-paper + `/learn` quiz-badge
  initiative (94 chapters/470 questions), the VLSI setup/hold timing
  pilot, the OpenShift content relocation, the Entrepreneurship academy +
  Scheme Navigator build, and the mobile mega-menu z-index fix — all
  shipped and live; see `docs/audit/07-roadmap-final.md` and this file's
  own git history for the individual writeups if the detail is ever
  needed again.

### Open items

- **Fixed (2026-12-22, LESSON1) — the same outdated facts in lesson pages.**
  Docker, Jenkins, Helm, Terraform and ELK lessons corrected (52 files,
  served and shadowed copies); guard `check:lesson-facts` (59).
  New snippets run by the SynfraCore team on 2026-12-22 (Docker Engine
  29.2.1, Docker Desktop, Windows 11):
  - Filebeat filestream config (`elk-stack/fundamentals.md`): `filebeat
    test config` on `docker.elastic.co/beats/filebeat:9.6.0` → "Config OK".
    `test config` also passes the old `log` input, so it was run for real
    too, writing to the console: 3 events shipped, the 3-line stack trace
    as one multiline event. The same file with `type: log` exits on start:
    "Log input is deprecated. Use Filestream input instead."
  - `alpine/k8s:1.37.4` (`jenkins/overview.md`): `kubectl version
    --client` → v1.37.4; `/bin/sh`, `cat`, `sleep`, `bash`, `helm`
    present; default command `/bin/sh`.
  - EKS v21 module block (`terraform/projects.md`) with a stand-in VPC
    module: `terraform init -backend=false && terraform validate` →
    "Success! The configuration is valid." (Terraform v1.14.3; eks 21.30.2,
    vpc 6.9.0, aws provider 6.75.0). No AWS credentials used.
- **Fixed (2026-12-22, LESSON2) — the same patterns in other DevOps
  lessons.** The 29 hits (Grafana, Prometheus, GitLab CI, Datadog, Loki,
  Git, Kubernetes, OpenShift, Shell Scripting, Tekton) are corrected; two
  Datadog and one Loki socket mount were already `:ro` as the vendors
  document, and the rule now allows that. `check:lesson-facts` covers all
  48 DevOps technologies.
- **Fixed (2026-12-22, LESSON2) — Ingress NGINX retirement.** 16 lesson files
  that used or named ingress-nginx now carry the retirement note or no
  longer use it; Gateway API is taught in Kubernetes Intermediate and the
  NGINX lessons (examples checked with `kubectl apply --dry-run=server`,
  Kubernetes v1.37.4 + Gateway API v1.7.1 CRDs). No labs or workbooks
  used it.
- **Fixed (2026-12-22, LESSON3) — Promtail end of life (2026-03-02).**
  The Loki lessons (`devops/loki` 16 files, `infrastructure/loki` 7) now
  teach Grafana Alloy: install, Alloy syntax, Docker and Kubernetes
  examples, and a "Migrating from Promtail" section with `alloy convert`.
  Every file that still names Promtail carries the end-of-life note; so do
  `infrastructure/grafana/{intermediate,projects}.md`, the only other
  lessons that named it (no labs or workbooks did). Also corrected while
  there: deprecated `loki-stack`/`promtail`/`grafana/loki` charts →
  `grafana-community/loki` 22.6.0, `grafana/alloy` 1.17.0,
  `grafana-community/grafana` 15.5.2; compactor `shared_store` →
  `delete_request_store` (Loki 3.0); schema v12 → v13; the OTel Collector
  `loki` exporter (removed in contrib v0.131.0) → `otlphttp` to `/otlp`;
  invalid LogQL (`absent(rate())`, `| unwrap x | p99`, `| unwrap x |
  rate([5m])`, `| limit 100`, a selector with only `!=` matchers,
  `approx_topk` with unwrap, `\d` in a double-quoted regexp), including a
  wrong "CORRECTED" example in `infrastructure/grafana/notes.md`; the
  Ruler described as Alertmanager's equivalent; `trace_id` promoted to a
  label (now structured metadata). Run by the SynfraCore team on
  2026-12-22 (Docker Engine 29.2.1, Windows 11):
  - Docker: `compose.yaml` + `config.alloy` from the Installation tab with
    Loki 3.7.11, Alloy v1.23.0, busybox demo app, Grafana `:latest`
    (13.4.1). Demo logs arrived as `{service, container, level}`, the file
    as `{job="app-files"}`; `/health` lines dropped; Alloy 0 errors;
    Grafana data source "successfully connected".
  - `alloy convert --source-format=promtail` on a Promtail file job → exit
    0; output (with `legacy_positions_file`) is in the Installation tab.
  - Kubernetes (k3s v1.37.4): `helm template` of the three charts with the
    lesson values → `kubectl apply --dry-run=server` OK (except Grafana's
    optional `helm test` pod, whose service account is created in the same
    apply); then installed for real — a demo pod's logs reached Loki with
    `app`, `namespace`, `pod`, `container`; Grafana's Loki data source
    healthy. The production S3 values file: rendered and 33 resources passed
    `--dry-run=server`; not installed (needs S3).
  - Loki config: `loki -verify-config` (3.7.11) passes the new retention and
    S3/v13 blocks; the old `shared_store` block and retention without
    `delete_request_store` both fail.
  - `alloy validate` (v1.23.0) passes all 15 ```alloy blocks in the lessons
    (3 negative controls fail). 138 LogQL queries parse on Loki 3.7.11
    (the other rejects are prose like `rate()` and one PromQL query).
- **Fixed (2026-12-22, LESSON4) — Kubernetes/OpenShift deprecations in
  lessons and one lab.** 42 edits in 27 files: `kubectl get endpoints` →
  `kubectl get endpointslices -l kubernetes.io/service-name=<svc>` (empty =
  ENDPOINTS `<unset>`) in 12 lesson files and lab k1-4's explanation;
  `/healthz` and componentstatuses → `/readyz?verbose`; the etcd health
  command gets the real pod name and kubeadm TLS flags; ExternalSecret
  v1beta1 → v1 (aws-eks advanced, argocd interview); the OpenShift Tekton
  example → `tekton.dev/v1` with the cluster resolver instead of the
  removed ClusterTask; OpenShift pages: PodSecurityPolicy said removed in
  1.25, DeploymentConfig deprecated since OCP 4.14, restricted-v2 as the
  default SCC for new 4.11+ installs (restricted on older clusters), the SCC
  list corrected (no "hostpath" SCC; hostmount-anyuid, -v2 variants;
  restricted-v3 noted with its default release "needs verification"),
  Routes + Ingress-to-Route + Gateway API (GA in OCP 4.19), the Jenkins
  Operator (removed in OCP 4.10) no longer recommended, `anyuid` only for a
  dedicated ServiceAccount, "control plane nodes" wording. Every changed
  manifest and command checked with `kubectl apply --dry-run=server` or run
  on kind (Kubernetes v1.37.0) by the SynfraCore team on 2026-12-22.
- **Fixed (2026-12-23, DB2; applied by the owner 2026-12-23 from main
  c05af02, `psql -f`; verify/0006 after: same 6 ids, state new;
  `check:db-drift` PASS on `supabase/schema/prod-schema-2026-12-23.sql`) —
  Kubernetes/OpenShift quiz rows in the production database.**
  `supabase/migrations/0006_fix_k8s_openshift_quiz_questions.sql` corrects
  the six rows below in place (same pattern as 0005; seed files updated;
  owner check `verify/0006_…`). Flagged by the LESSON4 scan: `docs/quiz-questions-openshift-python-shell.sql` line 68
  (EUS explanation says EUS "permits skipping the odd version"; the OCP 4.22
  "Control Plane Only update" doc: the control plane still goes 4.y →
  4.y+1 → 4.y+2, only worker pools pause), line 76 (a strict SCC ranking
  "per the certification guide" that Red Hat does not publish), line 47
  (Routes vs Ingress as "the single biggest difference"; OCP also turns
  Ingress objects into Routes and has Gateway API GA since 4.19), line 48
  (SCCs "replace" PodSecurityPolicy; PSP was removed in Kubernetes 1.25;
  the answer's restricted-v2 default is right for 4.11+);
  `docs/quiz-questions-docker-kubernetes.sql` line 43 (explanation names
  "nginx-ingress" as the example controller; retired March 2026);
  `docs/quiz-questions-terraform-ansible-helm.sql` line 83 (`helm show
  values bitnami/nginx`; Bitnami moved its images to bitnamilegacy, Aug
  2025). Rows checked and fine: docker-kubernetes line 42 (apps/v1 is the
  correct answer), k8s-storage-troubleshooting question 33 (componentstatuses
  is a distractor), k8s-ckad-networking EndpointSlice question.
- **Fixed (2026-12-23, LESSON5) — PREP10 lab audit.** `k8s-lab-2` step
  k2-4 now runs `kubectl exec deploy/app-with-config -- env | sort | grep …`
  (no `-it` into a pipe; k2-3 waits for the rollout first); `k8s-lab-3`
  rolls `nginx:1.30-alpine` (stable) → `1.31-alpine` (mainline;
  nginx.org, 2026-12-23). Both re-run on kind v0.33.0 / Kubernetes v1.37.0
  on 2026-12-23, all steps exit 0; `test:labs` now refuses both patterns.
- **Backlog (owner, 2026-12-22): migration 0006** for the six quiz rows of the
  LESSON4 "report only" item above.
- **Fixed (2026-12-23, LESSON5) — Tekton ClusterTask.** `faq.md` and the
  other Tekton lessons (fundamentals, overview, interview, notes, pyq,
  roadmap, troubleshooting) teach a `Task` in a shared namespace plus the
  cluster resolver; ClusterTask was removed in Tekton Pipelines v1.0.0
  (2025-05-01) and in OpenShift Pipelines 1.17. Also fixed: install URLs
  moved to `infra.tekton.dev`, Tekton Hub links (shut down 2026-01-08)
  replaced with Artifact Hub, and the flattened YAML in
  `tekton/fundamentals.md` re-indented (and dry-run on the server). Guard
  59 records the sources and the run.
- **Fixed (2026-12-23, LESSON6) — the three LESSON5 flags below.** (1) The
  eBPF and FluxCD YAML re-indented and tagged `yaml` (server dry run on
  kind against the Cilium v1.20.6 and Flux v2.10.2 CRDs), the "›" headings
  removed in all three files (no other file had one); the FluxCD overlay now
  uses `resources:`/`patches:` (`bases:` and `patchesStrategicMerge:`
  are deprecated) and builds with `kubectl kustomize`; the eBPF Cilium
  install uses `kubeProxyReplacement=true` plus `k8sServiceHost`/
  `k8sServicePort` (`strict` was removed in Cilium 1.15). (2) The Tekton
  lessons build images with the Catalog `buildah` 0.9 Task (Red Hat's
  `buildah` in `openshift-pipelines` on OpenShift) and say Kaniko was
  archived upstream on 2025-06-03. (3) Verified by running it: the Catalog
  `maven` 0.4 Task requires `maven-settings` ("declared workspace
  \"maven-settings\" is required but has not been bound"); the Pipeline and
  both PipelineRuns now bind it (an `emptyDir`), and the whole Pipeline
  (git-clone → maven test → buildah push) ran and succeeded. Also fixed:
  `tkn pipelinerun rerun` (no such command) → `tkn pipeline start
  --use-pipelinerun`, and a v1 step's `resources:` → `computeResources:`
  (v1 refuses `resources:`). Records:
  `scripts/labs/runs/2026-12-23/lesson6-*.txt`; guards 59 and 61.
- **Fixed (2026-12-23, LESSON7) — LESSON6 flags (1) and (2).** (1) The
  eBPF and FluxCD pages are rewritten from the official docs: the header
  debris, the empty "…Copy" code blocks and the filter list are gone; eBPF
  gained Hubble/Tetragon and bpftrace/BCC sections, a Try-it block and a
  complete Q&A, and its wrong facts were fixed: bpftrace `args->` on a
  kprobe, Falco's shell rule grepped as "Warning" (it is NOTICE), Pixie's
  `-start_time` (it is `-- --start_time=-5m`), "Pixie (New Relic)" (a CNCF
  sandbox project), "Used by AWS EKS" (GKE Dataplane V2 is the sourced
  example), and "kernel modules need recompiles and reboots". FluxCD's
  page, cut off at "Templates wit", gained its HelmRelease, image
  automation and Q&A sections, plus a corrected Flux/Argo CD table (image
  automation is optional, not built in; Argo CD is not a single server).
  Correction to the LESSON6 flag: "Kubernete" does not occur in any lesson.
  That part of the flag was wrong; only "witho" was real. (2) Istio: all
  22 old apiVersions (8 `devops/istio` files and
  `networking/advanced.md`) are now v1, EnvoyFilter stays v1alpha3, the
  nonexistent `profile=production` became `default` in 4 files, and
  `istio/overview.md`'s mTLS check (openssl from the sidecar, which really
  prints "Verify return code: 19") is replaced by Istio's documented check
  (a client without a sidecar gets 000 / exit code 56). All run on kind
  with Istio 1.32.2 and Flux v2.10.2, and on Docker with bpftrace v0.27.1
  and Tetragon v1.8.0. Records: `scripts/labs/runs/2026-12-23/lesson7-*.txt`;
  guards 59 and 62. Also fixed by the debris scan: `finance/banking-rbi`
  (RBI's 9% + 2.5% CCB, not 10.5%; CRR 3.00%; the SDF floor; LCR),
  `finance/ca-intermediate` (ICAI's 6-paper new scheme, not 8 papers;
  articleship after Intermediate), `finance/sebi-nism` and
  `agriculture/crop-science`, each of which was cut off mid-word.
- **Fixed (2026-12-23, LESSON8) — cloud lesson deprecation scan.** 56
  cloud lesson files: Azure AD / AAD / "Azure Entra ID" → Microsoft Entra
  ID (and Microsoft Entra Connect, Microsoft Entra join, Workload ID); EKS
  and AKS examples moved from 1.29–1.31 to 1.36/1.37, GKE to 1.36,
  cluster-autoscaler to v1.36.2; kubenet retirement note on 9 files and
  `--network-plugin kubenet` → Azure CNI Overlay; `--network-policy
  azure` → Cilium; retired NCv3/NC v1 GPU sizes → Standard_NC4as_T4_v3;
  Dv3/DSv2/B v1 example sizes → v5/Bsv2; the OMS agent and Basic SKU
  marked retired; aws-auth ConfigMap → EKS access entries; m4 → m6i;
  RDS/Aurora engine lists updated (MySQL 8.4/9.7; PostgreSQL 14–18);
  CloudWatch Events → EventBridge; AWS SSO → IAM Identity Center; the
  AWS Free Tier since July 2025 (and a hard-coded AMI → the SSM
  parameter); launch configurations; Blueprints and the archived CAF
  enterprise-scale Terraform module; Terraform provider pins aws 6 /
  azurerm 5 / google 8; AWS exam codes -C03 and the retired Microsoft
  exams; Karpenter v0.33/`v1beta1` → 1.15.5/`v1` (LESSON7 flag 4; the
  new block passed a strict server dry run on kind against the 1.15.5
  CRDs). Outside the lessons: `lib/data/navigation.ts` SAP-C02 → SAP-C03,
  and `app/certifications/[id]/page.tsx` SAP-C03, AZ-400's retirement
  date, AZ-204 retired, OpsWorks (end of life) and Blueprints removed from
  exam topic lists. 307 sourced `data/fact-corrections.json` entries.
- **Fixed (2026-12-23, LESSON8 follow-up) — AWS Lambda timeout.** Found
  while sourcing the cloud workbook (PREP11): the Lambda quotas page
  (`lambda/latest/dg/gettingstarted-limits`, read 2026-12-23) gives a
  function timeout of 1,800 seconds (30 minutes); 11 lines in 7 cloud
  lesson files still said 15 minutes. Fixed, with 35 sourced
  fact-corrections entries and a 27th `CLOUD_RULES` check (a Lambda/FaaS
  line or a timeout table row with a 15-minute maximum fails unless it says
  1,800 / 30 minutes or "before"; RDS IAM auth tokens stay 15 minutes).
- **Fixed (2026-12-23, LESSON8 follow-up 2) — Lambda timeout wording
  (owner).** Every Lambda timeout line now says "up to 30 minutes for
  on-demand Event Functions (since Nov 2026); Web Functions stay at 15
  minutes; Lambda Managed Instances async/ESM up to 90 minutes"
  (`LAMBDA_TIMEOUT_TEXT` in `check-lesson-facts.mjs`). Sources read
  2026-12-23: `lambda/latest/dg/configuration-timeout` (Event Functions
  1,800 s; Managed Instances async and ESM, except Amazon MQ and DocumentDB,
  5,400 s) and the quotas page (it now shows 1,800 s; Web Functions request
  timeout 3–900 s). The Nov 2026 announcement was checked by the tech lead;
  an automated fetch could not load the What's New list. The 27th
  `CLOUD_RULES` check became 2 `LAMBDA_RULES` on a wider scope: (a) a bare
  15-minute maximum for Lambda/FaaS fails ("before" and "1,800" no longer
  excuse it; IAM auth tokens still do); (b) a Lambda line giving a
  30-minute / 1,800-second maximum must name Event Functions, Web Functions
  and the 90-minute Managed Instances limit. 11 lesson lines, the cloud lab
  (`lib/data/labs/cloud.ts`) and a blog post fixed; 42 fact-corrections
  entries. **Quiz row: migration 0007 applied by the owner 2026-12-23 (DB3;
  from main d795c23, `psql -f`; verify/0007 after: same id, state new;
  `check:db-drift` PASS on `supabase/schema/prod-schema-2026-12-24.sql`)** for
  `docs/quiz-questions-cloud-strategy-foundations-security.sql` line 34
  (its correct option said "around 15 minutes for AWS Lambda"; 0007 fixes
  that option and rewords the question stem to agree with it); the seed
  file already carries the new text. **Not changed, by owner decision:**
  `docs/aws_saa_seed_paper_4.sql` line 132 (question-bank explanation,
  "maximum 15-minute execution limit"); the question-bank tables are
  off-limits.
- **Fixed (2026-12-23, LESSON9) — AI model ids and AI certifications.**
  Shut-down OpenAI ids (gpt-4o, gpt-4o-mini, o1, o3, o3-mini, gpt-3.5-turbo,
  dall-e-3, plus whisper-1/tts-1 on their way out) replaced in
  `lib/data/labs/ai.ts`, `lib/data/blogPosts.ts` and the AI lessons;
  example Claude ids moved to claude-sonnet-5-6 / claude-haiku-5-5, with
  wrong Claude and OpenAI prices corrected. The OpenAI lab's forced
  `tool_choice` used the Responses-API shape in a Chat Completions call:
  fixed. Retired certifications fixed on 7 certification pages (MLS-C01,
  AI-102, AI-900 → AI-901, TensorFlow Developer Certificate; AIF-C01 is
  100 USD); `llmops/certification.md` rewritten in the beginner format;
  vLLM commands use `vllm serve`; TGI noted as maintenance mode
  (repository archived 21 March 2026); the "GPT-4: 100 trillion parameters"
  rumour in `ai-fundamentals/fundamentals.md` replaced with GPT-3's
  published figures. 236 fact-corrections entries; `AI_RULES` (guard 59).
  Code changed but not executed (no API keys, no GPU): reviewed against the
  provider docs. Every Python step in `lib/data/labs/ai.ts` now compiles
  (`py_compile`); 3 did not before, because a `\n` inside a TS template
  literal became a real newline and split the Python string (4 lines fixed
  with `\\n`).
- **Fixed (2026-12-23, LESSON9b) — LESSON9 open items (1), (2), (6).**
  (1) 30 lesson blocks now join Claude text blocks by type instead of
  `content[0].text`; Claude calls with `max_tokens` under 1000 raised to
  1024 (lessons, and the two `blogPosts.ts` calls, which already joined by
  type), because `max_tokens` covers thinking and text together
  (platform.claude.com thinking configuration page, read 2026-12-23).
  `ai-fundamentals/installation.md`'s one-liner also used an undefined
  `MODEL`: fixed. Guard: `AI_RULES` (guard 59). (2) The LESSON9 count
  "about 28" was wrong: the real count was 11 OpenAI calls passing
  sampling parameters or `max_tokens`, plus 2 `ChatOpenAI(temperature=0)`.
  The Chat Completions reference (read 2026-12-23) says `max_tokens` is
  deprecated and rejected by reasoning models (use
  `max_completion_tokens`, which includes reasoning tokens), and to omit
  `temperature`/`top_p` where the model and reasoning effort need the
  default; the reasoning guide suggests reserving 25,000 tokens. The 11
  calls now send `reasoning_effort="low"` and
  `max_completion_tokens=25000`; `openai/advanced.md`'s API patterns and
  `openai/certification.md`'s revision notes teach the same. The two
  `ChatOpenAI` calls drop `temperature=0`: langchain_openai's source
  (master, read 2026-12-23) omits `temperature` when it is None, and its
  guard strips a custom value only for o1/gpt-5, not GPT-6. No Claude
  example passes `temperature`/`top_p`/`top_k` (checked), and the DSPy
  example passes none (`dspy.LM` defaults to None, dspy.ai, read
  2026-12-23). (6) `data.ts`: 6 `print` lines fixed with `\\n`
  (pd-lab-1 steps pd1/pd2; no run records). `devops.ts`: all 41 reviewed,
  every one in a plain JS string, so no change and no record to refresh.
  Guard: `check:lab-python` (guard 64). Code changed but not executed (no
  API keys).
- **Open — flagged (2026-12-23, LESSON9; (1), (2), (6) fixed in LESSON9b).** (1) About 40 lesson code
  blocks read `response.content[0].text`. Current Claude models think by
  default, and a thinking block can come first, so these should read text
  blocks by type (the pattern used in the lab and in the lines LESSON9
  touched). (2) About 28 lesson blocks pass `temperature`/`max_tokens`
  with `OPENAI_MODEL`; the gpt-6-luna model page does not list either
  parameter, so whether they are accepted needs verification. Likewise the
  Claude API removed temperature/top_p/top_k in API version 2026-10-21,
  and DSPy/LangChain wrappers may still send them. (3)
  `app/ai-assistant/AIAssistantClient.tsx` sends
  `model: "claude-haiku-4-5-20251001"` to `/api/ai`, which runs on
  Workers AI and does not use that field: a dead field, app code, not
  changed. (4) The AWS MLA-C01 page gives two last-day dates (28 September
  2026 English, 13 January 2027 all languages); marked needs verification
  (closed in PREP12: 13 January 2027, see the item above).
  (5) The image and speech model ids come from OpenAI's models page and
  guides (read 2026-12-23) and are marked needs verification, because they
  change often. (6) The same TS-template `\n` defect is in
  `lib/data/labs/data.ts` (6 Python `print` lines, which do not compile)
  and `lib/data/labs/devops.ts` (41 lines with a `\n` to review; several
  devops labs have run records, so check each against its record). A
  `py_compile` pass over Python lab steps would catch it.
- **Open — flagged (2026-12-23, LESSON8).** (1)
  `app/certifications/[id]/page.tsx` exam formats, prices, passing scores
  and domain weights are unchecked hard-coded values (no
  `lib/data/certFacts.ts` entries for the cloud exams); they need a
  separate cert-data pass against the official exam guides. (2) MariaDB
  versions in `aws-rds/cheatsheets.md`/`fundamentals.md` are marked needs
  verification (the RDS MariaDB release-calendar page returned 404 on the
  check date). (3) `aws-eks/fundamentals.md` pins the
  terraform-aws-modules/eks module at `~> 20.0` (latest 21.31.0; v21
  renames several inputs); left as is, consistent with v20. (4) GCP
  lessons use `gcr.io` image paths: these still work (Artifact Registry
  serves every gcr.io URL), so no change; `REGION-docker.pkg.dev` is the
  current default path.
- **Open — flagged (2026-12-23, LESSON7).** (1) The generic academy
  template ("Learning Path / Who This Is For / How to Study / Key Features
  / Getting Started / Assessment Strategy") is still appended to 8
  `education/*/overview.md` pages (career, defence, finance, gate, jee,
  neet, school, upsc). It is generic filler, not wrong, but it is spliced
  boilerplate. (2) `finance/ca-intermediate`: the per-paper topic lists
  are marked needs verification against ICAI's current syllabus.
  `finance/sebi-nism`: the mutual fund expense-ratio caps and ELSS/80C
  are marked needs verification. (3) `finance/banking-rbi`: the policy
  rates are a dated snapshot (23 Dec 2026), and NSFR was not added (RBI's
  100% minimum was not read in an RBI document). (4) Carried from LESSON6:
  `cloud/aws-eks/intermediate.md` pins Karpenter v0.33.0 / `v1beta1`
  (marked needs verification in the page). Fixed in LESSON8.
- **Superseded by LESSON6 (above) — flagged (2026-12-23, LESSON5).**
  (1) `public/content/devops/ebpf/fundamentals.md` and
  `public/content/devops/fluxcd/fundamentals.md` have the same flattened
  (unindented, invalid) YAML blocks and headings ending in "›" that
  `tekton/fundamentals.md` had; `essentials/human-essentials/
  intermediate.md` has a heading ending in "›". (2) Kaniko
  (`gcr.io/kaniko-project/executor`, the Catalog `kaniko` Task) is used
  in the Tekton lessons; its upstream repository was archived on
  2025-06-03 — owner decision whether to teach Buildah instead. (3) The
  Catalog `maven` Task in `tekton/fundamentals.md`'s example may need a
  `maven-settings` workspace that the Pipeline does not bind: needs
  verification.
- **Open — flagged (2026-12-22, LESSON4 scan), outside its scope.** The
  OpenShift Jenkins status after 4.11 and the release
  where `restricted-v3` became the default SCC: needs verification
  (docs.redhat.com refused automated fetches; openshift-docs read in part).
- **Fixed (2026-12-22, DB1; applied by the owner 2026-12-22 from main
  c4b4501, `psql -f`; verify/0005 after: same 6 ids, state new;
  `check:db-drift` PASS on `supabase/schema/prod-schema-2026-12-22.sql`) —
  Loki quiz questions in the production database.** `quiz_questions` rows for devops/loki seeded from
  `docs/quiz-questions-datadog-loki-splunk.sql` (lines 35, 37, 39, 42, 47,
  48) still teach Promtail's role, "P in PLG = Promtail", `absent(rate(…))`,
  the Ruler as an Alertmanager pairing, `max_streams_per_user` as the
  tenant cap and `loki-stack`. Migration
  `supabase/migrations/0005_fix_loki_quiz_questions.sql` (proposed) fixes
  them in place (same ids, backup in `synfra_migrations.quiz_0005_backup`,
  aborts unless all 6 rows are exactly the expected old text); the seed
  file has the same new text. Scratch-tested 2026-12-22 (Postgres 17.12):
  `test-migrations.sh 0005` ALL PASS (applied twice, rollback restores
  every column, re-apply); on the full original 60-row seed exactly 6
  rows change; an edited row, a deleted row, a mixed old/new state and a
  non-empty backup each abort with nothing changed; rollback refuses to
  overwrite a row edited after 0005. Owner check before and after:
  `supabase/migrations/verify/0005_fix_loki_quiz_questions.sql` (read
  only). `test-migrations.sh` gained an optional
  `NNNN.rollback-check.sql` hook for data migrations.
- **Fixed (2026-12-22, LESSON3 review) — `max_streams_per_user` wording.**
  Loki configuration reference (`limits_config`, checked 2026-12-22) and
  `loki -help` (3.7.11) agree: `max_streams_per_user` = active streams per
  tenant **per ingester**, default 0 (off); `max_global_streams_per_user` =
  per tenant **across the cluster**, default 5000, and when set each
  ingester gets a dynamic share from the replication factor and healthy
  ingester count. The tenant-cap lessons (devops/loki faq, intermediate,
  notes, projects, pyq, real-world-scenarios, roadmap; infrastructure/loki
  intermediate) now name `max_global_streams_per_user`. Run by the
  SynfraCore team on 2026-12-22: Loki 3.7.11 with
  `max_global_streams_per_user: 3` accepted 3 new streams and rejected the
  4th and 5th with HTTP 429 "maximum active stream limit exceeded".
- **Fixed (2026-12-22, LESSON1) — `lib/data/labs.ts` stale copy deleted.**
  Its only importer was a type-only import in
  `components/tech/LabsSection.tsx`, now `import type { Lab } from
  "@/lib/data/labs/devops"`.
- **Fixed (2026-12-22, TRUST2 review) — navbar logo squeezed at 390 px
  before scrolling.** On ≤1024 px the compact mark sat at opacity 0,
  absolutely positioned in a 0-wide wrapper (16×26), until the first
  scroll. The ≤1024 px rule in `components/layout/Navbar.tsx` now keeps it
  visible and in flow: 26×26 from first paint; desktop crossfade unchanged;
  page weight +~0.1 KB HTML, RSC unchanged.
- **Budget raised (2026-12-22, TRUST2) — `/prep` page weight** in
  `scripts/perf/page-weight-budget.json`: 78,359 / 31,174 / 27,756 →
  87,810 / 35,655 / 31,597 B (HTML / inline RSC / .rsc). The old figure
  predates the 4th workbook card on the hub; TRUST2's larger Organization
  JSON-LD (+~255 B on every page) pushed it past +10 %. Only `/prep` changed.

- **Backlog (noted 2026-12-19, DASH2 review; not fixed) — Supabase's
  default 1,000-row API cap.** PostgREST returns at most `max_rows` rows
  per request (Supabase default 1,000, needs verification against this
  project's API settings) even when the query has no `.limit()`. The
  dashboard's `lesson_progress` read (`getLessonProgressParts`) has no
  limit and feeds lesson counts, career tracks, prep rows and the lessons /
  prep 7-day trends: a learner with more than 1,000 rows there would be
  silently undercounted, with no "(last N)" label. Not reachable today
  (owner's SQL check, 2026-12-19: single-digit completions in 30 days).
  Options when it matters: page the read, or count in SQL. The capped
  reads with explicit limits (practice 100, activity 1,000) are already
  labelled on the dashboard.

- **Backlog (noted 2026-12-20, Phase 8 review; not fixed) — sync mock
  results back to the browser.** The learning-path pages
  (`/paths/<role>`) read progress from this browser only. Lesson and
  workbook ticks come back from the account (ProgressSync), but a mock
  test finished signed in on another device does not: its result is in
  `practice_results`, while the path page reads the local
  `synfra_practice_best_<set>` key. The dashboard's "path" rule already
  counts it. Fix when it matters: have `/api/progress/sync` return the
  account's finished practice sets and write them into that key (adds
  keys only, like `applyCompletedSections`).

- **FIXED 2026-12-16 — migration 0001 applied by the owner** (17 keys
  `ON UPDATE CASCADE`, 7 still `DEFERRABLE`; record in
  `docs/relink-user-id-cascade.md`). Remaining: the post-apply schema dump
  + `check:db-drift` PASS, then watch the Workers logs / next kit (step 3
  of that runbook). The history below is kept for reference.
  **`relink_user_id()` failed for any user with progress in a
  not-deferrable table** (found by E1, 2026-12-15; re-checked against
  production's real schema 2026-12-16). Production (baseline) has 7 of the
  17 foreign keys to `users(id)` `DEFERRABLE INITIALLY DEFERRED`
  (`bookmarks`, `lesson_progress`, `paper_attempts`, `quiz_attempts`,
  `recent_activity`, `roadmap_progress`, `user_domain_preferences`) and the
  function moves exactly those 7 — not the repo's older 3-table
  `docs/relink-user-id-fix.sql`. If the user has even one row in
  `practice_results`, `progress`, `certificates`, `xp_ledger`, `streaks`,
  `challenge_submissions`, `user_badges`, `subscriptions`,
  `social_connections` or `scheduled_posts`, the first UPDATE fails and
  the whole call rolls back (reproduced on the baseline). Result: **no
  data is lost**, but that learner is stuck — the old data stays under the
  old id, `ensureUser` logs `relink_user_id RPC failed`, and the new id
  has no `users` row, so new progress can't be saved. G0 writes
  `practice_results` on every practice result, so any learner who has
  finished a practice set is in this group. It only runs on an e-mail
  collision (same e-mail, different Clerk id: account deleted and
  re-created, or a Clerk instance change). Live occurrence unknown — check
  Workers logs for `relink_user_id RPC failed`, and after the first backup
  compare the Clerk CSV ids with `users.id`. The live function is
  unchanged.
  - **Fix (applied 2026-12-16): migration 0001,
    `supabase/migrations/0001_relink_user_id_cascade.sql`**, runbook
    `docs/relink-user-id-cascade.md`. Every FK to `users(id)` becomes
    `ON UPDATE CASCADE` (deferrable flags kept) and the function becomes
    one `UPDATE`; stuck learners then heal at their next visit. Rollback in
    `supabase/migrations/rollback/`. Test:
    `scripts/backup/drill/relink-cascade-test.sh`, built from the baseline
    (production's grants): all 8 steps pass on PostgreSQL 17.12, including
    the app's service-role RPC under production's table grants and a
    byte-exact schema round trip. The first version of the proposal also
    updated `error_logs`; production's `service_role` has no UPDATE there,
    so it would have failed every call (42501) — removed.
  - **How to check who is affected:** Workers Logs keep only **7 days**
    (Cloudflare limit), so no 30-day log search is possible; the log
    search for those 7 days is in §2a of that doc. For any age, compare
    the backup kit's Clerk CSV with `users` on the restored local copy
    (§2b of that doc). For a planned move to a new Clerk account, use
  `scripts/backup/sql/remap-user-ids.sql`, which moves every referencing
  column. Fixing the function itself is a separate, reviewed DB change.
- **E1 owner steps outstanding:**
  - reset the Supabase DB password (tracker C1);
  - the first real `backup:full`;
  - one personal restore drill on the offline target
    (`docs/DISASTER-RECOVERY.md`).

- **Delete-account button (not built).** When it is built it must delete,
  for that user id, every row in `lesson_progress`, `practice_results`,
  `recent_activity`, `quiz_attempts` and `bookmarks` (plus the `users`
  row; the foreign keys are `ON DELETE CASCADE`, but delete explicitly
  rather than rely on that), and the Clerk user. Added by G0 (2026-12-12),
  which started writing `practice_results` and `lesson_progress`.

- **The Supabase legacy-key check** (Section 1) — confirm whether
  `SUPABASE_SERVICE_ROLE_KEY` is still a legacy `eyJ…` key and, if so,
  plan the move to `sb_secret_…` before Supabase disables legacy keys in
  early 2027.
- **The EMR Excludes1 data** — the CDC's Excludes1 tabular data file
  hasn't been added yet; `validate:emr-cases`' Excludes1 warning (Section
  3, item 17) is expected until it is.
- **Reviews pending** — a certified medical coder's review of the
  Practice EMR cases, and a native Hindi reader's review of the 8 `/hi`
  pilot pages (Section 5).
- **The Navbar React `#418` hydration warning** — root cause found and
  fixed in source, **production confirmation still pending**. Cause: a
  CSS comment inside Navbar's inline style block contained the literal
  text of a style tag and a link tag, which React escapes on the server
  but not on the client, so every page hit a text mismatch and
  re-rendered the header. Fixed by commit `abfe14c` (comment wording
  only). Checked 2026-12-09: live production (still on the old Navbar)
  throws "Minified React error #418 (text)" on `/`, `/emr-practice` and
  `/academies`; the dev server with the fix shows zero hydration errors
  on those pages and on `/emr-practice/case-01`. No production build was
  run (that task said not to build). After the next deploy, load `/` with
  the console open and confirm #418 is gone; then delete this item.
- **Open (2026-12-23, PREP12) — AI for DevOps workbook.** Branch
  `feat/prep12-ai-devops` (not merged): 17 sections, 192 items, a
  40-question mock (`/practice/prep-ai-devops-mock`) and the path
  `/paths/ai-devops-mlops-engineer` (roadmap `ai-engineer`). 21 tasks
  have run records (10 Python re-run every build, 8 Ollama, 3 MLflow); 10
  GPU-only/paid items are reviewed against docs only; the 5 kind tasks
  (sm06, t01, gp01, gp03, gp04) are written and pass `bash -n` but were
  NOT run (Docker Desktop stopped responding during the session), so they
  show as reviewed, not executed, until their records exist. ob05 and
  sg10 were needs-verification here; both were source-checked on
  2026-12-24 (PREP12b, branch `feat/prep12b-kind-runs`). ob05 was
  corrected against the `semantic-conventions-genai` repo at commit
  984cd33: v0.1.0 (2026-11-21) moved model calls to
  `gen_ai.client.inference.duration` and replaced
  `gen_ai.client.token.usage` with two token histograms, so the old
  answer's metric names were out of date. sg10's function descriptions
  were read in the AI 100-1 PDF, and the draft (named "SI RMF 2.0" on
  NIST's page, comments due before 8 February 2027) on the NIST page.
  `checked()` takes an optional date for a later re-check, and a
  volatile Q&A's "Last checked" follows its verification date.
  The local models' answers in sm02 and sm05 are wrong (both say a
  failing readiness probe restarts the container); the after-notes use
  that to teach output checking.
- **LESSON9 open items, closed 2026-12-23 (PREP12 branch).** (4) MLA-C01:
  settled from the AWS page's raw HTML read 2026-12-23: January 13, 2027
  is the last day in all languages; the beta key-dates line "September 28,
  2026 … English" is older text on the same page. Both certification
  pages fixed, fact-corrections entries added. (5) The image and speech
  model ids moved to the monthly fast-moving AI facts list (§5); no other
  change. (3) `AIAssistantClient.tsx`'s unused `model` field: fixed in
  APP1 (2026-12-23, branch `fix/app1-ai-model-field`): no longer sent;
  guard 66 `test:ai-request`.
- **Merged (2026-12-28, PREP15, fast-forward from 4b6bfc4) — Agentic & Applied AI Engineer workbook.** Branch
  `feat/prep15-ai-engineer`: 17 sections, 206 items, a 40-question
  mock (`/practice/prep-ai-engineer-mock`) and the path `/paths/ai-engineer`
  ("AI Engineer (Applied & Agentic)"), on the synthetic SynfraCore Helpdesk
  data. 30 run-verified (27 every build, 3 once; 9 of them with a scripted
  model, labelled), 9 hosted-model and agent-SDK items reviewed, not
  executed (no paid API calls), 2 needs verification (w08, gr14: India, UAE
  and Saudi AI rules). Guard 69 `test:prep-ai-engineer`. Entry points:
  `/roadmaps/ai-engineer` and the llm-engineering, ai-agents, mcp, ai-evals,
  rag and ai-security lesson pages (with AI-DevOps where it was already
  linked), `/interview`, `/prep`, and the AI-DevOps workbook's links ("Build
  side: AI Engineer workbook"). **Owner decisions (approved 2026-12-28):** (1) the
  AI-DevOps path moved from roadmap `ai-engineer` to `sre-engineer`
  (check:paths allows one path per roadmap, and `ai-engineer` now has the
  matching AI Engineer path); (2) hub budgets, raised to the new measured
  size + 5 % for the failing values only, reason "one card per new
  workbook" — `/prep` inlineRsc 35655 → 41752 (measured 39764), `/prep` rsc
  31597 → 36918 (measured 35160), and **`/interview`** inlineRsc 114111 →
  132614 (measured 126299), rsc 99842 → 115822 (measured 110307): `/interview`
  renders one card per workbook; this raise was approved by the owner on
  2026-12-28 (it was not on the task's pre-approved list).
  `/paths` stayed within budget, unchanged.
- **Merged (2026-12-29, LESSON12) — AI lesson deprecations.**
  Branch `fix/lesson12-ai` from main d27ecbe (commit 8e1f4bd); approved by
  the owner 2026-12-29, fast-forwarded to main; not deployed.
  Every changed fact re-read on 2026-12-28 and logged in
  `data/fact-corrections.json` (notes start "LESSON12").
  - **A1–A3 MCP:** the mcp lessons teach spec revision 2026-07-28: no
    handshake (version on every request, `server/discover`, -32022), stdio and
    Streamable HTTP with HTTP+SSE deprecated, Sampling/Roots/Logging
    deprecated (earliest removal 2027-07-28); the older `initialize` flow is
    named as 2025-11-25 and earlier.
  - **A4 OWASP:** the 2026 LLM Top 10 with edition labels, a 2025-vs-2026
    note, and the Agentic Top 10 2026 (ai-security fundamentals, cheatsheets).
  - **A5 AutoGen:** archived 2026-11-20, Microsoft Agent Framework named as
    the successor (ai-agents, llm-engineering, ai-fundamentals).
  - **A6:** "Claude: 200K" → current Claude models 1M (models overview).
  - **A7:** "temperature 0 = deterministic" → "least random, not guaranteed
    identical", with the Claude API removal (API version 2026-10-21) where it
    fits. No official source says temperature 0 is non-deterministic, so the
    pages make no such claim.
  - **A8 LangChain:** vector stores and embeddings moved to partner packages
    (`langchain_chroma`, `langchain_qdrant.QdrantVectorStore` with an explicit
    `url`, `langchain_pinecone.PineconeVectorStore`, `langchain_ollama`,
    `langchain_huggingface`) in the lessons, two AI labs
    (`lib/data/labs/ai.ts`, also their pre-v1 `langchain.*` imports) and three
    blog posts. Chroma, Qdrant and Ollama were run-checked in a scratch venv
    (1.2.0 each); Pinecone and Hugging Face are checked against the docs only
    (the Pinecone install needed a C compiler). Loaders, BM25Retriever and
    tools stay on `langchain_community` with a dated note (archived on PyPI
    24 June 2026): no official page names their new home. The FAISS docs
    page returned 404; no lesson imports FAISS from community.
  - **A9:** MLA-C01's successor is quoted both ways AWS's page gives it
    (ME1-C02 in the table, MLA-C02 in the notice), read 2026-12-28.
  - **A10:** a dated "Regulation and frameworks" section in
    `security/ai-security/intermediate.md` (EU AI Act dates, NIST AI RMF 1.0
    and draft SI RMF 2.0; India/UAE/Saudi point to their official pages).
  - **A11:** `mc09.py` joins the text blocks by type; re-recorded with
    `aie-runs.mjs --build --only mc09` (output unchanged, new SHA-256).
  - **Guard:** `check:lesson-facts` AI_RULES gained five LESSON12 rules
    (MCP handshake without a revision, AutoGen without "archived", Claude
    200K, "0 = deterministic", `langchain_community.vectorstores/embeddings`)
    with self-tests.
  - **Closed (owner, 2026-12-29):** the AI lab's `model="gpt-6-luna"` is
    verified (OpenAI model page, read 2026-12-28). Left as is:
    "more deterministic" in prompt-engineering advanced and interview
    (comparative).
- **Merged (2026-12-29, main f685f69, PREP16) — QA & Test Automation
  workbook.** Branch `feat/prep16-qa-automation` from main 86cfe87;
  approved by the owner and fast-forwarded. 20 sections, 221 items (owner:
  the task table's 221 is right), a 40-question mock
  (`/practice/prep-qa-automation-mock`, premium label), roadmap
  `qa-automation-engineer` (new, additive; steps link only to existing
  lessons) and path `/paths/qa-automation`. Verification: 140
  author-reviewed, 34 source-checked, 33 run-verified (9 every build, 5
  pytest when the versions match, 19 once), 8 code-reviewed (not executed),
  6 needs verification. Guard 70 `test:prep-qa-automation`. Entry points:
  `/interview`, `/prep`, `/roadmaps/qa-automation-engineer`, the DevOps
  workbook's CI section ("Testing side: the QA & Test Automation
  workbook") and `/academies/web-dev/rest-api-design`.
  - `proxy.ts`: the static-file matcher adds `mjs`, `ts` and `yml` (the
    practice-app downloads `server.mjs`, `pricing.mjs`,
    `playwright.config.ts` and `qa-ci-workflow.yml`), so those files skip
    Clerk like every other download; `check:static-no-auth` lists them.
  - `tsconfig.json` excludes `public/downloads`,
    `lib/data/prep/qa-automation/practice-app` and `.../runs`;
    `eslint.config.mjs` ignores the two lib folders (they import
    `@playwright/test` and `vitest`, which this app does not install);
    `check:yaml-blocks` skips any `lib/data/prep/<wb>/practice-app/` and
    `runs/` folder for the same reason (ci04's workflow YAML is still
    checked through `ci-gates.ts`).
  - Print parts rebalanced before the budget was written: mobile and AI in
    testing moved from Part 5 to Part 7, so every page stays under the
    homepage on HTML, inline RSC and `.rsc` (Part 5 was 143.6 KB inline
    RSC against the homepage's 142.0 KB).
  - Hub budgets: new pages got budgets at their measured size (32 entries).
    `/paths` html 85748 → 100779 (measured 95980, + 5 %), reason "one card
    per new path"; `/prep` and `/interview` stayed within budget,
    unchanged. No other budget changed.
- **Closed (2026-12-29, fixed at main 2d1502b) — deploy of f685f69 failed
  in GitHub Actions.** `test:prep-qa-automation` reported build/ap09, td04 and
  td06 "re-run tests or counts differ from the record": CI runs Node.js 22
  (`.nvmrc`), the records are from Node.js 24, and node:test prints a
  failing `todo` test with ✖ on 22 and ⚠ on 24. Fix: `testLines` maps
  `⚠ … # …` to `✖` (4 new self-test cases, 37 in all). The guard passes on
  Node.js v22.24.0 and v24.16.0; the other 7 run-record guards also pass on
  v22.24.0. New rule: PREP-WORKBOOK-METHOD §4 rule 6. Fast-forwarded to
  main 2d1502b (owner approved); not deployed. The next deploy carries
  PREP16 and this fix together.
- **Merged (2026-12-29, main cc4c71c, LESSON13) — testing lesson fixes
  from the PREP16 scan.** Branch `fix/lesson13-testing` from main 2d1502b;
  approved by the owner and fast-forwarded; not deployed. Every changed fact was read in the official docs on
  2026-12-29 and, where a tool could run locally, run; all are logged in
  `data/fact-corrections.json` (notes start "LESSON13", 45 entries).
  - **T1 capacity-planning (k6):** overview, fundamentals and cheatsheets
    now keep stages and thresholds in the script (`http_req_failed
    rate<0.01`, `http_req_duration p(99)<500`), use `--vus`/`--duration`
    only for a short smoke run, and read the target from `-e BASE_URL`
    (default localhost). Each page says to load-test only systems you own or
    have written permission to test. The 500-VU, 1,000-VU and 4-hour
    examples carry the laptop caveat (k6 "Running large tests": about
    1-5 MB per VU, leave 20% CPU idle). `--stage` was **not** removed: k6
    v2.4.0's `k6 run --help` still lists `-s, --stage` and no release
    note deprecates it; the lessons move it into the script because the CLI
    form carries no thresholds. Run on k6 v2.4.0 against the PREP16 practice
    app on 127.0.0.1: the CLI shortcut replaced the stages (vus_max 5), a
    crossed threshold exited 99, a failing check alone exited 0, and `--out
    json` wrote results.
  - **T2 Jenkins Project 1:** confirmed both problems. `node:24-alpine`
    has no Python (nodejs/docker-node `24/alpine3.25/Dockerfile`: runtime
    `apk add` is libatomic and libstdc++), and Jest's default
    `coverageReporters` (clover, json, lcov, text) do not write
    `coverage-summary.json` (Jest 30.5.2 run: no such file). The gate is
    now `coverageThreshold` in `jest.config.js` (Jest 30.5.2 run: 50% <
    80% exits 1). Also fixed: `docker.build` ran inside the node container
    (no Docker CLI there), so Build & Push now runs on a `docker`-labelled
    agent, and the unused `DOCKER_CREDS` is gone.
  - **T3 Jenkins intermediate:** Mocha has no built-in `junit` reporter
    (mochajs.org; Mocha 12.0.3: "Could not load reporter"). Now `--reporter
    xunit --reporter-option output=results/<type>.xml` (run through `npm
    run`: exit 0, file written), with the Vitest form in a comment (Vitest
    5.1.2 run: JUnit XML written).
  - **T4 full-stack interview answer:** consistent with ISTQB CTFL v4.0.1
    (syllabus PDF dated 2024-09-15, §2.2.1 five test levels, §5.1.6 test
    pyramid). Added the ISTQB names (component, component integration,
    system testing for end-to-end journeys; plus system integration and
    acceptance) and "testing pyramid" → "test pyramid".
  - **Guard:** `check:lesson-facts` TESTING_RULES (3 line rules) and
    `testingFileScan` (4 block checks on lesson files); 433 self-tests.
  - **Checked, left as is:** the Java `Thread.sleep` examples
    (education/java intermediate and interview) pause threads in
    concurrency demos, not inside tests. SonarQube's 80% default and
    azure-devops pytest `--junit-xml` stand as in the PREP16 scan.
  - The Blue Ocean item flagged here was done in LESSON14.
- **Open (2026-12-29, PREP17) — Risk Adjustment (HCC) & E/M workbook;
  launch on `feat/prep17-launch` (2027-01-01), not merged.** Built on branch
  `feat/prep17-hcc-em` from main 78e3de0 (merged hidden, main e0d2a8d). 16 sections, 187 items (89 author-reviewed, 82
  source-checked, 16 needs verification), 15 synthetic charts, a 40-question
  mock (`/practice/prep-hcc-em-mock`) and the path `/paths/hcc-em-coder`.
  Guard 71 `test:prep-hcc-em`. **Hidden:** `status: "review"` on the
  workbook, the mock and the path (PREP-WORKBOOK-METHOD §5 rule 8): no card,
  link, sitemap entry or hub listing; pages are noindex.
  - **CMS files received (2026-12-29):** the CY 2027 Rate Announcement,
    the 2027 Midyear/Final and Initial ICD-10-CM mappings (Internet Archive
    copies of the cms.gov files; capture dates, URLs and SHA-256 in
    `data/hcc-em/provenance.json`) and the CY 2027 risk adjustment memo.
    HCC check on (43 claims; Z79.4 and E11.621 fixed); PY2027 model and
    blend quoted in v02/v09/a06; no V28 difference between the Initial and
    Midyear/Final files for any code the workbook names.
  - **Memo:** original cms.gov URL supplied by the owner; Internet Archive
    capture 2026-12-29T11:34:38Z, digest equal to the owner's copy.
  - **Still needs verification (16):** r05 r06 (HHS-HCC), r07, m08–m12
    m14 (query brief, telehealth), a01 a02 a09 (RADV/OIG pages blocked),
    e13 (split/shared), x04, x11 (telehealth 2027), x15 (HCPCS file).
  - **Expert review (owner record, 2027-01-01; no names):** a working
    home health coder, BCHH-C, reviewed on 2027-01-01. Scope: the PREP17
    HCC & E/M workbook, the 40 Home Health workbook items marked
    needs-verification, the LESSON15 healthcare lesson edits, and the PRAC1
    C2 `home-health-icd10` and `oasis-poc` practice sets. Reviewer read the
    full scope and approved it (internal note only: the site shows just the
    reviewed line, never this wording). Recorded in `reviews` as role + credential + date + scope:
    hcc-em all 16 sections; home-health the 40 item ids (the rest of that
    workbook keeps the "Not yet reviewed" banner). The lesson and
    practice-set parts of the scope have no `reviews` field and are
    recorded here only.
  - **Reviewed line:** "Reviewed by a BCHH-C certified home health coder
    on 2027-01-01." (`reviewSentence`) shows on each of the 16 hcc-em and
    40 Home Health needs-verification items, next to their "Needs
    verification" note. They keep `needs-verification` and their "could
    not be read" note: the review does not make them source-checked.
    On a page whose items are all covered, the banner carries the same
    sentence and other items do not repeat it (`itemReviewLine` in
    `lib/data/prep/review.ts`, for page weight); an author-reviewed item
    shows only that line, never its method text. Guard 71 checks the line
    on all 56 items and fails if either count changes (a relabel needs a
    real source check and an update there).
  - **Launch (2027-01-01, `feat/prep17-launch` from main 776ccd1):**
    `status: "review"` deleted in `lib/data/prep/hcc-em/index.ts`,
    `lib/data/practice/sets/prep-hcc-em-mock.ts` and the `hcc-em-coder`
    path, in one commit: hub cards on `/prep`, `/interview` and `/paths`,
    the sitemap, and no noindex. `hcc-em` added to
    `PREP_INTERVIEW_FEATURED`. New roadmap `risk-adjustment-coder` (owner
    decision: the proposed option; check:paths unchanged, one path per
    roadmap) in `lib/data/navigation.ts` and `lib/data/roadmapDetails.ts`;
    the path's `roadmap` points at it. Links: the hcc-em card on
    `/roadmaps/healthcare-coder` and `/roadmaps/risk-adjustment-coder`,
    a "Risk Adjustment & E/M Coder roadmap" next step on
    `/roadmaps/healthcare-coder`, hcc-em cards on the healthcare academy's
    icd-10-cm (new), coding-guidelines and cpt pages, and the Home Health
    workbook's links (workbook and roadmap). Guard 71 now checks the
    launched state (all three launched together, listed, the path on its
    roadmap, a review record on every section, the cards and the link
    shown); its review-state checks stay for an in-memory review copy.
    The reviewer pack was regenerated: it had been generated before PRAC1
    B2 rewrote 15 mock distractors, and it now states the recorded review.
  - **Hub budgets (owner approval 2027-01-01: one card more on `/prep`,
    `/interview` and `/paths`):** measured on a local
    `SYNFRA_BUILD_TARGET=node` build. `/prep` (html 102,244 B) and `/paths`
    (html 97,663 B) stayed within budget + 10 %, unchanged. `/interview` html
    was 255,468 B against 231,848 B + 10 % (255,032 B): raised to measured
    + 5 %, 268,241 B; its inline RSC and .rsc passed, unchanged. New page
    budget (addition only): `/roadmaps/risk-adjustment-coder` at its
    measured size (html 120,415, inline RSC 57,302, .rsc 50,029). No other
    budget changed; every hcc-em page stays within its PREP17 budget.
  - **Sync cap (owner approved 2027-01-01):** the listed prep
    items are now 2,125, past one `/api/progress/sync` call's
    `SYNC_ROW_CAP` (2,000). `components/progress/ProgressSync.tsx` already
    sends 2,000-row chunks, so a user who ticked everything syncs in two
    calls (the limit is 20 calls/hour); nothing is lost. `test:progress`'s
    "every prep item fits one sync call" check became "syncs in at most 2
    chunked calls"; the server cap is unchanged.
  - **Daily 5:** `prep-hcc-em-mock` joins the `healthcare` track in
    `scripts/generate-daily-pool.mjs` (a listed set must be in one track);
    the daily pools are regenerated.
  - **Launch follow-ups (owner, 2027-01-01, same branch):** the launch
    was approved as built. The site shows only "Reviewed by a BCHH-C
    certified home health coder on 2027-01-01."; the words "general
    review" appear nowhere on the site (`check:prep` fails on them in any
    workbook text). The unsourced "US healthcare outsourcing grows
    8%/year" sentence was removed from the `healthcare-coder` roadmap's
    whyChoose. `app/career/CareerPageClient.tsx` still says India's
    healthcare outsourcing "grows 8%/year" with no source (not in scope;
    open). Every workbook page and section page now ends with a small
    "Suggest a correction" link (`components/prep/SuggestCorrection.tsx`)
    to `/contact?page=<path>`; `/contact` stays static and its
    `components/contact/CorrectionRequest.tsx` reads `?page=` in the
    browser, accepts only a plain site path, and offers a prefilled email
    (subject and body carry the page URL). Print pages have no link.
    `check:prep` checks the links, the path filter (real paths pass,
    scheme/`//`/query/markup/over-long values fail) and the wording; 7 new
    self-tests, in memory only.
  - **Deprecation scan (fixed in LESSON15 `fix/lesson15-healthcare`,
    in review):** D1 inpatient E/M "3 key components"
    (coding-guidelines advanced); D2 non-office E/M categories said
    unchanged since 2021 (cpt fundamentals); D3 99417 with no G2212 note
    (cpt intermediate); D4 HCC section with no V28 and "more HCCs = more
    payment" (coding-guidelines overview); D5 FY2026 mentions; D6 an
    inconsistent MDM example and D7 an oversimplified MDM table
    (patient-documentation); D8 an HCC project with no model version
    (icd-10-cm projects); D9 "history of" codes and risk adjustment
    (home-health-coder interview bank); D10 an unsourced 60–100 charts/day
    (coding-guidelines interview).
- **Merged (2026-12-29, main 78e3de0, LESSON14) — Jenkins Blue Ocean and the gpt-4o-mini
  date.** Branch `fix/lesson14-jenkins-ai` from main cc4c71c; approved by
  the owner and fast-forwarded.
  - **Blue Ocean:** jenkins.io/doc/book/blueocean, read 2026-12-29: "Blue
    Ocean has been deprecated since July 2026. It will not receive further
    security fixes or functionality updates"; the Pipeline Graph View
    plugin "is actively maintained and provides the most crucial features
    of Blue Ocean". plugins.jenkins.io/blueocean shows a "Deprecated"
    banner. jenkins.io names Pipeline Graph View and Pipeline: Stage View
    as alternatives and calls neither the default, so the lessons do the
    same. Fixed in infrastructure/jenkins installation (plugin list),
    roadmap, certification (exam-domain row and the plugin list, with
    "check the current exam guide": the CJE outline was not re-read) and
    projects (steps and checklist), and in devops/jenkins advanced,
    interview and overview ("Stage View or Blue Ocean's timeline").
    10 entries in `data/fact-corrections.json` (notes start "LESSON14").
  - **Closed: gpt-4o-mini date.** developers.openai.com/api/docs/deprecations,
    read 2026-12-29: `gpt-4o-mini` and `gpt-4o-mini-2024-07-18`, shutdown
    Jan 14, 2027, notice Oct 14, 2026, replacement `gpt-6-luna` (gpt-4o:
    same date and replacement). `lib/data/labs/ai.ts` already says this,
    so nothing changed and no fact-correction entry was needed.
  - **Guard:** the Blue Ocean rule above; 465 self-tests.
- **Open (2026-12-30, PRAC1) — practice sets: shuffle and fair answers.**
  Parts A and B merged (main 42b6a31, not deployed). Task:
  `docs/tasks/CC-TASK-PRAC1-practice-shuffle-and-more-questions.md`.
  - **Part A:** `PracticeRunner` keeps the stored order in the
    prerendered HTML and the first client render, then shuffles question
    order and option order (crypto seed per attempt) on the frame after
    mount; a "New order" button reshuffles and resets the attempt.
    Answers are stored as the original option index and keyed by question
    id, so scoring, `practiceLocal` and the G0 save are unchanged.
    `fixedOptions: true` keeps one question's options in place (no set
    uses it). The prep mocks and the roadmap module pages use the same
    runner. Runner bundle +1,043 bytes minified (+454 gzip).
  - **Part B:** guard 72 `check:practice-quality`. Rewritten worst first
    (distractors as specific and as long as the answer; what each question
    tests unchanged): argo-capa, docker-dca, nodejs, statistics,
    prep-ai-engineer-mock, ai-evals-llmops, ai-rag-agents, rhcsa-ex200,
    typescript, content-email and cybersecurity-mock-exam. Two
    explanations were wrong and are fixed: rhcsa-14 (TLS certificate
    checks use UTC, so the timezone does not affect them) and stats-24
    (its "other three options" were not all good practices). Six stems
    that leaned on the question before them now stand alone (stats-04,
    cep-18, ml-22, paa-09, prep-qa-automation-mock-07, examstrat-05), and
    prep-qa-automation-mock-25 no longer opens with "The same".
    Healthcare: hh-icd10-15 "None of these" replaced with S72.001G
    (FY 2027 billable; before/after in the PRAC1 report).
  - **Ratchet closed (C5, 2027-01-01):** `data/practice-quality-baseline.json`
    is `[]` (21 sets before B2, 7 after it, 5 after C2, 4 after C3). The
    last four, ai-at-work, ml-fundamentals, seo and paid-ads-analytics,
    left it in C5.
  - **Rule for every Part C batch (owner, 2026-12-30):** each set in the
    batch must also leave the baseline, i.e. pass the 35% longest / 35%
    shortest rules, not just get no worse.
  - **B2 (merged, main 509d81a, not deployed):**
    the 11 prep mocks and cybersecurity levels 1–3 now pass the length
    rules and left the baseline (correct answer strict longest / strict
    shortest: soc 20/18%, data-engineer 23/28%, qa-automation 28/15%,
    ai-devops 25/10%, mis 23/15%, devops 25/30%, k8s-openshift 25/15%,
    excel-vba 30/23%, hcc-em 23/10%, home-health 15/5%, cloud 28/15%,
    cyb1 28/14%, cyb2 23/13%, cyb3 23/13%); cybersecurity-mock-exam
    already passed (22/15%). Distractors rewritten to be as specific and
    as long as the answer; no correct index, stem, explanation or domain
    changed; 12 answers trimmed without changing meaning (listed in the
    B2 report). `prep-home-health-mock` had a full healthcare review
    (keys checked against FY 2027 guidelines, OASIS-E2 and 42 CFR
    484.55/484.60/424.22; no wrong key; 19 questions changed, listed
    before/after in the B2 report). Shuffle: the shared
    `lib/practice/shuffle.ts` (`shuffleView`) now backs `PracticeRunner`,
    the timed mock exam (`MockExamRunner`, seeded by the attempt's stored
    `startedAt`, so a reload and the review keep the same order) and
    `/daily` (options only, after the pool loads; `fixedOptions` now
    carried into the daily pools). Scoring stays keyed by question id
    with original option indices.
  - **C1 (merged, main c69e30d, not deployed):** `statistics-practice` 25 → 100 original questions in 11
    domains (Descriptive statistics 18, Distributions and z-scores 10,
    Probability 10, Hypothesis testing 10, A/B testing 10, Sampling 9,
    Regression 9, Confidence intervals 8, Correlation 7, Analyst traps 6,
    Simpson's paradox 3); RAW with the answer first, exported through
    `balanceAnswerPositions` (25/25/25/25). Every computed number links
    to a fixture in `scripts/fixtures/stats-practice-examples.json` (96
    practice fixtures plus 8 links to lesson fixtures), checked by
    guard 24 `test:stats-ml` with no marker in the visible text. New
    `PracticeSet.domainFilter`: domain chips on the set page that only
    hide cards; scoring, the saved best and the G0 save still count the
    whole set. The first 25 questions keep their text; only the stored
    option order moved.
  - **Fixed (2026-12-30, `fix/prac1-markers`, merged, main 6bfafef, not deployed):** the 24
    `<!-- example: id -->` markers that rendered as visible text in
    paid-ads-analytics (11), exam-strategy (11) and rrb-general-science (2)
    are gone; their question → fixture links are in
    `scripts/fixtures/practice-fixture-links.json` and still verified by
    `test:marketing-math` / `test:exam-math`; guard 72 now fails any
    practice text containing `<!--`. The set page now says the best score
    of a finished set is kept in this browser and the current attempt
    resets on reload (it said the score lived in the tab only). Domain
    chips stay in first-appearance order: no set has a declared domain
    order besides `officialDomains`, and none with a filter has those.
  - **C2 (merged, main b6051c2, not deployed):**
    - **Score bar:** the sticky score bar sat at the top (`top: 60px`)
      and covered question text while scrolling. It is now one shared
      `components/practice/StickyBottomBar.tsx`: sticky `bottom: 0`
      plus `env(safe-area-inset-bottom)`, solid `var(--bg-2)`, top
      border and shadow, one line on 390 px. It is used by
      `PracticeRunner` (score, question count, "New order") and by
      `MockExamRunner` (timer, answered count, Submit; the border turns
      red under 5 minutes). `/daily` has no sticky bar. Checked in a
      production build at 390 and 1280 px, dark and light.
    - **Healthcare sets:** `home-health-icd10-practice` and
      `oasis-poc-practice` went from 20 to 100 original questions each,
      with `domainFilter` on. Both left the baseline: correct answer
      strict longest / strict shortest is 30/11% (ICD) and 29/27%
      (OASIS), and answers sit 25/25/25/25 by position. The existing 20
      keep their answers. Two existing questions changed: oasis-poc-12
      (the stem is now a nurse's note, because an aide may not take
      verbal orders under 484.60(b)(3)) and oasis-poc-04 (the
      explanation adds the 2-day discharge window).
    - **Sources (read 2026-12-31):**
      - ICD: the FY 2027 Official Guidelines and the order file.
      - OASIS: the final OASIS-E2 Manual (cms.gov, owner download
        2026-12-31, SHA-256 in `data/hcc-em/provenance.json`) and the All
        Items set (Internet Archive copy); 42 CFR 424.22, 484.55, 484.60, 484.205 and 484.230
        (eCFR as of 2026-12-28).
      - PDGM: the CY 2027 HH PPS final rule, 91 FR 72022.
    - **New guard `check:practice-icd-subset`
      (`scripts/check-practice-icd-subset.mjs`, in predeploy):**
      - the subset's SHA-256 must match `provenance.json`;
      - every dotted code in the two sets must be billable, and every
        bare category must be in `data/hcc-em/icd10cm-order-2027-subset.txt`;
      - each set must have 100 questions;
      - 9 in-memory self-tests.

      The subset now has 261 verbatim order-file lines (was 72); its new
      SHA-256 is in `provenance.json`, and `test:prep-hcc-em` still
      passes.
    - **Review fixes (2026-12-31, before merge):**
      - Every question citing the manual (oasis-poc 04, 21-28, 51-58, 69,
        70, 91-100; hh-icd10 28-31, 38) was re-checked against the final
        manual. No answer changed. Section numbers hold, except that the
        24-hour, non-diagnostic inpatient-stay trigger (oasis-poc 22, 24)
        is in the M0100 guidance, not 1.5.5; 1.5.5 Table 1.2 gives only
        the timing.
      - hh-icd10-36 now says the Section II introduction extends the
        principal-diagnosis definitions to home health, not that all of
        Section II applies.
      - hh-icd10-37 also cites Guidelines IV.H (uncertain diagnosis,
        outpatient).
    - **Flagged:**
      - The PDGM point tables are images in the rule, so no point values
        are quoted except the M1860 response 3 change, which the rule
        states in text.
  - **C3 (merged, main add0217, not deployed; question record in
    `docs/review/PRAC1-C3-new-questions.md`):**
    - **Sets:** docker-dca 20 → 100, rhcsa-ex200 20 → 100,
      prometheus-pca 25 → 100, argo-capa 22 → 60. All original, mostly
      scenarios, `domainFilter` on, `lastVerified` 2026-12-31, and
      answers 25/25/25/25 by position. The existing answers are unchanged.
      Correct answer strict longest / strict shortest: docker 18/15%,
      rhcsa 9/6%, prometheus 28/17%, argo 17/18%. prometheus-pca left
      the baseline.
    - **docker-dca:** now has `officialDomains`, from the Mirantis DCA
      Study Guide v1.5 (Jan 2025): Orchestration 25, Image Creation,
      Management, and Registry 20, Installation and Configuration 15,
      Networking 15, Security 15, Storage and Volumes 10. The old domain
      tags were renamed to these names. Two explanations were corrected:
      - dca-09: `image prune -a` also keeps images that stopped
        containers use.
      - dca-17: Engine 29.0 removed Docker Content Trust from the CLI;
        `docker trust` is now an unknown command.
    - **Sources:** each question names its dated source (read
      2026-12-31):
      - Docker: docker/docs @ 5103ce13 (2026-12-23), the Dockerfile
        reference, the moby deprecation list and Kubernetes docs.
      - RHCSA: the EX200 page (exam based on RHEL 10) and man pages from
        the AlmaLinux 10.3 packages. docs.redhat.com returned HTTP 403 to
        automated fetches; this was not worked around.
      - Prometheus v3.17.0 and Alertmanager v0.35.1 docs.
      - Argo docs: Workflows v4.1.8, CD v3.6.7, Rollouts v1.11.0 and
        Events v1.9.14.
    - **Fixtures:** in `scripts/fixtures/practice-devops/`, with a
      README of tool versions; not in predeploy.
      - Prometheus: promtool, amtool and a live Prometheus 3.17.0.
      - Argo: `argo lint`, `rollouts lint`, `argocd rbac can` and
        kubeconform.
      - Docker: the docker CLI 29.10.2 help, `compose config` and
        kubeconform. No engine was available, so runtime answers are
        "reviewed".
      - RHCSA: an AlmaLinux 10.3 rootfs in a user namespace. Booted-system
        steps (LVM, SELinux relabel, GRUB, NFS/autofs) are "reviewed".
  - **C4 (2026-12-31, `feat/prac1-c4-code`, approved after a review fix,
    fast-forwarded to main 93e596b, not deployed):**
    - **Sets:** typescript-practice 20 → 100, nodejs-practice 20 → 100.
      - All original and mostly debugging scenarios, with `domainFilter`
        on and `lastVerified` 2026-12-31.
      - Answers sit 25/25/25/25 by position. The existing 40 questions are
        byte-for-byte unchanged.
      - Correct answer strict longest / strict shortest: TypeScript 24/9%,
        Node.js 17/10%.
      - New domains: TypeScript adds Modules & Declarations and Classes &
        Enums; Node.js adds Async & Promises, Process & Runtime, and
        Testing & Debugging.
    - **Fixtures:** 155 of the 160 new questions, plus ts-16, ts-18,
      node-02, node-12 and node-14, are re-run on every build by the new
      guard `check:practice-code` (§ guard 73). The other five rest on
      dated sources:
      - four TypeScript 6.0/7.0 facts (the repo pins 5.9.3);
      - the `kill -USR1` inspector question.
    - **Version facts:** each cites a dated source, read 2026-12-31:
      - typescriptlang.org release notes for 5.3, 5.4, 5.5, 5.8, 5.9 and
        6.0, and the TypeScript 7.0 announcement (2026-07-08);
      - nodejs.org v22.24.0 and v24.24.0 API docs.
      Node 22 and 24 differ in one stored output: URLPattern is a global
      only on 24.
    - **Review fix (2026-12-31):** the guard drops Node runtime warning
      lines (§ guard 73). node-28 was rewritten to ask what
      `listenerCount`/`getMaxListeners` print (`11 10`) instead of what
      the MaxListeners warning says. node-30's answer no longer mentions
      the unsettled-await warning, and node-50's explanation no longer
      mentions the cycle warning. `typescript` is pinned to exactly
      5.9.3 in package.json.
    - **Record:** `docs/review/PRAC1-C4-new-questions.md` lists every
      new question with its answer, source, check and fixture output.
  - **C5 (2027-01-01, `feat/prac1-c5-rest` from main 93e596b, approved
    with the rrb key fixes and a DPDP marking fix, fast-forwarded to main,
    not deployed):**
    - **Sets to 60:** seo, paid-ads-analytics, content-email, ai-at-work,
      ml-fundamentals, rrb-general-science, exam-strategy, ai-rag-agents,
      ai-evals-llmops and ctet-cdp, 25 → 60 each; cybersecurity-level-1
      50 → 60 (2 per module) and cybersecurity-level-3 40 → 60 (5 per
      module), blue team only. 380 new questions, all original and mostly
      scenarios. Every standalone set now has at least 60; the prep mocks
      keep their workbook counts.
    - **Baseline:** ai-at-work, ml-fundamentals, seo and paid-ads-analytics
      pass the 35%/35% rules, and the baseline is `[]`. Distractors only
      were rewritten in 33 old questions (seo 12, ai-at-work 11,
      ml-fundamentals 10); no stem, correct text, answer index or
      explanation changed. Before/after pairs are in the record.
    - **Numbers:** new guard 74 `test:practice-numbers`: 130 fixtures and
      20 dated sources cover every number in the new answers and
      explanations.
    - **Dated sources, read 2027-01-01:** Google Search Central and
      Search Console Help, web.dev Web Vitals, Google Ads Help, Google
      Analytics Help, Gmail and Yahoo sender guidelines, RFC 8058, the MCP
      specification 2026-07-28 and the Anthropic tool-use docs. The DPDP
      pages (PIB, MeitY, India Code) refused automated fetches (403), so
      the content-email consent questions cite the Act without a fresh
      read. Review fix: cep-09, cep-10, cep-46, cep-47, cep-48 and cep-60
      end with "(DPDP Act detail: needs verification — recheck against
      current source.)", and the set's DPDP source label says the pages
      could not be read, so `lastVerified` 2027-01-01 does not cover DPDP.
    - **Fixed, wrong answer keys:** rrb-general-science-practice had 11
      wrong stored keys since it was created (rrbgs-01, 03, 07, 12, 13,
      14, 15, 16, 18, 23 and 24); each explanation named the right
      option, but `correct` pointed at another. Fixed, with the
      before/after in the record. A scan of every other set found no
      other mismatch.
    - **Record:** `docs/review/PRAC1-C5-new-questions.md`.
  - **Not covered:** `/daily` keeps question order (today's five are
    chosen by date and shown one at a time); only its options shuffle.
- **Open (2027-01-02, PREP19, in review) — Senior DevOps & Platform
  Engineer workbook** on `feat/prep19-senior-platform`, cut from main
  a979d4a (owner task
  `docs/tasks/CC-TASK-PREP19-senior-devops-platform-workbook.md`).
  Pushed, not merged, not deployed.
  - 17 section pages (Python is split into tasks 1–15 and 16–30 for page
    weight; ids unchanged), 9 print parts, 196 items, plus Mock A (`/practice/prep-senior-platform-mock`,
    40 questions, premium label) and Mock B (the "full loop" task fl01).
    Verification: 116 author-reviewed (design, resume, behavioural and the
    speaking drills against their rubrics), 56 run-verified (30 pytest,
    15 bash, 10 read-code, fl01), 14 code-reviewed (Developer Sandbox labs,
    not executed), 10 source-checked (EX280/CKA facts, the Sandbox terms,
    cloud mapping). Guard 76 `test:prep-senior-platform`.
  - New optional task field `hints` (a hints ladder, rendered before the
    solution; `check:prep` checks it is a non-empty list).
  - Roadmap/path: new additive roadmap `/roadmaps/senior-platform-engineer`
    (steps link the DevOps, K8s & OpenShift, Cloud, SRE and this workbook)
    and `/paths/senior-platform-engineer` on it. check:paths rule
    unchanged.
  - Entry points: `/interview`, `/prep`, `/roadmaps/platform-engineer`,
    `/roadmaps/senior-platform-engineer`, `/academies/devops/openshift`
    (second card), and a "Next level" link in the DevOps and K8s &
    OpenShift workbooks.
  - Pay: no figures; js06 gives the Approx. label rule. js07 treats
    pay-for-interview offers as fraud (warning signs only, no how-to).
- **Open (2027-01-02) — backlog: remaining `:latest` images (small, later;
  owner request).** (1) Pin the 4 vendor tool images still on `:latest` to
  checked versions: the GitHub Actions runner
  (devops/github-actions/advanced.md), UBI 9 nginx-120
  (devops/openshift/certification.md), OpenShift network-tools
  (devops/openshift/intermediate.md) and the Sonar scanner
  (security/devsecops/overview.md). (2) The Cloud Run lab in
  `lib/data/labs/cloud.ts` builds, pushes and deploys `myapp:latest`: use
  `myapp:1.4.2`, as the lessons do since LESSON19b.
- **Merged (2027-01-02, LESSON19, fast-forward) — SRE/observability lesson
  deprecations** from `fix/lesson19-sre`, cut from main e06d793. Approved
  by the owner 2027-01-02. Not deployed. Fixes everything in
  `docs/review/PREP18-deprecation-scan.md`, plus the same problems the new
  rules found outside the scan's folders. 48 lesson files.
  - **Alertmanager:** every `match`/`match_re`/`source_match`/
    `target_match(_re)` moved to `matchers`/`source_matchers`/
    `target_matchers` (17 lines, incl. the OpenShift `alertmanager-main`
    secret in openshift/advanced.md). The 5 blocks that failed
    `amtool check-config` are complete now (missing receivers defined;
    secrets read with `api_url_file`/`slack_api_url_file`/
    `routing_key_file`, because Alertmanager does not expand environment
    variables; PagerDuty `service_key` → `routing_key`; a
    `.Labels.severity` template at notification level → `.CommonLabels`;
    e-mail and SMTP hosts on example.com). devops/prometheus/overview.md's
    mixed `bash` fence is split into a PrometheusRule `yaml` block and an
    Alertmanager `yaml` block. All 6 configs pass amtool 0.35.1.
  - **Recording rules:** 5 names fixed (`job:http_requests:rate5m`,
    `job:http_request_failures_per_requests:ratio_rate5m`,
    `job:http_request_duration_seconds:p95_rate5m`,
    `namespace:container_cpu_usage_seconds:sum_rate5m`); the 4 rule
    blocks pass promtool 3.17.0 (7 rules).
  - **OpenTelemetry:** the filter processor uses `trace_conditions` with a
    `span.` prefix (v0.167.0 README); opentelemetry/overview.md and
    loki/overview.md Collector configs are in `yaml` fences; both pass
    `otelcol-contrib validate` 0.167.0.
  - **Chaos:** AWS Fault Injection Service (renamed 2023-11-15) in 5
    places, with the rename stated once; Chaos Monkey named only with its
    Spinnaker requirement (3 lines); both Litmus operator URLs (the
    unversioned one returns 404) replaced by the Helm install from the
    3.33.0 docs.
  - **Opsgenie:** 12 lines (the scan listed 3) say Atlassian stopped
    selling it on 2025-06-04 and moves users to Jira Service Management, or
    name Jira Service Management. LESSON19b: the 10 lines that mention
    Opsgenie give its end of support, April 5, 2027 (Atlassian licensing
    and migration pages, confirmed by the tech lead 2027-01-02); workbook
    al15 (already source-checked, 5 April 2027) records that check and
    cites both pages.
  - **Images:** 15 `:latest` tags pinned (the scan listed 11):
    prom/prometheus:v3.17.0, prom/alertmanager:v0.35.1,
    prom/node-exporter:v1.13.1, grafana/grafana:13.4.1 (GitHub releases
    and Docker Hub tags, checked 2027-01-02).
  - **App images (LESSON19b):** 19 example app images deployed on
    `:latest` (`image:` fields and `--image` flags in aws-eks, azure-aks,
    cloud-run, argocd, keda, docker and kubernetes lessons) now use the
    example version tag `1.4.2`; the Jenkins pipeline in
    infrastructure/docker/advanced.md builds and pushes the same tag it
    deploys. Scan, tag and history commands (`trivy image myapp:latest`
    etc.) and vendor tool images are unchanged.
  - 162 entries in `data/fact-corrections.json` (notes start "LESSON19").
    Guard 59 `SRE_RULES` + `sreFileScan` + `appImageScan`; 550 self-tests.
  - **Open backlog (found here, not fixed):** (1) `lib/data/labs/devops.ts`
    grafana-lab-1 still uses `prom/prometheus`, `grafana/grafana` and
    `prom/node-exporter` on `:latest`; it has a stored run record, so
    pinning needs a re-run with Docker (owner) and `--write-hashes`. (2)
    `lib/data/labs/cloud.ts` builds, pushes and deploys `myapp:latest` to
    Cloud Run (labs are not scanned by `appImageScan`). (3) Vendor tool
    images still on `:latest` (actions-runner, ubi9 nginx-120,
    ose-network-tools, sonar-scanner-cli) need checked versions.
- **Merged (2027-01-02, PREP18, fast-forward) — SRE workbook** from
  `feat/prep18-sre`, cut from main 2ecfdef (owner task
  `docs/tasks/CC-TASK-PREP18-sre-workbook.md`). Approved by the owner
  2027-01-02. Not deployed.
  - Deprecation scan first: `docs/review/PREP18-deprecation-scan.md`
    (Alertmanager `match*` keys, configs that fail amtool, recording-rule
    names, the OTel `traces: span:` filter, the AWS FIS rename, Opsgenie
    end of support, `:latest` tags). Fixes go in `fix/lesson19-sre`
    after the workbook.
  - 20 sections, 248 items (the task's table; "about 200" in its prose is
    superseded by the table, as in PREP16), a 40-question mock
    (`/practice/prep-sre-mock`, premium label). Verification: 142
    author-reviewed, 56 source-checked, 42 run-verified, 7 code-reviewed
    (not executed), 1 needs verification (kr09, OpenShift etcd backup: the
    Red Hat docs refused automated reads). kr12 (EX280 is based on
    OpenShift Container Platform 4.18) is source-checked from the Red Hat
    EX280 exam page, read 2027-01-02 by the tech lead. Guard 75
    `test:prep-sre`.
  - Entry points: `/interview`, `/prep`, `/roadmaps/sre-engineer`,
    `/paths/sre`,
    `/academies/devops/{prometheus, elk-stack}` (second card),
    `/academies/devops/{slo-error-budgets, incident, ha-dr, loki}`, and a
    "reliability side" link in the DevOps, K8s & OpenShift and AI-DevOps
    workbooks.
  - **Roadmap/path (owner decision 2027-01-02, Option A).** New additive
    roadmap `/roadmaps/ai-devops-engineer` (steps link only to existing
    AI, DevOps and security lessons; the AI-DevOps workbook and mock from
    nextSteps and its prep card). The `ai-devops-mlops-engineer` path moved
    to it, and the new `/paths/sre` (11 lesson steps, the 9 workbook parts,
    the mock) sits on `sre-engineer`. check:paths rule unchanged (one path
    per roadmap). The unsourced "SREs earn SDE3-equivalent salaries" line
    was removed from the sre-engineer roadmap.
  - Pay label: the LESSON18 label ("Approx. ranges as of Jan 2027; varies
    by city, company and experience.") is itself a 10-word run that
    check:prep's copying rule finds in the lessons, so the workbook uses
    "(Approx. as of Jan 2027, from one published guide: real offers depend
    on the company, the city and your own experience.)".
  - Market signals: the task's "3,500+ open SRE roles" has no named, dated
    source we could read, so it is not on the page; the 15–25% premium is
    shown once, from one named guide, with the Approx. label.
- **Merged (2027-01-01, main 2ecfdef, LESSON18) — approximate figures** on
  `fix/lesson18-figures` from main 0013c25 (owner decision 2027-01-01:
  approximate pay, productivity and benchmark figures allowed with one
  dated label; government pay with its pay level/notification and year;
  market statistics still need a named, dated source or no number).
  Before/after for every changed line in the LESSON18 report; 139
  `data/fact-corrections.json` entries.
  - Restored with "Approx. ranges as of Jan 2027; varies by city, company
    and experience.": `/career` salary column (26 cards; private ranges
    adjusted after an AmbitionBox/Glassdoor/Payscale check, e.g. DevOps
    ₹8L–₹35L → ₹4L–₹30L, medical coder India ₹3L–₹12L → ₹2L–₹7L); the
    healthcare interview tabs' SALARY (US, from the AAPC 2026 report and
    BLS), PRODUCTIVITY (60–100 outpatient / 15–25 inpatient per day) and
    ACCURACY (95%+) lines; healthcare-admin benchmarks (clean claim and
    collection > 95%; cost to collect now 2–4%, operating margin 1–5%);
    the DevOps blog salary tiers (adjusted down).
  - Government pay: RBI Grade B (₹78,450 basic, 2025 notification — needs
    verification, notification not read), judiciary (SNJPC ₹77,840 /
    ₹1,44,840; HC ₹2,50,000 under the 2018 Act), BSNL JTO (E-1 IDA
    ₹16,400–₹40,500, 2nd PRC 2007), SSC CGL (7th CPC Levels 4–8,
    ₹25,500–₹47,600), IAS (Levels 10–18), bank PO/AFO (₹48,480, 12th
    Bipartite Settlement 2024), NABARD (₹44,500, 2025), CA stipend
    (Regulation 48, 2023 amendment; articleship "3 years" fixed to 2),
    AIBE junior stipends (state schemes named).
  - Market size: "₹30L crore agriculture sector" removed from `/career`.
  - `check:lesson-facts` (LESSON15 HEALTH_RULES): the charts-per-day rule
    now also passes a line whose block carries the dated "Approx." label
    (2 new self-tests).
  - **Flagged:** the ASG "₹6.25 lakh per hearing" line (aibe faq) and the
    blog's "₹2-5 LPA in negotiation power" line are unsourced and not
    caught by the rule; benchmark figures are labelled by convention only.
- **Merged (2027-01-01, main 0013c25) — LESSON17, unsourced claims** on
  `fix/lesson17-claims` from main 793ae26 (owner). Every changed sentence
  listed before/after in the LESSON17 report; every removed value logged
  in `data/fact-corrections.json` (32 entries, including the 23 career
  salary values).
  - (1) `healthcare/mock-exams/interview.md` (a lesson page; the BCHHC
    question-bank tables and PDF untouched): both "ACCURACY: 95%+" lines
    now use the employer-target line.
  - (2) `/career`: all 26 salary values removed (none had a named, dated
    source); every card says "Pay varies by city, company and experience;
    check current job listings".
  - (3) `healthcare-admin` cheatsheets (clean claim, net collection,
    practice collection rate) and certification (clean claim): the
    "> 95%" benchmarks removed; readers set targets from a current, dated
    MGMA/HFMA benchmark.
  - (4) `check:overclaims` flags salary figures (guard 35).
  - **Flagged, not changed:** full-rupee monthly salaries with no named
    source (RBI Grade B "(all-in, 2024)", CA/AIBE stipends, judiciary,
    BSNL JTO) in 8 finance/law/telecom lessons, not caught by the
    shorthand-only rule; mock-exams/interview.md still has
    "PRODUCTIVITY: 60-100 charts/day" and "SALARY: $40,000-…" lines;
    other healthcare-admin benchmarks (days in AR, denial rate, margins,
    ALOS, revenue per FTE) are unsourced; `/career` "demand" badges and
    cluster descriptions ("highest-paying", "₹30L crore agriculture
    sector") are unsourced.
- **Merged (2027-01-01, main 793ae26) — LESSON16, small healthcare follow-up** on
  `fix/lesson16-small` from main 0a441fb, fast-forwarded (owner, from the
  LESSON15 review). Every changed sentence is listed before/after in the
  LESSON16 report.
  - (1) `icd-10-cm/overview`: the E11.3- example (a combination code, not
    an etiology/manifestation pair) replaced by dementia due to
    Parkinson's: G20.- (e.g. G20.A1) first, then F02.8- (e.g. F02.80).
    Checked against `data/icd10cm/` FY 2027: both codes billable; F02.8's
    code-first note names "Parkinson's disease (G20.-)". E11.3- kept as a
    "not an example" line.
  - (2) Salary ranges removed, not sourced (no dated source read): cpt,
    hcpcs, coding-guidelines, healthcare-admin and patient-documentation
    interview tabs now say salaries vary and point to a current AAPC/AHIMA
    survey or live listings. "95%+ accuracy" lines became "each employer
    sets its own accuracy target … ask what it is"; the cpt and icd-10-cm
    roadmap resume examples say "X% … (your own measured figure)".
  - (3) D6 (`patient-documentation/intermediate`, LOW example): "Minimal or
    low risk"; the level stays Low (problems low + data limited = 2 of 3).
  - (4) `app/career/CareerPageClient.tsx`: the unsourced "grows 8%/year"
    line removed; `check:overclaims` now guards growth-rate claims (guard
    35).
  - **Not changed (flagged):** `healthcare/mock-exams/interview.md` has the
    same "ACCURACY: 95%+" lines (lines 37, 59) but is in the permanent
    BCHHC exclusion; the career page's salary column (₹/$ ranges) and the
    healthcare-admin clean-claim/collection "> 95%" benchmarks are
    unsourced and out of this scope.
- **Merged (2026-12-30, main 0a48507) — LESSON15 healthcare deprecations (PREP17 scan
  D1–D10).** Branch `fix/lesson15-healthcare` from main e0d2a8d; approved
  after a full healthcare review, fast-forwarded, not deployed. 16 files, every changed sentence listed
  before/after in the LESSON15 report for coder review.
  - **E/M (D1, D2, D3, D6, D7):** hospital inpatient/observation,
    consultations, ED, nursing facility and home E/M levelled by MDM or
    total time since 2023-01-01 (ED by MDM only), the 3-key-component
    method kept only as pre-2021/pre-2023 history (coding-guidelines
    advanced, cpt fundamentals/intermediate); 99417 with Medicare's G2212
    (99215 + G2212 from 69 min, 99205 + G2212 from 89 min); office times as
    minimums (99202 15 … 99215 40), replacing the 2021 ranges and a block
    that gave established visits the new-patient times (coding-guidelines
    advanced, cpt intermediate and overview); MDM examples rebuilt so each
    one levels by 2 of 3 (recomputed with `lib/data/prep/hcc-em/em.ts`),
    and the MDM tables (patient-documentation cheatsheets, cpt overview
    and intermediate) carry the AMA Table 1 data categories.
  - **HCC (D4, D8):** V28 and the PY2027 model from the CY 2027
    Rate Announcement; hierarchies; "more HCCs = more payment" removed;
    V28 numbers from the PREP17 checked claims.
  - **FY (D5):** FY 2027 as the current year, with the FY 2027 changes
    (QA1, Z68.18/Z68.19, I42.00–I42.09, Z86.17) from the CDC FY 2027
    tabular addenda; FY 2026 changes kept as history, checked against the
    FY 2026 addenda.
  - **D9:** home-health-coder-fdn-005 rewritten from FY 2027 Official
    Guidelines I.C.21.c.4; history codes carry no V28 HCC (Z85.3, Z91.81
    absent from the CMS 2027 mapping).
  - **D10:** the 60–100 charts/day lines removed (no named, dated source).
  - 156 entries in `data/fact-corrections.json` (notes start "LESSON15").
    Guard 59 `HEALTH_RULES`; 498 self-tests.
  - **Open backlog (found here, not fixed):** (1) icd-10-cm overview gives
    diabetic retinopathy (E11.3-) as an etiology/manifestation example, but
    E11.3- are combination codes; (2) unsourced salary ranges and "95%+
    accuracy" lines on the same interview pages as D10 (coding-guidelines,
    cpt and patient-documentation interview); (3) the FY 2026 SDoH and
    "multi-site pain code" bullets were kept as written, not re-read
    against the FY 2026 addenda.
- **Merged (2026-12-28, main 7b1ed1c, PREP14) — Data Engineer workbook.** Branch
  `feat/prep14-data-engineer`: 17 sections, 204 items, a
  40-question mock (`/practice/prep-data-engineer-mock`) and the path
  `/paths/data-engineer` (roadmap `data-engineer`), on synthetic
  SynfraMart data. 46 run-verified (40 every build, 6 once), 3 Airflow
  DAGs validated (parsed and imported, never run), 4 Spark tasks and 1
  Kafka task reviewed, not executed. Guard 68 `test:prep-data-engineer`.
  Entry points: `/roadmaps/data-analyst` (with MIS), `/roadmaps/data-engineer`,
  six data academy pages, `/academies/devops/kafka`, and the end of the
  MIS study plan. Hub budgets (owner decision, 2026-12-28): the new
  workbook card put `/prep` and the new path card put `/paths` past
  budget + 10 %; the three values in `scripts/perf/page-weight-budget.json`
  were raised to the new measured size + 5 %, reason "one card per new
  workbook/path" — `/prep` html 87810 → 101703 (measured 96860),
  `/paths` inlineRsc 36346 → 42501 (measured 40477), `/paths` rsc
  32223 → 37683 (measured 35889). No other budget changed. Spark items
  stay "Reviewed against Spark 4.3.0 docs, not executed" (no JDK; owner:
  do not install one for this). The deprecation-scan fixes for the data
  lessons are LESSON11 (below).
- **Merged (2026-12-28, main 03bceec, LESSON11) — data lesson deprecations.** Branch
  `fix/lesson11-data`: the 25 PREP14 scan items fixed in the
  data, SQL, Python, Kafka and cloud-data lessons — Airflow 3 commands,
  imports, `schedule=` and the catchup default; DEA-C01 / DP-700 named, DAS-C01
  "no longer listed" and DP-203 "retired 31 March 2025"; the Strimzi examples
  on KRaft with KafkaNodePools (Kafka 4.4.0); Spark 4.3.0 on Java 17/21/25;
  pandas 3 removals (checked on pandas 3.1.2) and `difflib` in place of the
  unverified `fuzzymatch` API; dbt `data_tests:`, "the dbt platform" and the
  dbt v2 note; BigQuery editions and on-demand $6.25 per TiB (1 TiB/month
  free); the Professional Data Engineer format without a pass mark; Microsoft
  Fabric named beside Synapse; ExamTopics removed (also from 20 cloud
  certification pages and the Terraform one); unsourced PL-300 / DP-900 /
  Oracle prices replaced with "Check the official site" (also the DBMS and
  Oracle certification pages); AWS Quick Sight; Python install pins.
  Also fixed: `$5/TB` in one lab and one blog post, the dbt Cloud name in the
  data-engineer interview bank, and the workbook's "DAS-C01 is retired" now
  "no longer listed". Guard 59 `DATA_RULES`; 212 sourced
  `data/fact-corrections.json` entries. Neutral, still needs verification:
  whether dbt still accepts `tests:`, the Simple Auth admin-login setup, the
  KafkaTopic apiVersion in Strimzi 1.x, the migrate-on-3.x-before-4.x path,
  the dbt certification name, the DAS-C01 retirement date and the PDE
  question count. The "50-60 MCQ | 2 hours | 70%+" lines on the Cloud Run
  and GKE certification pages and the GATE CS fee were fixed in LESSON11b.
- **Merged (2026-12-28, main ec6b84d, LESSON11b) — unsourced exam facts.** Branch
  `fix/lesson11b-exam-facts`: the Cloud Run and GKE
  certification pages' "50-60 MCQ | 2 hours | 70%+ | $200 USD" line (the only
  two Google pages with it) and the GATE CS fee on the DBMS certification
  page now read "Check the exam format and fee on the official site"; no
  official page was read for them (owner decision 2026-12-28). 8 sourced
  fact-corrections entries. Guard 59 `certFactScan`. **Open backlog:**
  219 unsourced pass-mark or fee lines on 68 certification pages, listed in
  `data/cert-facts-baseline.json` (largest: essentials/personal-finance,
  infrastructure/kubernetes, networking and shell-scripting). Fix them in
  batches: cite the official page with the date read, or use the neutral
  wording, then delete the baseline entry (check:lesson-facts fails until you do).
  Cleared in LESSON11c (below).
- **Merged (2026-12-28, main 84f9e5f, LESSON11c) — certification-page facts.** Branch
  `fix/lesson11c-cert-facts`: the whole baseline cleared, 177
  flagged lines on 65 certification pages (the 219 baselined lines less the
  code-fence and domain-weight false positives, plus 100-USD-style fees the
  refined rule now reads). Default: "Check the exam format and fee on the
  official site" (table cells: "Check the official site"). Kept and cited,
  read 2026-12-28: AWS Certified AI Practitioner (100 USD, 65 questions, 90
  minutes), Google Cloud Professional ML Engineer ($200 plus tax, two hours,
  50-60 questions) and Claude Haiku 5.5 / Sonnet 5.6 prices (the llmops cost
  example is marked a worked example). Security+ points to certFacts.ts.
  Personal finance: tax limits (80C, 80D, 80CCD(1B), Section 24, HRA) point to
  incometaxindia.gov.in without figures (the site returned HTTP 403), the SIP
  example corrected (Rs.12 lakh invested → about Rs.49.5 lakh in 20 years;
  about Rs.1.75 crore in 30, at an assumed 12% a year), the "information, not
  financial advice" line added. RRB NTPC starting pay points to the CEN
  notice. Not verified (neutral): MLA-C01 / ME1-C02 (page summary only), the
  AAPC CPC facts (page 404), the Income Tax Department limits. 244 sourced
  fact-corrections entries.
- **Merged (2026-12-27, main 00c1cc9, LESSON10) — security lesson
  deprecations.** Branch `fix/lesson10-security`: the 16 PREP13 deprecation-scan items
  fixed in `public/content/security` (Microsoft Sentinel / Entra ID /
  Defender for Cloud / Defender XDR names; Elastic Security; Google
  Security Operations; Elastic Certified SIEM Analyst; the full SC-200
  credential name; the SIEM coverage map on sub-technique IDs T1053.005,
  T1548.002, T1685.005, T1558.003, T1550.002; Defense Evasion → Stealth /
  Defense Impairment; the soc/overview tactic list on real TA IDs, 15
  tactics, attack.mitre.org v20.2 read 2026-12-27; NIST SP 800-61 Rev. 2
  labelled and Rev. 3 named; "RBI DPDP" and DPDP "evolving" replaced with
  CERT-In's 6 hours and the DPDP Rules 2025, marked "information, not legal
  advice"), plus the same old names in 6 cloud-security lessons, the
  Kubernetes and OpenShift interview pages and one blog post. Sentinel's
  data-connector list worded neutrally. Still needs verification: the
  Splunk and IBM QRadar certification names (marked on the page). DMARC:
  no lesson cited RFC 7489; the two DMARC details the lessons teach
  (`_dmarc.<domain>` TXT record, `p=reject` after `p=none`) match
  RFC 9989 §4.1, §4.7 and §5.1.4 (read 2026-12-27). Guard: `SECURITY_RULES`
  (guard 59).
- **Merged (2026-12-27, main 20f97fb) — PREP13 SOC Analyst & Blue Team workbook.** Branch
  `feat/prep13-soc-analyst`: 16 sections, 188 items, a
  40-question mock (`/practice/prep-soc-mock`) and the path
  `/paths/soc-analyst` ("SOC Analyst (Blue Team)", roadmap
  `cybersecurity-ethical-hacking`). Blue team only; synthetic data
  only (documentation IP ranges, example.com/.net, the fictional
  SynfraCore company). 25 log tasks re-run on every predeploy; 4 Sigma
  rules validated and converted with sigma-cli 3.1.0 (sq09 to SPL and
  KQL, sq10–sq12 to SPL only), not run in a SIEM; SPL/KQL/ES|QL queries
  reviewed against the vendor docs, not executed. Guard 67
  `test:prep-soc`. `/interview` now shows every workbook (a check:prep
  rule keeps `PREP_INTERVIEW_FEATURED` complete). Owner decisions: ATT&CK
  wording "since v19 (current v20.2)"; Splunk certification names stay
  needs-verification. Open: co05 (ISO/IEC 27001), co06 (UAE), co07
  (Saudi NCA ECC) are needs-verification; the deprecation-scan fixes for
  the security lessons follow in `fix/lesson10-security`.
- **Open (2026-12-23, PREP11) — Cloud workbook.** Branch
  `feat/prep-cloud-phase11` (not merged): 16 sections, 180 items, a 40-question
  mock (`/practice/prep-cloud-mock`) and the path
  `/paths/cloud-engineer-aws-azure`. 28 tasks run on emulators (26
  LocalStack, 2 moto), 8 IaC files validated (not deployed), 8 tasks
  reviewed only (4 Azure CLI, 4 AWS services LocalStack lacks). Open: the
  AZ-104 expert-review slot for the 42 Azure items is empty (owner fills
  the date); q14 and q16 stay needs-verification; the LESSON8 cloud-lesson
  fixes (`fix/lesson8-cloud-deprecations`, also not merged) should merge
  first so the workbook and lessons agree (the workbook already passes
  LESSON8's 27 cloud rules).
- **The Phase E items** — live jobs, backup, email, and payments, per the
  tech lead's 2026-12-07 verification. (The original Phase E scope in
  `docs/audit/07-roadmap-final.md` is broader — payments/entitlements,
  content publishing workflow, real i18n, multi-tenant/B2B scaffolding,
  feature flags via `BLOG_KV`, PWA/offline, `roadmap_progress` wiring,
  an `is_beginner_ready` publish gate — treat the 2026-12-07 four-item
  framing as the current near-term subset, not a replacement for that
  fuller list.)
