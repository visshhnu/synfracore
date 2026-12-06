# `/question-bank` speed plan — analysis only, no code changed

Written 2026-12-06, against `main`/`chore/cleanup-1` at commit `36d3288`. Scope
is `/question-bank` and `/question-bank/[paperSlug]` only, per CC-TASK-CLEANUP-1
Part 4. No code in this area was changed for this task.

## 1. What runs per request today

### `/question-bank` (`app/question-bank/page.tsx`)

| Call | Signed-out | Signed-in |
|---|---|---|
| `currentUser()` (Clerk) | Called every time (`.catch(() => null)` only swallows the error — it does not skip the call) | Called every time |
| `getPaperCatalog()` — 1 query on `question_papers` | Yes | Yes |
| `getLatestSubmittedAttempt()` — 1 query on `paper_attempts` | No | **Once per visible paper** |
| `getLatestInProgressAttempt()` — 1 query on `paper_attempts` | No | **Once per visible paper, only if not already submitted** |

The unfiltered catalog view (no `?examType=`) currently lists papers across
every `exam_type` in `lib/data/navigation.ts`'s `examTypeGroupMap` (BCHHC,
and whatever else has papers seeded — see §2). For a signed-in visitor with
N visible papers, this page issues **1 + up to 2N Supabase queries** in
parallel (`Promise.all`), plus 1 Clerk call, on every single request. This
is the single biggest cost on this route — it is an N+1 pattern, not a fixed
cost, and it gets worse every time a new paper is added.

### `/question-bank/[paperSlug]` (`app/question-bank/[paperSlug]/page.tsx`)

| Call | Signed-out | Signed-in |
|---|---|---|
| `currentUser()` (Clerk) | Called every time | Called every time |
| `getPaperBySlug()` — 1 query on `question_papers` | Yes | Yes |
| `getLatestInProgressAttempt()` + `getLatestSubmittedAttempt()` (parallel) | No | Yes — 2 queries, fixed cost (one paper, not N) |

Fixed cost per request: 1 Clerk call + 1-3 Supabase queries. Much cheaper
than the catalog page; not the primary problem.

### Starting/running/submitting an attempt (already gated, not part of this plan's target)

`POST /api/question-bank/start`, `AttemptPage`, `save-answer`, `submit`,
`results` all require sign-in (enforced in `proxy.ts`'s `isProtectedRoute`
list, plus each one re-checks `userId` itself) and are not public-SEO-facing,
so they're out of scope for a "make the public catalog fast" plan — flagged
only for completeness.

## 2. Which tables are read — and the BCHHC boundary

`getPaperCatalog()` / `getPaperBySlug()` select only:
`id, slug, title, exam_type, focus_tags, question_count, difficulty,
is_premium, sort_order` from `question_papers`. Per `lib/supabase/
questionBank.ts`'s own header comment, this table (and `questions`/
`question_options`) has a public SELECT policy and **never contains answer
data** — that lives only in `question_answers`, which has zero SELECT
policies for any role and is only ever read via the service-role client
inside `gradeAttempt()`/`getAttemptResults()`.

**The catalog does include BCHHC papers.** `lib/data/navigation.ts` maps
`"healthcare/bchhc-prep": "bchhc"` and groups it under `examTypeGroupMap.bchhc
= "BCHHC (Board Certified Home Health Coder)"` — so any BCHHC papers seeded
in `question_papers` appear in the same unfiltered `/question-bank` grid as
every other exam type, through the exact same `getPaperCatalog()` call.

This analysis did not read, export, or snapshot any BCHHC row — only the
application code paths above (confirmed via `git status`/`git diff`, no DB
queries were run for this report). **Any solution below must leave BCHHC
rows flowing through this same, unmodified, metadata-only code path.** A
build-time catalogue snapshot (option 3a) is safe for BCHHC specifically
because it would snapshot the exact same public, answer-free columns
`getPaperCatalog()` already serves today — it changes *when* that query
runs, not *what* it's allowed to read. Nothing about BCHHC's handling
should change under any of the options below; none of them touch
`questions` or `question_answers`.

## 3. Options

### (a) Build-time catalogue snapshot (JSON) + browser-side per-user status

Generate a JSON snapshot of `getPaperCatalog()`'s output at build time
(same script pattern as `scripts/generate-daily-pool.mjs`), serve
`/question-bank` as a static/ISR page reading that JSON, then fetch
per-paper attempt status (`in_progress`/`submitted`) client-side via a new
small API route for signed-in users only.

