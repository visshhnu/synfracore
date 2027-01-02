# Prep Workbook Method

How the five prep workbooks (Home Health Coding, MIS, Excel & VBA, DevOps,
Kubernetes & OpenShift) were
built, and how to build the next one the same way. Written 2026-12-19,
after Phases 0–5 (commits `0dc4d31` → `6110fe5`) and Dashboard v2.

Who this is for: anyone adding or changing a workbook under `/prep`,
whether the owner, Claude Code or a contributor. Every rule below is either
enforced by a named check or marked **(practice, not enforced)**.

Live today:

| Workbook | Slug | Sections | Items | Mock test | Healthcare checks | Downloads | Print parts |
|---|---|---|---|---|---|---|---|
| Home Health Coding | `home-health` | 15 | 125 | 40 MCQ | yes | none | 4 |
| MIS | `mis` | 16 | 159 | 40 MCQ | no | 14 files | 4 |
| Excel & VBA | `excel-vba` | 9 | 89 | 30 MCQ | no | 6 files | 4 |
| DevOps Engineer | `devops` | 15 | 192 | 40 MCQ | no | 2 files | 6 |
| Kubernetes & OpenShift Engineer | `k8s-openshift` | 16 | 182 | 40 MCQ | no | 4 files | 7 |
| Cloud Engineer (AWS + Azure) | `cloud` | 16 | 180 | 40 MCQ | no | none | 6 |
| AI for DevOps (AIOps, MLOps & LLMOps) | `ai-devops` | 17 | 192 | 40 MCQ | no | 9 files | 6 |
| SOC Analyst & Blue Team | `soc` | 16 | 188 | 40 MCQ | no | 15 files | 6 |
| Data Engineer | `data-engineer` | 17 | 204 | 40 MCQ | no | 12 files | 8 |
| Agentic & Applied AI Engineer | `ai-engineer` | 17 | 206 | 40 MCQ | no | 8 files | 7 |
| QA & Test Automation | `qa-automation` | 20 | 221 | 40 MCQ | no | 6 files | 7 |
| SRE | `sre` | 20 | 248 | 40 MCQ | no | 7 files | 9 |

The DevOps workbook (Phase 9) has no founder guide: its source is this
site's own DevOps content, selected and rewritten, with changing facts read
in the official docs. The Kubernetes & OpenShift workbook (Phase 10) is
built the same way, with one stricter rule for its runs (§4, rule 5). The
Cloud Engineer workbook (PREP11) follows the same rule; its AWS runs are on
emulators (LocalStack, moto) and its Terraform/Bicep files are validated,
not deployed (status `validated`, §3). The AI for DevOps workbook (PREP12)
follows the same rule; its model tasks run on a small local model on CPU
(Ollama with the pinned `granite4.2:3b`, Apache-2.0 per its model card,
fallback `qwen3.5:0.8b`), never a paid API. The SOC Analyst & Blue Team
workbook (PREP13) is blue team only (detect, triage, investigate, contain,
report; no attack tooling or how-to) and runs on synthetic data only: one
fictional night of logs generated from a fixed seed, documentation IP
ranges, example.com/.net domains, no real malware or live indicators.
The Data Engineer workbook (PREP14) runs on synthetic data only (SynfraMart,
a fictional shop: customer ids and example.com addresses, no names) and on
pip packages only (no Docker, no cloud account, no broker). The Agentic &
Applied AI Engineer workbook (PREP15) covers the build side (RAG, agents,
tools, MCP, evals, guardrails, cost) and links to the AI-DevOps workbook for
serving; it runs on synthetic data only (the SynfraCore Helpdesk of a
fictional app) with pip packages and small local models on CPU, never a paid
API or a hosted model, and its prompt-injection items are defensive only
(harmless canary markers, no working jailbreaks). The QA & Test Automation
workbook (PREP16) runs every task against "the practice app", a tiny
synthetic shop in Node.js with no dependencies, served on 127.0.0.1 only,
with two example.com users, two planted bugs and a flaky mode (kept in the
suites as expected failures: node:test `todo`, pytest `xfail(strict=True)`,
Playwright `test.fail()`, Vitest `it.fails`). Playwright is taught in
TypeScript first; Selenium, API, unit, k6 and axe-core tasks run locally.
Cloud grids, Appium, Cypress Cloud and CI workflows are reviewed against
the docs, not executed, and the practice workflow never goes in this
repository's `.github/workflows`. Security testing stays at definition level
(links to the SOC workbook and DevSecOps). The SRE workbook (PREP18) is
reliability as a discipline and links to the DevOps, K8s & OpenShift and
AI-DevOps workbooks for tool basics. Every task runs against "the practice
service", a fictional payments API and telecom alarm pipeline in Node.js
with no dependencies, served on 127.0.0.1 only. Alerting rules are
unit-tested with promtool and routed with amtool and a real Alertmanager on
127.0.0.1; the SLO maths lives in one pure module whose node:test files
supply every number the answers quote (`NUMBER_CLAIMS` in the gate). Chaos
and load tests only target 127.0.0.1 (a stdlib fault proxy that refuses
other targets; k6 at most 20 s and 10 virtual users) and every such task
says so. Kubernetes/OpenShift YAML, Litmus, Chaos Mesh, paging tools and
vendor APMs are reviewed against the docs, not executed. The Senior DevOps
& Platform Engineer workbook (PREP19) is for 8–15 years of experience and
links to the DevOps, K8s & OpenShift, Cloud and SRE workbooks for
definitions instead of repeating them. Its Python tasks are pytest files
with a hints ladder; its Bash tasks are self-contained scripts with their
data in heredocs, recorded on Linux; the "Read this code" tasks show the
buggy version failing (a strict `xfail`) and the fix passing. Design
numbers come only from one fixture (`design-fixture.ts`). The OpenShift
labs target the free Red Hat Developer Sandbox and are reviewed against the
OpenShift 4.18 docs, not executed, with the output labelled "Example
output". Fictional companies only; interview processes are "a common
pattern" unless an official, dated page says otherwise.

---

## 1. Source material rules

1. **Original material only.** Each workbook starts from the founder's own
   finished guide, kept in `docs/source-material/prep-workbooks/<wb>/`:
   - `build/*.py` (content source of truth),
   - `reference.html` (how it looks and behaves),
   - `practice-files/` (the data).

   Never use exam dumps, leaked papers, or vendor or course material.
   The copy checks (§7) catch overlap with site content, but they cannot
   detect a real exam dump. That part is the author's responsibility.
2. **Fictional data only, SynfraCore-branded.** Hospitals, insurers,
   corporates and TPAs carry the SynfraCore brand plus a number, for
   example "SynfraCore City Hospital 23" or "SynfraCore Assurance 01 Ltd".
   People are a first name plus a one-letter initial ("Kiran T."). HR-round
   answers use a fictional sample candidate and `<your …>` placeholders.
   Every page carries a banner saying the data is fictional
   (`PrepWorkbook.banner`).
