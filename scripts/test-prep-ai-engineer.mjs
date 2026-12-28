// Agentic & Applied AI Engineer prep workbook gate (PREP15, 2026-12-28). Run with:
//   npm run test:prep-ai-engineer   (self-test: node scripts/test-prep-ai-engineer.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; agent loops and bot
// answers are scripted and say so ("Run with a scripted model, not a real
// LLM"); code that calls a hosted model or agent SDK is reviewed, "not
// executed" (no paid API calls); synthetic data only. Records are written by
// scripts/prep/aie-runs.mjs. This gate checks the records and the data;
// check:prep checks that the page text matches the records.
//
// 1. Downloads: public/downloads/prep/ai-engineer equals
//    scripts/prep/aie-data.mjs's generate() byte for byte (same files), and
//    the MCP server shown on the page (mcp-server.ts) equals the download.
// 2. Build records (runs/build: standard library, rank-bm25, jsonschema, the
//    MCP Python SDK over stdio): each script's SHA-256 and text equal its
//    record; exit 0; an engine and an ISO date; no error text. RE-RUN and
//    compared byte for byte when PREP_AIE_PYTHON points at a Python with the
//    recorded versions; otherwise skipped with a message (predeploy needs no
//    Python packages to pass).
// 3. Once records (runs/once: fastembed + FAISS, local models on CPU): the
//    script's SHA-256 equals its record, exit 0; the practice files they ran
//    on still hash to runs/inputs.json.
// 4. Synthetic data: every e-mail address in the downloads and records is
//    @example.com; no local user path in any record.
// 5. The page: run-verified exactly for build + once records; every
//    scripted task carries SCRIPTED_LABEL and nothing else does; every
//    code-reviewed item says "not executed".
import { readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { BUILD_DIR, INPUTS, ONCE_DIR, RECORDS, ROOT, engines, inputs, readRecords, readScript, runTask, sha, tasksIn } from "./prep/aie-runs.mjs";
import { OUT_DIR, generate } from "./prep/aie-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|^error:|ModuleNotFoundError/m;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
// Built in pieces so this file holds no path of its own.
const LOCAL_PATH_RE = new RegExp(["[A-Za-z]:\\\\", "Users\\\\|", "/", "home/|/", "Users/"].join(""));
const MCP_FILE = "helpdesk_mcp_server.py";

/** Pure: generated practice files against the files on disk (name -> Buffer). */
export function downloadProblems(generated, onDisk) {
  const out = [];
  for (const [name, buf] of Object.entries(generated)) {
    if (!onDisk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/ai-engineer`);
    else if (!Buffer.from(buf).equals(onDisk[name])) out.push(`downloads/${name}: differs from generate(): run node scripts/prep/aie-data.mjs --write`);
  }
  for (const name of Object.keys(onDisk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: the MCP server shown on the page against the downloadable file. */
export function mcpShownProblems(shown, file) {
  return shown === (file ?? "").replace(/\r\n/g, "\n").replace(/\n+$/, "") ? [] : [`mcp-server.ts: MCP_SERVER_PY differs from downloads/${MCP_FILE}`];
}

/** Pure: records against their scripts (and fresh re-runs, where made). */
export function recordProblems(kind, scripts, records, fresh = {}) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no record (run scripts/prep/aie-runs.mjs)`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its record: re-run it`);
    if (r.exit !== 0) out.push(`${kind}/${id}: record exited ${r.exit}`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: a record needs an engine and an ISO date`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: record has no output`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text`);
    if (LOCAL_PATH_RE.test(r.output ?? "") || LOCAL_PATH_RE.test(r.command ?? "")) out.push(`${kind}/${id}: a local user path is in the record`);
    if (r.check !== undefined) out.push(`${kind}/${id}: these records never carry a check`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`${kind}/${id}: re-run exited ${f.code}`);
    if (f && f.output !== r.output) out.push(`${kind}/${id}: re-run output differs from the record`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: the practice files now against the hashes stored at the runs. */
export function inputProblems(now, stored) {
  const out = [];
  for (const [k, h] of Object.entries(now)) if (stored[k] !== h) out.push(`inputs: ${k} changed since the tasks ran: re-run scripts/prep/aie-runs.mjs`);
  for (const k of Object.keys(stored)) if (!(k in now)) out.push(`inputs: ${k} is stored but no longer generated`);
  return out;
}

/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) if (m[1].toLowerCase() !== "example.com") out.push(`${name}: e-mail address outside example.com: ${m[0]}`);
  return out;
}

/** Pure: the page's claims against the records and the scripted list. */
export function workbookProblems(wb, ids, scripted, label) {
  const out = [];
  const runIds = new Set([...ids.build, ...ids.once]);
  const items = new Map(wb.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
  for (const id of runIds) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a run record but no task`); continue; }
    if (i.verification?.status !== "run-verified") out.push(`${id}: has a run record but shows "${i.verification?.status}"`);
  }
  for (const id of scripted) if (!runIds.has(id)) out.push(`${id}: listed as scripted but has no run record`);
  for (const i of items.values()) {
    const v = i.verification ?? {};
    const says = (v.method ?? "").includes(label);
    if (v.status === "run-verified" && !runIds.has(i.id)) out.push(`${i.id}: shown as run but has no run record`);
    if (scripted.includes(i.id) && !says) out.push(`${i.id}: a scripted task must say "${label.split(":")[0]}"`);
    if (!scripted.includes(i.id) && says) out.push(`${i.id}: carries the scripted label but is not listed as scripted`);
    if (v.status === "code-reviewed" && !/not executed/.test(v.method ?? "")) out.push(`${i.id}: a reviewed item must say "not executed"`);
  }
  return out;
}

function loadModule(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-aie-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const problems = [];
  const notes = [];

  const onDisk = Object.fromEntries(readdirSync(OUT_DIR).map((n) => [n, readFileSync(join(OUT_DIR, n))]));
  problems.push(...downloadProblems(generate(), onDisk));
  const { MCP_SERVER_PY } = loadModule("lib/data/prep/ai-engineer/mcp-server.ts");
  problems.push(...mcpShownProblems(MCP_SERVER_PY, onDisk[MCP_FILE]?.toString("utf8")));

  const build = tasksIn(BUILD_DIR);
  const buildRecs = readRecords(RECORDS.build);
  const fresh = {};
  const py = process.env.PREP_AIE_PYTHON;
  if (py && existsSync(py)) {
    const e = await engines(py);
    const want = buildRecs[Object.keys(build)[0]]?.engine;
    if (e.build === want) for (const [id, t] of Object.entries(build)) fresh[id] = await runTask(t, py);
    else notes.push(`build tasks not re-run: PREP_AIE_PYTHON has ${e.build}, the records have ${want}`);
  } else notes.push("build tasks not re-run: set PREP_AIE_PYTHON to a Python with the recorded rank-bm25, NumPy, jsonschema and mcp versions to re-run them");
  problems.push(...recordProblems("build", Object.fromEntries(Object.entries(build).map(([id, t]) => [id, readScript(t.path)])), buildRecs, fresh));

  const once = tasksIn(ONCE_DIR);
  problems.push(...recordProblems("once", Object.fromEntries(Object.entries(once).map(([id, t]) => [id, readScript(t.path)])), readRecords(RECORDS.once)));
  problems.push(...inputProblems(inputs(), readRecords(INPUTS)));

  for (const [name, buf] of Object.entries(onDisk)) problems.push(...syntheticProblems(`downloads/${name}`, buf.toString("utf8")));
  for (const f of Object.values(RECORDS)) problems.push(...syntheticProblems(f.slice(ROOT.length + 1).replace(/\\/g, "/"), readFileSync(f, "utf8")));

  const { aiEngineer } = loadModule("lib/data/prep/ai-engineer/index.ts");
  const { SCRIPTED, SCRIPTED_LABEL } = loadModule("lib/data/prep/ai-engineer/sources.ts");
  problems.push(...workbookProblems(aiEngineer, { build: Object.keys(build), once: Object.keys(once) }, SCRIPTED, SCRIPTED_LABEL));

  if (problems.length) { console.log(`test:prep-ai-engineer — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  console.log(`test:prep-ai-engineer — OK: ${Object.keys(onDisk).length} practice files identical to generate(), MCP server on the page identical to the download; ${Object.keys(build).length} build record(s) match their scripts (${Object.keys(fresh).length} re-run, output identical); ${Object.keys(once).length} once-run record(s) match their scripts and inputs; ${SCRIPTED.length} scripted task(s) labelled; the page claims exactly these.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const clean = (name, probs) => { if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const py = "print(1)";
  const r = { sha: sha(py), command: py, output: "1", exit: 0, engine: "Python x with rank-bm25 y", date: "2026-12-28" };
  clean("clean record", recordProblems("build", { rg05: py }, { rg05: r }, { rg05: { code: 0, output: "1" } }));
  hit("no record", recordProblems("build", { rg05: py }, {}), "no record");
  hit("script edited", recordProblems("build", { rg05: py + "\n" }, { rg05: r }), "changed since");
  hit("re-run differs", recordProblems("build", { rg05: py }, { rg05: r }, { rg05: { code: 0, output: "2" } }), "differs");
  hit("re-run fails", recordProblems("build", { rg05: py }, { rg05: r }, { rg05: { code: 1, output: "1" } }), "re-run exited 1");
  hit("failed record", recordProblems("once", { rg06: py }, { rg06: { ...r, exit: 2 } }), "exited 2");
  hit("no date", recordProblems("build", { rg05: py }, { rg05: { ...r, date: "today" } }), "ISO date");
  hit("error text", recordProblems("build", { rg05: py }, { rg05: { ...r, output: "ModuleNotFoundError: No module named x" } }), "error text");
  const lp = ["C:", "Users", "someone", "x"].join("\\");
  hit("local path", recordProblems("build", { rg05: py }, { rg05: { ...r, output: `wrote ${lp}` } }), "local user path");
  hit("check on a run", recordProblems("build", { rg05: py }, { rg05: { ...r, check: "x" } }), "never carry a check");
  hit("orphan record", recordProblems("build", {}, { rg05: r }), "record without a script");
  const g = { "a.jsonl": Buffer.from("x\n") };
  clean("clean downloads", downloadProblems(g, { "a.jsonl": Buffer.from("x\n") }));
  hit("download edited", downloadProblems(g, { "a.jsonl": Buffer.from("y\n") }), "differs");
  hit("download missing", downloadProblems(g, {}), "missing");
  hit("stray download", downloadProblems(g, { "a.jsonl": Buffer.from("x\n"), "b.py": Buffer.from("") }), "not generated");
  clean("MCP server shown = file", mcpShownProblems("import os", "import os\n"));
  hit("MCP server shown differs", mcpShownProblems("import os", "import sys\n"), "differs");
  clean("inputs unchanged", inputProblems({ a: "1" }, { a: "1" }));
  hit("inputs changed", inputProblems({ a: "2" }, { a: "1" }), "changed since");
  hit("input dropped", inputProblems({}, { a: "1" }), "no longer generated");
  clean("example.com address", syntheticProblems("t", "u0001@example.com"));
  hit("real-looking address", syntheticProblems("t", "u0001@mail.invalid"), "outside example.com");
  const L = "Run with a scripted model, not a real LLM: replies are fixed.";
  const task = (id, status, method = "m") => ({ id, type: "task", verification: { status, method } });
  const wb = (...items) => ({ sections: [{ items }] });
  const ids = { build: ["rg05", "ag03"], once: ["rg06"] };
  clean("clean page", workbookProblems(wb(task("rg05", "run-verified"), task("ag03", "run-verified", `Run by … ${L}`), task("rg06", "run-verified")), ids, ["ag03"], L));
  hit("run task not run-verified", workbookProblems(wb(task("rg05", "author-reviewed"), task("ag03", "run-verified", L), task("rg06", "run-verified")), ids, ["ag03"], L), 'shows "author-reviewed"');
  hit("scripted label missing", workbookProblems(wb(task("rg05", "run-verified"), task("ag03", "run-verified"), task("rg06", "run-verified")), ids, ["ag03"], L), "scripted task must say");
  hit("scripted label on a real run", workbookProblems(wb(task("rg05", "run-verified", L), task("ag03", "run-verified", L), task("rg06", "run-verified")), ids, ["ag03"], L), "not listed as scripted");
  hit("scripted id without a record", workbookProblems(wb(), { build: [], once: [] }, ["ag99"], L), "no run record");
  hit("stray run", workbookProblems(wb({ id: "f01", type: "qa", verification: { status: "run-verified" } }), { build: [], once: [] }, [], L), "no run record");
  hit("SDK code not saying not executed", workbookProblems(wb(task("fw02", "code-reviewed", "Reviewed against docs.")), { build: [], once: [] }, [], L), "not executed");
  console.log(fail ? `test:prep-ai-engineer self-test — ${fail} FAIL` : "test:prep-ai-engineer self-test — OK (29 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