- **Risk to in-progress users:** Low, if done carefully. The attempt itself
  (`/attempt/[attemptId]`) is unaffected — it already does its own
  independent query. The only risk is the catalog page briefly showing
  "Start" instead of "Continue" before the client-side status fetch
  resolves; needs a loading state, not a redesign.
- **SEO effect:** Positive — static/ISR HTML instead of a per-request
  Clerk + Supabase round-trip means faster TTFB and no risk of a Clerk
  outage 500ing an SEO-critical page (this already happened once per
  `proxy.ts`'s own comments, for a different route).
- **Supabase free-plan load:** Removes the N+1 entirely from the catalog's
  *page render*; the status check becomes 1 query per visible paper from
  the browser (still N, but off the critical render path, parallelizable,
  and cacheable client-side per session).
- **Re-run on new papers:** Needs the snapshot regenerated — wire into
  `pages:build`/`predeploy` like `generate-daily-pool.mjs`, so a new paper
  shows up on the next deploy. A paper added without a deploy (there's no
  such flow today) wouldn't appear until the next build — acceptable,
  since every current paper is seeded via a one-off SQL script at deploy
  time already, not a live admin tool.

### (b) OpenNext incremental cache (R2/KV/D1)

Checked `wrangler.jsonc`: there is **no `incremental_cache` override
configured** (no R2 bucket, KV namespace, or D1 database bound for this
purpose — the only bindings present are `BLOG_KV`, `AI`, and the Cron
Trigger). `opennextjs-cloudflare`'s `populateCache local` step (already in
`package.json`'s `deploy` script) populates whatever the configured
override is — with none configured, there is nothing for it to populate
today, and Next's `fetch`-cache/ISR `revalidate` has no persistent backing
store in production. **This option is not available for free** — it
requires provisioning a real R2 bucket, KV namespace, or D1 database and
adding an `incremental_cache` override to `wrangler.jsonc` before any
`revalidate`-based caching would do anything in production. On Workers
Free specifically: R2's free tier and KV's free tier both exist and would
cover this app's catalog-cache size trivially, so this is viable, but it is
new infrastructure, not a config flip — option (a) gets most of the same
win (removing the N+1 from the render path) with zero new infra.

### (c) Keep it dynamic, skip `currentUser()` for signed-out visitors

Smallest change: only call `currentUser()`/do the status queries when a
cheap, synchronous signal says the visitor might be signed in (Clerk sets a
`__session` cookie; its absence means definitely signed out, no Clerk call
needed). This doesn't fix the N+1 for signed-in visitors, but removes the
unconditional Clerk call for the (likely majority) signed-out/crawler
traffic — the 41%-of-clicks number this route gets.

- **Risk:** Very low — purely an early-return, same code path otherwise.
- **SEO effect:** Faster TTFB for crawlers specifically (crawlers are never
  signed in), which is exactly the traffic this route's SEO value depends
  on.
- **Supabase free-plan load:** No change to signed-in load; removes 1
  Clerk call for signed-out.
- **Re-run on new papers:** None needed — orthogonal to the catalog data.

**Recommendation ranks (a) > (c) > (b)** — (a) fixes the real N+1, (c) is a
cheap, safe, independent win worth doing regardless of (a)/(b), and (b)
should wait until there's an actual need for ISR-style ad-hoc caching
elsewhere in the app that would justify provisioning R2/KV/D1.

## 4. Future premium — current state and design

**This is further along than the task brief assumed — it's already
partially built, not hypothetical:**

- `question_papers.is_premium` **already exists** (`lib/supabase/
  questionBank.ts:33`, selected by both `getPaperCatalog()` and
  `getPaperBySlug()`).
- `lib/billing/access.ts` **already exists**: `hasActivePremiumAccess(userId)`
  is a single, isolated stub (currently: any signed-in user has access —
  returns `true` unconditionally) with a comment explicitly stating this is
  where a real Razorpay/Stripe subscription check will go.
- The entitlement check **already sits in exactly one place** per the
  task's requirement: `app/api/question-bank/start/route.ts:51` —
  `if (paper.is_premium && !(await hasActivePremiumAccess(userId))) { ...
  redirect to ?locked=1 ... }`. Swapping the stub for a real subscription
  lookup is a one-function change, no route/schema/caller change needed.
- The same pattern is already duplicated correctly for `/pyq-bank` (`app/
  pyq-bank/[slug]/page.tsx:41`, `lib/supabase/pyqBank.ts`) — `is_premium` +
  `hasActivePremiumAccess` are shared, not reimplemented per feature.
- The public/protected split the task asks to verify **already holds**:
  - `/question-bank` (catalog) reads only `getPaperCatalog()` — metadata
    columns, no question content, no answers.
  - `/question-bank/[paperSlug]` (landing page) reads only
    `getPaperBySlug()` — same metadata-only columns. It does render a
    "Premium" badge from `is_premium`, which is fine (metadata, not
    content).
  - Full question text/options only loads in `getPaperQuestionsWithOptions()`,
    called only from the attempt page (`/attempt/[attemptId]`, sign-in
    required, `proxy.ts`-enforced) and from `startAttempt()` (service-role,
    server-only).
  - `question_answers` (correct answers/explanations) is read only inside
    `gradeAttempt()`/`getAttemptResults()`, both service-role-only, both
    re-checking `attempt.user_id === userId` in application code (not just
    relying on RLS) before returning anything.
  - **Checked specifically for today's leak the task asked about: none
    found.** Neither the catalog nor the per-paper landing page's RSC
    payload includes question text, options, or answers for a signed-out
    (or signed-in-but-not-started) visitor — both pages only ever touch the
    metadata-only `question_papers` columns. No "sample questions" feature
    exists yet, so there's also nothing there to accidentally leak.

**What's still missing, for a real launch (not urgent — payments aren't
integrated yet per CLAUDE.md):**

