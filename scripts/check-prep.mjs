// Prep Workbooks gate (Phase 1, 2026-12-18). Run with: npm run check:prep
//                                         self-test: npm run check:prep -- --self-test
//
// Fails on any of:
//   1. Schema: slugs/ids (lowercase kebab, unique per workbook, never
//      "print"), item type has a renderer (ITEM_TYPES), level, tags,
//      non-empty text, https sources, verification status/date, an item
//      marked volatile that only says "author-reviewed", a section whose
//      data file isn't lib/data/prep/<workbook>/<section>.ts (the sitemap
//      reads its date from there).
//   2. Parity: item/term counts per section match the source README's
//      "Item counts" (EXPECTED below) — a conversion that drops or adds an
//      item fails.
//   3. Links: every workbook link resolves (scripts/lib/route-resolver.mjs).
//   4. ICD-10-CM: every code-shaped token is a FY 2027 billable code, a real
//      category, or a family written with a trailing dash ("Z59.1-").
//   5. SDOH: one rule with EMR v3. Any OASIS SDOH item named next to a Z
//      code must lead to SDOH_ITEM_CODE's code (lib/emr-practice/sdohRules.ts),
//      and the home-health "SDOH items" doubt must name exactly its items.
//   6. Personal data: no word or word pair whose SHA-256 is in
//      scripts/prep/pii-denylist.json (hashes only; the readable list
//      stays outside the repo). Reports item + field, never the value.
//   7. Copying: no 10-word run shared with public/content/**/*.md or the
//      interview banks (same rule as validate:practice).
//   8. Notes and charts (Phase 2): a note has blocks, every table row has as
//      many cells as columns; a chart has an excerpt, task, findings,
//      scoring and a Practice EMR case that exists. Internal markdown links
//      ("](/…)") resolve.
//   9. Chart codes: every answer-key code is a FY 2027 BILLABLE code, and
//      lib/data/prep/codeDescriptions.ts holds exactly the chart + SDOH-table
//      codes with their FY 2027 descriptions, word for word (regenerate with
//      --write-code-descriptions; never type a description by hand).
//  10. Trap test (Phase 2 spec): I69.352 is LEFT dominant, I69.353 RIGHT
//      non-dominant, and chart c06 (left-handed patient) keys I69.353.
//  11. Mock test: the workbook's mockTest set exists in practiceSets, has
//      the README count (EXPECTED_MOCK), carries the premium label, no answer
//      position over 40%, and its question/answer/explanation text passes
//      the SDOH and personal-data checks.
//  12. Phase 3 (MIS, 2026-12-19):
//      - Checks 4, 5 and 10 (ICD-10-CM, SDOH, I69 trap) run only on workbooks
//        marked `healthcare` (MIS ids like S01/P14 look like ICD categories).
//      - Tasks: a question, solution code, and a stored output (well-formed
//        result sets or text) or an expected result; code blocks need a label
//        and code. A section with `sqlite` in EXPECTED needs every task's
//        SQLite version (code, same, or why none); `ids` pins its exact ids.
//      - "run-verified" only on a task with a stored output, or on a non-task
//        item whose method names an outside run ("Run by … on … (date): …",
//        e.g. the tech lead's pandas 3.0.5 checks); "not-executed"
//        needs a cited source (the Microsoft docs it was written from).
//      - Stored run outputs (lib/data/prep/<wb>/*-results.json) are byte for
//        byte the source workbook's build/*_results.json (RESULT_COPIES).
//      - Phase 4: "data-checked" only on a task with an expected result
//        (test:prep-excel recomputes the value); any item showing VBA code
//        is "code-reviewed" (or needs-verification) and vice versa.
//      - Phase 9: "code-reviewed" code that isn't VBA names its engine
//        (verification.engine), shows code, cites a source, stores no output.
//      - Downloads: .bas files ship CRLF-only; text downloads equal the source
//        after normalising line endings, binary ones byte for byte.
//      - Downloads: every listed file exists under public/downloads/prep/<wb>/,
//        its size matches `bytes`, it is under 25 MiB (Cloudflare's per-asset
//        limit), it equals the source practice file where one exists, no
//        unlisted file sits in the folder, and every text file passes the
//        personal-data denylist.
//      - Print parts: every section is in exactly one part.
//      Copying (7) skips code and stored output: SQL/M/DAX/pandas idioms are
//      shared by design; prose is still checked.
//  13. Hub + expert review (Phase 7): every workbook has domains (from
//      PREP_DOMAINS), at least one role and a PREP_LEVELS level. A review
//      record holds ONLY role, credential, date, sections, items — any other
//      field fails (a name-like one is called out), as does a missing,
//      malformed or future date, a role that isn't lower case (a name), a
//      credential that isn't an acronym, an empty or unknown scope, or a
//      denylisted token. Healthcare workbooks need the {review} banner
//      placeholder + reviewPending. PREP_INTERVIEW_FEATURED slugs exist.
//  10. Entry points (Phase 5): every workbook has a plain one-line tagline
//      (< 100 chars); every page in lib/data/prep/entryPoints.ts resolves and
//      names a real workbook; every workbook has at least one entry point;
//      every Practice EMR case matches exactly one practice chart.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";
import { loadIcd10Data, DOTTED_CODE_RE, BARE_CATEGORY_RE } from "./lib/icd10-check.mjs";
import { createResolver } from "./lib/route-resolver.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-check-prep-"));
  const out = join(dir, "mod.cjs");
  try {
    const r = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(out, r.outputFiles[0].contents);
    return require(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Source README "Item counts" (docs/source-material/prep-workbooks/README.md).
// Every section in EXPECTED must exist, and every section must be in it.
// README "pages" (1-hour plan, workflow, OASIS page, POC page, SDOH section,
// company-round table, 2-week plan) are split into reading notes; their
// counts pin that split so a conversion can't silently drop a part.
// `prefixed`: how many item ids are that prefix + 2 digits (the 15 rules
// sit beside the query-format note).
export const EXPECTED = {
  "home-health": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 9 },
    glossary: { items: 6, terms: 55 },
    workflow: { items: 2 }, // 8-step table + metrics
    oasis: { items: 6 }, // what/version, time points, sections, E2 changes, PDGM, golden rules
    "plan-of-care": { items: 4 }, // 484.60 contents, locators 10–22, dates, finding format
    "coding-rules": { items: 16, prefixed: { prefix: "r", count: 15 } }, // 15 rules + query format
    sdoh: { items: 4 }, // ladder + memory line, 4 steps, item → code table, mistakes
    "oasis-items": { items: 10 },
    "practice-charts": { items: 10 },
    "oasis-pdgm-questions": { items: 22 },
    "hr-round": { items: 9 }, // owner decision 2026-12-18 (README says 8; the source has 9)
    "interview-questions": { items: 22 },
    "company-round": { items: 2 }, // company table + short-forms table (Phase 2 spec)
    "study-plan": { items: 2 },
  },
  // Phase 3, from the MIS source README: 27 SQL tasks (S01–S26 + S11b, in two sections),
  // 24 SQL Q&A, 5 PQ labs, 13 PQ Q&A, 22 PBI Q&A, 14 Python tasks, 15 Python
  // Q&A, 12 senior scenarios, 4-week plan. Reading-note splits pinned as above.
  mis: {
    "start-here": { items: 3 }, // how to use, dataset, practice files
    "sql-basics": { items: 3 }, // what is tested, execution order, MySQL vs SQL Server
    // 27 SQL tasks, split S01–S13 (+ S11b) / S14–S26 as the source's study plan does.
    "sql-tasks": { items: 14, sqlite: true, ids: ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s11b", "s12", "s13"] },
    "sql-tasks-advanced": { items: 13, sqlite: true, ids: Array.from({ length: 13 }, (_, i) => `s${i + 14}`) },
    "sql-questions": { items: 24 },
    "power-query": { items: 4 }, // what, M code, folding, merge kinds
    "power-query-labs": { items: 5 },
    "power-query-questions": { items: 13 },
    "power-bi": { items: 8 }, // what, lab model, date table, 4 measure sets, 2026 features
    "power-bi-questions": { items: 22 },
    "python-basics": { items: 2 }, // what (pandas 3), SQL → pandas table
    "python-tasks": { items: 14 },
    "python-questions": { items: 15 },
    "senior-round": { items: 3 }, // how, KPI table, tell me about yourself
    "senior-scenarios": { items: 12 },
    "study-plan": { items: 4 },
  },
  // Phase 4, from the Excel & VBA source README: 15 Excel tasks, macro-recorder
  // lesson + 8 basics, 16 labs (incl. UserForm L12 and events L14, split
  // Labs 1–8 / 9–16 as the source's study plan does), 28 Q&A, 10 scenarios,
  // 3-week plan. Spec extras pinned: Excel-first intro + shortcuts + version
  // note; setup page (Developer tab, file types, macro security, editor, import).
  "excel-vba": {
    "excel-first": { items: 3 },
    "excel-tasks": { items: 15, ids: Array.from({ length: 15 }, (_, i) => `e${String(i + 1).padStart(2, "0")}`) },
    setup: { items: 5 },
    "vba-basics": { items: 9, ids: ["r01", "v01", "v02", "v03", "v04", "v05", "v06", "v07", "v08"] },
    "vba-labs": { items: 8, ids: Array.from({ length: 8 }, (_, i) => `l0${i + 1}`) },
    "vba-labs-advanced": { items: 8, ids: ["l09", "l10", "l11", "l12", "l13", "l14", "l15", "l16"] },
    "interview-questions": { items: 28 },
    scenarios: { items: 10 },
    "study-plan": { items: 3 },
  },
  // Phase 9, from the approved outline (docs/tasks, 15 sections incl. the mock).
  devops: {
    "one-hour-plan": { items: 1 },
    doubts: { items: 10, prefixed: { prefix: "w", count: 10 } },
    "linux-tasks": { items: 20, prefixed: { prefix: "l", count: 20 } },
    "shell-tasks": { items: 10, prefixed: { prefix: "b", count: 10 } },
    git: { items: 10, prefixed: { prefix: "g", count: 10 } },
    docker: { items: 15, prefixed: { prefix: "d", count: 15 } },
    kubernetes: { items: 20, prefixed: { prefix: "k", count: 20 } },
    cicd: { items: 10, ids: ["j01", "j02", "j03", "j04", "j05", "j06", "a01", "a02", "a03", "a04"] },
    terraform: { items: 10, prefixed: { prefix: "t", count: 10 } },
    gitops: { items: 8, prefixed: { prefix: "o", count: 8 } },
    monitoring: { items: 10, prefixed: { prefix: "m", count: 10 } },
    troubleshooting: { items: 15, prefixed: { prefix: "x", count: 15 } },
    "interview-questions": { items: 40, prefixed: { prefix: "q", count: 40 } },
    "hr-round": { items: 10, prefixed: { prefix: "h", count: 10 } },
    "study-plan": { items: 3 },
  },
  // Phase 10, from the task file (docs/tasks, 16 sections incl. the mock).
  "k8s-openshift": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    "core-objects": { items: 15, prefixed: { prefix: "c", count: 15 } },
    scheduling: { items: 12, prefixed: { prefix: "s", count: 12 } },
    networking: { items: 12, prefixed: { prefix: "n", count: 12 } },
    storage: { items: 8, prefixed: { prefix: "v", count: 8 } },
    security: { items: 12, prefixed: { prefix: "x", count: 12 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    "cluster-ops": { items: 8, prefixed: { prefix: "o", count: 8 } },
    "openshift-essentials": { items: 15, prefixed: { prefix: "e", count: 15 } },
    "openshift-ops": { items: 10, prefixed: { prefix: "p", count: 10 } },
    "helm-gitops": { items: 8, prefixed: { prefix: "g", count: 8 } },
    scenarios: { items: 12, prefixed: { prefix: "sc", count: 12 } },
    "interview-questions": { items: 35, prefixed: { prefix: "i", count: 35 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 3 },
  },
  // PREP11, from the task file (docs/tasks, 16 sections incl. the mock).
  cloud: {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    fundamentals: { items: 8, prefixed: { prefix: "f", count: 8 } },
    identity: { items: 14, prefixed: { prefix: "id", count: 14 } },
    networking: { items: 16, prefixed: { prefix: "n", count: 16 } },
    compute: { items: 12, prefixed: { prefix: "c", count: 12 } },
    storage: { items: 12, prefixed: { prefix: "s", count: 12 } },
    serverless: { items: 10, prefixed: { prefix: "sv", count: 10 } },
    iac: { items: 10, prefixed: { prefix: "ic", count: 10 } },
    security: { items: 12, prefixed: { prefix: "g", count: 12 } },
    cost: { items: 8, prefixed: { prefix: "co", count: 8 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    architecture: { items: 8, prefixed: { prefix: "ar", count: 8 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 3 },
  },
  // PREP12, from the approved outline (17 sections + the mock).
  "ai-devops": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    foundations: { items: 8, prefixed: { prefix: "f", count: 8 } },
    serving: { items: 14, prefixed: { prefix: "sm", count: 14 } },
    gpu: { items: 12, prefixed: { prefix: "gp", count: 12 } },
    pipelines: { items: 12, prefixed: { prefix: "pl", count: 12 } },
    llmops: { items: 14, prefixed: { prefix: "lo", count: 14 } },
    observability: { items: 12, prefixed: { prefix: "ob", count: 12 } },
    aiops: { items: 12, prefixed: { prefix: "ai", count: 12 } },
    "agents-cicd": { items: 10, prefixed: { prefix: "ag", count: 10 } },
    "security-governance": { items: 12, prefixed: { prefix: "sg", count: 12 } },
    "cost-capacity": { items: 8, prefixed: { prefix: "cc", count: 8 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    architecture: { items: 8, prefixed: { prefix: "ar", count: 8 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 3 },
  },
  // PREP13, from the task file (16 sections + the mock).
  soc: {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    foundations: { items: 10, prefixed: { prefix: "f", count: 10 } },
    logs: { items: 16, prefixed: { prefix: "l", count: 16 } },
    siem: { items: 16, prefixed: { prefix: "sq", count: 16 } },
    triage: { items: 12, prefixed: { prefix: "tr", count: 12 } },
    "incident-response": { items: 14, prefixed: { prefix: "ir", count: 14 } },
    "endpoint-network": { items: 12, prefixed: { prefix: "en", count: 12 } },
    phishing: { items: 10, prefixed: { prefix: "pe", count: 10 } },
    "cloud-monitoring": { items: 12, prefixed: { prefix: "cm", count: 12 } },
    "threat-intel": { items: 8, prefixed: { prefix: "ti", count: 8 } },
    compliance: { items: 8, prefixed: { prefix: "co", count: 8 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 3 },
  },
  // PREP14, from the task file (17 sections + the mock).
  "data-engineer": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    foundations: { items: 12, prefixed: { prefix: "f", count: 12 } },
    sql: { items: 20, prefixed: { prefix: "sq", count: 20 } },
    python: { items: 12, prefixed: { prefix: "py", count: 12 } },
    spark: { items: 16, prefixed: { prefix: "sp", count: 16 } },
    orchestration: { items: 12, prefixed: { prefix: "or", count: 12 } },
    dbt: { items: 12, prefixed: { prefix: "db", count: 12 } },
    "table-formats": { items: 10, prefixed: { prefix: "tf", count: 10 } },
    streaming: { items: 12, prefixed: { prefix: "st", count: 12 } },
    "data-quality": { items: 10, prefixed: { prefix: "dq", count: 10 } },
    "cloud-platforms": { items: 12, prefixed: { prefix: "cp", count: 12 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "system-design": { items: 5, prefixed: { prefix: "sd", count: 5 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 4 },
  },
  // PREP15, from the task file (17 sections + the mock).
  "ai-engineer": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    foundations: { items: 14, prefixed: { prefix: "f", count: 14 } },
    prompting: { items: 12, prefixed: { prefix: "pc", count: 12 } },
    rag: { items: 18, prefixed: { prefix: "rg", count: 18 } },
    agents: { items: 16, prefixed: { prefix: "ag", count: 16 } },
    mcp: { items: 12, prefixed: { prefix: "mc", count: 12 } },
    frameworks: { items: 10, prefixed: { prefix: "fw", count: 10 } },
    evaluation: { items: 14, prefixed: { prefix: "ev", count: 14 } },
    guardrails: { items: 14, prefixed: { prefix: "gr", count: 14 } },
    "cost-latency": { items: 10, prefixed: { prefix: "cl", count: 10 } },
    shipping: { items: 10, prefixed: { prefix: "sh", count: 10 } },
    troubleshooting: { items: 15, prefixed: { prefix: "t", count: 15 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "system-design": { items: 5, prefixed: { prefix: "sd", count: 5 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 4 },
  },
  // PREP16, from the task file's table (20 sections + the mock; the task file's
  // "about 185 items" is superseded by its own per-section table, 221 items).
  // PREP17, from the task file (docs/tasks, 15 sections incl. the mock).
  "hcc-em": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    "icd10-risk": { items: 16, prefixed: { prefix: "d", count: 16 } },
    "ra-basics": { items: 16, prefixed: { prefix: "r", count: 16 } },
    "v28-py2027": { items: 12, prefixed: { prefix: "v", count: 12 } },
    documentation: { items: 16, prefixed: { prefix: "m", count: 16 } },
    audits: { items: 12, prefixed: { prefix: "a", count: 12 } },
    "em-foundations": { items: 16, prefixed: { prefix: "e", count: 16 } },
    "em-practice": { items: 16, prefixed: { prefix: "x", count: 16 } },
    charts: { items: 8, prefixed: { prefix: "c", count: 8 } }, // c01–c08
    "charts-2": { items: 7, prefixed: { prefix: "c", count: 7 } }, // c09–c15 (split for page weight)
    "tools-ai": { items: 8, prefixed: { prefix: "t", count: 8 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "coding-tests": { items: 4, prefixed: { prefix: "ct", count: 4 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 4 },
  },
  "qa-automation": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    foundations: { items: 14, prefixed: { prefix: "fd", count: 14 } },
    "test-design": { items: 14, prefixed: { prefix: "td", count: 14 } },
    playwright: { items: 22, prefixed: { prefix: "pw", count: 22 } },
    selenium: { items: 10, prefixed: { prefix: "se", count: 10 } },
    "api-testing": { items: 18, prefixed: { prefix: "ap", count: 18 } },
    "unit-tests": { items: 8, prefixed: { prefix: "ut", count: 8 } },
    "test-data": { items: 10, prefixed: { prefix: "dt", count: 10 } },
    "ci-gates": { items: 12, prefixed: { prefix: "ci", count: 12 } },
    "flaky-tests": { items: 10, prefixed: { prefix: "fl", count: 10 } },
    performance: { items: 10, prefixed: { prefix: "pf", count: 10 } },
    "accessibility-visual": { items: 8, prefixed: { prefix: "ax", count: 8 } },
    mobile: { items: 5, prefixed: { prefix: "mb", count: 5 } },
    "ai-in-testing": { items: 8, prefixed: { prefix: "ai", count: 8 } },
    troubleshooting: { items: 12, prefixed: { prefix: "t", count: 12 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "framework-design": { items: 4, prefixed: { prefix: "fw", count: 4 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 4 },
  },
  sre: {
    "one-hour-plan": { items: 1 },
    doubts: { items: 8, prefixed: { prefix: "w", count: 8 } },
    "slis-slos": { items: 16, prefixed: { prefix: "sl", count: 16 } },
    "error-budgets": { items: 12, prefixed: { prefix: "eb", count: 12 } },
    alerting: { items: 16, prefixed: { prefix: "al", count: 16 } },
    observability: { items: 16, prefixed: { prefix: "ob", count: 16 } },
    "incident-response": { items: 14, prefixed: { prefix: "ir", count: 14 } },
    postmortems: { items: 10, prefixed: { prefix: "pm", count: 10 } },
    debugging: { items: 20, prefixed: { prefix: "db", count: 20 } },
    "reliability-design": { items: 18, prefixed: { prefix: "rd", count: 18 } },
    capacity: { items: 12, prefixed: { prefix: "cp", count: 12 } },
    "toil-automation": { items: 12, prefixed: { prefix: "ta", count: 12 } },
    chaos: { items: 8, prefixed: { prefix: "ch", count: 8 } },
    "k8s-reliability": { items: 12, prefixed: { prefix: "kr", count: 12 } },
    "ai-in-sre": { items: 6, prefixed: { prefix: "ai", count: 6 } },
    "coding-round": { items: 15, prefixed: { prefix: "cr", count: 15 } },
    "interview-questions": { items: 35, prefixed: { prefix: "q", count: 35 } },
    "system-design": { items: 5, prefixed: { prefix: "sd", count: 5 } },
    "hr-round": { items: 8, prefixed: { prefix: "h", count: 8 } },
    "study-plan": { items: 4 },
  },
  // PREP19 (2027-01-02): the task table (about 230 items plus two mocks).
  "senior-platform": {
    "one-hour-plan": { items: 1 },
    doubts: { items: 10, prefixed: { prefix: "w", count: 10 } },
    "senior-loop": { items: 10, prefixed: { prefix: "lp", count: 10 } },
    "how-to-speak": { items: 12, prefixed: { prefix: "sp", count: 12 } },
    "coding-python": { items: 15, ids: Array.from({ length: 15 }, (_, i) => `py${String(i + 1).padStart(2, "0")}`) },
    "coding-python-advanced": { items: 15, ids: Array.from({ length: 15 }, (_, i) => `py${String(i + 16).padStart(2, "0")}`) },
    "coding-bash": { items: 15, prefixed: { prefix: "sh", count: 15 } },
    "read-code": { items: 10, prefixed: { prefix: "rc", count: 10 } },
    design: { items: 30, prefixed: { prefix: "ds", count: 30 } },
    resume: { items: 20, prefixed: { prefix: "rs", count: 20 } },
    "openshift-labs": { items: 15, prefixed: { prefix: "ol", count: 15 } },
    "cloud-mapping": { items: 8, prefixed: { prefix: "cm", count: 8 } },
    "ai-ops": { items: 8, prefixed: { prefix: "ai", count: 8 } },
    behavioural: { items: 12, prefixed: { prefix: "bh", count: 12 } },
    "job-search": { items: 8, prefixed: { prefix: "js", count: 8 } },
    "full-loop": { items: 1, ids: ["fl01"] },
    "six-week-plan": { items: 6 },
  },
};
/** Phase 10 (owner rule, 2026-12-22): workbooks whose runs are stored as RUN
 * RECORDS { sha, command, output, exit, engine, date } (written by
 * scripts/prep/k8s-openshift-runs.mjs). In these workbooks an item may claim
 * a run ("run-verified", or "Run by …" in its method) only when a record for
 * its id exists, exited 0, matches the code and output shown, and the label
 * names the record's engine and date. Definitions, glossary items, notes and
 * Q&A are never marked as run. */
export const RUN_RECORDS = {
  "k8s-openshift": ["lib/data/prep/k8s-openshift/runs/kind-records.json", "lib/data/prep/k8s-openshift/runs/build-records.json"],
  // PREP11: LocalStack + moto run records, and Terraform/Bicep validation
  // records (those carry `check`, the validator command, and back only a
  // "validated" claim, never a run).
  cloud: ["lib/data/prep/cloud/runs/localstack-records.json", "lib/data/prep/cloud/runs/moto-records.json", "lib/data/prep/cloud/runs/iac-records.json"],
  // PREP12: every-build Python records, plus once-run Ollama, MLflow and kind records.
  "ai-devops": ["lib/data/prep/ai-devops/runs/build-records.json", "lib/data/prep/ai-devops/runs/ollama-records.json", "lib/data/prep/ai-devops/runs/mlflow-records.json", "lib/data/prep/ai-devops/runs/kind-records.json"],
  // PREP13: every-build log-task records, and Sigma validation records (with
  // `check`: validated and converted, never run in a SIEM).
  soc: ["lib/data/prep/soc/runs/build-records.json", "lib/data/prep/soc/runs/sigma-records.json"],
  // PREP14: every-build DuckDB/pandas/Polars/PyArrow/node:sqlite records,
  // once-run dbt, delta-rs and pyiceberg records, and Airflow parse-and-import
  // records (with `check`: validated, never run).
  "data-engineer": ["lib/data/prep/data-engineer/runs/build-records.json", "lib/data/prep/data-engineer/runs/once-records.json", "lib/data/prep/data-engineer/runs/airflow-records.json"],
  // PREP15: every-build retrieval/validation/eval/MCP-over-stdio records, and
  // once-run local embedding and reranking records.
  "ai-engineer": ["lib/data/prep/ai-engineer/runs/build-records.json", "lib/data/prep/ai-engineer/runs/once-records.json"],
  // PREP16: every-build node:test records, pytest records (re-run when the
  // versions match), and once-run Playwright/Vitest/Selenium/k6 records.
  "qa-automation": ["lib/data/prep/qa-automation/runs/build-records.json", "lib/data/prep/qa-automation/runs/py-records.json", "lib/data/prep/qa-automation/runs/once-records.json"],
  // PREP18: every-build node:test records, promtool/amtool/Alertmanager, pytest
  // and chaos records (re-run when the versions match), once-run OTel and k6.
  sre: ["lib/data/prep/sre/runs/build-records.json", "lib/data/prep/sre/runs/tool-records.json", "lib/data/prep/sre/runs/py-records.json", "lib/data/prep/sre/runs/chaos-records.json", "lib/data/prep/sre/runs/once-records.json"],
  // PREP19: pytest records (re-run when the versions match) and bash records made on Linux (re-run on Linux).
  "senior-platform": ["lib/data/prep/senior-platform/runs/py-records.json", "lib/data/prep/senior-platform/runs/sh-records.json"],
};
/** Pure: problems with run claims in one workbook against its records. */
export function runRecordProblems(w, records) {
  const out = [];
  for (const s of w.sections) for (const item of s.items) {
    const I = `${w.slug}/${s.slug}#${item.id}`, v = item.verification ?? {};
    const runClaim = v.status === "run-verified" || /\bRun by\b/.test(v.method ?? "");
    const valClaim = v.status === "validated" || /\bValidated by\b/.test(v.method ?? "");
    if (!runClaim && !valClaim) continue;
    const what = valClaim && !runClaim ? "validation" : "run";
    if (item.type !== "task") { out.push(`${I}: a ${item.type} item claims a ${what}; definitions, glossary items and concepts are never marked as run`); continue; }
    const r = records[item.id];
    if (!r) { out.push(`${I}: claims a ${what} with no stored run record`); continue; }
    if (r.exit !== 0) out.push(`${I}: its run record exited ${r.exit}`);
    if (runClaim && v.status !== "run-verified") out.push(`${I}: says "Run by" but is "${v.status}"`);
    if (valClaim && v.status !== "validated") out.push(`${I}: says "Validated by" but is "${v.status}"`);
    // PREP11: a validation record (it has `check`) never backs a run, and a run record never backs a validation.
    if (runClaim && r.check) out.push(`${I}: claims a run but its record is a syntax/schema validation (nothing was executed)`);
    if (valClaim && !runClaim && !r.check) out.push(`${I}: claims a validation but its record names no validator command`);
    if (sha256(item.solution?.[0]?.code ?? "") !== r.sha || item.solution?.[0]?.code !== r.command) out.push(`${I}: the code shown is not the code in its run record`);
    if (item.output?.text !== r.output) out.push(`${I}: the output shown is not the output in its run record`);
    const dated = (m) => m.includes(r.engine) && (m.includes(`(${r.date})`) || m.includes(` on ${r.date}`));
    if (/\bRun by\b/.test(v.method ?? "") && !dated(v.method)) out.push(`${I}: the "Run by" label does not name its record's engine and date`);
    if (/\bValidated by\b/.test(v.method ?? "") && !(dated(v.method) && r.check && v.method.includes(r.check))) out.push(`${I}: the "Validated by" label does not name its record's engine, date and check`);
    if (valClaim && !/\bValidated by\b/.test(v.method ?? "")) out.push(`${I}: is "validated" but its method does not say "Validated by …"`);
  }
  return out;
}

/** Stored run outputs, copied byte for byte from the source workbook. */
export const RESULT_COPIES = [
  ["lib/data/prep/mis/sql-results.json", "docs/source-material/prep-workbooks/mis/build/sql_results.json"],
  ["lib/data/prep/mis/py-results.json", "docs/source-material/prep-workbooks/mis/build/py_results.json"],
  ["lib/data/prep/excel-vba/answers.json", "docs/source-material/prep-workbooks/excel-vba/build/answers.json"],
];
const MAX_ASSET_BYTES = 25 * 1024 * 1024; // Cloudflare static asset limit
const TEXT_DOWNLOAD_RE = /\.(csv|sql|md|txt|bas|sh|log|json|jsonl|py|mjs|ts|yml)$/i;
/** Mock-test question counts (README: 40 MCQ). */
export const EXPECTED_MOCK = { "home-health": 40, mis: 40, "excel-vba": 30, devops: 40, "k8s-openshift": 40, cloud: 40, "ai-devops": 40, soc: 40, "data-engineer": 40, "ai-engineer": 40, "qa-automation": 40, "hcc-em": 40, sre: 40, "senior-platform": 40 };
const INTERNAL_LINK_RE = /\]\((\/[^)\s]*)\)/g;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const RESERVED_SECTION_SLUGS = new Set(["print"]);
const SDOH_ITEM_RE = /\b[A-Z]\d{4}\b/g;
const SDOH_CODE_RE = /\bZ(?:5[5-9]|6[0-5])\.[A-Z0-9]{1,4}\b/g;

/** Every text field of an item, as [field, text]. */
export function itemTexts(item) {
  const out = [["title", item.title]];
  if (item.type === "qa") out.push(["answer", item.answer]);
  if (item.type === "glossary") item.terms.forEach((t, i) => out.push([`terms[${i}]`, `${t.term} ${t.meaning}`]));
  if (item.type === "note") {
    (item.body ?? []).forEach((b, i) => {
      blockTexts(b, `body[${i}]`, out);
    });
  }
  if (item.type === "task") {
    out.push(["task", item.task ?? ""]);
    if (item.tryIn) out.push(["tryIn", item.tryIn]);
    (item.hints ?? []).forEach((x, i) => out.push([`hints[${i}]`, x]));
    (item.steps ?? []).forEach((x, i) => out.push([`steps[${i}]`, x]));
    (item.solution ?? []).forEach((c, i) => out.push([`solution[${i}].code`, `${c.label}\n${c.code}`]));
    (item.output?.sets ?? []).forEach((st, i) => out.push([`output.sets[${i}].code`, [st.cols.join(" | "), ...st.rows.map((r) => r.join(" | "))].join("\n")]));
    if (item.output?.text) out.push(["output.text.code", item.output.text]);
    if (item.expected) out.push(["expected", item.expected]);
    (item.after ?? []).forEach((b, i) => blockTexts(b, `after[${i}]`, out));
    if (item.sqlite && "code" in item.sqlite) out.push(["sqlite.code", item.sqlite.code]);
    if (item.sqlite && "none" in item.sqlite) out.push(["sqlite.none", item.sqlite.none]);
  }
  if (item.type === "chart") {
    (item.chart ?? []).forEach((l, i) => out.push([`chart[${i}]`, l]));
    out.push(["task", item.task ?? ""]);
    (item.codes ?? []).forEach((c, i) => out.push([`codes[${i}]`, `${c.position} ${c.code ?? ""} ${c.why}`]));
    (item.findings ?? []).forEach((x, i) => out.push([`findings[${i}]`, x]));
    out.push(["scoring", item.scoring ?? ""]);
  }
  if (item.whyItMatters) out.push(["whyItMatters", item.whyItMatters]);
  if (item.mistake) out.push(["mistake", `${item.mistake.mistake} ${item.mistake.fix}`]);
  return out;
}

/** Text of one block. Code fields end in ".code" (copying check skips them). */
function blockTexts(b, at, out) {
  if (b && "md" in b) out.push([at, b.md]);
  else if (b && "table" in b) {
    out.push([`${at}.columns`, b.table.columns.join(" | ")]);
    b.table.rows.forEach((r, j) => out.push([`${at}.rows[${j}]`, r.join(" | ")]));
  } else if (b && "code" in b) out.push([`${at}.code`, `${b.code.label}\n${b.code.code}`]);
}

const isCodeField = (field) => field.endsWith(".code");

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/** Any word or word pair of `text` in the denylist? `memo` caches hashes. */
function hasDenied(text, denyHashes, memo = new Map()) {
  const h = (x) => { let v = memo.get(x); if (v === undefined) { v = denyHashes.has(sha256(x)); memo.set(x, v); } return v; };
  const ws = words(text);
  for (let i = 0; i < ws.length; i++) if (h(ws[i]) || (i + 1 < ws.length && h(`${ws[i]} ${ws[i + 1]}`))) return true;
  return false;
}

function words(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
}

function checkCode(c, I, p) {
  if (!c?.label?.trim() || !c?.lang?.trim() || !c?.code?.trim()) p(I, "a code block needs a label, lang and code");
}

function checkBlock(b, I, p) {
  if (b && "md" in b) { if (!b.md?.trim()) p(I, "an empty markdown block"); }
  else if (b && "table" in b) {
    if (!b.table.columns?.length || !b.table.rows?.length) p(I, "a table needs columns and rows");
    for (const r of b.table.rows ?? []) if (r.length !== b.table.columns.length) p(I, `a table row has ${r.length} cells for ${b.table.columns.length} columns`);
  } else if (b && "code" in b) checkCode(b.code, I, p);
  else p(I, "a block is not { md }, { table } or { code }");
}

/** Pure: problems for these workbooks. `ctx` carries the reference data. */
export function checkWorkbooks(workbooks, ctx) {
  const { types, levels, statuses, icd, sdohItemCode, denyHashes, resolves, fileExists, ngramToFile, expected, expectedMock, codeDescriptions, emrCaseIds, practiceSets, resultCopies, readDownload } = ctx;
  const problems = [];
  const p = (where, msg) => problems.push(`${where}: ${msg}`);
  const memo = new Map(); // denylist hash cache for this run
  const wbSlugs = new Set();

  for (const w of workbooks) {
    const W = `workbook ${w.slug}`;
    if (!SLUG_RE.test(w.slug)) p(W, "slug is not lowercase kebab");
    if (wbSlugs.has(w.slug)) p(W, "duplicate workbook slug");
    wbSlugs.add(w.slug);
    for (const k of ["title", "summary", "tagline", "banner", "color"]) if (!w[k]?.trim()) p(W, `${k} is empty`);
    // Phase 5: the entry-point card line is one short plain sentence.
    if (w.tagline && (w.tagline.length > 100 || /[*_`[\]#\n]/.test(w.tagline))) p(W, "tagline must be plain text under 100 characters");
    // Phase 7: hub filter fields and expert review records.
    if (!Array.isArray(w.domains) || w.domains.length === 0 || w.domains.some((d) => !ctx.prepDomains.includes(d))) p(W, `domains must be a non-empty list from ${ctx.prepDomains.join(", ")}`);
    if (!Array.isArray(w.roles) || w.roles.length === 0 || w.roles.some((r) => typeof r !== "string" || !r.trim())) p(W, "roles must be a non-empty list of job roles");
    if (!ctx.prepLevels.includes(w.level)) p(W, `level must be one of ${ctx.prepLevels.join(", ")}`);
    for (const x of ctx.reviewProblems(w, ctx.today)) p(W, x.replace(`${w.slug}: `, ""));
    (w.reviews ?? []).forEach((r, n) => { if (hasDenied(`${r.role ?? ""} ${r.credential ?? ""}`, denyHashes, memo)) p(W, `review #${n + 1}: contains a denylisted personal-data token (value not printed)`); });
    for (const l of w.links) if (!resolves(l.href)) p(W, `link "${l.href}" does not resolve to a real page`);

    const ids = new Set(), secSlugs = new Set();
    for (const s of w.sections) {
      const S = `${w.slug}/${s.slug}`;
      if (!SLUG_RE.test(s.slug) || RESERVED_SECTION_SLUGS.has(s.slug)) p(S, "section slug is not allowed");
      if (secSlugs.has(s.slug)) p(S, "duplicate section slug");
      secSlugs.add(s.slug);
      if (!s.title?.trim() || !s.intro?.trim()) p(S, "title or intro is empty");
      if (!fileExists(`lib/data/prep/${w.slug}/${s.slug}.ts`)) p(S, `data file lib/data/prep/${w.slug}/${s.slug}.ts not found`);
      if (s.items.length === 0) p(S, "has no items");

      const exp = expected[w.slug]?.[s.slug];
      if (!exp) p(S, "no expected count in check-prep EXPECTED (add it from the source README)");
      else {
        if (s.items.length !== exp.items) p(S, `${s.items.length} items, README says ${exp.items}`);
        if (exp.prefixed) {
          const re = new RegExp("^" + exp.prefixed.prefix + "\\d{2}$");
          const n = s.items.filter((i) => re.test(i.id)).length;
          if (n !== exp.prefixed.count) p(S, `${n} "${exp.prefixed.prefix}NN" items, README says ${exp.prefixed.count}`);
        }
        if (exp.ids) {
          const got = s.items.map((i) => i.id).join(",");
          if (got !== exp.ids.join(",")) p(S, `item ids are [${got}], README order is [${exp.ids.join(",")}]`);
        }
        if (exp.sqlite) for (const i of s.items) if (i.type === "task" && !i.sqlite) p(`${S}#${i.id}`, "SQL task has no SQLite version (give code, { same: true } or { none: why })");
        if (exp.terms !== undefined) {
          const terms = s.items.reduce((n, i) => n + (i.type === "glossary" ? i.terms.length : 0), 0);
          if (terms !== exp.terms) p(S, `${terms} terms, README says ${exp.terms}`);
        }
      }

      for (const item of s.items) {
        const I = `${S}#${item.id}`;
        if (!SLUG_RE.test(item.id)) p(I, "id is not lowercase kebab");
        if (ids.has(item.id)) p(I, "duplicate item id in workbook");
        ids.add(item.id);
        if (!types.includes(item.type)) p(I, `type "${item.type}" has no renderer`);
        if (!levels.includes(item.level)) p(I, `level "${item.level}" is not one of ${levels.join("/")}`);
        if (!Array.isArray(item.tags)) p(I, "tags must be an array");
        if (!item.title?.trim()) p(I, "title is empty");
        if (item.type === "qa" && !item.answer?.trim()) p(I, "answer is empty");
        if (item.type === "glossary") {
          if (!item.terms?.length) p(I, "glossary has no terms");
          for (const t of item.terms ?? []) if (!t.term?.trim() || !t.meaning?.trim()) p(I, "a term or meaning is empty");
        }
        // 8. Notes and charts.
        if (item.type === "note") {
          if (!item.body?.length) p(I, "note has no blocks");
          for (const b of item.body ?? []) {
            checkBlock(b, I, p);
          }
        }
        // 12. Tasks.
        if (item.type === "task") {
          if (!item.task?.trim()) p(I, "task has no question");
          if (!item.solution?.length && !item.steps?.length) p(I, "task has no solution code or click path");
          for (const c of item.solution ?? []) checkCode(c, I, p);
          if (!item.output && !item.expected?.trim()) p(I, "task needs a stored output or an expected result");
          if (item.output) {
            if (!item.output.label?.trim()) p(I, "output needs a label");
            if (!item.output.sets?.length && !item.output.text?.trim()) p(I, "output needs result sets or text");
            for (const st of item.output.sets ?? []) {
              if (!st.cols?.length) p(I, "a result set has no columns");
              for (const r of st.rows ?? []) if (r.length !== st.cols.length) p(I, `a result row has ${r.length} cells for ${st.cols.length} columns`);
              if (!(st.total >= (st.rows ?? []).length)) p(I, "a result set's total is less than its rows");
            }
          }
          for (const b of item.after ?? []) checkBlock(b, I, p);
          if (item.steps && item.steps.some((x) => !x?.trim())) p(I, "an empty step");
          if (item.hints && (!item.hints.length || item.hints.some((x) => !x?.trim()))) p(I, "hints must be a non-empty list of non-empty hints");
          if (item.sqlite && !("same" in item.sqlite ? item.sqlite.same === true : "code" in item.sqlite ? item.sqlite.code?.trim() : item.sqlite.none?.trim())) p(I, "sqlite must be { code }, { same: true } or { none: why }");
        }
        if (item.type === "chart") {
          if (!item.chart?.length || !item.task?.trim() || !item.findings?.length || !item.scoring?.trim()) p(I, "chart needs an excerpt, task, findings and scoring");
          // PREP17: the Practice EMR is home health only, so only Home Health charts must link a case; a link given anywhere must exist.
          if ((w.slug === "home-health" || item.emrCase) && (!item.emrCase?.id || !emrCaseIds.has(item.emrCase.id))) p(I, `Practice EMR case "${item.emrCase?.id}" does not exist`);
          // 9. Answer-key codes: billable, with a description from the code list.
          for (const c of item.codes ?? []) {
            if (!c.position?.trim() || !c.why?.trim()) p(I, "a code row needs a position and a reason");
            if (c.code === null) continue;
            if (!icd.billableCodes.has(c.code)) p(I, `answer-key code "${c.code}" is not a FY 2027 billable code`);
            else if (codeDescriptions[c.code] !== icd.billableDescriptions.get(c.code)) p(I, `codeDescriptions.ts has no FY 2027 description for ${c.code} (run check:prep -- --write-code-descriptions)`);
          }
        }
        for (const src of item.sources ?? []) if (!src.label?.trim() || !/^https:\/\//.test(src.url)) p(I, "a source needs a label and an https url");
        const v = item.verification;
        if (!v || !statuses.includes(v.status)) p(I, "verification.status is missing or unknown");
        else {
          if (!DATE_RE.test(v.checkedOn ?? "")) p(I, "verification.checkedOn must be YYYY-MM-DD");
          if (!v.method?.trim()) p(I, "verification.method is empty");
          if (item.volatile && v.status === "author-reviewed") p(I, "a volatile item must be source-checked or marked needs-verification");
          if (v.status === "source-checked" && (item.sources ?? []).length === 0) p(I, "source-checked but no source cited");
          if (v.status === "not-executed" && (item.sources ?? []).length === 0) p(I, "not-executed but no source cited (the docs it was written from)");
          // Phase 4: data-checked = an Excel task's expected value recomputed by
          // test:prep-excel; code-reviewed = VBA shown as code, not executed.
          if (v.status === "data-checked" && !(item.type === "task" && item.expected?.trim())) p(I, "data-checked but there is no expected result to check");
          // Phase 9: code-reviewed also covers code for another engine
          // (Jenkins, a GitHub repository, Argo CD): it must name that engine,
          // show the code, cite a source and never claim a run.
          if (v.status === "code-reviewed" && !hasVbaCode(item) && !v.engine) p(I, "code-reviewed but the item shows no VBA code and names no engine");
          if (v.engine !== undefined) {
            if (v.status !== "code-reviewed" || hasVbaCode(item)) p(I, "verification.engine is only for code-reviewed code that isn't VBA");
            if (!v.engine.trim()) p(I, "verification.engine is empty");
            if (!(item.type === "task" && item.solution?.some((c) => c.code?.trim()))) p(I, "names an engine but shows no code");
            if (item.output) p(I, "reviewed, not executed, but it stores an output");
            if ((item.sources ?? []).length === 0) p(I, "reviewed code for another engine needs a cited source");
          }
          if (hasVbaCode(item) && !["code-reviewed", "needs-verification"].includes(v.status)) p(I, `shows VBA code but is "${v.status}" (VBA is never executed here: use code-reviewed)`);
          if (v.status === "run-verified" && !(item.type === "task" && item.output) && !(item.type !== "task" && /^Run by .+ on .+\(\d{4}-\d\d-\d\d\): \S/.test(v.method ?? ""))) p(I, "run-verified but there is no stored output (or, for a non-task item, a method that names the run: \"Run by … on … (YYYY-MM-DD): …\")");
        }
        if (item.volatile && !DATE_RE.test(item.volatile.lastChecked ?? "")) p(I, "volatile.lastChecked must be YYYY-MM-DD");

        for (const [field, text] of itemTexts(item)) {
          const F = `${I} ${field}`;
          // 4. ICD-10-CM (healthcare workbooks only)
          if (w.healthcare) for (const m of text.matchAll(DOTTED_CODE_RE)) {
            const dashed = text[m.index + m[0].length] === "-";
            const ok = icd.billableCodes.has(m[0]) || (dashed && (icd.billablePrefixes.has(m[0]) || icd.icd10Categories.has(m[0])));
            if (!ok) p(F, `"${m[0]}" is not a FY 2027 billable code${dashed ? " or code family" : " (write a family with a trailing dash)"}`);
          }
          if (w.healthcare) for (const m of text.matchAll(BARE_CATEGORY_RE)) {
            if (!icd.icd10Categories.has(m[0])) p(F, `"${m[0]}" is not a FY 2027 ICD-10-CM category`);
          }
          // 5. SDOH: an item next to a Z55–Z65 code, in one sentence.
          if (w.healthcare) for (const sentence of text.split(/(?<=[.;!?])\s+|\n+/)) {
            const items = [...new Set([...sentence.matchAll(SDOH_ITEM_RE)].map((m) => m[0]).filter((x) => x in sdohItemCode))];
            const codes = [...new Set([...sentence.matchAll(SDOH_CODE_RE)].map((m) => m[0]))];
            if (items.length === 1 && codes.length > 0 && !codes.includes(sdohItemCode[items[0]])) {
              p(F, `${items[0]} is paired with ${codes.join(", ")}; sdohRules.ts says ${sdohItemCode[items[0]]}`);
            }
          }
          // 6. Personal data (hashes only; never print the value).
          const ws = words(text);
          if (hasDenied(text, denyHashes, memo)) p(F, "contains a denylisted personal-data token (see scripts/prep/pii-denylist.json; value not printed)");
          // 8b. Internal links resolve.
          for (const m of text.matchAll(INTERNAL_LINK_RE)) {
            if (!resolves(m[1].split("#")[0])) p(F, `link "${m[1]}" does not resolve to a real page`);
          }
          // 7. Copying (prose only: code and stored output are skipped).
          if (!isCodeField(field)) for (let i = 0; i + 10 <= ws.length; i++) {
            const gram = ws.slice(i, i + 10).join(" ");
            if (ngramToFile.has(gram)) { p(F, `shares a 10-word run with ${ngramToFile.get(gram)}`); break; }
          }
        }
      }
    }

    // 12. Downloads (public/downloads/prep/<wb>/).
    const listed = new Set();
    for (const d of w.downloads ?? []) {
      const D = `${W} download ${d.file}`;
      listed.add(d.file);
      if (!d.file || d.file.includes("..") || d.file.startsWith("/")) { p(D, "file must be a relative path inside the folder"); continue; }
      if (!d.use?.trim()) p(D, "use is empty");
      const info = readDownload(w.slug, d.file);
      if (!info) { p(D, `not found under public/downloads/prep/${w.slug}/`); continue; }
      if (info.bytes !== d.bytes) p(D, `is ${info.bytes} bytes, downloads says ${d.bytes}`);
      if (info.bytes > MAX_ASSET_BYTES) p(D, `is over the 25 MiB per-asset limit (${info.bytes} bytes)`);
      if (info.sourceSame === false) p(D, "differs from the source practice file (docs/source-material/prep-workbooks/<wb>/practice-files/)");
      if (CRLF_DOWNLOAD_RE.test(d.file) && !isCrlfOnly(info.text())) p(D, "must have CRLF line endings only (the VBA editor's Import File expects them; see .gitattributes)");
      if (TEXT_DOWNLOAD_RE.test(d.file) && hasDenied(info.text(), denyHashes, memo)) p(D, "contains a denylisted personal-data token (value not printed)");
    }
    if (w.downloads) for (const f of readDownload(w.slug, null) ?? []) if (!listed.has(f)) p(`${W} download ${f}`, "is in the folder but not listed in downloads");
    // 12. Print parts: every section in exactly one part.
    if (w.printParts) {
      const seen = new Map();
      for (const part of w.printParts) {
        if (!SLUG_RE.test(part.slug) || !part.title?.trim()) p(`${W} print part ${part.slug}`, "needs a kebab slug and a title");
        for (const sec of part.sections) {
          if (!w.sections.some((x) => x.slug === sec)) p(`${W} print part ${part.slug}`, `section "${sec}" does not exist`);
          seen.set(sec, (seen.get(sec) ?? 0) + 1);
        }
      }
      for (const sec of w.sections) if (seen.get(sec.slug) !== 1) p(`${W} print parts`, `section "${sec.slug}" is in ${seen.get(sec.slug) ?? 0} parts (must be exactly 1)`);
    }

    // 5b. The home-health SDOH doubt names exactly the SDOH items of EMR v3.
    if (w.slug === "home-health") {
      const db = w.sections.find((s) => s.slug === "doubts")?.items.find((i) => i.tags.includes("sdoh") && i.type === "qa");
      if (!db) p(W, "no SDOH doubt found");
      else {
        const named = new Set([...db.answer.matchAll(SDOH_ITEM_RE)].map((m) => m[0]));
        const want = Object.keys(sdohItemCode);
        if (named.size !== want.length || !want.every((k) => named.has(k))) p(`${W}#${db.id}`, `names ${[...named].sort().join(", ")}; sdohRules.ts has ${want.sort().join(", ")}`);
      }
    }
  }
  // 12. Stored run outputs = the source workbook's files, byte for byte.
  for (const r of resultCopies) if (!r.same) p(r.file, `differs from ${r.source} (stored outputs are never edited by hand)`);
  for (const slug of Object.keys(expected)) if (!wbSlugs.has(slug)) p(`workbook ${slug}`, "in EXPECTED but not registered");
  for (const w of workbooks) {
    for (const sec of Object.keys(expected[w.slug] ?? {})) if (!w.sections.some((s) => s.slug === sec)) p(`${w.slug}/${sec}`, "in EXPECTED but the section is missing");
  }

  // 9b. codeDescriptions.ts = exactly the codes used, with FY 2027 descriptions.
  const used = codesNeedingDescriptions(workbooks, sdohItemCode);
  for (const code of used) if (codeDescriptions[code] !== icd.billableDescriptions.get(code)) p("codeDescriptions.ts", `${code}: description missing or not the FY 2027 text (run check:prep -- --write-code-descriptions)`);
  for (const code of Object.keys(codeDescriptions)) if (!used.has(code)) p("codeDescriptions.ts", `${code} is not used by any chart or the SDOH table (regenerate)`);

  // 10. Trap test: I69.352 left dominant, I69.353 right non-dominant; c06 keys I69.353.
  const d352 = icd.billableDescriptions.get("I69.352") ?? "", d353 = icd.billableDescriptions.get("I69.353") ?? "";
  if (!/left dominant/i.test(d352) || !/right non-dominant/i.test(d353)) p("trap test", "I69.352 must be LEFT dominant and I69.353 RIGHT non-dominant in the FY 2027 list");
  const c06 = workbooks.find((w) => w.slug === "home-health")?.sections.flatMap((s) => s.items).find((i) => i.id === "c06");
  if (c06 && c06.codes?.[0]?.code !== "I69.353") p("trap test", `c06 (left-handed patient, right hemiparesis) must key I69.353 first, not ${c06.codes?.[0]?.code}`);

  // 11. Mock tests.
  for (const w of workbooks) {
    const want = expectedMock[w.slug];
    if (!w.mockTest) { if (want) p(`workbook ${w.slug}`, "README has a mock test but mockTest is not set"); continue; }
    const set = practiceSets.get(w.mockTest.setSlug);
    const M = `mock ${w.mockTest.setSlug}`;
    if (!set) { p(M, "is not in practiceSets (lib/data/practice/index.ts)"); continue; }
    if (want !== undefined && set.questions.length !== want) p(M, `${set.questions.length} questions, README says ${want}`);
    if (!set.premiumLabel) p(M, "must carry the premium label (premium option B)");
    const pos = [0, 0, 0, 0];
    for (const q of set.questions) pos[q.correct]++;
    pos.forEach((n, i) => { if (n / set.questions.length > 0.4) p(M, `option ${i} is correct for ${n}/${set.questions.length} questions (over 40%)`); });
    for (const q of set.questions) {
      const text = `${q.question} ${q.options[q.correct]}. ${q.explanation}`;
      if (w.healthcare) for (const sentence of text.split(/(?<=[.;!?])\s+|\n+/)) {
        const items = [...new Set([...sentence.matchAll(SDOH_ITEM_RE)].map((m) => m[0]).filter((x) => x in sdohItemCode))];
        const codes = [...new Set([...sentence.matchAll(SDOH_CODE_RE)].map((m) => m[0]))];
        if (items.length === 1 && codes.length > 0 && !codes.includes(sdohItemCode[items[0]])) p(`${M} ${q.id}`, `${items[0]} is paired with ${codes.join(", ")}; sdohRules.ts says ${sdohItemCode[items[0]]}`);
      }
      if (hasDenied(`${q.question} ${q.options.join(" ")} ${q.explanation}`, denyHashes, memo)) p(`${M} ${q.id}`, "contains a denylisted personal-data token (value not printed)");
    }
  }
  // Phase 10: run claims need a stored run record (RUN_RECORDS).
  for (const w of workbooks) if (ctx.runRecords?.[w.slug]) problems.push(...runRecordProblems(w, ctx.runRecords[w.slug]));
  return problems;
}

/** True when an item shows VBA code (a task's solution or a note's code block). */
export function hasVbaCode(item) {
  const blocks = item.type === "task" ? item.solution ?? [] : item.type === "note" ? (item.body ?? []).filter((b) => "code" in b).map((b) => b.code) : [];
  return blocks.some((c) => c?.lang === "vba");
}

/** Every code that needs a description: chart answer keys + the SDOH table. */
export function codesNeedingDescriptions(workbooks, sdohItemCode) {
  const out = new Set(Object.values(sdohItemCode));
  for (const w of workbooks) for (const s of w.sections) for (const i of s.items) {
    if (i.type === "chart") for (const c of i.codes ?? []) if (c.code) out.add(c.code);
  }
  return out;
}

function walkMd(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkMd(p, out);
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

function walkFiles(dir, base = dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, base, out);
    else out.push(p.slice(base.length + 1).replace(/\\/g, "/"));
  }
  return out;
}

/** A practice file's facts, or (file null) every file in the folder. */
const eolLf = (buf) => buf.toString("utf8").replace(/\r\n/g, "\n");
/** VBA modules must ship CRLF-only (the VBA editor's Import File expects it). */
export const CRLF_DOWNLOAD_RE = /\.bas$/i;
export const isCrlfOnly = (text) => !/(^|[^\r])\n/.test(text) && !/\r(?!\n)/.test(text);

function readDownload(wb, file) {
  const dir = join(ROOT, "public/downloads/prep", wb);
  if (file === null) return existsSync(dir) ? walkFiles(dir) : [];
  const abs = join(dir, ...file.split("/"));
  if (!existsSync(abs)) return null;
  const buf = readFileSync(abs);
  const src = join(ROOT, "docs/source-material/prep-workbooks", wb, "practice-files", ...file.split("/"));
  // Text files compare after normalising line endings: a download may ship
  // with different endings than the source (All_VBA_Macros.bas ships CRLF,
  // which the VBA editor's Import File expects; the source is LF).
  const same = (a, b) => (TEXT_DOWNLOAD_RE.test(file) ? eolLf(a) === eolLf(b) : a.equals(b));
  return { bytes: buf.length, sourceSame: existsSync(src) ? same(readFileSync(src), buf) : undefined, text: () => buf.toString("utf8") };
}

function buildContext() {
  const types = loadModule(join(ROOT, "lib/data/prep/types.ts"));
  const { SDOH_ITEM_CODE } = loadModule(join(ROOT, "lib/emr-practice/sdohRules.ts"));
  const { CODE_DESCRIPTIONS } = loadModule(join(ROOT, "lib/data/prep/codeDescriptions.ts"));
  const { emrCases } = loadModule(join(ROOT, "lib/data/emr/index.ts"));
  const { allPracticeSets: practiceSets } = loadModule(join(ROOT, "lib/data/practice/index.ts"));
  const deny = JSON.parse(readFileSync(join(ROOT, "scripts/prep/pii-denylist.json"), "utf8"));
  if (!Array.isArray(deny.sha256) || deny.sha256.some((h) => !/^[0-9a-f]{64}$/.test(h))) throw new Error("pii-denylist.json: sha256 must be an array of 64-char hex hashes");

  const ngramToFile = new Map();
  const corpus = [
    ...walkMd(join(ROOT, "public/content")),
    ...readdirSync(join(ROOT, "lib/data/interview-bank")).filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts").map((f) => join(ROOT, "lib/data/interview-bank", f)),
  ];
  for (const f of corpus) {
    const w = words(readFileSync(f, "utf8"));
    for (let i = 0; i + 10 <= w.length; i++) {
      const gram = w.slice(i, i + 10).join(" ");
      if (!ngramToFile.has(gram)) ngramToFile.set(gram, f.slice(ROOT.length + 1).replace(/\\/g, "/"));
    }
  }
  return {
    types: [...types.ITEM_TYPES], levels: [...types.LEVELS], statuses: [...types.VERIFICATION_STATUSES],
    icd: loadIcd10Data(ROOT), sdohItemCode: SDOH_ITEM_CODE, denyHashes: new Set(deny.sha256),
    resolves: createResolver(ROOT), fileExists: (rel) => existsSync(join(ROOT, rel)), ngramToFile, expected: EXPECTED,
    expectedMock: EXPECTED_MOCK, codeDescriptions: CODE_DESCRIPTIONS, emrCaseIds: new Set(emrCases.map((c) => c.id)),
    practiceSets: new Map(practiceSets.map((x) => [x.slug, x])),
    resultCopies: RESULT_COPIES.map(([file, source]) => ({ file, source, same: existsSync(join(ROOT, file)) && existsSync(join(ROOT, source)) && readFileSync(join(ROOT, file)).equals(readFileSync(join(ROOT, source))) })),
    readDownload,
    runRecords: Object.fromEntries(Object.entries(RUN_RECORDS).map(([wb, files]) => [wb, Object.assign({}, ...files.map((f) => (existsSync(join(ROOT, f)) ? JSON.parse(readFileSync(join(ROOT, f), "utf8")) : {})))])),
  };
}

/** Pure (Phase 5): the links into the workbooks from outside /prep
 * (lib/data/prep/entryPoints.ts) and the Practice EMR ↔ chart pairing. */
export function checkEntryPoints(entryLinks, workbooks, { resolves, emrCaseIds }, featured = []) {
  const problems = [];
  const slugs = new Set(workbooks.map((w) => w.slug));
  // Phase 7: the /interview strip's curated order.
  for (const slug of featured) if (!slugs.has(slug)) problems.push(`featured: PREP_INTERVIEW_FEATURED names unknown workbook "${slug}"`);
  if (new Set(featured).size !== featured.length) problems.push("featured: PREP_INTERVIEW_FEATURED has a duplicate slug");
  // PREP17: a workbook in expert review is listed nowhere: not featured, and its status is "review" or absent.
  const inReview = new Set(workbooks.filter((w) => w.status).map((w) => w.slug));
  for (const w of workbooks) if (w.status !== undefined && w.status !== "review") problems.push(`review gate: workbook "${w.slug}" has unknown status "${w.status}" (only "review")`);
  for (const slug of featured) if (inReview.has(slug)) problems.push(`review gate: workbook "${slug}" is in review but listed in PREP_INTERVIEW_FEATURED`);
  // (A listed workbook may carry a prepared link to a review page: the
  // workbook page drops it through visibleLinks; test:prep-hcc-em checks that.)
  // PREP13 (owner, 2026-12-25): /interview shows every workbook, so every listed workbook must be featured.
  if (featured.length) for (const slug of slugs) if (!inReview.has(slug) && !featured.includes(slug)) problems.push(`featured: workbook "${slug}" is missing from PREP_INTERVIEW_FEATURED (/interview shows every workbook)`);
  const linked = new Set();
  for (const [path, value] of Object.entries(entryLinks)) {
    if (!resolves(path)) problems.push(`entry link: page "${path}" does not resolve to a real page`);
    const list = Array.isArray(value) ? value : [value];
    if (!list.length) problems.push(`entry link: "${path}" lists no workbook`);
    if (new Set(list).size !== list.length) problems.push(`entry link: "${path}" lists a workbook twice`);
    for (const slug of list) {
      linked.add(slug);
      if (!slugs.has(slug)) problems.push(`entry link: "${path}" points at unknown workbook "${slug}"`);
    }
  }
  for (const slug of slugs) if (!linked.has(slug)) problems.push(`entry link: workbook "${slug}" has no entry point outside /prep`);
  // Every Practice EMR case page links to exactly one practice chart.
  const charts = workbooks.flatMap((w) => w.sections.flatMap((s) => s.items)).filter((i) => i.type === "chart" && i.emrCase);
  for (const id of emrCaseIds) {
    const n = charts.filter((c) => c.emrCase.id === id).length;
    if (n !== 1) problems.push(`entry link: Practice EMR ${id} matches ${n} practice charts (needs exactly 1)`);
  }
  return problems;
}

// PREP17 launch follow-up (2027-01-01): every workbook page and section page
// carries a "Suggest a correction" link to /contact?page=<path>, /contact reads
// only a plain site path from it, and no rendered workbook text says "general
// review" (that wording is an internal note in OPS-GUIDE §9 only).
const CORRECTION_SRCS = { workbook: "app/prep/[workbook]/page.tsx", section: "app/prep/[workbook]/[section]/page.tsx", contact: "app/contact/page.tsx" };
function correctionProblems(srcs, correctionPath, workbooks) {
  const out = [];
  if (!/<SuggestCorrection path=\{`\/prep\/\$\{w\.slug\}`\} \/>/.test(srcs.workbook)) out.push("correction link: workbook page has no <SuggestCorrection path={`/prep/${w.slug}`} />");
  if (!/<SuggestCorrection path=\{`\/prep\/\$\{w\.slug\}\/\$\{s\.slug\}`\} \/>/.test(srcs.section)) out.push("correction link: section page has no <SuggestCorrection path={`/prep/${w.slug}/${s.slug}`} />");
  if (!srcs.contact.includes("<CorrectionRequest />")) out.push("correction link: /contact does not render <CorrectionRequest />");
  const ok = ["?page=%2Fprep%2Fhcc-em%2Fdoubts", "?page=/prep/home-health"];
  const bad = ["", "?page=", "?page=javascript%3Aalert", "?page=%2F%2Fexample.com", "?page=https%3A%2F%2Fexample.com", "?page=%2Fprep%3Fx%3D1", "?page=%2Fprep%2F%3Cb%3E", "?page=%2F" + "a".repeat(300)];
  for (const q of ok) if (!correctionPath(q)) out.push(`correction link: /contact rejects a real path (${q})`);
  for (const q of bad) if (correctionPath(q) !== null) out.push(`correction link: /contact accepts an unsafe value (${q.slice(0, 40)})`);
  for (const w of workbooks) if (/general review/i.test(JSON.stringify(w))) out.push(`wording: workbook "${w.slug}" shows "general review" (internal note only)`);
  return out;
}

function selfTest(workbooks, ctx, entryLinks) {
  let fail = 0;
  const clone = () => JSON.parse(JSON.stringify(workbooks));
  const expectHit = (name, mutate, needle) => {
    const wb = clone(); mutate(wb);
    const probs = checkWorkbooks(wb, ctx);
    if (!probs.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); }
  };
  const hh = (wb) => wb.find((w) => w.slug === "home-health");
  const first = (wb, sec) => hh(wb).sections.find((s) => s.slug === sec).items[0];

  if (checkWorkbooks(clone(), ctx).length) { fail++; console.log("  FAIL: real data is not clean"); }
  expectHit("non-billable full code", (wb) => { first(wb, "doubts").answer += " Code Z59.86 here."; }, "Z59.86");
  expectHit("dash family accepted, bad family caught", (wb) => { first(wb, "doubts").answer += " See Z59.1- and U99.9-."; }, "U99.9");
  expectHit("unknown category", (wb) => { first(wb, "doubts").answer += " Range Z55 to U98."; }, "\"U98\"");
  expectHit("SDOH item with the wrong code", (wb) => { first(wb, "doubts").answer += " D0700 leads to Z60.2 here."; }, "sdohRules.ts says Z60.4");
  expectHit("SDOH doubt missing an item", (wb) => {
    const db = hh(wb).sections.flatMap((s) => s.items).find((i) => i.tags.includes("sdoh"));
    db.answer = db.answer.replace(/A1255/g, "the transport item");
  }, "sdohRules.ts has");
  const sec = (wb, slug) => hh(wb).sections.find((s) => s.slug === slug);
  expectHit("count drift vs README", (wb) => { sec(wb, "doubts").items.pop(); }, "README says 9");
  expectHit("term drift vs README", (wb) => { first(wb, "glossary").terms.pop(); }, "README says 55");
  expectHit("duplicate id", (wb) => { const s = sec(wb, "doubts"); s.items[1].id = s.items[0].id; }, "duplicate item id");
  expectHit("reserved section slug", (wb) => { hh(wb).sections[0].slug = "print"; }, "section slug is not allowed");
  expectHit("type without renderer", (wb) => { first(wb, "doubts").type = "practice-chart"; }, "has no renderer");
  expectHit("volatile but only author-reviewed", (wb) => { const i = first(wb, "doubts"); i.volatile = { lastChecked: "2026-12-18" }; i.verification.status = "author-reviewed"; }, "volatile item");
  expectHit("source-checked without a source", (wb) => { const i = first(wb, "doubts"); i.sources = []; i.verification.status = "source-checked"; }, "no source cited");
  expectHit("broken link", (wb) => { hh(wb).links.push({ label: "x", href: "/academies/healthcare/no-such-tech" }); }, "does not resolve");
  // Phase 2: notes, charts, codes, mock test.
  const item = (wb, id) => hh(wb).sections.flatMap((s) => s.items).find((i) => i.id === id);
  expectHit("broken markdown link", (wb) => { item(wb, "plan-1h").body.push({ md: "See [x](/prep/home-health/no-such-section)." }); }, "/prep/home-health/no-such-section");
  expectHit("table row with a missing cell", (wb) => { item(wb, "wf-chart-flow").body[0].table.rows[0].pop(); }, "cells for 3 columns");
  expectHit("SDOH table row with the wrong code", (wb) => { item(wb, "sdoh-item-table").body[1].table.rows.push(["M1100 Living situation", "Row A", "Z60.4", "x", "y"]); }, "sdohRules.ts says Z60.2");
  expectHit("chart code not billable", (wb) => { item(wb, "c01").codes[0].code = "I13"; }, "not a FY 2027 billable code");
  expectHit("chart code without a description", (wb) => { item(wb, "c01").codes.push({ position: "Other", code: "Z99.2", why: "x" }); }, "Z99.2");
  expectHit("EMR case that doesn't exist", (wb) => { item(wb, "c02").emrCase.id = "case-99"; }, "case-99");
  expectHit("dominance trap: c06 keyed I69.352", (wb) => { item(wb, "c06").codes[0].code = "I69.352"; }, "must key I69.353");
  expectHit("section missing vs EXPECTED", (wb) => { const w = hh(wb); w.sections = w.sections.filter((s) => s.slug !== "study-plan"); }, "the section is missing");
  expectHit("rule count drift", (wb) => { item(wb, "r15").id = "rule-15"; }, "README says 15");
  {
    const sets = new Map(ctx.practiceSets);
    const mock = JSON.parse(JSON.stringify(sets.get("prep-home-health-mock")));
    mock.questions.forEach((q) => { const a = q.options[q.correct]; q.options = [a, ...q.options.filter((_, k) => k !== q.correct)]; q.correct = 0; });
    mock.questions.pop(); delete mock.premiumLabel;
    mock.questions[0].explanation += " D0700 leads to Z60.2.";
    sets.set(mock.slug, mock);
    const probs = checkWorkbooks(clone(), { ...ctx, practiceSets: sets });
    for (const needle of ["over 40%", "README says 40", "premium label", "sdohRules.ts says Z60.4"]) if (!probs.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: mock-test check "${needle}" — not caught`); }
  }
  // Phase 3: MIS tasks, downloads, print parts, healthcare-only checks.
  const mis = (wb) => wb.find((w) => w.slug === "mis");
  const misItem = (wb, id) => mis(wb).sections.flatMap((s) => s.items).find((i) => i.id === id);
  expectHit("SQL task without a SQLite version", (wb) => { delete misItem(wb, "s05").sqlite; }, "has no SQLite version");
  expectHit("SQL task id drift", (wb) => { misItem(wb, "s11b").id = "s27"; }, "README order");
  expectHit("task without solution code", (wb) => { misItem(wb, "p01").solution = []; }, "no solution code");
  expectHit("task without output or expected", (wb) => { const t = misItem(wb, "pq1"); delete t.expected; delete t.output; }, "stored output or an expected result");
  expectHit("result row with a missing cell", (wb) => { misItem(wb, "s01").output.sets[0].rows[0].pop(); }, "a result row has");
  expectHit("run-verified without output", (wb) => { const t = misItem(wb, "pq2"); t.verification.status = "run-verified"; }, "no stored output");
  expectHit("Q&A run-verified without a named run", (wb) => { misItem(wb, "pyq11").verification = { status: "run-verified", method: "Ran it.", checkedOn: "2026-12-19" }; }, "no stored output");
  const xv = (wb) => wb.find((w) => w.slug === "excel-vba");
  const dvItem = (wb, id) => wb.find((w) => w.slug === "devops").sections.flatMap((s) => s.items).find((i) => i.id === id);
  const xvItem = (wb, id) => xv(wb).sections.flatMap((s) => s.items).find((i) => i.id === id);
  expectHit("VBA lab marked author-reviewed", (wb) => { xvItem(wb, "l01").verification.status = "author-reviewed"; }, "VBA is never executed here");
  expectHit("code-reviewed without VBA code", (wb) => { xvItem(wb, "q01").verification.status = "code-reviewed"; }, "shows no VBA code");
  expectHit("data-checked without expected", (wb) => { delete xvItem(wb, "e01").expected; }, "no expected result to check");
  expectHit("task with neither code nor steps", (wb) => { delete xvItem(wb, "e07").steps; }, "no solution code or click path");
  expectHit("Excel lab id drift", (wb) => { xvItem(wb, "l12").id = "l17"; }, "README order");
  expectHit("excel-vba download drift", (wb) => { xv(wb).downloads[4].bytes += 1; }, "downloads says");
  // Phase 9: code-reviewed with a named engine.
  expectHit("engine on a run-verified task", (wb) => { dvItem(wb, "d01").verification.engine = "Docker"; }, "verification.engine is only for");
  expectHit("reviewed code without an engine", (wb) => { delete dvItem(wb, "j01").verification.engine; }, "names no engine");
  expectHit("reviewed code that stores an output", (wb) => { dvItem(wb, "j01").output = { label: "x", text: "y" }; }, "stores an output");
  expectHit("reviewed code without a source", (wb) => { dvItem(wb, "a01").sources = []; }, "needs a cited source");
  expectHit("not-executed without a source", (wb) => { const t = misItem(wb, "pq3"); t.sources = []; }, "not-executed but no source");
  expectHit("code block without code", (wb) => { misItem(wb, "sql-execution-order").body[0].code.code = ""; }, "needs a label, lang and code");
  expectHit("download size drift", (wb) => { mis(wb).downloads[0].bytes += 1; }, "downloads says");
  expectHit("download missing", (wb) => { mis(wb).downloads.push({ file: "no-such-file.csv", bytes: 1, use: "x" }); }, "not found under public/downloads");
  expectHit("unlisted download", (wb) => { mis(wb).downloads.pop(); }, "not listed in downloads");
  expectHit("section in no print part", (wb) => { mis(wb).printParts[0].sections.pop(); }, "is in 0 parts");
  expectHit("ICD check still on for healthcare", (wb) => { first(wb, "doubts").answer += " Code S26.99 here."; }, "S26.99");
  {
    const wb = clone(); misItem(wb, "sq01").answer += " Compare S26 with P14 and Z59.86.";
    if (checkWorkbooks(wb, ctx).length) { fail++; console.log("  FAIL: ICD-10-CM check ran on a non-healthcare workbook"); }
  }
  {
    const probs = checkWorkbooks(clone(), { ...ctx, resultCopies: [{ file: "x-results.json", source: "y_results.json", same: false }] });
    if (!probs.some((x) => x.includes("never edited by hand"))) { fail++; console.log("  FAIL: edited stored output not caught"); }
  }
  {
    const read = (w, f) => { const r = ctx.readDownload(w, f); return f === null || !r ? r : { ...r, bytes: f === "claims.csv" ? 26 * 1024 * 1024 : r.bytes, sourceSame: f === "insurers.csv" ? false : r.sourceSame }; };
    const wb = clone(); mis(wb).downloads.find((d) => d.file === "claims.csv").bytes = 26 * 1024 * 1024;
    const probs = checkWorkbooks(wb, { ...ctx, readDownload: read });
    for (const needle of ["25 MiB", "differs from the source practice file"]) if (!probs.some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: download check "${needle}" — not caught`); }
  }
  {
    // A planted token inside a downloaded text file, in memory only.
    const tok = "zqxplanteddownload";
    const read = (w, f) => { const r = ctx.readDownload(w, f); return f === "employees.csv" ? { ...r, text: () => r.text() + tok } : r; };
    const probs = checkWorkbooks(clone(), { ...ctx, readDownload: read, denyHashes: new Set([sha256(tok)]) });
    if (!probs.some((x) => x.includes("employees.csv") && x.includes("denylisted") && !x.includes(tok))) { fail++; console.log("  FAIL: denylisted token in a download not caught, or value printed"); }
  }
  // Phase 10 (owner rule): run claims need a stored run record. In memory only.
  {
    const ko = (wb) => wb.find((w) => w.slug === "k8s-openshift");
    const koItem = (wb, id) => ko(wb).sections.flatMap((s) => s.items).find((i) => i.id === id);
    const recs = ctx.runRecords["k8s-openshift"];
    const ranTask = ko(workbooks).sections.flatMap((s) => s.items).find((i) => i.type === "task" && i.verification?.status === "run-verified" && recs[i.id]);
    if (!ranTask) { fail++; console.log("  FAIL: no run-verified k8s-openshift task to mutate"); }
    else {
      const id = ranTask.id;
      const withRecords = (r) => ({ ...ctx, runRecords: { ...ctx.runRecords, "k8s-openshift": r } });
      const hitWith = (name, mutate, records, needle) => {
        const wb = clone(); mutate(wb);
        if (!checkWorkbooks(wb, withRecords(records)).some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); }
      };
      const { [id]: _gone, ...without } = recs;
      hitWith("run claim with no stored record", () => {}, without, "claims a run with no stored run record");
      hitWith("run record that failed", () => {}, { ...recs, [id]: { ...recs[id], exit: 1 } }, "its run record exited 1");
      hitWith("glossary marked as run", (wb) => { koItem(wb, "c15").verification = { status: "run-verified", method: "Run by the SynfraCore team.", checkedOn: "2026-12-22" }; }, recs, "never marked as run");
      hitWith("Q&A with a Run by label", (wb) => { koItem(wb, "c10").verification.method = "Run by the SynfraCore team on kind (2026-12-22)."; }, recs, "never marked as run");
      hitWith("edited output", (wb) => { koItem(wb, id).output.text += "\nextra line"; }, recs, "the output shown is not the output in its run record");
      hitWith("edited code", (wb) => { koItem(wb, id).solution[0].code += "\n# edited"; }, recs, "the code shown is not the code in its run record");
      hitWith("label with the wrong date", (wb) => { const v = koItem(wb, id).verification; v.method = v.method.replace(`(${recs[id].date})`, "(2026-01-01)"); }, recs, "does not name its record's engine and date");
      hitWith("Run by label on a reviewed task", (wb) => { koItem(wb, id).verification.status = "code-reviewed"; }, recs, `says "Run by" but is "code-reviewed"`);
    }
  }
  // PREP11: "validated" claims need a validation record (with `check`), and
  // the two kinds of record never stand in for each other. In memory only.
  {
    const cl = (wb) => wb.find((w) => w.slug === "cloud");
    const clItem = (wb, id) => cl(wb).sections.flatMap((s) => s.items).find((i) => i.id === id);
    const recs = ctx.runRecords.cloud;
    const all = cl(workbooks).sections.flatMap((s) => s.items);
    const val = all.find((i) => i.type === "task" && i.verification?.status === "validated" && recs[i.id]?.check);
    const ran = all.find((i) => i.type === "task" && i.verification?.status === "run-verified" && recs[i.id] && !recs[i.id].check);
    if (!val || !ran) { fail++; console.log("  FAIL: no validated + run-verified cloud tasks to mutate"); }
    else {
      const withRecords = (r) => ({ ...ctx, runRecords: { ...ctx.runRecords, cloud: r } });
      const hitWith = (name, mutate, records, needle) => {
        const wb = clone(); mutate(wb);
        if (!checkWorkbooks(wb, withRecords(records)).some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); }
      };
      const { check: _c, ...noCheck } = recs[val.id];
      hitWith("validated with no stored record", () => {}, Object.fromEntries(Object.entries(recs).filter(([k]) => k !== val.id)), "with no stored run record");
      hitWith("validation record without check", () => {}, { ...recs, [val.id]: noCheck }, "names no validator command");
      hitWith("validated item claimed as run", (wb) => { clItem(wb, val.id).verification.status = "run-verified"; }, recs, "its record is a syntax/schema validation");
      hitWith("run record backing a validation", (wb) => { const v = clItem(wb, ran.id).verification; v.status = "validated"; v.method = `Validated by the SynfraCore team with ${recs[ran.id].engine} on ${recs[ran.id].date}.`; }, recs, "names no validator command");
      hitWith("validated without the label", (wb) => { const v = clItem(wb, val.id).verification; v.method = "Checked by the SynfraCore team."; }, recs, "does not say \"Validated by");
      hitWith("Validated by label with the wrong check", (wb) => { const v = clItem(wb, val.id).verification; v.method = v.method.split(recs[val.id].check).join("terraform fmt"); }, recs, "does not name its record's engine, date and check");
      hitWith("Validated by label on a reviewed task", (wb) => { clItem(wb, val.id).verification.status = "code-reviewed"; }, recs, 'says "Validated by" but is "code-reviewed"');
    }
  }
  // A planted fake token, hashed in memory only — never written to disk.
  const planted = "zqxplantedtoken";
  {
    // A .bas shipped with LF endings must fail; the same text with CRLF must not count as "differs from source".
    const read = (w, f) => { const r = ctx.readDownload(w, f); return f === "All_VBA_Macros.bas" ? { ...r, text: () => r.text().replace(/\r\n/g, "\n") } : r; };
    const probs = checkWorkbooks(clone(), { ...ctx, readDownload: read });
    if (!probs.some((x) => x.includes("All_VBA_Macros.bas") && x.includes("CRLF"))) { fail++; console.log("  FAIL: LF-only .bas not caught"); }
    if (!isCrlfOnly("a\r\nb\r\n") || isCrlfOnly("a\r\nb\n") || isCrlfOnly("a\rb\r\n")) { fail++; console.log("  FAIL: isCrlfOnly"); }
  }
  const ctxDeny = { ...ctx, denyHashes: new Set([sha256(planted)]) };
  { const wb = clone(); first(wb, "doubts").answer += ` ${planted}`; if (!checkWorkbooks(wb, ctxDeny).some((x) => x.includes("denylisted") && !x.includes(planted))) { fail++; console.log("  FAIL: denylist hit not caught, or value printed"); } }
  // Copying: plant a 10-word run in memory.
  const gram = "alpha bravo charlie delta echo foxtrot golf hotel india juliet";
  const ctxCopy = { ...ctx, ngramToFile: new Map([[gram, "fixture.md"]]) };
  { const wb = clone(); first(wb, "doubts").answer += ` ${gram}`; if (!checkWorkbooks(wb, ctxCopy).some((x) => x.includes("fixture.md"))) { fail++; console.log("  FAIL: copied run not caught"); } }

  // Phase 5: taglines and entry points.
  expectHit("tagline with markdown", (wb) => { hh(wb).tagline = "**OASIS** and coding"; }, "tagline must be plain text");
  expectHit("tagline too long", (wb) => { hh(wb).tagline = "x".repeat(101); }, "tagline must be plain text");
  const entryHit = (name, links, wb, needle, featured = []) => { if (!checkEntryPoints(links, wb, ctx, featured).some((x) => x.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  if (checkEntryPoints(entryLinks, clone(), ctx).length) { fail++; console.log("  FAIL: real entry points are not clean"); }
  entryHit("entry link to a missing page", { ...entryLinks, "/academies/data/no-such-tech": "mis" }, clone(), "does not resolve");
  entryHit("entry link to an unknown workbook", { ...entryLinks, "/roadmaps/data-analyst": "nope" }, clone(), "unknown workbook");
  entryHit("unknown workbook inside a list", { ...entryLinks, "/roadmaps/data-analyst": ["mis", "nope"] }, clone(), "unknown workbook");
  entryHit("same workbook twice in a list", { ...entryLinks, "/roadmaps/data-analyst": ["mis", "mis"] }, clone(), "lists a workbook twice");
  entryHit("empty list", { ...entryLinks, "/roadmaps/data-analyst": [] }, clone(), "lists no workbook");
  entryHit("workbook with no entry point", Object.fromEntries(Object.entries(entryLinks).filter(([, v]) => v !== "excel-vba")), clone(), "has no entry point");
  { const wb = clone(); const c = item(wb, "c01"); c.emrCase = { ...c.emrCase, id: "case-02" }; entryHit("two charts on one EMR case", entryLinks, wb, "matches 2 practice charts"); }

  // Phase 7: hub fields, expert review records (in memory only).
  const rec = (extra = {}) => ({ role: "home health coder", credential: "BCHH-C", date: "2026-12-01", sections: ["coding-rules"], ...extra });
  expectHit("domain not in PREP_DOMAINS", (wb) => { hh(wb).domains = ["Healthcare", "Nope"]; }, "domains must be");
  { const wb = clone(); hh(wb).reviews = [rec(), rec({ items: ["db01"], sections: undefined })]; const pr = checkWorkbooks(wb, ctx); if (pr.length) { fail++; console.log(`  FAIL: valid review records flagged: ${pr[0]}`); } }
  expectHit("review with a name field", (wb) => { hh(wb).reviews = [rec({ reviewerName: "x" })]; }, "name-like");
  expectHit("review with any extra field", (wb) => { hh(wb).reviews = [rec({ notes: "x" })]; }, "field \"notes\" is not allowed");
  expectHit("review without a date", (wb) => { const r = rec(); delete r.date; hh(wb).reviews = [r]; }, "no date");
  expectHit("review with a bad date", (wb) => { hh(wb).reviews = [rec({ date: "15/01/2027" })]; }, "is not YYYY-MM-DD");
  expectHit("review dated in the future", (wb) => { hh(wb).reviews = [rec({ date: "2999-01-01" })]; }, "in the future");
  expectHit("review role that looks like a name", (wb) => { hh(wb).reviews = [rec({ role: "Asha K." })]; }, "not a name");
  expectHit("review credential not an acronym", (wb) => { hh(wb).reviews = [rec({ credential: "certified coder" })]; }, "acronym");
  expectHit("review with no scope", (wb) => { hh(wb).reviews = [rec({ sections: [] })]; }, "no sections or items");
  expectHit("review of an unknown section", (wb) => { hh(wb).reviews = [rec({ sections: ["nope"] })]; }, "unknown section");
  expectHit("review of an unknown item", (wb) => { hh(wb).reviews = [rec({ sections: undefined, items: ["zz99"] })]; }, "unknown item");
  expectHit("healthcare banner without the review placeholder", (wb) => { hh(wb).banner = "Fictional patients."; }, "placeholder");
  expectHit("placeholder without reviewPending", (wb) => { delete hh(wb).reviewPending; }, "no reviewPending");
  expectHit("missing roles", (wb) => { hh(wb).roles = []; }, "roles must be");
  expectHit("bad level", (wb) => { hh(wb).level = "Expert"; }, "level must be");
  entryHit("featured unknown workbook", entryLinks, clone(), "featured", ["nope"]);
  // Banner wording (lib/data/prep/review.ts).
  {
    const wb = clone(); const w = hh(wb);
    const secIds = w.sections.find((s) => s.slug === "coding-rules").items.map((i) => i.id);
    const pending = ctx.bannerText(w, secIds);
    w.reviews = [rec()];
    const reviewed = ctx.bannerText(w, secIds);
    const otherIds = w.sections.find((s) => s.slug === "doubts").items.map((i) => i.id);
    const partial = ctx.bannerText(w, [...secIds, ...otherIds]);
    const okWording = pending.includes("Not yet reviewed by a certified coder.") && !pending.includes("{review}")
      && reviewed.includes("Reviewed by a BCHH-C certified home health coder on 2026-12-01.") && !reviewed.includes("Not yet reviewed")
      && partial.includes("Not yet reviewed") && ctx.itemReview(w, secIds[0])?.date === "2026-12-01" && !ctx.itemReview(w, otherIds[0]);
    if (!okWording) { fail++; console.log(`  FAIL: review banner wording — pending="${pending}" reviewed="${reviewed}"`); }
    if (ctx.reviewSentence({ role: "medical coder", credential: "MRA", date: "2027-01-01" }) !== "Reviewed by an MRA certified medical coder on 2027-01-01.") { fail++; console.log("  FAIL: an/a article"); }
  }

  // Correction link (in memory only).
  {
    const real = ctx.correctionSrcs, cp = ctx.correctionPath;
    const plants = [
      ["workbook page without the correction link", { ...real, workbook: real.workbook.replace("<SuggestCorrection", "<Nothing") }, cp, workbooks, "workbook page has no"],
      ["section page without the correction link", { ...real, section: real.section.replace("<SuggestCorrection", "<Nothing") }, cp, workbooks, "section page has no"],
      ["/contact without CorrectionRequest", { ...real, contact: real.contact.replace("<CorrectionRequest />", "") }, cp, workbooks, "does not render"],
      ["/contact accepting any value", real, (q) => new URLSearchParams(q).get("page") ?? "", workbooks, "accepts an unsafe value"],
      ["/contact rejecting every value", real, () => null, workbooks, "rejects a real path"],
      ["general review on the site", real, cp, [{ slug: "x", banner: "A General Review was done." }], "general review"],
    ];
    if (correctionProblems(real, cp, workbooks).length) { fail++; console.log("  FAIL: correction link — real files have problems"); }
    for (const [name, srcs, fn, wbs, want] of plants) {
      const hit = correctionProblems(srcs, fn, wbs).some((x) => x.includes(want));
      if (!hit) { fail++; console.log(`  FAIL: not caught — ${name}`); }
    }
  }

  console.log(fail ? `check:prep self-test — ${fail} failed` : "check:prep self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

// Owner helper: hash names from a file OUTSIDE the repo (one per line) into
// lowercase-token hashes for pii-denylist.json. Prints hashes only.
function hashFile(path) {
  const out = new Set();
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const ws = words(line);
    ws.forEach((w) => out.add(sha256(w)));
    for (let i = 0; i + 1 < ws.length; i++) out.add(sha256(`${ws[i]} ${ws[i + 1]}`));
  }
  console.log(JSON.stringify([...out], null, 2));
}

// Writes lib/data/prep/codeDescriptions.ts from the FY 2027 code list: the
// chart answer-key codes + the SDOH-table codes, descriptions word for word.
function writeCodeDescriptions(workbooks) {
  const icd = loadIcd10Data(ROOT);
  const { SDOH_ITEM_CODE } = loadModule(join(ROOT, "lib/emr-practice/sdohRules.ts"));
  const codes = [...codesNeedingDescriptions(workbooks, SDOH_ITEM_CODE)].sort();
  const missing = codes.filter((c) => !icd.billableDescriptions.has(c));
  if (missing.length) { console.error(`not FY 2027 billable codes: ${missing.join(", ")}`); process.exit(1); }
  const body = codes.map((c) => `  ${JSON.stringify(c)}: ${JSON.stringify(icd.billableDescriptions.get(c))},`).join("\n");
  writeFileSync(join(ROOT, "lib/data/prep/codeDescriptions.ts"), `// GENERATED by \`node scripts/check-prep.mjs --write-code-descriptions\` from
// data/icd10cm/fy2027-billable-codes.tsv (CMS FY 2027 order file). Do not edit
// by hand: check:prep fails if any description differs from the code list.
// Holds exactly the practice-chart answer-key codes and the SDOH-table codes.
export const CODE_DESCRIPTIONS: Record<string, string> = {
${body}
};
`);
  console.log(`codeDescriptions.ts — ${codes.length} code(s) written.`);
}

const args = process.argv.slice(2);
if (args[0] === "--hash-file") { hashFile(args[1]); process.exit(0); }
// PREP17: every workbook, review ones included (they build, so they are checked in full).
const { allPrepWorkbooks: prepWorkbooks } = loadModule(join(ROOT, "lib/data/prep/index.ts"));
if (args.includes("--write-code-descriptions")) { writeCodeDescriptions(prepWorkbooks); process.exit(0); }
const ctx = buildContext();
// Phase 7: hub fields + review records (same module the pages use).
{
  const R = loadModule(join(ROOT, "lib/data/prep/review.ts"));
  const T = loadModule(join(ROOT, "lib/data/prep/types.ts"));
  Object.assign(ctx, {
    reviewProblems: R.reviewProblems, bannerText: R.bannerText, itemReview: R.itemReview, reviewSentence: R.reviewSentence,
    prepDomains: [...T.PREP_DOMAINS], prepLevels: [...T.PREP_LEVELS], today: new Date().toISOString().slice(0, 10),
  });
}
const { PREP_ENTRY_LINKS, PREP_INTERVIEW_FEATURED } = loadModule(join(ROOT, "lib/data/prep/entryPoints.ts"));
ctx.correctionSrcs = Object.fromEntries(Object.entries(CORRECTION_SRCS).map(([k, p]) => [k, readFileSync(join(ROOT, p), "utf8")]));
ctx.correctionPath = loadModule(join(ROOT, "components/contact/CorrectionRequest.tsx")).correctionPath;
if (args.includes("--self-test")) selfTest(prepWorkbooks, ctx, PREP_ENTRY_LINKS);

const problems = [...checkWorkbooks(prepWorkbooks, ctx), ...checkEntryPoints(PREP_ENTRY_LINKS, prepWorkbooks, ctx, PREP_INTERVIEW_FEATURED), ...correctionProblems(ctx.correctionSrcs, ctx.correctionPath, prepWorkbooks)];
const items = prepWorkbooks.reduce((n, w) => n + w.sections.reduce((m, s) => m + s.items.length, 0), 0);
console.log(`check:prep — ${prepWorkbooks.length} workbook(s), ${items} items, ${ctx.denyHashes.size} denylist hash(es).`);
if (problems.length) {
  console.error(`\nFAIL — ${problems.length} problem(s):`);
  for (const x of problems) console.error(`  - ${x}`);
  process.exit(1);
}
console.log("check:prep — schema, README parity, links, ICD-10-CM, chart codes + descriptions, I69 trap, SDOH, mock test, personal data, copying, entry points, hub fields and review records: Pass.");
