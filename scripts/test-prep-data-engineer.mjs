// Data Engineer prep workbook gate (PREP14, 2026-12-27). Run with:
//   npm run test:prep-data-engineer   (self-test: node scripts/test-prep-data-engineer.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; Airflow DAGs are
// "validated" (parsed and imported), never "run"; Spark, Kafka and cloud
// items are reviewed, "not executed"; synthetic data only. Records are
// written by scripts/prep/de-runs.mjs. This gate checks the records and the
// data; check:prep checks that the page text matches the records.
//
// 1. Downloads: public/downloads/prep/data-engineer equals
//    scripts/prep/de-data.mjs's generate() byte for byte (same files).
// 2. Build records (runs/build): each script's SHA-256 and text equal its
//    record; exit 0; an engine and an ISO date; no error text. The node:sqlite
//    task is RE-RUN on every predeploy when the Node/SQLite versions match
//    the record. The Python tasks are RE-RUN and compared byte for byte when
//    PREP_DE_PYTHON points at a Python with the recorded versions (DuckDB,
//    pandas, Polars, PyArrow); otherwise the re-run is skipped with a message
//    (the build machine needs no data packages for predeploy to pass).
// 3. Once records (runs/once: dbt, delta-rs, pyiceberg): the script's SHA-256
//    equals its record, exit 0; every .sh script passes `bash -n`; the
//    inputs they ran on (the dbt project, the practice files) still hash to
//    runs/once-inputs.json.
// 4. Airflow records: the DAG text equals synframart_dags.zip's file, exit 0,
//    `check` is the runner's, the output shows "ast.parse: ok" and the DAG.
// 5. Synthetic data: every e-mail address in the downloads and records is
//    @example.com; no local user path in any record.
// 6. The page: run-verified exactly for build + once records, validated
//    exactly for Airflow records; every code-reviewed item says "not
//    executed"; every Kafka example output says it is illustrative.
import { readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { AIRFLOW_CHECK, BUILD_DIR, DAG_TASKS, ONCE_DIR, ONCE_INPUTS, RECORDS, ROOT, onceInputs, engines, findBash, nodeEngine, readRecords, readScript, runTask, sha, tasksIn } from "./prep/de-runs.mjs";
import { DAG_FILES, OUT_DIR, generate } from "./prep/de-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|^error:|Error: /m;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
// Built in pieces so this file holds no path of its own.
const LOCAL_PATH_RE = new RegExp(["[A-Za-z]:\\\\", "Users\\\\|", "/", "home/|/", "Users/"].join(""));

/** Pure: generated practice files against the files on disk (name -> Buffer). */
export function downloadProblems(generated, onDisk) {
  const out = [];
  for (const [name, buf] of Object.entries(generated)) {
    if (!onDisk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/data-engineer`);
    else if (!Buffer.from(buf).equals(onDisk[name])) out.push(`downloads/${name}: differs from generate(): run node scripts/prep/de-data.mjs --write`);
  }
  for (const name of Object.keys(onDisk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: records against their scripts (and fresh re-runs, where made). */
export function recordProblems(kind, scripts, records, fresh = {}) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no record (run scripts/prep/de-runs.mjs)`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its record: re-run it`);
    if (r.exit !== 0) out.push(`${kind}/${id}: record exited ${r.exit}`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: a record needs an engine and an ISO date`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: record has no output`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text`);
    if (LOCAL_PATH_RE.test(r.output ?? "") || LOCAL_PATH_RE.test(r.command ?? "")) out.push(`${kind}/${id}: a local user path is in the record`);
    if (r.check !== undefined && kind !== "airflow") out.push(`${kind}/${id}: only Airflow records carry a check`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`${kind}/${id}: re-run exited ${f.code}`);
    if (f && f.output !== r.output) out.push(`${kind}/${id}: re-run output differs from the record`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: the once-run tasks' inputs now against the hashes stored at the run. */
export function inputProblems(now, stored) {
  const out = [];
  for (const [k, h] of Object.entries(now)) if (stored[k] !== h) out.push(`once inputs: ${k} changed since the once-run tasks ran: re-run scripts/prep/de-runs.mjs --once`);
  for (const k of Object.keys(stored)) if (!(k in now)) out.push(`once inputs: ${k} is stored but no longer generated`);
  return out;
}

/** Pure: Airflow records against the DAG files. */
export function airflowProblems(dagTasks, dagFiles, records) {
  const out = [];
  const scripts = Object.fromEntries(Object.entries(dagTasks).map(([id, f]) => [id, (dagFiles[f] ?? "").replace(/\n+$/, "")]));
  out.push(...recordProblems("airflow", scripts, records));
  for (const [id, file] of Object.entries(dagTasks)) {
    const r = records[id];
    if (!r) continue;
    if (r.check !== AIRFLOW_CHECK.replace("<file>", file.split("/").pop())) out.push(`airflow/${id}: its check is not the runner's`);
    if (!/^ast\.parse: ok$/m.test(r.output ?? "") || !/^dag: \S+ \| schedule: .+ \| catchup: /m.test(r.output ?? "")) out.push(`airflow/${id}: output does not show the parse and the DAG`);
  }
  return out;
}

/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) if (m[1].toLowerCase() !== "example.com") out.push(`${name}: e-mail address outside example.com: ${m[0]}`);
  return out;
}

/** Pure: the page's claims against the records. */
export function workbookProblems(wb, ids) {
  const out = [];
  const runIds = new Set([...ids.build, ...ids.once]);
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  for (const id of runIds) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a run record but no task`); continue; }
    if (i.verification?.status !== "run-verified") out.push(`${id}: has a run record but shows "${i.verification?.status}"`);
  }
  for (const id of ids.airflow) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has an Airflow record but no task`); continue; }
    const v = i.verification ?? {};
    if (v.status !== "validated") out.push(`${id}: has an Airflow record but shows "${v.status}"`);
    else if (!/Never scheduled or run/.test(v.headline ?? "")) out.push(`${id}: the headline must say "Never scheduled or run"`);
  }
  for (const i of items.values()) {
    const v = i.verification ?? {};
    if (v.status === "run-verified" && !runIds.has(i.id)) out.push(`${i.id}: shown as run but has no run record`);
    if (v.status === "validated" && !ids.airflow.includes(i.id)) out.push(`${i.id}: shown as validated but has no Airflow record`);
    if (v.status === "code-reviewed" && !/not executed/.test(v.method ?? "")) out.push(`${i.id}: a reviewed item must say "not executed"`);
    if (i.type === "task" && v.status === "code-reviewed" && /Kafka/.test(v.engine ?? "") && !/illustrative, not from a real run/.test(i.expected ?? "")) out.push(`${i.id}: a Kafka example output must say it is illustrative`);
  }
  return out;
}