1. `hasActivePremiumAccess()` needs a real backing query once Razorpay/
   Stripe billing exists — e.g. an `entitlements` table (`user_id, plan,
   expiry` or `user_id, paper_id, expiry`). This is additive (new table, no
   existing schema touched) and safe.
2. **Sample questions are not implemented at all.** If the product wants
   "a few sample questions per paper, clearly marked as samples" on the
   public landing page, that needs: (a) a way to mark specific `questions`
   rows as public samples (e.g. `questions.is_sample boolean default
   false`, additive), and (b) a new, explicitly public-safe query function
   in `questionBank.ts` that selects only sample-flagged questions' text +
   options (never `question_answers` — a sample shows the question, not
   whether an answer is right, unless the product wants that revealed too,
   which is a separate decision). This is new work, not a fix to an
   existing leak.
3. Any build-time catalogue snapshot (option 3a) must snapshot
   `is_premium` too (trivial — it's already in the same select) so the
   static catalog still renders the Premium badge correctly without a
   per-request Supabase call.

## 5. Recommendation — file-by-file change list

1. **`app/question-bank/page.tsx`** — biggest win, do first:
   - Skip `currentUser()` when the Clerk session cookie is absent (option
     c) — cheap, independent, no schema change.
   - Replace the per-request `getPaperCatalog()` call with a build-time
     JSON snapshot (option a): new `scripts/generate-question-bank-
     catalog.mjs` (same esbuild-load-and-write pattern as `generate-daily-
     pool.mjs`), wired into `pages:build`/`predeploy`, writing `public/
     data/question-bank-catalog.json` (include `is_premium`).
   - Move the N+1 status lookup (`getLatestSubmittedAttempt`/
     `getLatestInProgressAttempt` per paper) into one new API route,
     e.g. `GET /api/question-bank/status` returning `{ [paperId]:
     "in_progress" | "submitted" | null }` for the current user in a
     single query pair (rewrite both lookups to take a `paperIds: string[]`
     and use `.in("paper_id", paperIds)` instead of one call per paper),
     fetched client-side by a new small component wrapping `PaperCard`.
2. **`lib/supabase/questionBank.ts`** — add
   `getLatestSubmittedAttempts(supabase, userId, paperIds: string[])` and
   `getLatestInProgressAttempts(...)` (plural, batched) alongside the
   existing singular functions (keep both — the singular ones are still
   correct and used by the per-paper landing page, which doesn't have an
   N+1 problem to fix).
3. **`app/question-bank/[paperSlug]/page.tsx`** — same signed-out
   `currentUser()` skip; no other change needed (its Supabase cost is
   already fixed-per-request, not N+1).
4. **`scripts/generate-question-bank-catalog.mjs`** (new) — build-time
   snapshot generator, modeled on `scripts/generate-daily-pool.mjs`.
5. **No changes to `lib/supabase/serviceRole.ts`, `startAttempt`,
   `gradeAttempt`, `getAttemptResults`, or any BCHHC-touching code path.**

Not recommended now: provisioning R2/KV/D1 for OpenNext's incremental cache
(option b) — defer until another feature actually needs it, since option
(a) solves the real problem here without new infrastructure.
