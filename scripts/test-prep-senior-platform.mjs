// Senior DevOps & Platform Engineer workbook gate (PREP19, 2027-01-02). Run with:
//   npm run test:prep-senior-platform   (self-test: node scripts/test-prep-senior-platform.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; the buggy code in
// "Read this code" is shown failing, then fixed; design numbers come only
// from the fixture; Sandbox labs are "Reviewed against OpenShift 4.18 docs,
// not executed" with an "Example output"; synthetic data only. Records are
// written by scripts/prep/senior-platform-runs.mjs. This gate checks the
// records, the downloads and the page's claims; check:prep checks that the
// page's code and output equal the records.
//
// 1. Downloads: public/downloads/prep/senior-platform equals
//    scripts/prep/senior-platform-data.mjs's generate() byte for byte.
// 2. pytest records: script SHA-256 always; RE-RUN and compared byte for
//    byte when PREP_SP_PYTHON has the recorded Python and pytest.
// 3. bash records: script SHA-256 always; RE-RUN on Linux/macOS when bash and
//    jq are on PATH (PREP_SP_TOOLS is put first). Same engine as the record:
//    output compared byte for byte; another engine: exit 0 required, and a
//    changed output is a note (jq and awk builds differ in small ways).
// 4. Read-code Python records show the bug failing (XFAIL) and the fix passing.
// 5. Design: every number in the design section is a fixture value
//    (design-fixture.ts) or a counting number 0-6 (steps and scores).
// 6. Labs: code-reviewed, "not executed", and an "Example output".
// 7. Synthetic data (e-mail only @example.com), no local user path, no error
//    text in a record; the page claims exactly the records; 196 items; the
//    mock has 40 questions.
// 8. Starter links (PREP19c): every link into the downloads folder points at
//    a file that exists there, and every task with its own download file
//    (<folder>/<id>.<ext>: py/, sh/, read-code/) links that file in "Try in"
//    (PREP19d).
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { RECORDS, ROOT, engines, readRecords, readScript, run, runPy, runSh, sha, tasksIn } from "./prep/senior-platform-runs.mjs";
import { OUT_DIR, generate, onDisk } from "./prep/senior-platform-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|ModuleNotFoundError/m;
// pytest only: a failed or erroring test (bash tasks print ERROR/FAILED as log data).
const PYTEST_FAIL_RE = /^(?:FAILED|ERROR) |^E {3}|\b\d+ (?:failed|errors?)\b/m;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
// Built in pieces so this file holds no path of its own.
const LOCAL_PATH_RE = new RegExp(["[A-Za-z]:\\\\", "Users\\\\|", "/", "home/|/", "Users/|", "AppData"].join(""));
export const EXPECTED_ITEMS = 196;
export const EXPECTED_MOCK = 40;
export const LAB_IDS = Array.from({ length: 14 }, (_, i) => `ol${String(i + 2).padStart(2, "0")}`);