3. **No personal data.** This means no real names, employers, salaries or
   contact details, in content or in downloads. It is enforced by the
   denylist, which holds hashes only:
   - `scripts/prep/pii-denylist.json` holds **SHA-256 hashes** of lowercase
     words and word pairs. The readable list stays outside the repo, which
     is public.
   - The owner supplies new entries. To hash them, run
     `node scripts/check-prep.mjs --hash-file <path outside the repo>` and
     paste only the hashes into the JSON.
   - `check:prep` scans every item's text, every mock-test question, option
     and explanation, and every text download (`.csv .sql .md .txt .bas`).
     It reports the item and field, never the matched value.
   - Never commit a real name in plain text anywhere: not in content, a
     test, a commit message or a doc.
4. **Item counts are a parity contract.** The source README's "Item counts"
   become `EXPECTED` in `scripts/check-prep.mjs` (and `EXPECTED_MOCK` for
   the mock test). If a conversion drops or adds an item, the check fails.
5. **Reproducible generators.** The generators under `build/` regenerate the
   data and the stored outputs. A rebuild must be reproducible, so record
   the tool versions in the source README. For example, the 2026-12-16
   rebrand re-ran everything on pandas 3.0.5 and MariaDB 10.11.20 and got
   byte-identical files.

## 2. Content model

Typed data in `lib/data/prep/`, not JSX. Types are in `lib/data/prep/types.ts`.

```
Workbook  (lib/data/prep/<wb>/index.ts, registered in lib/data/prep/index.ts)
└─ Section  (lib/data/prep/<wb>/<section>.ts — one file per section; the
   │         sitemap reads the "last updated" date from this exact path)
   └─ Item  (type: qa | glossary | note | chart | task)
```

- **Workbook fields:**
  - `slug`, `title`, `summary`.
  - `tagline`: plain text, under 100 characters.
  - `banner`, `color`, `links`.
  - `mockTest?` (a `/practice` set slug).
  - `healthcare?`: turns on the ICD-10-CM, SDOH and I69 checks.
  - `downloads?` and `printParts?`.
- **Section fields:**
  - `slug`: lowercase kebab, unique, and never `print`.
  - `title`, `intro`.
  - `countLabel?`: replaces the automatic count on the workbook home.
- **Item fields (all types):**
  - `id`: lowercase kebab, unique within the workbook.
  - `level`: Basic, Intermediate, Advanced or Scenario.
  - `title`, `tags`, `sources` (https only).
  - `verification`: `{ status, method, checkedOn }`.
  - Optional: `whyItMatters`, `mistake { mistake, fix }`, and
    `volatile { lastChecked }` for facts that change.
- **Item types:**

  | Type | Use | Rendered as |
  |---|---|---|
  | `qa` | question → answer | try-first: answer hidden until opened |
  | `glossary` | a group of terms | definition list |
  | `note` | reading content: markdown, `table` and `code` blocks | open |
  | `chart` | fictional practice chart: excerpt, task, answer-key codes, findings, scoring, linked Practice EMR case | try-first |
  | `task` | practice: question, `tryIn`, `hints` (PREP19: a ladder, each hint its own collapsed step before the solution; all shown in print), `steps`, solution code, stored `output` **or** `expected`, `after`, `sqlite` | try-first |

- **Ids are permanent.** `PrepItem.id` is stored as
  `lesson_progress.section_slug` and the workbook slug as `technology_slug`.
  Renaming either orphans learners' ticks: see the slug-rename procedure in
  `CLAUDE.md`.
- **Adding a new item type** means adding three things together: the type
  in `ITEM_TYPES`, its renderer in `components/prep/PrepItemBody.tsx`, and
  its check in `check:prep`. `check:prep` fails on any type without a
  renderer.
- **Structure order (practice, not enforced).** This is the order the
  owner's spec set, and the three workbooks follow it:
  1. 1-hour plan
  2. Doubts answered simply
  3. Plain-English glossary (every short form expanded)
  4. How the work flows
  5. Core concepts
  6. Rules that cause most errors
  7. Practice with answer keys and expected results
  8. Item cards with "common mistake and fix"
  9. Interview Q&A, Basic → Scenario
  10. Generic HR round
  11. Company / adjacent basics
  12. Mock test
  13. Study plan
- **Writing rules (practice, not enforced):**
  - Simple English, short sentences, one idea per sentence.
  - Expand every abbreviation the first time.
  - An example for every rule.
  - Indian context where it helps (lakh/crore, April–March FY, IRDAI).
  - "Why it matters in the interview" on practice items.
  - No unsourced superlatives. The Phase 5 quality pass softened five, such
    as "the most asked".

## 3. Verification statuses

Every item has exactly one status. The UI shows it in `VerificationNote`
(`components/prep/PrepItemBody.tsx`).

| Status | What it requires | Who / how | What the page shows | Enforced by |
|---|---|---|---|---|
| `source-checked` | Facts read against the cited official source on `checkedOn`; source in `sources` | Author reads the source | "Checked <date>." + method | `check:prep`: https source, ISO date |
| `code-list-checked` | Every ICD-10-CM code checked against the FY 2027 code files | Script (`scripts/lib/icd10-check.mjs`) | "Checked <date>." | `check:prep` checks 4 and 9 (healthcare workbooks) |
| `run-verified` | Output produced by really running the code (§4) | Real run, stored | "Checked <date>." + output | `check:prep` + `test:prep-sql` |
| `author-reviewed` | A plain definition with no facts that change | Author | No badge | `check:prep`: never on a `volatile` item |
| `not-executed` | Code written from vendor docs that cannot run here (Power Query M, DAX) | Author, citing the docs | "Written from Microsoft docs, not executed." | `check:prep`: needs a cited source |
| `data-checked` | Excel: the expected value is recomputed from the practice data on every build; the formula is not run in Excel | `test:prep-excel` | "Expected result re-checked against the practice data (<date>); formula not run in Excel." | `check:prep` (task with `expected`) + `test:prep-excel` |
| `validated` | IaC (Terraform, Bicep) passed a syntax/schema validator on a stored record; nothing deployed. PREP13: a Sigma rule passed `sigma check` and was converted (`sigma convert`); never run in a SIEM, and the item's `headline` says so | The SynfraCore team: `terraform fmt -check && terraform init -backend=false && terraform validate`, or `az bicep build` | "Validated (syntax/schema), not deployed." + "Validated by the SynfraCore team with <engine> on <date>: `<check>` …" | `check:prep` (record with `check`, label names engine, date and check) + `test:prep-cloud` |
| `code-reviewed` | Code reviewed line by line, not executed: VBA, or code for an engine we don't have (Jenkins, a GitHub repository, Argo CD), named in `verification.engine` | Author | "Reviewed line by line, not executed in Excel." / "… not executed here (needs <engine>)." | `check:prep`: VBA code must be `code-reviewed` (or needs-verification); other code must name its engine, show the code, cite a source and store no output |
| `needs-verification` | Not yet checked against a current source | n/a | "Needs verification — recheck against current source." | n/a: this is the honest default |

Rules:

- Only `source-checked`, `code-list-checked` and `run-verified`
  (`VERIFIED_STATUSES`) show a "Checked" badge. `validated` is not in
  that list: it proves syntax and schema, not behaviour. Never upgrade a status
  without doing the check it names.
- `volatile { lastChecked }` is required on any fact that changes: rules,
  versions, payment thresholds, product limits, regulator timelines. The
  page prints "Last checked: <date>".
