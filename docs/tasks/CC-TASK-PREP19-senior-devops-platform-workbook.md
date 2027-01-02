# CC TASK — PREP19: Senior DevOps & Platform Engineer (8–15 years) Interview Mastery workbook

Branch `feat/prep19-senior-platform` from the newest main, **after PREP18 is merged**. Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP18 pattern: the run-record rule, §4 rule 6 (Node 22 and 24), and the "Approx. … as of" label for figures.

Save this file as `docs/tasks/CC-TASK-PREP19-senior-devops-platform-workbook.md` in the first commit. The owner deploys; STOP for tech-lead review before merge.

**Why:** the owner's brief. Experienced DevOps engineers (8–15 years) fail senior interviews for the same three reasons, not lack of tool knowledge:
1. **Live coding rounds:** small Python/Bash tasks under time pressure, often for people who read code well but rarely write it from scratch.
2. **Design rounds:** "design a pipeline / platform / DR", asked of senior non-architects.
3. **Resume deep dives:** every number and tool on the resume is probed.

Also a **JD-vs-questions mismatch**: the posting lists tools, and the interview asks for design and coding.

This workbook is built to beat exactly those. It must be the **most practical workbook on the site**. It is generic and public: no real employer, client or person names. Use fictional companies ("a telecom operator", "a bank") only.

**Scope vs PREP9 (DevOps) and PREP18 (SRE):** PREP9 teaches the tools; PREP18 teaches reliability. This workbook teaches **how to pass the senior loop**, using those skills. Link to them; don't repeat definitions.

## Rules
- **Sources:**
  - official docs (Kubernetes, OpenShift 4.18+, Terraform, Argo CD, GitHub Actions, Jenkins, AWS and Azure docs), with read dates;
  - the EX280 objectives (based on OCP 4.18) and the CKA curriculum (current version);
  - the Red Hat Developer Sandbox (free, 30 days, renewable) as the **lab for OpenShift items**, with exact steps.

  Rewrite, never copy.
- **Interview-process claims:** name a company's process only if it's on an official careers page or a named, dated public source. Otherwise describe "a common pattern".
- **No exam dumps.** All questions are written by us.
- **Honesty coaching:** the workbook teaches candidates to defend only what's true. "What if I only did it in a lab" answers are part of the content.
- **No Docker. No paid services.** Cloud items use free-tier-safe lab plans with a billing-alarm step, or "Reviewed against docs, not executed".

