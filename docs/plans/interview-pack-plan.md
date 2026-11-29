# SynfraCore — Interview Pack + Skill-Gap Plan

Owner: Vishnu (product) · Tech lead: Claude · Builder: Claude Code (CC)
Date: 2026-11-29 · Baseline: `main` @ `d3f38bb` (live version `4d6b514b`)
Cost: ₹0. Everything stays static or client-side on the free Workers plan.

---

## 1. Verified current state

| Area | Finding |
|---|---|
| Catalog | 22 academies, ~260 technologies, 2,832 lesson files |
| Interview material | 288 `interview.md` files (~218k words). **Format is inconsistent**: only 5 use a clean `**Q1.** / **A:**` layout, so questions can't be pulled out by code today |
| `/interview` page | Hub of per-technology links to each tech's interview tab, plus tips. No role-based view, no practice mode |
| Career roles (`/careers/[role]`) | platform-engineer, devops-engineer, sre-engineer, cloud-architect, ai-engineer |
| Rendering | Public pages are prerendered (CPU fix, 25 Nov). New pages must stay static: no `auth()`, `headers()` or `cookies()` |

## 2. Skill gaps vs 2026 demand

Demand signals (researched 29 Nov 2026):
- AI/ML engineer is the top in-demand tech role.
- **AI agents, evals and MCP** are the fastest-rising skills in job posts, while prompt engineering is declining.
- **AI security** (prompt injection, agent permissions) is an emerging hiring need.
- **OpenTelemetry** is becoming the default for new instrumentation.
- Platform engineering is now mainstream.

Repo check: each topic below has **no dedicated technology track**. It is only mentioned in passing (file counts in brackets).

| Priority | Proposed track | Academy | Today |
|---|---|---|---|
| P1 | `mcp` — Model Context Protocol (servers, tools, auth, permission scoping) | ai | 6 passing mentions, none in AI academy |
| P1 | `ai-evals` — evaluating LLM apps/agents (test sets, graders, regression) | ai | mentions inside llmops only |
| P1 | `ai-security` — prompt injection, data exfiltration, agent privilege control | security | 9 mentions, llmops only |
| P1 | `opentelemetry` — traces/metrics/logs, Collector, semantic conventions | devops | 14 passing mentions |
| P2 | `ai-infra-kubernetes` — GPU scheduling, model serving (vLLM/KServe), cost | devops | 6 mentions |
| P2 | `policy-as-code` — OPA/Gatekeeper, Kyverno, admission control | devops | scattered mentions |
| P2 | `ai-assisted-engineering` — using coding agents safely: review, testing, guardrails | ai | 3 mentions |
| P3 | `go-for-devops` — Go for CLIs/operators | devops | none |

**AI impact on the target roles:** routine work (boilerplate YAML/Terraform, simple scripts, first-line triage) is increasingly done by AI tools. The value moves to system design, reliability judgement, security of AI-touched systems, cost control, and *verifying* AI output. Every role in the interview pack therefore gets an **"AI-era"** topic: how to review AI-generated IaC, how to run AI workloads, how to stop an agent doing damage.

## 3. Interview pack — what we build

### Roles (match the existing career pages)
`devops-engineer` (pilot) → `sre-engineer` → `platform-engineer` → `cloud-architect` → `ai-engineer`

### Levels
`fresher` (0–2 yrs) · `mid` (3–6 yrs) · `senior` (7+ yrs)

### Size
40 questions per role: 15 fresher / 15 mid / 10 senior. At least 4 per role are in the `ai-era` topic.

### Question schema (`lib/data/interview-bank/types.ts`)
```ts
export type Level = "fresher" | "mid" | "senior";
export interface InterviewQuestion {
  id: string;            // "devops-engineer-k8s-003", unique, stable, never reused
  role: string;          // career role slug
  topic: string;         // e.g. "kubernetes", "ci-cd", "ai-era"
  level: Level;
  question: string;
  answer: string;        // model answer, 80–220 words, original wording
  lookFor: string[];     // 2–4 bullets: what a strong answer must contain
  followUp?: string;     // a likely interviewer follow-up
  lesson: { academy: string; technology: string; section: string }; // must exist in content registry
}
```
One file per role: `lib/data/interview-bank/<role>.ts` exporting `questions: InterviewQuestion[]`.