- The `not-executed` label is worded for Microsoft docs. A new domain whose
  unrunnable code comes from another vendor must generalise that label
  first.
- Current counts:

  | Workbook | Needs verification | Not executed | Data-checked | Code-reviewed | Run-verified |
  |---|---|---|---|---|---|
  | `home-health` | 40 of 125 | – | – | – | – |
  | `mis` | 4 of 159 | 11 | – | – | 42 |
  | `excel-vba` | 3 of 89 | – | 14 | 24 | – |
  | `devops` | 0 of 192 | – | – | 11 | 72 (28 on every build, 44 once) |
  | `k8s-openshift` | 3 of 182 | – | – | 11 (OpenShift tasks + Argo CD Application) | 53 (5 on every build, 48 once on kind) |
  | `cloud` | 2 of 180 | – | – | 8 (4 AWS services LocalStack lacks, 4 Azure CLI) | 28 (26 LocalStack, 2 moto; once) + 8 `validated` (6 Terraform, 2 Bicep) |
  | `soc` | 3 of 188 | – | – | 4 (SPL/KQL/ES\|QL queries, no live SIEM) | 25 (every build) + 4 `validated` (Sigma: checked and converted, not run in a SIEM) |
  | `data-engineer` | 1 of 204 | – | – | 5 (4 Spark: no full Java runtime; 1 Kafka: no broker) | 46 (40 every build, 6 once) + 3 `validated` (Airflow DAGs: parsed and imported, never run) |
  | `ai-engineer` | 2 of 206 | – | – | 9 (hosted-model and agent-SDK code: no paid API calls) | 30 (27 every build, 3 once; 9 of them with a scripted model) |
  | `qa-automation` | 6 of 221 | – | – | 8 (cloud grid, Appium, Jest, CI workflows, Locust, AI test generation: not executed) | 33 (9 every build, 5 pytest when the versions match, 19 once) |
  | `sre` | 2 of 248 | – | – | 7 (Kubernetes YAML, etcd snapshot, Litmus, Chaos Mesh, vendor APM export: not executed) | 42 (14 every build; 8 promtool/amtool, 15 pytest and 2 chaos when the versions match; 3 once) |

## 4. Run-verified: who, what, when

A page never shows an output that was not produced by a real run.

