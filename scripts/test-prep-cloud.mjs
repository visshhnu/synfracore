// Cloud Engineer (AWS + Azure) prep workbook gate (PREP11, 2026-12-23). Run with:
//   npm run test:prep-cloud   (self-test: node scripts/test-prep-cloud.mjs --self-test)
//
// Owner rule (Phase 10, kept for PREP11): a "Run by …" or "Validated by …"
// label exists only where a stored record does. Runs happen once, offline,
// through scripts/prep/cloud-runs.mjs (LocalStack 4.14.0, moto 5.2.7,
// Terraform/Bicep validators) — never on a build. This gate checks the
// records themselves; check:prep checks that the page matches them.
//
// 1. Every LocalStack and moto script has a record with exit 0, a non-empty
//    output, an engine, an ISO date, no `check` field (a run, not a
//    validation), and the SHA-256 and text of exactly the script on disk.
//    Error text in an output fails unless the task exists to show that error
//    (EXPECTED_ERRORS). Editing a script without a new run fails.
// 2. Every Terraform/Bicep file has a validation record with exit 0, the
//    file's SHA-256 and text, and the validator command in `check`.
// 3. bash -n passes for every script.
// 4. The workbook shows every run task as run-verified and every IaC file as
//    validated; no other item claims either.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { BICEP_CHECK, IAC_DIR, IAC_RECORDS, LS_DIR, LS_RECORDS, MOTO_DIR, MOTO_RECORDS, ROOT, TF_CHECK, filesIn, iacFiles, readRecords, readText, sha } from "./prep/cloud-runs.mjs";
import { findBash } from "./prep/k8s-openshift-runs.mjs";

const require = createRequire(import.meta.url);