## Sections (about 230 items + two mocks, about 30 h, Advanced)
| # | Section | Items |
|---|---|---|
| 1 | One-hour plan + doubts (I read code but can't write it; I'm not an architect; my current role isn't "pure DevOps"; services to product/GCC; UAE vs India loops; is a cert worth it at 10+ years) | 1 + 10 |
| 2 | The senior loop decoded: rounds, what each scores, a "JD says X, they ask Y" decoder table, red flags | 10 |
| 3 | How to speak: answer first, I vs we, numbers and commands, 60–90 s answers, "not in production, but…", simple English is fine. Scored example answers: weak → strong | 12 |
| 4 | Coding round, Python: 30 timed tasks from easy to hard. Covers files, logs, JSON from kubectl/oc, CSV, subprocess, REST with retries, argparse tools, reports, Prometheus text format, a small exporter, a rate limiter, a config diff, a K8s manifest linter. Each has: task, hints ladder (3 levels), solution, tests, common syntax errors and how to read the traceback | 30 |
| 5 | Coding round, Bash and one-liners: 15 tasks (awk/sed/grep/xargs/jq), each with the tricky edge case | 15 |
| 6 | "Read this code" round: 10 short scripts with a bug or risk (unquoted variable, missing timeout, broad except, secret in log). Find it and explain | 10 |
| 7 | Design round: a 6-step framework (ask, simple path, stay-up, change-in, see-problems, break-and-trade-off), then 15 scenarios with model answers and a scoring rubric: CI/CD for N microservices; an OpenShift platform for a regulated company; zero-downtime API; monitoring/alerting; DR for stateful; secrets; multi-env GitOps; on-prem → cloud; multi-tenant cluster; internal developer platform (golden paths); cost reduction; telecom alarm pipeline; a global app; artifact/supply chain; an AWS design for an Azure engineer | 30 |
| 8 | Resume deep dive: how to write defensible lines; 20 common resume claims (99.9% SLA, MTTR, "X% faster", "designed", "led") with how interviewers probe and how to answer honestly | 20 |
| 9 | OpenShift/Kubernetes live troubleshooting labs on the Developer Sandbox: 15 break-and-fix labs (image pull, probes, quota, RBAC, route/TLS, SCC, PVC, DNS, CrashLoop, OOM) with exact steps | 15 |
| 10 | Azure ↔ AWS ↔ OpenShift mapping for people strong in one cloud | 8 |
| 11 | AI-assisted operations: using AI safely for scripts and RCA, prompting for review not generation, guardrails, how to answer "how do you use AI" | 8 |
| 12 | Behavioural for seniors: STAR stories (incident, automation, risky change, conflict, mentoring, failure), with templates and strong examples | 12 |
| 13 | Managing the job search: tracker, referrals, reading a JD, handling "architect" questions, salary talk (the "Approx." label rule), red flags such as pay-for-interview schemes (explain that they are fraud and the risks; no details of how they work) | 8 |
| 14 | Mock A `/practice/prep-senior-platform-mock`: 40 MCQ (balanced; passes check:practice-quality) | 40 |
| 15 | Mock B, a "full loop" page: 1 coding task (timed, with tests to self-check), 2 design prompts and 3 resume-probe prompts, each with a self-scoring rubric. Static page, no AI calls | 1 |
| 16 | 6-week plan for people in rotation shifts (about 6–8 h/week), with daily 20-minute coding reps | 6 |

## Verification
- **Coding tasks:**
  - every Python solution has pytest tests, run on every build (`PREP_SP_PYTHON` with the hash-check pattern);
  - Bash tasks run with stored outputs (Linux, in CI);
  - the "read this code" bugs are shown failing, then fixed.
- **Design scenarios:** author-reviewed, with the rubric. No invented numbers; any numbers come from a fixture (for example, error-budget maths shared with PREP18).
- **Developer Sandbox labs:** "Reviewed against OpenShift 4.18 docs, not executed" unless you can run them. Don't invent sandbox output; use "Example output" labels where needed.
- **Cloud items:** reviewed, with a billing-alarm step in every lab plan.

## Also
- **Register:** domain Tech; roles Senior DevOps Engineer / Platform Engineer / OpenShift Platform Engineer; level Advanced.
- **Roadmap and path:**
  - `/paths/senior-platform-engineer` for those roles;
  - a roadmap `senior-platform-engineer` (additive) whose steps link PREP9, PREP10, PREP11, PREP18 and this workbook;
  - if check:paths needs more than additive data, report it and STOP.
- **Entry points:** `/interview`, `/prep`, the DevOps and K8s workbooks ("next level: this workbook"), and the platform-engineer roadmap.
- **Downloads:** the coding tasks as a zip-free folder of `.py`/`.sh` files with tests (static, no sign-in; extend `proxy.ts` only if a new extension is needed, and report it).
- **Guard:** `test:prep-senior-platform` in predeploy.
- **Pages:** print in parts; page weight under the homepage; hub budgets may grow by one card.
- **Docs:** OPS-GUIDE and the method doc.
- **Off-limits:** the question-bank tables.
- **Before running predeploy, stage new files.**

## Report, then STOP
1. Counts per section and verification counts.
2. Versions that ran.
3. Sources with read dates.
4. The roadmap/path option.
5. Page sizes.
6. Screenshots (390/1280, dark/light).
7. Five sample items from sections 4, 7 and 8 pasted in full, for the tech-lead review.

Run predeploy on Node 22 and 24, push, and STOP before merge. No deploy.