| What | Who ran it | Where / engine | When | Stored in | Re-checked in CI |
|---|---|---|---|---|---|
| 27 MIS SQL tasks | Source-workbook author | MariaDB 10.11 (10.11.20 on the 2026-12-16 rebuild) against `practice-files/mis_practice_load.sql` | at source build; re-run 2026-12-16 | `mis/build/sql_results.json` → copied **byte for byte** to `lib/data/prep/mis/sql-results.json` | `test:prep-sql` re-runs each task's SQLite version on the downloadable CSVs |
| 14 MIS Python tasks | Source-workbook author | pandas 3.0.5 on the CSVs | same | `mis/build/py_results.json` → `lib/data/prep/mis/py-results.json` (byte for byte) | No pandas job (Phase 0 decision); the byte-copy check only |
| Non-task facts (e.g. MIS mock Q40, the P02 note, pyq12) | The tech lead | pandas 3.0.5 | 2026-12-19 | The item's `verification.method` | `check:prep` requires the method to read `Run by <who> on <what> (<YYYY-MM-DD>): <what was checked>` |
| Excel expected answers | Source-workbook author | pandas on the practice workbook | at source build | `excel-vba/build/answers.json` → `lib/data/prep/excel-vba/answers.json` (byte for byte) | `test:prep-excel` recomputes each number in JS (status `data-checked`, not run-verified) |
| 28 DevOps bash and Git tasks | Claude Code | Bash and Git in a temp folder | every predeploy | `lib/data/prep/devops/build-results.json` | `test:prep-devops` runs them again, byte for byte |
| 44 DevOps Linux, Docker, Kubernetes, Terraform and PromQL tasks | Claude Code | The engine named in each entry | once, 2026-12-20 | `lib/data/prep/devops/once-results.json` | Not re-run; `test:prep-devops` compares the SHA-256 of the code |
| 48 Kubernetes/OpenShift-workbook kind tasks (+ 1 setup script) | The SynfraCore team (Claude Code) | Kubernetes v1.37.0 on kind v0.33.0 (3 nodes), kubectl 1.37.4, Helm v4.3.3, Envoy Gateway v1.10.1 / Gateway API v1.6.1 | once, 2026-12-22 | `lib/data/prep/k8s-openshift/runs/kind-records.json` (scripts in `runs/kind/`) | Not re-run; `test:prep-k8s-openshift` compares the SHA-256 of each script |
| 5 Kubernetes/OpenShift-workbook snapshot tasks (t09–t13) | Claude Code | bash on the downloadable snapshot files | every predeploy | `lib/data/prep/k8s-openshift/runs/build-records.json` | `test:prep-k8s-openshift` runs them again, byte for byte |
| 26 Cloud-workbook AWS CLI tasks | The SynfraCore team (Claude Code) | LocalStack 4.14.0 (AWS emulator; the last open-source image, newer ones need an auth token), AWS CLI 2.44.7, region ap-south-1, emulator restarted before each task | once, 2026-12-23 | `lib/data/prep/cloud/runs/localstack-records.json` (scripts in `runs/localstack/`) | Not re-run; `test:prep-cloud` compares the SHA-256 of each script |
| 2 Cloud-workbook IAM-enforcement tasks (id05, t04) | Claude Code | moto 5.2.7 with `INITIAL_NO_AUTH_ACTION_COUNT` (IAM enforcement on after the admin setup calls) | once, 2026-12-23 | `lib/data/prep/cloud/runs/moto-records.json` | Same |
| 8 Cloud-workbook IaC files (6 `.tf`, 2 `.bicep`) | Claude Code | Terraform 1.17.3 + hashicorp/aws 6.75.0 / azurerm 5.16.0; Bicep v0.50.24 (Azure CLI 2.94.1) | once, 2026-12-23 | `lib/data/prep/cloud/runs/iac-records.json` (records carry `check`) | SHA-256 of each file; status `validated`, never `run-verified` |
| 25 SOC-workbook log tasks (22 Python, 3 bash) | Claude Code | Python 3 standard library, or bash with grep/awk/sort, on the practice files generated by `scripts/prep/soc-data.mjs` | every predeploy | `lib/data/prep/soc/runs/build-records.json` | `test:prep-soc` re-runs them against freshly generated files, byte for byte, and checks the downloads equal `generate()` |
| 40 Data-Engineer build tasks (39 Python, 1 node:sqlite) | Claude Code | DuckDB 2.0.1, pandas 3.1.2, Polars 2.2.0, PyArrow 27.0.0 on Python 3.14.6; node:sqlite on Node.js 24 | every predeploy (node:sqlite always; Python when `PREP_DE_PYTHON` has the recorded versions, otherwise skipped with a note) | `lib/data/prep/data-engineer/runs/build-records.json` | `test:prep-data-engineer` re-runs them byte for byte, checks each script's SHA-256 and that the downloads equal `generate()` |
| 6 Data-Engineer once tasks (3 dbt, 3 delta-rs/pyiceberg) | Claude Code | dbt-core 1.12.8 + dbt-duckdb 1.12.0; deltalake 1.7.0; pyiceberg 0.12.0 (SQLite catalog) | once, 2026-12-27 | `lib/data/prep/data-engineer/runs/once-records.json` + `once-inputs.json` | SHA-256 of each script and of its inputs (dbt project, practice files); `bash -n` on the dbt scripts |
| 27 AI-Engineer build tasks (9 with a scripted model) | Claude Code | Python 3.14.6 with rank-bm25 0.2.2, NumPy 2.5.5, jsonschema 4.26.0 and the MCP Python SDK `mcp` 2.4.1 (MCP tasks start the helpdesk server over stdio) | every predeploy when `PREP_AIE_PYTHON` has the recorded versions, otherwise skipped with a note | `lib/data/prep/ai-engineer/runs/build-records.json` | `test:prep-ai-engineer` re-runs them byte for byte, checks each script's SHA-256 and that the downloads equal `generate()` |
| 3 AI-Engineer embedding/reranking tasks | Claude Code | fastembed 0.10.0 (ONNX Runtime 1.32.0), faiss-cpu 1.16.1; BAAI/bge-small-en-v1.5 and Xenova/ms-marco-MiniLM-L-6-v2 on CPU | once, 2026-12-28 | `lib/data/prep/ai-engineer/runs/once-records.json` + `inputs.json` | SHA-256 of each script and of the practice files |
| 9 QA-workbook node:test tasks | Claude Code | Node.js v24.16.0 (node:test and the built-in fetch) against the practice app on 127.0.0.1 | every predeploy (byte for byte on the same Node.js version; otherwise exit code and every test and count line) | `lib/data/prep/qa-automation/runs/build-records.json` | `test:prep-qa-automation` re-runs them, checks each script's SHA-256 and that the downloads equal `generate()` |
| 5 QA-workbook pytest tasks | Claude Code | Python 3.14.6 with pytest 9.2.0, httpx 0.29.0, jsonschema 4.26.0 | every predeploy when `PREP_QA_PYTHON` has the recorded versions, otherwise skipped with a note | `lib/data/prep/qa-automation/runs/py-records.json` | Same, byte for byte |
| 19 QA-workbook once tasks (Playwright, Vitest, Selenium, k6) | Claude Code | @playwright/test 1.66.1 with Chromium 161.0.8219.4 (headless shell), @axe-core/playwright 4.14.1, Vitest 5.1.2, Selenium 4.55.0 with Selenium Manager and Microsoft Edge 159.0.4402.78 (headless), k6 v2.4.0 (≤ 30 s, ≤ 10 VUs, localhost) | once, 2026-12-29 | `lib/data/prep/qa-automation/runs/once-records.json` + `app-hash.json` | SHA-256 of each script and of the practice app (server, pricing, Playwright config) |
| 14 SRE-workbook node:test tasks | Claude Code | Node.js v24.16.0 (node:test) on `slo-math.mjs` and the practice service on 127.0.0.1 | every predeploy (byte for byte on the same Node.js version; otherwise exit code and every test and count line) | `lib/data/prep/sre/runs/build-records.json` + `practice-hash.json` | `test:prep-sre` re-runs them, checks each script's SHA-256, the practice-file hashes and that the downloads equal `generate()` |
| 8 SRE-workbook promtool/amtool tasks | Claude Code | promtool 3.17.0 (Prometheus 3.17.0); amtool and Alertmanager 0.35.1 (Alertmanager on 127.0.0.1, no cluster) | every predeploy when `PREP_SRE_TOOLS` has the recorded versions, otherwise SHA-256 only with a note | `lib/data/prep/sre/runs/tool-records.json` | Same, byte for byte |
| 15 SRE-workbook coding-round files + 2 chaos scripts | Claude Code | Python 3.14.6 with pytest 9.2.0; chaos scripts on the standard library against the fault proxy on 127.0.0.1 | every predeploy when `PREP_SRE_PYTHON` has the recorded versions, otherwise SHA-256 only with a note | `lib/data/prep/sre/runs/py-records.json`, `chaos-records.json` | Same, byte for byte |
| 3 SRE-workbook once tasks (OpenTelemetry, k6) | Claude Code | OpenTelemetry Python SDK 1.46.2 (OTLP/HTTP exporter 1.46.2) → otelcol-contrib 0.167.0 (file exporter); k6 v2.4.0 (≤ 20 s, ≤ 10 VUs, 127.0.0.1) | once, 2027-01-02 | `lib/data/prep/sre/runs/once-records.json` | SHA-256 of each script and of the practice files |
| 3 Data-Engineer Airflow DAGs | Claude Code | apache-airflow 3.4.1 (task SDK 1.4.1, standard provider 1.23.0): `ast.parse`, then import and list the DAG | once, 2026-12-27 | `lib/data/prep/data-engineer/runs/airflow-records.json` (records carry `check`) | DAG text equal to the zip's file; status `validated` with "Never scheduled or run", never `run-verified` |
| 4 SOC-workbook Sigma rules | Claude Code | sigma-cli 3.1.0 (pySigma 1.5.1, Splunk backend 2.1.0, Kusto backend 1.0.1) | once, 2026-12-25 | `lib/data/prep/soc/runs/sigma-records.json` (records carry `check`) | SHA-256 of each rule; status `validated` with a headline naming only the conversions that ran (sq09 SPL + KQL, sq10–sq12 SPL only), never `run-verified` |
| 25 YAML blocks in the same workbook | Claude Code | `kubectl apply --dry-run=server` on the same kind cluster | once, 2026-12-22 | `lib/data/prep/k8s-openshift/runs/dry-run-records.json` | SHA-256 of each block compared |

Rules:

1. A `task` may be `run-verified` only with a stored `output`. A non-task
   item may be `run-verified` only with a "Run by … on … (date): …" method.
2. Stored outputs are copies of the source files, never edited by hand.
   `RESULT_COPIES` in `check-prep.mjs` lists each pair.
3. For SQL, `sqlite` is required on every task. It holds the SQLite code,
   or `same` when the MySQL query runs unchanged, or `none: "<why>"`.
   - `none` tasks are listed, not run.
   - `test:prep-sql` compares the last result set. Rows that tie on the
     `ORDER BY` columns (`ORDER_KEYS`) may come in any order.
   - It also re-counts the dataset facts the "Start here" page states.
4. If a new engine can't run something, don't fake it. Use `not-executed`,
   `data-checked` or `code-reviewed`, with the label the page shows.