/** Pure: generated downloads against the files on disk (name -> Buffer). */
export function downloadProblems(generated, disk) {
  const out = [];
  for (const [name, text] of Object.entries(generated)) {
    if (!disk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/senior-platform`);
    else if (!Buffer.from(text).equals(disk[name])) out.push(`downloads/${name}: differs from the run scripts: run node scripts/prep/senior-platform-data.mjs --write`);
  }
  for (const name of Object.keys(disk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: records against their scripts (and fresh re-runs, where made). `exact`: a changed output is a problem. */
export function recordProblems(kind, scripts, records, fresh = {}, exact = true, notes = []) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no record (run scripts/prep/senior-platform-runs.mjs --${kind})`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its record: re-run it`);
    if (r.exit !== 0) out.push(`${kind}/${id}: record exited ${r.exit}`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: a record needs an engine and an ISO date`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: record has no output`);
    if (ERROR_RE.test(r.output ?? "") || (kind === "py" && PYTEST_FAIL_RE.test(r.output ?? ""))) out.push(`${kind}/${id}: output contains error text`);
    if (LOCAL_PATH_RE.test(r.output ?? "") || LOCAL_PATH_RE.test(r.command ?? "")) out.push(`${kind}/${id}: a local user path is in the record`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`${kind}/${id}: re-run exited ${f.code}`);
    if (f && f.code === 0 && f.output !== r.output) (exact ? out : notes).push(`${kind}/${id}: re-run output differs from the record`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: a Python read-code record must show the buggy version failing and the fix passing. */
export function xfailProblems(records) {
  const out = [];
  for (const [id, r] of Object.entries(records)) {
    if (!id.startsWith("rc")) continue;
    if (!/# ==== BUGGY ====/.test(r.command ?? "")) out.push(`py/${id}: a read-code task needs its buggy version in the script`);
    if (!/\bXFAIL\b/.test(r.output ?? "") || !/\b1 xfailed\b/.test(r.output ?? "")) out.push(`py/${id}: the buggy version must be shown failing (XFAIL)`);
    if (!/\bPASSED\b/.test(r.output ?? "") || !/\b\d+ passed\b/.test(r.output ?? "")) out.push(`py/${id}: the fixed version must be shown passing`);
    if (/\bXPASS\b/.test(r.output ?? "")) out.push(`py/${id}: the buggy version passed: it no longer shows the bug`);
  }
  return out;
}

/** Pure: prose of an item or section, without code blocks. */
const prose = (v) => JSON.stringify(v).replace(/```[\s\S]*?```/g, " ");
/** Pure: numbers in a text, ids (ds07, py30, p95, EX280, v1.37, IPv4, 5xx) removed. */
export function numbersIn(text) {
  const t = (text ?? "")
    .replace(/\\[nrt"]/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[A-Za-z]+[-_]?\d+(?:\.\d+)*[A-Za-z]*\b/g, " ")
    .replace(/\b\d+(?:xx|[A-Za-z]+\d+)\b/g, " ");
  return [...t.matchAll(/(?<![\w.])\d+(?:,\d{3})*(?:\.\d+)?(?![\w])/g)].map((m) => m[0]);
}
/** Pure: design numbers outside the fixture. */
export function designNumberProblems(section, allowed) {
  const out = [];
  const ok = (n) => allowed.has(n) || allowed.has(n.replace(/,/g, "")) || /^[0-6]$/.test(n);
  if (!section) return ["design: section missing"];
  for (const [where, v] of [["design intro", section.intro], ...section.items.map((i) => [`design#${i.id}`, { ...i, verification: undefined }])]) {
    for (const n of new Set(numbersIn(prose(v)))) if (!ok(n)) out.push(`${where}: the number ${n} is not in design-fixture.ts: add it there or drop it`);
  }
  return out;
}

/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of (text ?? "").replace(/\\[nrt]/g, " ").matchAll(/(?<![\w.+-])[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) if (m[1].toLowerCase() !== "example.com") out.push(`${name}: e-mail address outside example.com: ${m[0]}`);
  return out;
}

/** Pure: the page's claims against the records, the labs, and the counts. */
export function workbookProblems(wb, runIds, mockCount, expectedItems = EXPECTED_ITEMS) {
  const out = [];
  const ids = new Set(runIds);
  const all = wb.sections.flatMap((s) => s.items);
  const items = new Map(all.map((i) => [i.id, i]));
  if (all.length !== expectedItems) out.push(`the workbook has ${all.length} items, the task's table says ${expectedItems}`);
  if (mockCount !== EXPECTED_MOCK) out.push(`the mock has ${mockCount} questions, the task says ${EXPECTED_MOCK}`);
  for (const id of ids) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: has a run record but no task`); continue; }
    if (i.verification?.status !== "run-verified") out.push(`${id}: has a run record but shows "${i.verification?.status}"`);
  }
  for (const i of items.values()) {
    const v = i.verification ?? {};
    if (v.status === "run-verified" && !ids.has(i.id)) out.push(`${i.id}: shown as run but has no run record`);
    if (v.status === "run-verified" && i.type !== "task") out.push(`${i.id}: only tasks may be run-verified`);
    if (v.status === "code-reviewed" && !/not executed/.test(v.method ?? "")) out.push(`${i.id}: a reviewed item must say "not executed"`);
    out.push(...syntheticProblems(i.id, JSON.stringify(i)));
  }
  for (const id of LAB_IDS) {
    const i = items.get(id);
    if (!i || i.type !== "task") { out.push(`${id}: lab task missing`); continue; }
    if (i.verification?.status !== "code-reviewed") out.push(`${id}: a Sandbox lab must be code-reviewed, not "${i.verification?.status}"`);
    if (!/OpenShift 4\.18/.test(i.verification?.method ?? "") && !/4\.18/.test(i.verification?.method ?? "")) out.push(`${id}: a lab must name the OpenShift 4.18 docs it was reviewed against`);
    if (!/^Example output/.test(i.expected ?? "")) out.push(`${id}: a lab's output must be labelled "Example output"`);
  }
  return out;
}

