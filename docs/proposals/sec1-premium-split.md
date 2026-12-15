# SEC1 premium split — proposal (NOT applied)

Status: proposal only, 2026-12-14, branch `feat/sec1-mock-cert`. No code
reads any of the flags below yet. The owner's decisions (2026-12-15) are
recorded under "Decisions" at the end and override the options above them.

## The split

| Part of the Cybersecurity track | Proposed tier |
|---|---|
| Level 1 — modules 1–5, their practice questions | Free, always |
| Level 2 — modules 6–13 (lessons) | Premium |
| Level 3 — modules 14–17 (lessons) | Premium |
| Level 2–3 practice sets `cybersecurity-level-2/3` | Free, as a sampler (decided 2026-12-15) |
| Mock exam (`/roadmaps/<track>/mock-exam`) | Premium |
| Completion certificate (`/roadmaps/<track>/certificate`) | Premium |

While `PREMIUM_FREE_DURING_LAUNCH` (`lib/billing/config.ts`) is `true`,
every premium part stays free and is labelled "Premium · Free during
launch".

## Ground truth that shapes the design

1. **The lesson pages are static.** `/roadmaps` is in
   `PUBLIC_STATIC_PREFIXES` (`proxy.ts`), and `check:static-no-auth`
   forbids `auth()`/`headers()`/`cookies()` in those routes. That protects
   Worker CPU, and the static rule should stay.
2. **The lesson text is public.** Each module's markdown lives under
   `public/content/security/ethical-hacking/track/*.md`, which anyone can
   fetch directly. Hiding a page does not hide its text.
3. **The questions and answers ship in the static bundle.** This applies to
   the module practice questions and to the mock exam. A client-side gate
   is a label, not protection.
4. **The mock score is reported by the client.** The browser scores the
   exam and posts `score`/`total` to `/api/progress`. The certificate
   trusts that row. Anyone can post a passing result for themselves. This
   is acceptable for a free completion record. It is not acceptable once
   the certificate is a paid feature (see Phase B, step 2).
5. `hasActivePremiumAccess(userId)` (`lib/billing/access.ts`) is still a
   placeholder: it returns `true` for every signed-in user, even when the
   flag is `false`.

## Phase A — launch period (flag `true`): labels only

What changes in code:

- `lib/data/tracks/cybersecurity.ts`: add `premiumLevels: [2, 3]` to
  `Track`, plus `premium: true` on `mockExam` (the certificate follows the
  mock).
- `lib/billing/config.ts`: add `isPremiumTrackLevel(track, level)` beside
  `premiumLabel()`, so there is one source for the rule.
- `app/roadmaps/[slug]/[module]/page.tsx`, the track page's module list,
  `app/roadmaps/[slug]/mock-exam/page.tsx` and
  `app/roadmaps/[slug]/certificate/page.tsx`: render the existing
  `components/question-bank/PremiumBadge.tsx` (it already follows
  `premiumLabel()`) on the premium parts. These are static and
  build-time only, so no auth is needed.
- `/premium` (`app/premium/page.tsx`): one line listing Levels 2–3, the
  mock exam and the certificate as premium, free during launch.
- `scripts/test-premium-config.mjs` (`test:premium`): pin that Level 1 is
  never premium and that the labels follow the flag.
- Nothing is gated. Reading needs no sign-in. The mock exam and the
  certificate already need sign-in to count.

## Phase B — payments live (flag `false`): real gates

Do these in order. Each is a server-side check, and the pages stay static
shells.

