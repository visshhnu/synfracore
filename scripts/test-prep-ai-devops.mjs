// AI for DevOps prep workbook gate (PREP12, 2026-12-23). Run with:
//   npm run test:prep-ai-devops   (self-test: node scripts/test-prep-ai-devops.mjs --self-test)
//
// Owner rule (Phase 10, kept for PREP12): "Run by the SynfraCore team" only
// where a stored run record exists; GPU-only and paid-API items say
// "Reviewed against docs, not executed". Records are written by
// scripts/prep/ai-devops-runs.mjs. This gate checks the records; check:prep
// checks that the page text matches them.
//
// 1. Build tasks (runs/build/*.py, Python standard library on the
//    downloadable practice files) are RE-RUN here, every predeploy, and their
//    output must equal the stored record byte for byte. No Python = fail.
// 2. Once-run tasks (runs/ollama, runs/mlflow, runs/kind: *.sh) were run once
//    on a local engine. A record must have exit 0, a non-empty output, an
//    engine, an ISO date, and the SHA-256 and text of exactly the script on
//    disk; error text in its output fails. A script with NO record is
//    allowed but then is "not run": the page must show it as code-reviewed.
// 3. runs/scripts.json (what the page shows for a script without a record)
//    equals the scripts on disk. Refresh it with
//    `node scripts/prep/ai-devops-runs.mjs --scripts`.
// 4. bash -n passes for every .sh script.
// 5. The page shows exactly the tasks with usable records as run-verified.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { BUILD_ENGINE, DIRS, RECORDS, ROOT, SCRIPTS, findPython, idsIn, readRecords, readTask, runBuildTask, scriptsNow, sha } from "./prep/ai-devops-runs.mjs";
import { findBash } from "./prep/k8s-openshift-runs.mjs";

const require = createRequire(import.meta.url);
const ONCE_KINDS = ["ollama", "mlflow", "kind"];
const ERROR_RE = /Traceback \(most recent|command not found|curl: \(\d+\)|Error from server|connection refused|unable to connect|no such host|^error:/im;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
const usable = (r) => Boolean(r && r.exit === 0 && r.output?.trim());

/** Pure: problems in the build records against the scripts and a fresh run. */
export function buildRecordProblems(scripts, records, fresh) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`build/${id}: no record (run --build)`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`build/${id}: the script changed since its record: run --build`);
    if (r.exit !== 0) out.push(`build/${id}: record exited ${r.exit}`);
    if (r.engine !== BUILD_ENGINE || r.date !== "every build") out.push(`build/${id}: a build record must name the build engine and date "every build"`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`build/${id}: re-run exited ${f.code}`);
    if (f && f.output !== r.output) out.push(`build/${id}: re-run output differs from the record`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`build/${id}: output contains error text`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`build/${id}: record without a script`);
  return out;
}

/** Pure: problems in once-run records against the scripts on disk. */
export function onceRecordProblems(kind, scripts, records) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) continue; // not run: allowed, shown as reviewed (workbookProblems checks the page)
    if (r.exit !== 0) out.push(`${kind}/${id}: run record exited ${r.exit}`);
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its run (sha mismatch): run it again`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: run record has no output`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: run record needs an engine and an ISO date`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text: ${(r.output.match(ERROR_RE) ?? [""])[0]}`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: the shown-when-not-run copy equals the scripts on disk. */
export function scriptsFileProblems(onDisk, stored) {
  return JSON.stringify(onDisk) === JSON.stringify(stored) ? [] : ["runs/scripts.json differs from runs/<kind>/*.sh: run `node scripts/prep/ai-devops-runs.mjs --scripts`"];
}

/** Pure: run-verified on the page exactly where a usable record exists. */
export function workbookProblems(wb, ranIds, scriptIds) {
  const out = [];
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  for (const id of ranIds) {
    const i = items.get(id);
    if (!i || i.type !== "task") out.push(`${id}: has a record but no task in the workbook`);
    else if (i.verification?.status !== "run-verified") out.push(`${id}: has a record but the page shows "${i.verification?.status}", not "run-verified"`);
  }
  for (const id of scriptIds) if (!ranIds.includes(id)) {
    const i = items.get(id);
    if (!i || i.type !== "task") out.push(`${id}: has a script but no task in the workbook`);
    else if (i.verification?.status !== "code-reviewed") out.push(`${id}: not run, but the page shows "${i.verification?.status}", not "code-reviewed"`);
    else if (!i.solution?.[0]?.code?.trim()) out.push(`${id}: not run, and the page shows no code`);
  }
  for (const i of items.values()) if (i.verification?.status === "run-verified" && !ranIds.includes(i.id)) out.push(`${i.id}: shown as run but has no usable record`);
  return out;
}