/** Tasks whose whole point is an error message: the text they must show. */
export const EXPECTED_ERRORS = {
  id05: /AccessDenied/,
  t04: /AccessDenied/,
  t05: /Unhandled|timed out/,
  t06: /NonExistentQueue/,
  s08: /ConditionalCheckFailed/,
};
const ERROR_RE = /An error occurred \(|Could not connect to the endpoint|Unable to locate credentials|command not found|Traceback \(most recent/i;

const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");

/** Pure: problems in the run records (LocalStack/moto) against the scripts. */
export function runRecordProblems(kind, scripts, records) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no run record`); continue; }
    if (r.exit !== 0) out.push(`${kind}/${id}: run record exited ${r.exit}`);
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its run (sha mismatch): run it again`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: run record has no output`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: run record needs an engine and an ISO date`);
    if (r.check) out.push(`${kind}/${id}: a run record must not carry a validator \`check\``);
    const expected = EXPECTED_ERRORS[id];
    if (expected && !expected.test(r.output ?? "")) out.push(`${kind}/${id}: the error this task exists to show is missing from its output`);
    if (!expected && ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text: ${(r.output.match(ERROR_RE) ?? [""])[0]}`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: problems in the IaC validation records against the files. */
export function iacRecordProblems(files, records) {
  const out = [];
  for (const [id, { text, lang }] of Object.entries(files)) {
    const r = records[id];
    if (!r) { out.push(`iac/${id}: no validation record`); continue; }
    if (r.exit !== 0) out.push(`iac/${id}: validation exited ${r.exit}`);
    if (r.sha !== sha(text) || r.command !== text) out.push(`iac/${id}: the file changed since it was validated: validate it again`);
    if (r.check !== (lang === "bicep" ? BICEP_CHECK : TF_CHECK)) out.push(`iac/${id}: record does not carry the ${lang} validator command`);
    if (!r.engine || !iso(r.date)) out.push(`iac/${id}: record needs an engine and an ISO date`);
  }
  for (const id of Object.keys(records)) if (!(id in files)) out.push(`iac/${id}: record without a file`);
  return out;
}

/** Pure: the page shows every run as run, every validation as validated, nothing else as either. */
export function workbookProblems(wb, runIds, iacIds) {
  const out = [];
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  const want = (ids, status) => { for (const id of ids) {
    const i = items.get(id);
    if (!i || i.type !== "task") out.push(`${id}: has a record but no task in the workbook`);
    else if (i.verification?.status !== status) out.push(`${id}: has a record but the page shows "${i.verification?.status}", not "${status}"`);
  } };
  want(runIds, "run-verified"); want(iacIds, "validated");
  for (const i of items.values()) {
    if (i.verification?.status === "run-verified" && !runIds.includes(i.id)) out.push(`${i.id}: shown as run but has no run script`);
    if (i.verification?.status === "validated" && !iacIds.includes(i.id)) out.push(`${i.id}: shown as validated but has no IaC file`);
  }
  return out;
}

function loadWorkbook() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-cloud-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/cloud/index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).cloud;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function main() {
  const problems = [];
  const lsIds = filesIn(LS_DIR, ".sh"), motoIds = filesIn(MOTO_DIR, ".sh");
  const read = (dir, ids) => Object.fromEntries(ids.map((id) => [id, readText(join(dir, `${id}.sh`))]));
  problems.push(...runRecordProblems("localstack", read(LS_DIR, lsIds), readRecords(LS_RECORDS)));
  problems.push(...runRecordProblems("moto", read(MOTO_DIR, motoIds), readRecords(MOTO_RECORDS)));
  const iac = iacFiles();
  problems.push(...iacRecordProblems(Object.fromEntries(iac.map(([id, ext]) => [id, { text: readText(join(IAC_DIR, `${id}.${ext}`)), lang: ext === "bicep" ? "bicep" : "hcl" }])), readRecords(IAC_RECORDS)));
  const bash = findBash();
  for (const [dir, ids] of [[LS_DIR, lsIds], [MOTO_DIR, motoIds]]) for (const id of ids) {
    const r = spawnSync(bash, ["-n", join(dir, `${id}.sh`)], { encoding: "utf8" });
    if (r.status !== 0) problems.push(`${id}.sh: bash -n failed: ${r.stderr.trim().split("\n")[0]}`);
  }
  problems.push(...workbookProblems(loadWorkbook(), [...lsIds, ...motoIds], iac.map(([id]) => id)));

  if (problems.length) { console.log(`test:prep-cloud — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  console.log(`test:prep-cloud — OK: ${lsIds.length} LocalStack + ${motoIds.length} moto run record(s) match their scripts; ${iac.length} Terraform/Bicep validation record(s) match their files; bash -n on ${lsIds.length + motoIds.length} script(s); the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const script = "aws s3 mb s3://x\naws s3 ls";
  const good = { sha: sha(script), command: script, output: "make_bucket: x", exit: 0, engine: "LocalStack 4.14.0 (AWS emulator)", date: "2026-12-23" };
  const base = [{ a01: script }, { a01: good }];
  if (runRecordProblems("ls", ...base).length) { fail++; console.log("  FAIL: a clean run record is flagged"); }
  hit("missing record", runRecordProblems("ls", base[0], {}), "no run record");
  hit("failed run", runRecordProblems("ls", base[0], { a01: { ...good, exit: 254 } }), "exited 254");
  hit("script edited after the run", runRecordProblems("ls", { a01: script + "\necho more" }, base[1]), "sha mismatch");
  hit("empty output", runRecordProblems("ls", base[0], { a01: { ...good, output: "" } }), "no output");
  hit("missing date", runRecordProblems("ls", base[0], { a01: { ...good, date: "x" } }), "ISO date");
  hit("run record with check", runRecordProblems("ls", base[0], { a01: { ...good, check: TF_CHECK } }), "must not carry");
  hit("error text in output", runRecordProblems("ls", base[0], { a01: { ...good, output: "An error occurred (NoSuchBucket)" } }), "contains error text");
  hit("expected error missing", runRecordProblems("ls", { t06: script }, { t06: good }), "error this task exists to show");
  hit("orphan record", runRecordProblems("ls", base[0], { ...base[1], zz: good }), "record without a script");
  const tf = 'resource "x" "y" {}';
  const vr = { sha: sha(tf), command: tf, output: "Success! The configuration is valid.", exit: 0, engine: "Terraform 1.17.3", date: "2026-12-23", check: TF_CHECK };
  if (iacRecordProblems({ b01: { text: tf, lang: "hcl" } }, { b01: vr }).length) { fail++; console.log("  FAIL: a clean validation record is flagged"); }
  hit("missing validation", iacRecordProblems({ b01: { text: tf, lang: "hcl" } }, {}), "no validation record");
  hit("failed validation", iacRecordProblems({ b01: { text: tf, lang: "hcl" } }, { b01: { ...vr, exit: 1 } }), "exited 1");
  hit("file edited after validation", iacRecordProblems({ b01: { text: tf + "\n", lang: "hcl" } }, { b01: vr }), "changed since");
  hit("wrong validator", iacRecordProblems({ b01: { text: tf, lang: "bicep" } }, { b01: vr }), "bicep validator");
  hit("validation without check", iacRecordProblems({ b01: { text: tf, lang: "hcl" } }, { b01: { ...vr, check: undefined } }), "hcl validator");
  const wb = (a, b) => ({ sections: [{ items: [{ id: "a01", type: "task", verification: { status: a } }, { id: "b01", type: "task", verification: { status: b } }, { id: "q01", type: "qa", verification: { status: "source-checked" } }] }] });
  if (workbookProblems(wb("run-verified", "validated"), ["a01"], ["b01"]).length) { fail++; console.log("  FAIL: a clean workbook is flagged"); }
  hit("run not shown as run", workbookProblems(wb("code-reviewed", "validated"), ["a01"], ["b01"]), 'not "run-verified"');
  hit("validation shown as run", workbookProblems(wb("run-verified", "run-verified"), ["a01"], ["b01"]), 'not "validated"');
  hit("run claim without a script", workbookProblems(wb("run-verified", "validated"), [], ["b01"]), "no run script");
  hit("validated claim without a file", workbookProblems(wb("run-verified", "validated"), ["a01"], []), "no IaC file");
  hit("record without a task", workbookProblems(wb("run-verified", "validated"), ["a01", "a02"], ["b01"]), "no task in the workbook");
  console.log(fail ? `test:prep-cloud self-test — ${fail} FAIL` : "test:prep-cloud self-test — OK (22 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else main();
