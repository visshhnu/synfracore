// PREP17: writes docs/review/PREP17-coder-review.md, the printable pack for
// the coder's sign-off of the Risk Adjustment (HCC) & E/M workbook. Run:
//   node scripts/prep/hcc-em-review-pack.mjs
// One table per section: ID, claim, source, a blank "OK / change / remove"
// column and a notes column; then the HCC claim table, the chart E/M inputs
// and the 40 mock questions. test:prep-hcc-em fails if an item id is missing.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
function load(p) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-pack-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, p)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const { getWorkbook } = load("lib/data/prep/index.ts");
const { getPracticeSet } = load("lib/data/practice/index.ts");
const { HCC_CLAIMS, V28_LABELS } = load("lib/data/prep/hcc-em/hcc.ts");
const { CHART_CASES, computedEm } = load("lib/data/prep/hcc-em/charts.ts");
const wb = getWorkbook("hcc-em");
const mock = getPracticeSet("prep-hcc-em-mock");

const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\r?\n+/g, " / ").replace(/\s+/g, " ").trim();
function claim(i) {
  if (i.type === "qa") return i.answer;
  if (i.type === "glossary") return i.terms.map((t) => `${t.term}: ${t.meaning}`).join("; ");
  if (i.type === "note") return i.body.map((b) => ("md" in b ? b.md : "table" in b ? [b.table.columns.join(" · "), ...b.table.rows.map((r) => r.join(" · "))].join(" / ") : b.code.code)).join(" / ");
  if (i.type === "chart") return [...i.chart, `Key: ${i.codes.map((c) => `${c.position}. ${c.code} — ${c.why}`).join(" ")}`, ...i.findings].join(" / ");
  return i.title;
}
const src = (i) => (i.sources.length ? i.sources.map((s) => s.label).join("; ") : "—") + ` · status: ${i.verification.status}`;

const out = [];
out.push("# PREP17 coder review pack — Risk Adjustment (HCC) & E/M workbook", "");
out.push("For the working coder's sign-off (credential BCHH-C). Generated from the workbook data by `node scripts/prep/hcc-em-review-pack.mjs`; do not edit by hand.", "");
out.push("**How to review:** for each row, tick **OK**, **change** (write the change in Notes) or **remove**. Check every code against the FY 2027 code set and Guidelines, every HCC against the CMS 2027 mapping file (V28), and every E/M level against the CPT code book. Rows marked `needs-verification` depend on CMS files not yet read.", "");
out.push("**Recording the sign-off (no names in the repo):** the owner adds to `reviews` in `lib/data/prep/hcc-em/index.ts`: `{ role: \"…\", credential: \"BCHH-C\", date: \"YYYY-MM-DD\", sections: [...] }` — role, credential, date and scope only. Launch is then a one-line change per file (delete `status: \"review\"`).", "");
out.push(`Items: ${wb.sections.reduce((n, s) => n + s.items.length, 0)} in ${wb.sections.length} sections; mock: ${mock.questions.length} questions.`, "");
// PREP17 launch (2027-01-01): the recorded review(s), from `reviews` (no names).
for (const r of wb.reviews ?? []) {
  const scope = r.sections?.length === wb.sections.length ? "the whole workbook" : [r.sections?.length ? `${r.sections.length} section(s)` : "", r.items?.length ? `${r.items.length} item(s)` : ""].filter(Boolean).join(" and ");
  out.push(`**Review recorded (${r.date}):** ${r.role}, ${r.credential}; scope: ${scope}. A general review: the reviewer read the material and approved it; not an item-by-item sign-off. Rows still marked \`needs-verification\` keep that status: the official source was not read.`, "");
}
if (!(wb.reviews ?? []).length) out.push("Reviewer: ____________________  Credential: ________  Date: ____________  (keep this page outside the repo once signed)", "");
for (const s of wb.sections) {
  out.push(`## ${s.title} (\`${s.slug}\`, ${s.items.length} items)`, "");
  out.push("| ID | Claim | Source · status | OK / change / remove | Notes |", "|---|---|---|---|---|");
  for (const i of s.items) out.push(`| ${i.id} | **${cell(i.title)}** — ${cell(claim(i))} | ${cell(src(i))} | ☐ OK ☐ change ☐ remove | |`);
  out.push("");
}
out.push("## HCC claims (V28) — checked by the guard against the CMS 2027 Midyear/Final mapping; confirm the coding view", "");
out.push("| Code | Workbook says | OK / change / remove | Notes |", "|---|---|---|---|");
for (const c of HCC_CLAIMS) out.push(`| ${c.code} | ${c.v28.length === 0 ? "no V28 payment HCC" : c.v28.map((n) => `HCC ${n} — ${V28_LABELS[n]}`).join("; ")} | ☐ OK ☐ change ☐ remove | |`);
out.push("", "## Chart E/M inputs (teaching aid: 2 of 3, or total time)", "");
out.push("| Chart | Patient | Problems | Data facts | Risk | Minutes | Level | OK / change / remove | Notes |", "|---|---|---|---|---|---|---|---|---|");
for (const c of CHART_CASES) out.push(`| ${c.id} | ${c.patient} | ${c.mdm.problems} | ${c.mdm.data.tests} tests/docs${c.mdm.data.historian ? ", historian" : ""}${c.mdm.data.interpretation ? ", interpretation" : ""}${c.mdm.data.discussion ? ", discussion" : ""} | ${c.mdm.risk} | ${c.minutes ?? "—"} | ${computedEm(c)} | ☐ OK ☐ change ☐ remove | |`);
out.push("", "## Mock test (40 questions, original)", "");
out.push("| ID | Question | Options (✔ = key) | Explanation | OK / change / remove | Notes |", "|---|---|---|---|---|---|");
for (const q of mock.questions) out.push(`| ${q.id.replace("prep-hcc-em-mock-", "")} | ${cell(q.question)} | ${cell(q.options.map((o, k) => (k === q.correct ? `✔ ${o}` : o)).join(" · "))} | ${cell(q.explanation)} | ☐ OK ☐ change ☐ remove | |`);
out.push("");
writeFileSync(join(ROOT, "docs/review/PREP17-coder-review.md"), out.join("\n"));
console.log(`docs/review/PREP17-coder-review.md — ${out.length} lines.`);