function loadWorkbook() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-de-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, "lib/data/prep/data-engineer/index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).dataEngineer;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const problems = [];
  const notes = [];

  const onDisk = Object.fromEntries(readdirSync(OUT_DIR).map((n) => [n, readFileSync(join(OUT_DIR, n))]));
  problems.push(...downloadProblems(generate(), onDisk));

  // Build tasks: the node:sqlite one always (Node is here), Python when the recorded versions are.
  const build = tasksIn(BUILD_DIR);
  const buildRecs = readRecords(RECORDS.build);
  const fresh = {};
  const ne = await nodeEngine();
  const nodeTasks = Object.entries(build).filter(([, t]) => t.ext === "mjs");
  for (const [id, t] of nodeTasks) {
    if (buildRecs[id]?.engine === ne) fresh[id] = await runTask(t, process.execPath);
    else notes.push(`${id}: not re-run (${ne}; the record has ${buildRecs[id]?.engine ?? "none"})`);
  }
  const pyTasks = Object.entries(build).filter(([, t]) => t.ext === "py");
  const py = process.env.PREP_DE_PYTHON;
  let pyNote = "";
  if (py && existsSync(py)) {
    const e = await engines(py);
    const want = buildRecs[pyTasks[0]?.[0]]?.engine;
    if (e.build === want) for (const [id, t] of pyTasks) fresh[id] = await runTask(t, py);
    else pyNote = `Python build tasks not re-run: PREP_DE_PYTHON has ${e.build}, the records have ${want}`;
  } else pyNote = "Python build tasks not re-run: set PREP_DE_PYTHON to a Python with the recorded DuckDB, pandas, Polars and PyArrow versions to re-run them";
  if (pyNote) notes.push(pyNote);
  problems.push(...recordProblems("build", Object.fromEntries(Object.entries(build).map(([id, t]) => [id, readScript(t.path)])), buildRecs, fresh));

  const once = tasksIn(ONCE_DIR);
  problems.push(...recordProblems("once", Object.fromEntries(Object.entries(once).map(([id, t]) => [id, readScript(t.path)])), readRecords(RECORDS.once)));
  const bash = findBash();
  for (const [id, t] of Object.entries(once)) {
    if (t.ext !== "sh") continue;
    const r = spawnSync(bash, ["-n", t.path], { encoding: "utf8" });
    if (r.error) notes.push(`${id}.sh: bash not found, syntax not checked`);
    else if (r.status !== 0) problems.push(`once/${id}: bash -n failed: ${(r.stderr || "").trim().slice(0, 200)}`);
  }

  problems.push(...inputProblems(onceInputs(), readRecords(ONCE_INPUTS)));

  const afRecs = readRecords(RECORDS.airflow);
  problems.push(...airflowProblems(DAG_TASKS, DAG_FILES, afRecs));

  for (const [name, buf] of Object.entries(onDisk)) if (!name.endsWith(".zip")) problems.push(...syntheticProblems(`downloads/${name}`, buf.toString("utf8")));
  for (const f of Object.values(RECORDS)) problems.push(...syntheticProblems(f.slice(ROOT.length + 1).replace(/\\/g, "/"), readFileSync(f, "utf8")));

  problems.push(...workbookProblems(loadWorkbook(), { build: Object.keys(build), once: Object.keys(once), airflow: Object.keys(DAG_TASKS) }));

  if (problems.length) { console.log(`test:prep-data-engineer — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  console.log(`test:prep-data-engineer — OK: ${Object.keys(onDisk).length} practice files identical to generate(); ${Object.keys(build).length} build record(s) match their scripts (${Object.keys(fresh).length} re-run, output identical); ${Object.keys(once).length} once-run record(s) match their scripts; ${Object.keys(afRecs).length} Airflow record(s) clean (parsed and imported, never run); the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const clean = (name, probs) => { if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const py = "print(1)";
  const r = { sha: sha(py), command: py, output: "1", exit: 0, engine: "DuckDB x on Python y", date: "2026-12-27" };
  clean("clean record", recordProblems("build", { sq01: py }, { sq01: r }, { sq01: { code: 0, output: "1" } }));
  hit("no record", recordProblems("build", { sq01: py }, {}), "no record");
  hit("script edited", recordProblems("build", { sq01: py + "\n" }, { sq01: r }), "changed since");
  hit("re-run differs", recordProblems("build", { sq01: py }, { sq01: r }, { sq01: { code: 0, output: "2" } }), "differs");
  hit("re-run fails", recordProblems("build", { sq01: py }, { sq01: r }, { sq01: { code: 1, output: "1" } }), "re-run exited 1");
  hit("failed record", recordProblems("once", { db04: py }, { db04: { ...r, exit: 2 } }), "exited 2");
  hit("no date", recordProblems("build", { sq01: py }, { sq01: { ...r, date: "today" } }), "ISO date");
  hit("error text", recordProblems("build", { sq01: py }, { sq01: { ...r, output: "Traceback (most recent call last):" } }), "error text");
  const lp = ["C:", "Users", "someone", "x"].join("\\");
  hit("local path", recordProblems("build", { sq01: py }, { sq01: { ...r, output: `wrote ${lp}` } }), "local user path");
  hit("check on a run", recordProblems("build", { sq01: py }, { sq01: { ...r, check: "x" } }), "only Airflow");
  hit("orphan record", recordProblems("build", {}, { sq01: r }), "record without a script");
  const g = { "a.csv": Buffer.from("x\n") };
  clean("clean downloads", downloadProblems(g, { "a.csv": Buffer.from("x\n") }));
  hit("download edited", downloadProblems(g, { "a.csv": Buffer.from("y\n") }), "differs");
  hit("download missing", downloadProblems(g, {}), "missing");
  hit("stray download", downloadProblems(g, { "a.csv": Buffer.from("x\n"), "b.csv": Buffer.from("") }), "not generated");
  clean("inputs unchanged", inputProblems({ a: "1" }, { a: "1" }));
  hit("inputs changed", inputProblems({ a: "2" }, { a: "1" }), "changed since");
  const dag = "from airflow.sdk import DAG";
  const tasks = { or02: "synframart_dags/daily_sales.py" };
  const af = { sha: sha(dag), command: dag, output: "ast.parse: ok\ndag: d | schedule: @daily | catchup: False", exit: 0, engine: "apache-airflow 3", date: "2026-12-27", check: AIRFLOW_CHECK.replace("<file>", "daily_sales.py") };
  clean("clean Airflow record", airflowProblems(tasks, { [tasks.or02]: dag + "\n" }, { or02: af }));
  hit("DAG edited", airflowProblems(tasks, { [tasks.or02]: dag + " # x" }, { or02: af }), "changed since");
  hit("Airflow check changed", airflowProblems(tasks, { [tasks.or02]: dag }, { or02: { ...af, check: "airflow dags test" } }), "not the runner's");
  hit("Airflow import missing", airflowProblems(tasks, { [tasks.or02]: dag }, { or02: { ...af, output: "ast.parse: ok" } }), "parse and the DAG");
  clean("example.com address", syntheticProblems("t", "c0001@example.com"));
  hit("real-looking address", syntheticProblems("t", "c0001@mail.invalid"), "outside example.com");
  const task = (id, status, extra = {}) => ({ id, type: "task", verification: { status, method: "m", ...extra } });
  const wb = (...items) => ({ sections: [{ items }] });
  const ids = { build: ["sq01"], once: ["db04"], airflow: ["or02"] };
  clean("clean page", workbookProblems(wb(task("sq01", "run-verified"), task("db04", "run-verified"), task("or02", "validated", { headline: "Parsed and imported. Never scheduled or run." })), ids));
  hit("run task not run-verified", workbookProblems(wb(task("sq01", "author-reviewed"), task("db04", "run-verified"), task("or02", "validated", { headline: "Never scheduled or run." })), ids), 'shows "author-reviewed"');
  hit("DAG shown as run", workbookProblems(wb(task("sq01", "run-verified"), task("db04", "run-verified"), task("or02", "run-verified")), ids), 'shows "run-verified"');
  hit("DAG headline implies a run", workbookProblems(wb(task("sq01", "run-verified"), task("db04", "run-verified"), task("or02", "validated", { headline: "Parsed and imported." })), ids), "Never scheduled or run");
  hit("stray run", workbookProblems(wb({ id: "f01", type: "qa", verification: { status: "run-verified" } }), { build: [], once: [], airflow: [] }), "no run record");
  hit("Spark not saying not executed", workbookProblems(wb(task("sp04", "code-reviewed", { method: "Reviewed against docs." })), { build: [], once: [], airflow: [] }), "not executed");
  hit("Kafka example not labelled", workbookProblems(wb({ ...task("st06", "code-reviewed", { method: "not executed", engine: "a Kafka 4.x broker" }), expected: "```\nLAG 2\n```" }), { build: [], once: [], airflow: [] }), "illustrative");
  console.log(fail ? `test:prep-data-engineer self-test — ${fail} FAIL` : "test:prep-data-engineer self-test — OK (30 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