const DL_LINK_RE = /\]\(\/downloads\/prep\/senior-platform\/([^)#?\s]+)\)/g;

/** Pure: links into the downloads folder that point at no file, and tasks with their own download file that do not link it. */
export function starterLinkProblems(wb, files) {
  const have = new Set(files);
  const out = [];
  for (const i of wb.sections.flatMap((s) => s.items)) {
    for (const m of JSON.stringify(i).matchAll(DL_LINK_RE)) if (!have.has(m[1])) out.push(`${i.id}: links a download that does not exist: ${m[1]}`);
    if (i.type !== "task") continue;
    for (const own of files.filter((f) => f.split("/").pop().replace(/\.[^.]+$/, "") === i.id)) {
      if (!(i.tryIn ?? "").includes(`/downloads/prep/senior-platform/${own})`)) out.push(`${i.id}: "Try in" does not link its own file ${own}`);
    }
  }
  return out;
}

function loadModule(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-sp-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const scriptsOf = (kind) => Object.fromEntries(Object.entries(tasksIn(kind)).map(([id, p]) => [id, readScript(p)]));

async function has(cmd, dir) {
  const r = await run(cmd, ["--version"], { env: { ...process.env, PATH: [dir, process.env.PATH].filter(Boolean).join(delimiter) } });
  return r.code === 0;
}

async function main() {
  const problems = [];
  const notes = [];

  const disk = onDisk(OUT_DIR);
  problems.push(...downloadProblems(generate(), disk));

  const recs = { py: readRecords(RECORDS.py), sh: readRecords(RECORDS.sh) };
  const fresh = { py: {}, sh: {} };

  // pytest: re-run when the recorded Python and pytest are configured.
  const py = process.env.PREP_SP_PYTHON;
  if (py && existsSync(py)) {
    try {
      const e = await engines("py", { py });
      const want = Object.values(recs.py)[0]?.engine;
      if (e === want) for (const [id, p] of Object.entries(tasksIn("py"))) fresh.py[id] = await runPy(p, py);
      else notes.push(`py tasks not re-run: PREP_SP_PYTHON has "${e}", the records have "${want}"`);
    } catch (err) { notes.push(`py tasks not re-run: ${err.message}`); }
  } else notes.push("py tasks not re-run: set PREP_SP_PYTHON to a Python with the recorded pytest version to re-run them (script SHA-256 checked)");
  problems.push(...recordProblems("py", scriptsOf("py"), recs.py, fresh.py));
  problems.push(...xfailProblems(recs.py));

  // bash: re-run on Linux/macOS when bash and jq are there.
  const tools = process.env.PREP_SP_TOOLS;
  let shExact = true;
  if (process.platform !== "win32" && (await has("bash", tools)) && (await has("jq", tools))) {
    const e = await engines("sh", { dir: tools });
    const want = Object.values(recs.sh)[0]?.engine;
    shExact = e === want;
    if (!shExact) notes.push(`sh tasks re-run on "${e}"; the records are from "${want}", so exit codes were required and output changes are notes`);
    for (const [id, p] of Object.entries(tasksIn("sh"))) fresh.sh[id] = await runSh(p, id, tools);
  } else notes.push("sh tasks not re-run: they run on Linux with bash and jq (script SHA-256 checked)");
  problems.push(...recordProblems("sh", scriptsOf("sh"), recs.sh, fresh.sh, shExact, notes));

  for (const [kind, rs] of Object.entries(recs)) for (const [id, r] of Object.entries(rs)) problems.push(...syntheticProblems(`${kind}/${id}`, `${r.command}\n${r.output}`));
  for (const [name, buf] of Object.entries(disk)) {
    const t = buf.toString("utf8");
    problems.push(...syntheticProblems(`downloads/${name}`, t));
    if (LOCAL_PATH_RE.test(t)) problems.push(`downloads/${name}: a local user path is in the file`);
  }

  const { seniorPlatform } = loadModule("lib/data/prep/senior-platform/index.ts");
  const { fixtureNumbers } = loadModule("lib/data/prep/senior-platform/design-fixture.ts");
  const { prepSeniorPlatformMock } = loadModule("lib/data/practice/sets/prep-senior-platform-mock.ts");
  const runIds = Object.values(recs).flatMap((r) => Object.keys(r));
  problems.push(...workbookProblems(seniorPlatform, runIds, prepSeniorPlatformMock.questions.length));
  problems.push(...designNumberProblems(seniorPlatform.sections.find((s) => s.slug === "design"), fixtureNumbers()));
  problems.push(...starterLinkProblems(seniorPlatform, Object.keys(disk)));

  if (problems.length) { console.log(`test:prep-senior-platform — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  const n = (k) => Object.keys(recs[k]).length, m = (k) => Object.keys(fresh[k]).length;
  console.log(`test:prep-senior-platform — OK: ${Object.keys(disk).length} downloads identical to the run scripts; ${n("py")} pytest record(s) (${m("py")} re-run) and ${n("sh")} bash record(s) (${m("sh")} re-run) match their scripts; ${Object.keys(recs.py).filter((k) => k.startsWith("rc")).length} read-code records show the bug failing and the fix passing; design numbers all from the fixture; ${LAB_IDS.length} labs reviewed, not executed; the page claims exactly these records; every starter link points at a file in the downloads and every task with a download file links its own.`);
}

function selfTest() {
  let fail = 0, cases = 0;
  const H = (name, probs, needle) => { cases++; if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const C = (name, probs) => { cases++; if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  const py = "def f():\n    return 1\n\ndef test_f():\n    assert f() == 1";
  const out = "test_task.py::test_f PASSED\n1 passed";
  const r = { sha: sha(py), command: py, output: out, exit: 0, engine: "Python 3.14.6 with pytest 9.2.0", date: "2027-01-02" };
  C("clean record", recordProblems("py", { py01: py }, { py01: r }, { py01: { code: 0, output: out } }));
  H("no record", recordProblems("py", { py01: py }, {}), "no record");
  H("script edited", recordProblems("py", { py01: py + "\n" }, { py01: r }), "changed since");
  H("re-run differs", recordProblems("py", { py01: py }, { py01: r }, { py01: { code: 0, output: out + "!" } }), "differs from the record");
  const notes = [];
  C("other engine, output differs (note only)", recordProblems("sh", { sh01: py }, { sh01: r }, { sh01: { code: 0, output: "x" } }, false, notes));
  if (!notes.length) { fail++; console.log("  FAIL: other engine — no note"); }
  H("re-run fails", recordProblems("sh", { sh01: py }, { sh01: r }, { sh01: { code: 1, output: out } }, false), "re-run exited 1");
  H("failed record", recordProblems("py", { py01: py }, { py01: { ...r, exit: 1 } }), "exited 1");
  H("no date", recordProblems("py", { py01: py }, { py01: { ...r, date: "today" } }), "ISO date");
  H("error text", recordProblems("py", { py01: py }, { py01: { ...r, output: "ModuleNotFoundError: No module named pytest" } }), "error text");
  H("failed test in output", recordProblems("py", { py01: py }, { py01: { ...r, output: "FAILED test_task.py::test_f" } }), "error text");
  const lp = ["C:", "Users", "someone", "x"].join("\\");
  H("local path", recordProblems("py", { py01: py }, { py01: { ...r, output: `run in ${lp}` } }), "local user path");
  H("orphan record", recordProblems("py", {}, { py01: r }), "record without a script");
  // Read-code.
  const rc = { command: "# ==== BUGGY ====\n# ==== SOLUTION ====", output: "XFAIL test_task.py::test_bug\nPASSED test_task.py::test_fix\n1 passed, 1 xfailed" };
  C("read-code shows bug and fix", xfailProblems({ rc03: rc }));
  H("read-code bug not shown failing", xfailProblems({ rc03: { ...rc, output: "PASSED x\n2 passed" } }), "shown failing");
  H("read-code bug passes", xfailProblems({ rc03: { ...rc, output: rc.output + "\nXPASS x" } }), "no longer shows the bug");
  H("read-code without buggy section", xfailProblems({ rc03: { ...rc, command: "# ==== SOLUTION ====" } }), "buggy version");
  // Downloads.
  const g = { "py/py01.py": "x\n" };
  C("clean downloads", downloadProblems(g, { "py/py01.py": Buffer.from("x\n") }));
  H("download edited", downloadProblems(g, { "py/py01.py": Buffer.from("y\n") }), "differs");
  H("download missing", downloadProblems(g, {}), "missing");
  H("stray download", downloadProblems(g, { "py/py01.py": Buffer.from("x\n"), "a.zip": Buffer.from("") }), "not generated");
  // Design numbers.
  const allowed = new Set(["40", "1,200", "1200", "4.18", "95"]);
  const sec = (text) => ({ slug: "design", intro: "Six steps (ds01–ds06), rubric ds07.", items: [{ id: "ds08", type: "qa", answer: text, verification: { method: "read 2027-01-02" } }] });
  C("fixture numbers pass", designNumberProblems(sec("40 teams, 1,200 req/s at p95 on OCP 4.18; score 0-2; step 3; ```\nsleep 35\n```"), allowed));
  H("number not in fixture", designNumberProblems(sec("a 35-minute timer"), allowed), "the number 35");
  H("edited fixture number", designNumberProblems(sec("41 teams"), allowed), "the number 41");
  C("ids and status codes ignored", designNumberProblems(sec("see py30, EX280, v1.37 and 5xx errors on IPv4"), allowed));
  // Synthetic data.
  C("example.com address", syntheticProblems("t", "ops@example.com"));
  H("real address after an escaped newline", syntheticProblems("t", JSON.stringify("x\nhr@corp.invalid")), "outside example.com");
  C("decorator after an escaped newline", syntheticProblems("t", JSON.stringify("x\n@pytest.fixture")));
  C("ERROR log line in a bash record", recordProblems("sh", { sh05: py }, { sh05: { ...r, output: "10:01 ERROR timeout" } }));
  H("real-looking address", syntheticProblems("t", "someone@mail.invalid"), "outside example.com");
  // The page.
  const task = (id, status, method = "m", extra = {}) => ({ id, type: "task", task: "t", verification: { status, method }, ...extra });
  const labs = LAB_IDS.map((id) => task(id, "code-reviewed", "Reviewed against the OpenShift 4.18 docs, not executed.", { expected: "Example output:\n\nx" }));
  const wb = (...items) => ({ sections: [{ slug: "labs", items: [...labs, ...items] }] });
  C("clean page", workbookProblems(wb(task("py01", "run-verified")), ["py01"], 40, labs.length + 1));
  H("run task not run-verified", workbookProblems(wb(task("py01", "author-reviewed")), ["py01"], 40, labs.length + 1), 'shows "author-reviewed"');
  H("stray run", workbookProblems(wb(task("py02", "run-verified")), [], 40, labs.length + 1), "no run record");
  H("a note marked run", workbookProblems(wb({ id: "w01", type: "note", verification: { status: "run-verified", method: "m" } }), [], 40, labs.length + 1), "only tasks may be run-verified");
  H("lab marked run", workbookProblems({ sections: [{ slug: "labs", items: [task("ol02", "run-verified"), ...labs.slice(1)] }] }, ["ol02"], 40, labs.length), "ol02: a Sandbox lab must be code-reviewed");
  H("lab without Example output", workbookProblems({ sections: [{ slug: "labs", items: [{ ...labs[0], expected: "pod/x created" }, ...labs.slice(1)] }] }, [], 40, labs.length), "Example output");
  H("lab without not executed", workbookProblems({ sections: [{ slug: "labs", items: [{ ...labs[0], verification: { status: "code-reviewed", method: "Reviewed against the OpenShift 4.18 docs." } }, ...labs.slice(1)] }] }, [], 40, labs.length), "not executed");
  H("item count", workbookProblems(wb(), [], 40, 196), "the task's table says 196");
  H("mock count", workbookProblems(wb(), [], 39, labs.length), "the mock has 39");
  H("real e-mail on the page", workbookProblems(wb({ id: "js01", type: "qa", answer: "write to hr@corp.invalid", verification: { status: "author-reviewed", method: "m" } }), [], 40, labs.length + 1), "outside example.com");
  const sw = (...items) => ({ sections: [{ slug: "x", items }] });
  const starter = (id, tryIn) => ({ id, type: "task", tryIn });
  const FILES = ["README.md", "py/py01.py", "sh/sh01.sh", "read-code/rc03.py", "py/fl01.py"];
  const L = (f) => `[starter](/downloads/prep/senior-platform/${f})`;
  C("own starter links", starterLinkProblems(sw(starter("py01", `${L("py/py01.py")} ${L("README.md")}`), starter("sh01", L("sh/sh01.sh"))), FILES));
  H("link to a missing file", starterLinkProblems(sw(starter("py01", `${L("py/py01.py")} ${L("py/py99.py")}`)), FILES), "does not exist: py/py99.py");
  H("task links only the README", starterLinkProblems(sw(starter("py01", L("README.md"))), FILES), "does not link its own file py/py01.py");
  H("task links another task's starter", starterLinkProblems(sw(starter("sh01", L("py/py01.py"))), FILES), "does not link its own file sh/sh01.sh");
  H("missing link in a note", starterLinkProblems(sw({ id: "w01", type: "note", body: [{ md: L("sh/sh02.sh") }] }), FILES), "w01: links a download that does not exist");
  H("read-code task links only the README", starterLinkProblems(sw(starter("rc03", L("README.md"))), FILES), "does not link its own file read-code/rc03.py");
  H("mock B task without its starter", starterLinkProblems(sw(starter("fl01", "Timer on.")), FILES), "does not link its own file py/fl01.py");
  C("read-code and mock B tasks link their own files", starterLinkProblems(sw(starter("rc03", L("read-code/rc03.py")), starter("fl01", L("py/fl01.py"))), FILES));
  C("a task with no download file (lab) needs no link", starterLinkProblems(sw(starter("ol02", "Sandbox")), FILES));
  console.log(fail ? `test:prep-senior-platform self-test — ${fail} FAIL` : `test:prep-senior-platform self-test — OK (${cases} cases)`);
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