### Content rules (standing policies apply)
- Source: our own `interview.md` and lesson files, **rewritten** into the schema. Authored questions fill gaps. Nothing copied from other sites; no leaked or "real exam" dumps.
- Evergreen wording. Version-specific facts are marked "verify current version".
- `ai-era` questions may link to the nearest existing lesson (`ai/llmops`, `ai/ai-agents`) until the P1 tracks exist.

### Pages (all static)
1. `/interview` keeps the current tech hub and adds a **"Practice by role"** section at the top (5 role cards).
2. `/interview/[role]` lists every question grouped by level. Answers sit inside `<details>`, so no JS is needed and the text is indexable. Each question has an anchor (`#<id>`) and a "Study this" lesson link. Uses `generateStaticParams`.
3. `/interview/[role]/practice` is the **mock interview** (client component):
   - Pick a level (or "mixed").
   - 10 random questions, one at a time: think, reveal the model answer + "look for" list, then self-rate *Nailed it / Partly / Missed*.
   - Results: score, strong/weak topics, and each weak topic links to its lesson. "Copy my result" text for sharing (no image generation in MVP).
   - No login. State in memory. Optional `localStorage` "last score" wrapped in try/catch.
   - Loads only that role's bank via dynamic `import()`, so nothing hits the Worker.

### Validator (added to `predeploy`)
`scripts/validate-interview-bank.mjs` fails the deploy if:
- any `id` is duplicated
- any `lesson` key is missing from `lib/content/index.ts` registry
- per-role counts are below 15/15/10, or there are fewer than 4 `ai-era` questions
- any `answer` is outside 80–220 words, or `lookFor` has fewer than 2 items

## 4. Delivery: CC tasks (one branch each, run in order)

The same safety flow applies to every task. CC builds and lints on a branch only, with **no deploy**. Vishnu then runs the WSL build → `versions upload` → Claude checks the preview → `versions deploy` → CC fast-forwards `main`.

**Go/no-go:** 0 lines from `grep -cE "fetchContentEdge|getCloudflareContext. has been called" /tmp/pages-build.log`, and the new routes show as `●`/`○` (not `ƒ`) in the build table.

| Task | Branch | Scope | Done when |
|---|---|---|---|
| IP-1 | `feat/interview-bank-pilot` | types + validator + `devops-engineer` bank (40 Qs) | validator passes; `npm run lint` clean |
| IP-2 | `feat/interview-role-pages` | `/interview/[role]` + "Practice by role" cards + sitemap entries | pages `●` static; anchors work |
| IP-3 | `feat/interview-practice` | `/interview/[role]/practice` mock MVP | 10-question flow + results work with JS; page `○`/`●` |
| IP-4 | `feat/interview-bank-roles` | remaining 4 role banks (160 Qs) | validator passes for all 5 roles |
| GAP-1 | `feat/track-<slug>` ×4 | P1 tracks: `mcp`, `ai-evals`, `ai-security`, `opentelemetry` (overview, fundamentals, intermediate, interview, cheatsheets) + registry + navigation | `predeploy` passes; no "Coming Soon" |
| Later | — | Workers AI answer grading (login + daily cap), voice answers, P2/P3 tracks, content pack (LinkedIn/YouTube/Instagram), email via Resend free | separate plans |

## 5. Risks and decisions taken

- **Bundle size:** each role bank is imported dynamically only on its practice page; static pages render server-side at build. Accepted.
- **Self-rating isn't real grading.** It's honest and free; AI grading comes later behind login and a quota. Accepted for MVP.
- **Content accuracy:** CC must flag any question it isn't confident about instead of guessing. Claude spot-checks 10 questions per role before deploy.
- **SEO:** answers live in `<details>`, so the text stays in the HTML and is indexable.
- **Not doing now:** leaderboards, recruiter features, paid sandboxes.