5. **Run records first (owner rule, Phase 10, 2026-12-22).** For a
   workbook listed in `RUN_RECORDS` (`check-prep.mjs`; today
   `k8s-openshift` and `cloud`), every task is run **before** its page text is written,
   and the run is stored as a record `{ sha, command, output, exit, engine,
   date }`. The "Run by the SynfraCore team on <engine> (<date>)" label,
   the code and the output on the page are generated from that record
   (`onceTask`/`buildTask` in the workbook's `sources.ts`); a task with no
   usable record shows "Reviewed against <source>, not executed" instead.
   - `check:prep` fails when an item claims a run with no record, when the
     record exited non-zero, when the code or output shown differs from the
     record, when the label does not name the record's engine and date, and
     whenever a definition, glossary item, note or Q&A claims a run.
   - `test:prep-k8s-openshift` checks the records against the scripts on
     disk (SHA-256), re-runs the snapshot tasks byte for byte, and requires
     a passing `kubectl apply --dry-run=server` record for every YAML block.
   - Cloud (PREP11): a validation record carries `check` (the validator
     command) and backs only a `validated` claim; a run record never backs a
     validation, and a validation record never backs a run. LocalStack does
     not enforce IAM, so IAM-deny tasks run on moto; moto does not enforce
     permissions boundaries, so the boundary task (id06) is reviewed, not
     run. Azure CLI tasks say "Reviewed against Microsoft Learn (<page>,
     <date>), not executed"; AWS tasks for services LocalStack's open-source
     image lacks (ELB, Auto Scaling, RDS, Budgets…) say "Reviewed against AWS
     docs, not executed" and name why.
   - Items about a product with no cluster to run on (OpenShift) say
     "Reviewed against Red Hat docs (OCP 4.22 / OpenShift 5.0 source,
     <date>), not executed", and name the doc module.
   - AI for DevOps (PREP12): Python tasks on the practice files are re-run
     on every build (like snapshot tasks). Model runs are "Run by the
     SynfraCore team on <engine> (<date>)" from a record, and their
     after-notes treat the real answers, wrong ones included, as data.
     GPU-only and paid-API items say "Reviewed against docs, not executed:
     <pages>, read <date>". A written script with no record yet is shown as
     reviewed, not executed, with its code.
   - SOC Analyst & Blue Team (PREP13): log tasks re-run on every build.
     Sigma rules are `validated` from a sigma-cli record; the item's
     `verification.headline` replaces the default validated line with
     "Validated and converted to SPL [and KQL] (sigma-cli <version>) …, not
     run in a SIEM", and claims only the conversions in the record's
     `check`. SPL, KQL and ES|QL queries are `code-reviewed` (engine: a SIEM)
     with "Reviewed against <docs pages>, read <date>, not executed".
     Compliance items say "information, not legal advice".
   - Data Engineer (PREP14): SQL, pandas, Polars, PyArrow and node:sqlite
     tasks are `run-verified` from build records; dbt, delta-rs and
     pyiceberg from once records ("run once; times will differ"). Airflow
     DAGs are `validated` ("Parsed and imported with apache-airflow
     <version> … Never scheduled or run"). Spark code is `code-reviewed`
     ("Reviewed against Spark 4.3.0 docs (…), read <date>, not executed: no
     full Java runtime on the build machine") and says what result to
     expect from the matching DuckDB run. Kafka commands show an "Example
     output (illustrative, not from a real run)". Cloud items say "Reviewed
     against <docs pages>, read <date>, not executed".
   - Agentic & Applied AI Engineer (PREP15): retrieval, validation, eval,
     guardrail and MCP-over-stdio tasks are `run-verified` from build
     records; embedding and reranking tasks from once records ("run once;
     scores may differ slightly"). Tasks whose model replies are fixed (agent
     loops, streams, bot answers) add "Run with a scripted model, not a real
     LLM" (`SCRIPTED` in sources.ts; the gate requires it). Code that calls a
     hosted model or an agent SDK is `code-reviewed` (engine: the API, with
     a key and a bill) with "Reviewed against <docs>, read <date>, not
     executed: no paid API calls for this workbook"; it reads text blocks by
     type and sends no sampling parameters. Regulation items say
     "information, not legal advice".
   - QA & Test Automation (PREP16): node:test and pytest tasks are
     `run-verified` from build/py records; Playwright, Vitest, Selenium and
     k6 tasks from once records ("run once; times will differ"). Every label
     says "this exact file, against the downloadable practice app on
     localhost". A task that shows a planted bug keeps the failing test in
     the suite as an expected failure and says so; the output shows it.
     Cloud grids, Appium, Jest, Locust, AI test generation and the practice
     CI workflow are `code-reviewed` with "Reviewed against <docs>, read
     <date>, not executed"; the gate fails if the practice workflow ever
     appears in `.github/workflows`. Load tests stay on localhost (≤ 30 s,
     ≤ 10 virtual users) with a note never to load-test a site you don't own.
   - SRE (PREP18): node:test tasks are `run-verified` from build records;
     promtool/amtool/Alertmanager, pytest and chaos tasks from records
     re-run when the recorded versions are configured; the OpenTelemetry
     and k6 tasks from once records. Every number an answer quotes (budget
     minutes, burn rates, percentiles, retry counts, the k6 totals) is
     listed in the gate's `NUMBER_CLAIMS`/`MOCK_CLAIMS` and must appear in
     the named record's test or output. Chaos and load scripts carry a
     localhost-only guard the gate checks, and every URL in the practice
     files, downloads, records and shown code is 127.0.0.1, localhost or
     example.com. OpenShift items the Red Hat docs would not serve to an
     automated read stay `needs-verification`.
   - Senior Platform (PREP19): pytest tasks (`runs/py/`, Python 3.14.6 +
     pytest 9.2.0) and bash tasks (`runs/sh/`, GNU bash 5.2.21, GNU Awk
     5.2.1, GNU sed 4.9, GNU grep 3.11 and jq 1.8.1 on Ubuntu 24.04) are
     `run-verified` from records. The gate re-runs pytest when
     `PREP_SP_PYTHON` has the recorded versions and bash on Linux/macOS
     when bash and jq are on PATH (same engine: byte for byte; another:
     exit 0, changed output is a note); otherwise SHA-256. Python
     read-code records must show `XFAIL` for the buggy version and
     `PASSED` for the fix. **Fixture-numbers rule:** every number in the
     design section's prose is a value in `design-fixture.ts` (inputs and
     values derived from them) or a counting number 0–6 (steps, scores);
     ids such as ds07 or p95 are ignored. Developer Sandbox labs are
     `code-reviewed`: "Reviewed against <OpenShift 4.18 docs>, read
     <date>, not executed", with an "Example output".
6. **Every run-record guard passes on the `.nvmrc` Node.js version before
   push (owner rule, 2026-12-29).** CI (GitHub Actions) runs the Node.js
   major in `.nvmrc` (today 22); records may be made on a newer local
   version. Before every push that touches a run-record guard
   (`test:prep-*`), a record, or a runner, run that guard and its
   `--self-test` on the `.nvmrc` version as well as the local one, and
   paste both outputs in the report. A guard that compares re-runs across
   Node.js versions normalises only what the runtime prints differently,
   and has a self-test for each difference.
   - Why: PREP16 merged at f685f69 with records from Node.js 24, and the
     deploy failed in CI on Node.js 22: node:test prints a failing `todo`
     test with ✖ on 22 and ⚠ on 24, so `test:prep-qa-automation` reported
     build/ap09, td04 and td06 as "re-run tests or counts differ". Fixed on
     `fix/prep16-node22`: `testLines` maps a `⚠ … # …` line to `✖`
     (4 self-test cases).

## 5. Healthcare review gate

Applies to a workbook with `healthcare: true` (today: `home-health`, and
`hcc-em` in review).

1. **Banner until an expert review is recorded:** "Fictional patients. Not
   yet reviewed by a certified coder." (owner spec, Phase 2).
   - The banner holds a `{review}` placeholder; `reviewPending` is the
     sentence shown there until a review covers the page.
   - **The review record (Phase 7)** is `PrepWorkbook.reviews`:
     `{ role, credential, date, sections?, items? }`, e.g.
     `{ role: "home health coder", credential: "BCHH-C",
     date: "2027-01-15", sections: ["coding-rules"] }`.
     **No names.** The owner keeps the reviewer's name and consent
     privately, outside the repo.
   - **What changes:**
     - A page whose items are **all** covered by records shows "Reviewed
       by a BCHH-C certified home health coder on <date>." in place of
       `{review}`.
     - A page with only some items covered keeps the pending sentence.
       Each covered item shows its own "Reviewed by …" line next to its
       verification note.
     - The workbook home and print index cover every item, so they change
       only when the whole workbook is reviewed.
   - **`check:prep` fails on:**
     - any field other than those five, with a name-like field called out;
     - a missing, malformed or future date;
     - a role that isn't lower case (a name);
     - a credential that isn't an acronym;
     - an empty or unknown scope;
     - a denylisted token;
     - a healthcare banner without `{review}`, or `{review}` without
       `reviewPending`.
   - The logic is in `lib/data/prep/review.ts`; check:prep's self-test
     covers each rule and the wording.
   - No record has been added yet.
2. **Codes are machine-checked, never typed:**
   - Every code-shaped token in the text must be a FY 2027 billable code, a
     real category, or a family with a trailing dash ("Z59.1-").
   - Every chart answer-key code must be **billable**.
   - Code descriptions live only in `lib/data/prep/codeDescriptions.ts`,
     generated with `node scripts/check-prep.mjs --write-code-descriptions`.
     Never type a description by hand.
3. **One SDOH rule with the Practice EMR.** An OASIS SDOH item named next
   to a Z code must lead to `SDOH_ITEM_CODE`'s code in
   `lib/emr-practice/sdohRules.ts`.
4. **Known-trap test.** I69.352 is left dominant; I69.353 is right
   non-dominant. Chart c06 must key I69.353.
5. **Owner/clinical review edits come back as their own commit.** Examples:
   `27de20e` and `4e37078` (Phase 2 review).
   - Anything the reviewer could not confirm becomes `needs-verification`,
     not a softer wording.
   - PDGM points/thresholds and OASIS-version facts are `volatile`.
6. **Practice charts link to Practice EMR cases** (`emrCase`); they never
   copy them. Every EMR case must match exactly one chart (`check:prep`
   check 10).
7. **BCHHC exam-bank tables and the 10 BCHHC mock papers are permanently
   off-limits.** Never read, reuse or write them from a workbook.
8. **Hidden until sign-off: `status: "review"` (PREP17, 2026-12-29).** A
   workbook that needs an outside expert's sign-off before launch is built
   and published but **not listed anywhere**. One optional field,
   `status?: "review"`, on `PrepWorkbook`, `PracticeSet` and
   `LearningPath` (the only allowed value; `check:prep` fails on any other).
   - **Registries split into all vs listed:** `allPrepWorkbooks` /
     `prepWorkbooks`, `allPracticeSets` / `practiceSets`,
     `allLearningPaths` / `learningPaths`. Listed = no `status`. Pages
     build from the "all" lists (so the URL works for the reviewer); hubs,
     cards, `/interview`, the sitemap and `pathForRoadmap` read only the
     listed ones.
   - **What a review page gets:** `robots: REVIEW_ROBOTS` (noindex,
     nofollow; `lib/data/prep/visibility.ts`) on the workbook, section,
     print, mock and path pages. `prepCard()` returns nothing for it, and
     `visibleLinks()` drops links to it from listed workbooks (so the Home
     Health workbook's prepared link stays hidden).
   - **Entry points can be prepared ahead** in `entryPoints.ts`; they show
     nothing while the target is in review.
   - **The guard** (`test:prep-hcc-em` for PREP17) checks the gate on the
     source; its self-test plants a listing, a dropped status, a removed
     robots tag and a removed link filter **in memory**.
   - **Launch = delete the `status` line** in the workbook's `index.ts`,
     its mock set and its path (three one-line deletions in one commit), add
     it to `PREP_INTERVIEW_FEATURED`, record the review in `reviews`, add
     hub budgets if the hubs grow, and run predeploy. PREP17 launched
     2027-01-01 this way, with its path on a new roadmap,
     `risk-adjustment-coder` (OPS-GUIDE §9). After launch the workbook's
     guard checks the launched state instead (all three launched together,
     listed, the review record present, the cards and links shown); keep
     its review-state checks for an in-memory review copy.
   - **A review record is not a source check.** An item that stays
     `needs-verification` keeps that status and its "could not be read"
     note when a review covers it; only a read of the primary source makes
     it source-checked.
   - **check:paths:** a path in review is checked alone ("(in review)"); the
     one-path-per-roadmap rule counts only listed paths.

## 6. The checks (all in `npm run predeploy`)

| Command | What it fails on |
|---|---|
| `npm run check:prep` (+ `--self-test`) | Schema and ids; README count parity (`EXPECTED`, `EXPECTED_MOCK`); every link resolves; healthcare-only ICD-10-CM / SDOH / I69 checks; personal-data hashes; 10-word copying (prose only, not code or outputs); notes, charts and tasks well-formed; status rules (§3–4); stored outputs byte-equal to source; downloads (§8); print parts (§7); entry points (§10); mock test: count, premium label, no answer position over 40%, text passes the SDOH and denylist checks. The self-test plants each violation **in memory** and expects it caught. |
| `npm run test:prep-sql` (+ self-test) | A SQL task's SQLite version (in `node:sqlite`, on the downloadable CSVs) doesn't reproduce the stored MariaDB output; a dataset fact on the page doesn't match the data |
| `npm run test:prep-excel` (+ self-test) | `answers.json` ≠ what the downloadable `.xlsx` files give; a data-checked task or lab states a different number; a lab's VBA procedure is not verbatim in `All_VBA_Macros.bas` (UserForm Lab 12 and events Lab 14 excepted) |
| `npm run test:prep-devops` (+ self-test) | A bash or Git task's real output differs from the stored one; one-time-run code edited without a new run; YAML that does not parse; a broken Jenkinsfile structure; the "Simulated output" lab label is missing |
| `npm run test:prep-k8s-openshift` (+ self-test) | A snapshot task's output differs from its record; a kind script edited without a new run (SHA-256), or its record missing, failed, empty, or showing unexpected error text; a YAML block that does not parse or has no passing `kubectl apply --dry-run=server` record; `bash -n` fails; a recorded task not shown as run, or a run shown without a script |
| `npm run test:prep-cloud` (+ self-test) | A LocalStack/moto script edited without a new run (SHA-256), or its record missing, failed, empty, carrying a `check`, or showing unexpected error text; a Terraform/Bicep file edited without a new validation, or its record missing, failed or naming the wrong validator; `bash -n` fails; a recorded task not shown as `run-verified`/`validated`, or such a claim without a script/file |
| `npm run validate:practice` | Each mock-test set (`lib/data/practice/sets/prep-<wb>-mock.ts`): 4 options, valid `correct`, no duplicate question across all sets, explanation ≤ 80 words, no sentence over 25 words, answer-position balance ≤ 40%, domain weights when `officialDomains` is set, ICD-10-CM validity for healthcare sets, and no 10-word run shared with `public/content/**/*.md` or the interview banks |
| `npm run test:prep-hcc-em` (+ self-test) | PREP17: section and mock counts; the committed FY 2027 order-file subset (SHA-256, billable, description equals `codeDescriptions.ts`); every HCC claim against the committed CMS 2027 Midyear/Final mapping subset, and HCC labels and hierarchies against the 2024 model tables; the E/M teaching aid (all 64 MDM combinations, data and time thresholds, 99417 and G2212 units) and every chart's stored level; chart findings labels; every CPT/HCPCS number listed in `data/hcc-em/pfs2027-codes.json` with a source; the review gate (§5 rule 8), or after launch the launched state; the reviewer pack lists every item. Must pass on Node 22 (`.nvmrc`) and 24 |
| `npm run test:prep-sre` (+ self-test) | PREP18: downloads and `practice-text.ts` equal the practice files; al02/al11/ob07 show those files; build records re-run (cross-version: tests and counts); tool/pytest/chaos records re-run when the versions match, else SHA-256; once records' SHA-256; practice-file hashes; every `NUMBER_CLAIMS`/`MOCK_CLAIMS` number in its record; every URL local or example.com; chaos/k6 scripts keep their localhost guard and every chaos/load task says 127.0.0.1; e-mail only @example.com; no local path; the page claims exactly the records; 248 items. Must pass on Node 22 (`.nvmrc`) and 24 |
| `npm run test:prep-senior-platform` (+ self-test) | PREP19: the 57 downloads equal `senior-platform-data.mjs`'s `generate()`; pytest records re-run when `PREP_SP_PYTHON` matches, bash records on Linux/macOS with bash and jq, else SHA-256; read-code records show XFAIL then PASSED; every design number from `design-fixture.ts` or 0–6; the 14 labs code-reviewed, "not executed", "Example output"; e-mail only @example.com; no local path or error text; the page claims exactly the records; 196 items; 40 mock questions. Must pass on Node 22 (`.nvmrc`) and 24 |
| `check:page-weight` | Any budgeted page above its budget + 10% (§7) |
| `test:progress`, `test:dashboard-speed`, `test:dashboard-insights` | Prep ticks, the dashboard "Prep workbooks" card and the prep 7-day trend |

## 7. Page weight and print parts

Page weight is Worker CPU: every cache hit parses the page's whole HTML and
RSC. `scripts/check-page-weight.mjs` fails when a budgeted page grows past
its budget + 10%.

1. **Budget every new prep page.**
   - Add the route → prerender-stem entry to the page list in
     `check-page-weight.mjs` and its sizes to
     `scripts/perf/page-weight-budget.json`.
   - **Merge by hand: additions only.** Never overwrite or raise an
     existing budget, and never run `--write-budget` on the whole file.
   - Measure with `node scripts/check-page-weight.mjs --measure` after a
     build.
2. **Split heavy sections (practice, not enforced).**
   - Today's largest section page is 273.3 KB HTML
     (`/prep/senior-platform/coding-python`, PREP19, after splitting the 30
     Python tasks into two pages: one page was 447 KB); before it, 212.5 KB
     (`/prep/mis/sql-tasks`).
     When a section grows past that range, split it by level, as with
     `sql-tasks` / `sql-tasks-advanced` and `vba-labs` /
     `vba-labs-advanced`.
   - Item ids stay unchanged when you split: only the section moves.
   - Every prep page stays lighter than the homepage (274 KB HTML today).
3. **Print in parts.**
   - The single Home Health print page was 599 KB. It is now 4 parts of
     183–225 KB.
   - `printParts` lists the parts, and `check:prep` fails unless every
     section is in exactly one part.
   - `/prep/<wb>/print` becomes a light index of the parts (about 81 KB).
   - Print views are `noindex` and show answers and solutions open.
4. **Large data is a download, not page content.** Don't inline a dataset
   or a long log into an item.

## 8. Downloads

- Practice files live in `public/downloads/prep/<wb>/`, with a `README.md`
  in each workbook folder. Each is listed in `PrepWorkbook.downloads` as
  `{ file, bytes, use }`.
- `check:prep` fails if:
  - a listed file is missing,
  - its size ≠ `bytes`,
  - it is over 25 MiB (Cloudflare's per-asset limit),
  - an unlisted file sits in the folder,
  - it differs from the source practice file (text files compared after
    normalising line endings, binary files byte for byte),
  - a text file fails the denylist.
- `.bas` files ship **CRLF only**, because the VBA editor imports them
  that way.
- **New file extensions:** static files skip the proxy only for listed
  extensions (`proxy.ts`; `sql|bas` were added in Phase 3). Add any new
  practice-file extension there, or the file is routed through Clerk.
- **Downloads are the test data.** `test:prep-sql` and `test:prep-excel`
  read the downloadable copies, so the files, the stored outputs and the
  page can't drift apart.

## 9. Premium label (option B)

- Owner decision 2026-12-18: **label only, no gating.** Everything stays
  free and public.
- The label is `PremiumBadge` (`components/question-bank/PremiumBadge.tsx`). It
  shows on:
  - the workbook home's mock-test card and downloads block
    (`app/prep/[workbook]/page.tsx`),
  - the print view (`components/prep/PrepPrintView.tsx`),
  - the mock-test set itself (`premiumLabel: true`; `check:prep` fails
    without it).
- Never add a sign-in wall, paywall or `hasActivePremiumAccess` check to a
  workbook without a new owner decision.

## 10. Entry points and progress

- **Routes:**
  - `/prep` (the hub), `/prep/<wb>` (home), `/prep/<wb>/<section>`.
  - `/prep/<wb>/print` and `/prep/<wb>/print/<part>`.
  - All static. `/prep` is in `PUBLIC_STATIC_PREFIXES` (`proxy.ts`), so no
    route under it may call `auth()`, `headers()` or `cookies()`
    (`check:static-no-auth`).
- **The `/prep` hub (Phase 7).** It stays static; the cards render at
  build time. In the browser it adds three things:
  - **Continue where you left off:** the last section opened in this
    browser (`synfra_prep_last`, written by each section page; kept
    outside the `synfra_progress_` prefix so it is never synced), or else
    the workbook with the most ticks.
  - **Filters**, kept in the URL query: domain, role, level and time to
    finish.
  - **% ticked** per card, counted from the existing tick keys. A
    signed-in learner's account ticks are already in localStorage via
    ProgressSync.

  No fetch, no new query, no new table.
- **Hub fields on every workbook:**
  - `domains` (from `PREP_DOMAINS`: Tech, Data, Healthcare, Business),
  - `roles` (job titles),
  - `level` (the level to start at, from `PREP_LEVELS`).

  `check:prep` fails without them.
- **Estimated hours** (`lib/data/prep/catalog.ts`):
  - Minutes per item by type: Q&A 4, glossary group 6, note 6, practice
    chart 20, practice task 15.
  - Plus 1.5 minutes per mock-test question.
  - Rounded to the nearest half hour.
  - Buckets: under 10, 10–20 and over 20 hours.
  - Today: Home Health about 14 h, MIS about 21 h, Excel & VBA about
    13 h.
  - This is a first estimate. Change it only in `catalog.ts`, with a
    reason; `test:progress` pins it.
- **Last updated:** the newest git date of the workbook's data files
  (`lib/content/source-dates.ts`, regenerated on every production build).
  Local builds fall back to the newest checked date.
- **Automatic once the workbook is registered in `lib/data/prep/index.ts`:**
  - the `/prep` hub card and filter options,
  - the `/interview` strip: 3 workbooks in `PREP_INTERVIEW_FEATURED`
    order (owner-curated, `lib/data/prep/entryPoints.ts`, topped up from
    registry order) plus "See all N workbooks →",
  - the Navbar Interview menu,
  - the sitemap,
  - the dashboard "Prep workbooks" card and next-step rules (mock test
    after ticks, weakest section),
  - the progress API's accepted ids (`withPrepItems`).
- **By hand: `PREP_ENTRY_LINKS` in `lib/data/prep/entryPoints.ts`.** It
  maps site pages (roadmaps, academy technology pages) to the workbook
  their `PrepCallout` card links to, or to a list of workbooks (one card
  each, in order; `/roadmaps/platform-engineer` shows DevOps and
  Kubernetes & OpenShift).
  - `check:prep` fails if a page doesn't resolve, a slug isn't a
    workbook, a list is empty or repeats a workbook, or a workbook has
    no entry point.
  - Healthcare: each `/emr-practice/<case>` page links to its practice
    chart, from the chart's `emrCase`.
- **Progress:** ticks reuse the existing system unchanged.
  - Pseudo-academy `prep`: `lesson_progress` and `recent_activity`, plus
    localStorage when signed out, synced at sign-in.
  - No table, migration or new kind.
  - Mock-test results are ordinary `practice_results` rows.

## 11. Adding the next workbook: step by step

Each phase follows the same loop: build, report, the owner reviews, then
the next phase. Work on a feature branch, run `npm run predeploy` before
every push, merge `--ff-only` only when the owner says so, and leave the
deploy to the owner.

1. **Source.** Put the finished guide in
   `docs/source-material/prep-workbooks/<wb>/` (`build/`, `reference.html`,
   `practice-files/`). Its README states:
   - item counts,
   - how each part was verified, with tool versions and dates,
   - that the data is fictional.
2. **Personal data.** Ask the owner for any new denylist words. Hash them
   outside the repo (`--hash-file`) and add only the hashes.
3. **Discovery report (no code).**
   - Inventory every section and item against the README counts.
   - List what already exists to reuse: labs, practice sets, EMR,
     roadmaps, academy pages.
   - State what can run in CI and what can't.
   - Note any decision the owner must make. Stop for approval.
4. **Register the skeleton.**
   - `lib/data/prep/<wb>/index.ts`, plus one file per section.
   - Add it to `prepWorkbooks`.
   - Fill the slug, title, summary, tagline (under 100 characters),
     banner, color, links, and `healthcare` if it applies.
   - Fill the hub fields: `domains`, `roles`, `level`.
   - Healthcare: put `{review}` in the banner and set `reviewPending`.
   - Decide whether the workbook belongs in `PREP_INTERVIEW_FEATURED`.
   - Add `EXPECTED` / `EXPECTED_MOCK` from the README in `check-prep.mjs`.
5. **Convert the content** item by item, in the §2 order. Give each item a
   permanent id and an honest status. Mark changing facts `volatile` with
   a date. Cite sources.
6. **Runnable content.**
   - Copy real-run outputs byte for byte and add them to `RESULT_COPIES`.
   - Add an SQLite version (or `same` / `none`) to each SQL task.
   - Add the new numbers to a `test:prep-*` gate that recomputes them
     from the downloads.
   - If the code can't run here, use `not-executed`, `data-checked` or
     `code-reviewed`, and generalise the UI label if the vendor isn't
     Microsoft.
7. **Downloads.**
   - Put the files in `public/downloads/prep/<wb>/` with a README, and
     list them in `downloads` with exact `bytes`.
   - `.bas` files must be CRLF.
   - Add any new extension to `proxy.ts`.
8. **Mock test.**
   - Create `lib/data/practice/sets/prep-<wb>-mock.ts` with original
     questions and `premiumLabel: true`, and list it in
     `lib/data/practice/index.ts`.
   - Set `mockTest`.
   - Regenerate the dashboard titles: `npm run generate:dashboard-titles`.
     `test:dashboard-insights` fails until you do.
9. **Healthcare only:**
   - Generate code descriptions (`--write-code-descriptions`).
   - Check SDOH against `sdohRules.ts`.
   - Link charts to EMR cases.
   - Keep the "not yet reviewed by a certified coder" banner.
   - Add any new known-trap test.
10. **Print parts.** Group the sections into parts so that every section is
    in exactly one part.
11. **Page weight.**
    - Build, then `--measure`.
    - Split any section or part that is too heavy.
    - Add budgets for the new pages only (§7).
12. **Entry points.** Add `PREP_ENTRY_LINKS` entries for the matching
    roadmaps and academy technology pages. The `/interview` cards, navbar,
    sitemap and dashboard update by themselves.
13. **Checks.**
    - `check:prep`, `test:prep-sql`, `test:prep-excel`,
      `validate:practice`, and the full `npm run predeploy`.
    - Add a `--self-test` mutation for every new rule you add to a gate.
14. **UX check.**
    - Every page at 390 px and 1280 px, dark and light.
    - No horizontal scroll, no console errors.
    - Specific titles and meta descriptions per page.
15. **Report and stop.** The report includes:
    - a count table vs the README,
    - needs-verification counts,
    - screenshots,
    - what was flagged, fixed and deferred.

    The owner reviews, merges and deploys. After the deploy, run the
    post-deploy checklist in `CLAUDE.md`, plus `/prep/<wb>` and one
    section page.

## 12. Open items

- **Expert review record:** built in Phase 7 (§5.1). No record has been
  added yet. The cloud workbook has an empty slot prepared in
  `lib/data/prep/cloud/index.ts` (role founder, credential AZ-104, items
  `AZURE_ITEMS`, 42 ids); the owner fills the date. The owner adds one when a reviewer has agreed, keeping the
  name and consent outside the repo.
- **PREP17 `hcc-em` is in review (hidden).** It launches after a BCHH-C
  coder signs off on `docs/review/PREP17-coder-review.md`; the CMS 2027
  files are in and the HCC claims are checked (2026-12-29). 16 items still
  need verification; see §5 rule 8 for the launch steps.
- **Not built yet:** the template folder (`docs/prep-workbook-template/`)
  and the candidate-domains list (both in the original Phase 6 spec).
- **No CI re-run of the MIS Python tasks** (Phase 0 decision): pandas
  output is trusted from the source run and checked only by the
  byte-for-byte copy check.