1. **Real access check first.** Replace the placeholder in
   `hasActivePremiumAccess()` with the subscription lookup. Until this is
   done, do NOT set the flag to `false` (the same rule as today; see the
   file's comment).
2. **Mock exam: grade on the server.**
   - Move the mock questions out of the client bundle to
     `GET /api/mock/<track>`. Return questions without `correct` or
     `explanation`, and only after `hasActivePremiumAccess()` passes.
   - Add `POST /api/mock/<track>/submit` (answers in, score and review
     out). It writes the `practice_results` row itself with the service
     role, so the certificate no longer trusts a client-reported score.
   - `/api/progress` then rejects `kind: practice-set` with the mock's
     `itemId` (403), so the old path cannot forge a pass.
   - Change in `components/tracks/MockExamRunner.tsx`: fetch the questions
     on Start and post the answers on submit, instead of using props.
3. **Certificate.** `app/api/certificate/[track]/route.ts` calls
   `hasActivePremiumAccess(userId)` and returns 403 `premium_required`.
   `CertificateView` shows the premium message and links to `/premium`.
4. **Level 2–3 lessons.**
   - Move their markdown out of `public/` (for example to a private R2
     bucket or into the Worker bundle).
   - Serve it through `GET /api/track-lesson/<track>/<module>` with the
     access check. The module page stays a static shell. It renders the
     title, the scope line, the description and a preview, then a client
     component fetches the body.
   - Cost: one Worker request per premium lesson view, which is the price
     of a real gate.
   - Making those pages dynamic instead would break the static invariant
     and the CPU fix, so it is not recommended.
   - SEO: only the preview is indexable. Keep the sitemap entries.
     `check:security-safety` keeps scanning the moved files at their new
     path, and `SCOPE_REQUIRED_EXTRA` needs those paths updated.
5. **Level 2–3 practice questions.** These are the `cybersecurity-level-2/3`
   sets on `/practice` and in each module page. Either serve them like the
   lessons (step 4), or leave them free as a sampler. Recommendation:
   leave them free. They are short, and a free sampler supports the paid
   tier.
6. **Copy.** `/premium`, About and Terms are rewritten for paid access, as
   the comment in `lib/billing/config.ts` already requires.

## Files touched (summary)

Phase A: `lib/data/tracks/cybersecurity.ts`, `lib/billing/config.ts`, the
three `app/roadmaps/[slug]/…` pages and the track page, `app/premium/page.tsx`,
`scripts/test-premium-config.mjs`.

Phase B adds: `lib/billing/access.ts`, `app/api/mock/[track]/route.ts`,
`app/api/mock/[track]/submit/route.ts`, `app/api/progress/route.ts` (reject
client mock rows), `app/api/certificate/[track]/route.ts`,
`app/api/track-lesson/[track]/[module]/route.ts`,
`components/tracks/MockExamRunner.tsx`, `components/tracks/CertificateView.tsx`,
the module page, `scripts/check-security-safety.mjs` (moved paths), and the
content-registry generator if the markdown leaves `public/content`.

## Decisions (owner, 2026-12-15)

1. **Level 2–3 practice questions stay free, as a sampler.** The
   `cybersecurity-level-2` and `cybersecurity-level-3` sets stay on
   `/practice` and on the module pages with no gate, both now and after
   payments go live. Phase B step 5 therefore changes nothing in code.
2. **Certificates issued during the launch period stay valid forever.** A
   certificate earned while `PREMIUM_FREE_DURING_LAUNCH` was `true` is not
   withdrawn, hidden or re-gated when payments start.
   - In code: the Phase B access check in
     `app/api/certificate/[track]/route.ts` must let through any user who
     was already eligible before the cut-over date.
   - Simplest form: record the cut-over date in `lib/billing/config.ts`
     and skip the premium check when the certificate's `issuedOn` is
     before it.
   - This also requires that `CERT_ID_SECRET` never changes (see
     `docs/OPERATIONAL-GUIDE.md`), so that every issued ID stays the same.
3. **Public certificate-ID lookup goes to the backlog.** It is not built
   now. When it is picked up, it needs an `issued_certificates` table (id,
   user_id, track, issued_on) and a migration. A lookup shows only
   "valid, track, issued on", never a name.
4. **Server-side mock marking is REQUIRED before payments go live.** Phase
   B step 2 is a hard prerequisite, not an option. Until the server marks
   the mock exam, a signed-in user can post a passing score for their own
   account. That is acceptable for a free completion record, but not for a
   paid one. `PREMIUM_FREE_DURING_LAUNCH` must not be set to `false` while
   the certificate still trusts a score reported by the client.