function loadWorkbook() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-ai-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/ai-devops/index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).aiDevops;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const problems = [];
  const py = await findPython();
  if (!py) { console.log("test:prep-ai-devops — FAIL: no Python 3 (python3, python or py -3) to re-run the build tasks"); process.exit(1); }
  const buildIds = idsIn("build");
  const buildScripts = Object.fromEntries(buildIds.map((id) => [id, readTask("build", id)]));
  const fresh = {};
  for (const id of buildIds) fresh[id] = await runBuildTask(buildScripts[id], py);
  problems.push(...buildRecordProblems(buildScripts, readRecords(RECORDS.build), fresh));

  const onDisk = scriptsNow();
  const ran = [...buildIds], onceIds = [];
  const counts = {};
  for (const kind of ONCE_KINDS) {
    const recs = readRecords(RECORDS[kind]);
    problems.push(...onceRecordProblems(kind, onDisk[kind], recs));
    const ids = Object.keys(onDisk[kind]);
    onceIds.push(...ids);
    const done = ids.filter((id) => usable(recs[id]) && recs[id].sha === sha(onDisk[kind][id]));
    ran.push(...done);
    counts[kind] = `${done.length}/${ids.length}`;
  }
  problems.push(...scriptsFileProblems(onDisk, JSON.parse(readFileSync(SCRIPTS, "utf8"))));

  const bash = findBash();
  for (const kind of ONCE_KINDS) for (const id of Object.keys(onDisk[kind])) {
    const r = spawnSync(bash, ["-n", join(DIRS[kind], `${id}.sh`)], { encoding: "utf8" });
    if (r.status !== 0) problems.push(`${kind}/${id}.sh: bash -n failed: ${r.stderr.trim().split("\n")[0]}`);
  }
  problems.push(...workbookProblems(loadWorkbook(), ran, onceIds));

  if (problems.length) { console.log(`test:prep-ai-devops — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  console.log(`test:prep-ai-devops — OK: ${buildIds.length} build task(s) re-run, output identical to the records; run records: Ollama ${counts.ollama}, MLflow ${counts.mlflow}, kind ${counts.kind} (the rest shown as reviewed, not executed); bash -n on ${onceIds.length} script(s); the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const py = "print(1)";
  const b = { sha: sha(py), command: py, output: "1", exit: 0, engine: BUILD_ENGINE, date: "every build" };
  const ok = { a01: { code: 0, output: "1" } };
  if (buildRecordProblems({ a01: py }, { a01: b }, ok).length) { fail++; console.log("  FAIL: a clean build record is flagged"); }
  hit("build: no record", buildRecordProblems({ a01: py }, {}, ok), "no record");
  hit("build: script edited", buildRecordProblems({ a01: py + "\n" }, { a01: b }, ok), "changed since");
  hit("build: re-run differs", buildRecordProblems({ a01: py }, { a01: b }, { a01: { code: 0, output: "2" } }), "differs");
  hit("build: re-run fails", buildRecordProblems({ a01: py }, { a01: b }, { a01: { code: 1, output: "1" } }), "re-run exited 1");
  hit("build: dated like a once-run", buildRecordProblems({ a01: py }, { a01: { ...b, date: "2026-12-23" } }, ok), "every build");
  hit("build: orphan record", buildRecordProblems({}, { a01: b }, {}), "record without a script");
  const sh = "curl -s http://ollama:11434/api/tags";
  const o = { sha: sha(sh), command: sh, output: "{\"models\":[]}", exit: 0, engine: "Ollama 0.40.25 in Docker", date: "2026-12-23" };
  if (onceRecordProblems("ollama", { sm01: sh }, { sm01: o }).length) { fail++; console.log("  FAIL: a clean once-run record is flagged"); }
  if (onceRecordProblems("kind", { t01: sh }, {}).length) { fail++; console.log("  FAIL: a not-run script is flagged as a record problem"); }
  hit("once: failed run", onceRecordProblems("ollama", { sm01: sh }, { sm01: { ...o, exit: 7 } }), "exited 7");
  hit("once: script edited", onceRecordProblems("ollama", { sm01: sh + " -v" }, { sm01: o }), "sha mismatch");
  hit("once: empty output", onceRecordProblems("ollama", { sm01: sh }, { sm01: { ...o, output: " " } }), "no output");
  hit("once: no date", onceRecordProblems("ollama", { sm01: sh }, { sm01: { ...o, date: "every build" } }), "ISO date");
  hit("once: error text", onceRecordProblems("ollama", { sm01: sh }, { sm01: { ...o, output: "curl: (7) Failed to connect" } }), "error text");
  hit("once: orphan record", onceRecordProblems("ollama", {}, { sm01: o }), "record without a script");
  hit("scripts.json stale", scriptsFileProblems({ kind: { t01: "a" } }, { kind: { t01: "b" } }), "scripts.json differs");
  const wb = (a, b2, code = "x") => ({ sections: [{ items: [{ id: "sm01", type: "task", verification: { status: a }, solution: [{ code }] }, { id: "t01", type: "task", verification: { status: b2 }, solution: [{ code }] }, { id: "q01", type: "qa", verification: { status: "source-checked" } }] }] });
  if (workbookProblems(wb("run-verified", "code-reviewed"), ["sm01"], ["sm01", "t01"]).length) { fail++; console.log("  FAIL: a clean workbook is flagged"); }
  hit("record not shown as run", workbookProblems(wb("code-reviewed", "code-reviewed"), ["sm01"], ["sm01", "t01"]), 'not "run-verified"');
  hit("run claim without a record", workbookProblems(wb("run-verified", "run-verified"), ["sm01"], ["sm01", "t01"]), "not run, but the page shows");
  hit("not-run task without code", workbookProblems(wb("run-verified", "code-reviewed", ""), ["sm01"], ["sm01", "t01"]), "shows no code");
  hit("record without a task", workbookProblems(wb("run-verified", "code-reviewed"), ["sm01", "zz9"], ["sm01", "t01"]), "no task in the workbook");
  hit("stray run claim", workbookProblems({ sections: [{ items: [{ id: "q01", type: "qa", verification: { status: "run-verified" } }] }] }, [], []), "no usable record");
  console.log(fail ? `test:prep-ai-devops self-test — ${fail} FAIL` : "test:prep-ai-devops self-test — OK (23 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
