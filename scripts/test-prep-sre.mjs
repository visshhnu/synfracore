// SRE prep workbook gate (PREP18, 2027-01-02). Run with:
//   npm run test:prep-sre   (self-test: node scripts/test-prep-sre.mjs --self-test)
//
// Owner rules: no "run" label without a stored record; definitions are never
// run-verified; Kubernetes/OpenShift YAML, Litmus, Chaos Mesh, paging tools
// and vendor APMs are reviewed, "not executed"; synthetic data only; chaos
// and load tests only against 127.0.0.1. Records are written by
// scripts/prep/sre-runs.mjs. This gate checks the records, the practice
// service and the downloads; check:prep checks the page text matches the
// records.
//
// 1. Downloads: public/downloads/prep/sre equals scripts/prep/sre-data.mjs's
//    generate() byte for byte, and lib/data/prep/sre/practice-text.ts equals
//    shownModule(); al02, al11 and ob07 show those files exactly.
// 2. Build records (node:test against slo-math.mjs and the practice service):
//    RE-RUN on every predeploy. Same Node.js version as the record: output
//    compared byte for byte; another version: exit code and every test and
//    summary line compared.
// 3. Tool records (promtool / amtool / Alertmanager): re-run and compared
//    byte for byte when PREP_SRE_TOOLS has the recorded versions (bash from
//    PATH, or PREP_SRE_BASH); otherwise script SHA-256 only, with a note.
// 4. pytest and chaos records: the same, with PREP_SRE_PYTHON.
// 5. Once records (OpenTelemetry, k6): script SHA-256 and exit 0.
// 6. The practice files still hash to runs/practice-hash.json.
// 7. Numbers: every number in NUMBER_CLAIMS (page items) and MOCK_CLAIMS (the
//    mock test) appears in the named record's output (thousands commas
//    ignored). Every number in an answer comes from a test.
// 8. Safety: every URL in the practice files, the downloads, the records and
//    the page's code blocks points at 127.0.0.1, localhost or example.com;
//    the chaos scripts and load tests carry a localhost-only guard; every
//    chaos and load task says 127.0.0.1 on the page.
// 9. Synthetic data (e-mail only @example.com), no local user path in a
//    record; the page claims exactly the records; 248 items.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { PRACTICE_FILES, PRACTICE_HASH, PS_DIR, RECORDS, ROOT, engines, practiceHash, readRecords, readScript, runBuild, runChaos, runPy, runTool, sha, tasksIn, toolEngine, toolsFromEnv } from "./prep/sre-runs.mjs";
import { OUT_DIR, SHOWN, SHOWN_TS, generate, shownModule } from "./prep/sre-data.mjs";

const require = createRequire(import.meta.url);
const ERROR_RE = /Traceback \(most recent|command not found|No such file or directory|^error:|ModuleNotFoundError|EADDRINUSE/m;
const iso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");
// Built in pieces so this file holds no path of its own.
const LOCAL_PATH_RE = new RegExp(["[A-Za-z]:\\\\", "Users\\\\|", "/", "home/|/", "Users/|", "AppData"].join(""));
export const EXPECTED_ITEMS = 248;

/** [item id, literal on the page, "kind:record id", literal in the output (default: the same)]. */
export const NUMBER_CLAIMS = [
  ["q03", "43.2 minutes", "build:eb02"], ["q03", "4.32 minutes", "build:eb02"], ["q03", "432", "build:eb02"],
  ["pm06", "43.2 minutes", "build:eb02"],
  ["q05", "99.930%", "build:sl05"], ["q05", "99.130%", "build:sl05"],
  ["q07", "72 hours", "build:eb04"],
  ["q09", "14.4", "build:al03"],
  ["q14", "188.3 ms", "build:sl09"], ["q14", "1800 ms", "build:sl09"],
  ["db01", "188.3 ms", "build:sl09"], ["db01", "1800 ms", "build:sl09"],
  ["q24", "64 attempts", "build:rd05"], ["db08", "64 attempts", "build:rd05"],
  ["q24", "170", "chaos:ch05"], ["q24", "16 on the practice", "chaos:ch06", "16"],
  ["q28", "100 requests in flight", "build:cp04"], ["q29", "3174 req/s", "build:cp05"],
  ["rd15", "99.6%", "build:sl12", "99.6006%"],
  ["ch05", "16 attempts", "chaos:ch05", "attempts per failed user: 16"], ["ch05", "160 of the 170", "chaos:ch05", "170 (160 during the outage)"],
  ["ch06", "from 170 to 16", "chaos:ch06", "front door: 16"], ["ch06", "from 160 to 6", "chaos:ch06", "16 (6 during the outage)"],
  ["cp07", "156,763 requests", "once:cp07", "http_reqs......................: 156763"], ["cp07", "p95 2.1 ms", "once:cp07", "p(95)=2.1ms"],
  ["cp08", "1,030 alarms", "once:cp08", "backlog=1030"], ["rd17", "backlog 1,030", "once:cp08", "backlog=1030"],
  ["al08", "within 3 minutes", "tool:al04", "eval_time: 363m"], ["al08", "between 40 and 46 minutes", "tool:al04", "eval_time: 406m"],
  ["al04", "about 43 minutes", "build:al03", "43.2"],
];
/** [mock question number, literal in the question or options, "kind:record id", literal in the output]. */
export const MOCK_CLAIMS = [
  [4, "99.6%", "build:sl12", "99.6006%"], [3, "1,800 ms", "build:sl09", "1800 ms"], [3, "188 ms", "build:sl09", "188.3 ms"],
  [6, "43.2 minutes", "build:eb02"], [7, "10x", "build:eb04"], [8, "2,592", "build:eb03", "allowed failures: 2592"],
  [33, "64", "build:rd05", "64 attempts"], [38, "100", "build:cp04", "100 requests in flight"],
];

const num = (s) => (s ?? "").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
/** Page text of an item, without the stored code and output (so a claim can't pass just because the output holds it). */
export const itemText = (i) => JSON.stringify({ ...i, solution: undefined, output: undefined, verification: undefined });

/** Pure: generated downloads against the files on disk (name -> Buffer). */
export function downloadProblems(generated, onDisk) {
  const out = [];
  for (const [name, buf] of Object.entries(generated)) {
    if (!onDisk[name]) out.push(`downloads/${name}: generated but missing from public/downloads/prep/sre`);
    else if (!Buffer.from(buf).equals(onDisk[name])) out.push(`downloads/${name}: differs from the practice service: run node scripts/prep/sre-data.mjs --write`);
  }
  for (const name of Object.keys(onDisk)) if (!(name in generated)) out.push(`downloads/${name}: on disk but not generated`);
  return out;
}

/** Pure: the summary lines of a node:test run (test names and counts), for a cross-version compare. */
export const testLines = (out) => (out ?? "").split("\n").filter((l) => /^\s*(✔|✖|⚠|﹣|ℹ (tests|suites|pass|fail|cancelled|skipped|todo) )/.test(l)).map((l) => l.trim().replace(/^⚠ (?=.* # )/u, "✖ "));

/** Pure: records against their scripts (and fresh re-runs, where made). */
export function recordProblems(kind, scripts, records, fresh = {}, exact = true) {
  const out = [];
  for (const [id, script] of Object.entries(scripts)) {
    const r = records[id];
    if (!r) { out.push(`${kind}/${id}: no record (run scripts/prep/sre-runs.mjs --${kind})`); continue; }
    if (r.sha !== sha(script) || r.command !== script) out.push(`${kind}/${id}: the script changed since its record: re-run it`);
    if (r.exit !== 0) out.push(`${kind}/${id}: record exited ${r.exit}`);
    if (!r.engine || !iso(r.date)) out.push(`${kind}/${id}: a record needs an engine and an ISO date`);
    if (!r.output?.trim()) out.push(`${kind}/${id}: record has no output`);
    if (ERROR_RE.test(r.output ?? "")) out.push(`${kind}/${id}: output contains error text`);
    if (LOCAL_PATH_RE.test(r.output ?? "") || LOCAL_PATH_RE.test(r.command ?? "")) out.push(`${kind}/${id}: a local user path is in the record`);
    if (r.check !== undefined) out.push(`${kind}/${id}: these records never carry a check`);
    const f = fresh[id];
    if (f && f.code !== 0) out.push(`${kind}/${id}: re-run exited ${f.code}`);
    if (f && exact && f.output !== r.output) out.push(`${kind}/${id}: re-run output differs from the record`);
    if (f && !exact && testLines(f.output).join("\n") !== testLines(r.output).join("\n")) out.push(`${kind}/${id}: re-run tests or counts differ from the record`);
  }
  for (const id of Object.keys(records)) if (!(id in scripts)) out.push(`${kind}/${id}: record without a script`);
  return out;
}

/** Pure: the practice files now against the hashes stored at the runs. */
export function practiceHashProblems(now, stored) {
  const out = [];
  for (const [k, h] of Object.entries(now)) if (stored[k] !== h) out.push(`practice service: ${k} changed since the tasks ran: re-run scripts/prep/sre-runs.mjs (every kind)`);
  for (const k of Object.keys(stored)) if (!(k in now)) out.push(`practice service: ${k} is stored but no longer a practice file`);
  return out;
}

/** Pure: numbers on the page and in the mock against the records (records: "kind:id" -> record). */
export function numberProblems(items, mockQuestions, records, claims = NUMBER_CLAIMS, mockClaims = MOCK_CLAIMS) {
  const out = [];
  const byId = new Map(items.map((i) => [i.id, i]));
  const check = (where, text, lit, key, recLit) => {
    const r = records[key];
    if (!r) { out.push(`${where}: claim "${lit}" names ${key}, which has no record`); return; }
    if (!num(text).includes(num(lit))) out.push(`${where}: "${lit}" is no longer on the page: update NUMBER_CLAIMS or the text`);
    // The test is the script and what it printed: a promtool test asserts at an eval_time and prints SUCCESS.
    if (!num(`${r.command ?? ""}\n${r.output}`).includes(num(recLit ?? lit))) out.push(`${where}: "${recLit ?? lit}" is not in ${key}'s test or output: the number must come from a test`);
  };
  for (const [id, lit, key, recLit] of claims) {
    const i = byId.get(id);
    if (!i) { out.push(`${id}: a number claim for an item that does not exist`); continue; }
    check(id, itemText(i), lit, key, recLit);
  }
  for (const [n, lit, key, recLit] of mockClaims) {
    const q = mockQuestions[n - 1];
    if (!q) { out.push(`mock ${n}: no such question`); continue; }
    check(`mock ${n}`, [q.question, ...q.options, q.explanation].join(" "), lit, key, recLit);
  }
  return out;
}

const ALLOWED_HOST = /^(127\.0\.0\.1|localhost|(?:[\w-]+\.)*example\.com)$/;
/** Pure: URLs in one text that leave this laptop. A ${HOST} / {HOST} placeholder passes only when the same text sets HOST = "127.0.0.1". */
export function urlProblems(name, text) {
  const out = [];
  const localHost = /\bHOST = "127\.0\.0\.1"/.test(text ?? "");
  for (const m of (text ?? "").matchAll(/\bhttps?:\/\/([^/\s"'`:)\\]+)/g)) {
    if (ALLOWED_HOST.test(m[1]) || (localHost && /^\$?\{HOST\}$/.test(m[1]))) continue;
    out.push(`${name}: a URL outside 127.0.0.1/localhost/example.com: ${m[1]}`);
  }
  return out;
}

/** Pure: chaos and load scripts must refuse anything but localhost. */
export function guardProblems(kind, id, script) {
  if (kind === "chaos" && !/assert \w+\.startswith\("http:\/\/127\.0\.0\.1"\)/.test(script)) return [`chaos/${id}: the script needs its localhost-only assert`];
  if (kind === "once" && /k6\/http/.test(script) && !/127\\\.0\\\.0\\\.1\|localhost/.test(script)) return [`once/${id}: the k6 script needs its localhost-only check`];
  return [];
}

/** Pure: synthetic-data problems in one text. */
export function syntheticProblems(name, text) {
  const out = [];
  for (const m of text.matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g)) if (m[1].toLowerCase() !== "example.com") out.push(`${name}: e-mail address outside example.com: ${m[0]}`);
  return out;
}

/** The chaos and load tasks: each must say 127.0.0.1 on the page. */
export const LOCAL_TASKS = ["ch05", "ch06", "cp07", "cp08"];

/** Pure: the page's claims against the records, and the safety wording. */
export function workbookProblems(wb, runIds, shown, expectedItems = EXPECTED_ITEMS) {
  const out = [];
  const ids = new Set(runIds);
  const all = wb.sections.flatMap((s) => s.items);
  const items = new Map(all.map((i) => [i.id, i]));
  if (all.length !== expectedItems) out.push(`the workbook has ${all.length} items, the task's table says ${expectedItems}`);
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
    for (const c of i.solution ?? []) out.push(...urlProblems(`${i.id} code`, c.code));
  }
  for (const id of LOCAL_TASKS) {
    const i = items.get(id);
    if (!i || !/127\.0\.0\.1/.test(`${i.task} ${JSON.stringify(i.after ?? [])}`)) out.push(`${id}: a chaos or load task must say it runs against 127.0.0.1`);
  }
  for (const slug of ["chaos", "capacity"]) {
    const s = wb.sections.find((x) => x.slug === slug);
    if (!s || !/127\.0\.0\.1/.test(s.intro ?? "")) out.push(`${slug}: the section intro must say the runs target 127.0.0.1`);
  }
  const code = (id) => items.get(id)?.body?.find((b) => b.code)?.code?.code;
  for (const [id, file] of [["al02", "slo-rules.yml"], ["al11", "alertmanager.yml"], ["ob07", "otelcol.yml"]]) {
    if (code(id) !== (shown[file] ?? "").replace(/\n+$/, "")) out.push(`${id}: the file shown differs from practice-service/${file}`);
  }
  return out;
}

function loadModule(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-sre-wb-"));
  try {
    const r = buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const scriptsOf = (kind) => Object.fromEntries(Object.entries(tasksIn(kind)).map(([id, t]) => [id, readScript(t.path)]));

async function main() {
  const problems = [];
  const notes = [];

  const generated = generate();
  const onDisk = existsSync(OUT_DIR) ? Object.fromEntries(readdirSync(OUT_DIR).map((n) => [n, readFileSync(join(OUT_DIR, n))])) : {};
  problems.push(...downloadProblems(generated, onDisk));
  if (!existsSync(SHOWN_TS) || readFileSync(SHOWN_TS, "utf8").replace(/\r\n/g, "\n") !== shownModule()) problems.push("lib/data/prep/sre/practice-text.ts: differs from the practice files: run node scripts/prep/sre-data.mjs --write");

  const recs = Object.fromEntries(Object.keys(RECORDS).map((k) => [k, readRecords(RECORDS[k])]));
  const fresh = { build: {}, tool: {}, py: {}, chaos: {} };

  // Build records: re-run every time.
  const build = tasksIn("build");
  for (const [id, t] of Object.entries(build)) fresh.build[id] = await runBuild(t);
  const recorded = Object.values(recs.build)[0]?.engine ?? "";
  const exact = recorded.startsWith(`Node.js ${process.version} `);
  if (!exact) notes.push(`build tasks re-run on Node.js ${process.version}; the records are from "${recorded.split(" (")[0]}", so tests and counts were compared, not the exact layout`);
  problems.push(...recordProblems("build", scriptsOf("build"), recs.build, fresh.build, exact));

  const tools = toolsFromEnv();
  // Tool records: re-run when the recorded promtool and amtool versions are configured.
  if (tools.dirs.length) {
    try {
      const e = await engines("tool", tools);
      const want = new Set(Object.values(recs.tool).map((r) => r.engine));
      if (want.has(e.promtool) && want.has(e.amtool)) {
        for (const [id, t] of Object.entries(tasksIn("tool"))) {
          const script = readScript(t.path);
          if (recs.tool[id] && recs.tool[id].engine !== toolEngine(script, e)) problems.push(`tool/${id}: the record's engine no longer matches the tool the script uses`);
          fresh.tool[id] = await runTool(t, tools);
        }
      } else notes.push(`tool tasks not re-run: PREP_SRE_TOOLS has "${e.promtool}" and "${e.amtool}", the records have ${[...want].map((w) => `"${w}"`).join(" and ")}`);
    } catch (err) { notes.push(`tool tasks not re-run: ${err.message}`); }
  } else notes.push("tool tasks not re-run: set PREP_SRE_TOOLS to the folders holding the recorded promtool and amtool/alertmanager to re-run them");
  problems.push(...recordProblems("tool", scriptsOf("tool"), recs.tool, fresh.tool));

  // pytest and chaos records: re-run when the recorded Python/pytest are configured.
  for (const kind of ["py", "chaos"]) {
    if (tools.py && existsSync(tools.py)) {
      try {
        const e = await engines(kind, tools);
        const want = Object.values(recs[kind])[0]?.engine;
        if (e.all === want) for (const [id, t] of Object.entries(tasksIn(kind))) fresh[kind][id] = kind === "py" ? await runPy(t, tools.py) : await runChaos(t, tools.py);
        else notes.push(`${kind} tasks not re-run: PREP_SRE_PYTHON has "${e.all}", the records have "${want}"`);
      } catch (err) { notes.push(`${kind} tasks not re-run: ${err.message}`); }
    } else notes.push(`${kind} tasks not re-run: set PREP_SRE_PYTHON to a Python with the recorded pytest version to re-run them`);
    problems.push(...recordProblems(kind, scriptsOf(kind), recs[kind], fresh[kind]));
  }

  // Once records: script hashes.
  problems.push(...recordProblems("once", scriptsOf("once"), recs.once));
  problems.push(...practiceHashProblems(practiceHash(), readRecords(PRACTICE_HASH)));

  // Safety: URLs, localhost guards, synthetic data.
  for (const f of PRACTICE_FILES) problems.push(...urlProblems(`practice-service/${f}`, readFileSync(join(PS_DIR, f), "utf8")));
  if (!/startswith\(\("http:\/\/127\.0\.0\.1", "http:\/\/localhost"\)\)/.test(readFileSync(join(PS_DIR, "fault_proxy.py"), "utf8"))) problems.push("fault_proxy.py: it must refuse any target that is not on this laptop");
  for (const [name, buf] of Object.entries(onDisk)) { const t = buf.toString("utf8"); problems.push(...urlProblems(`downloads/${name}`, t), ...syntheticProblems(`downloads/${name}`, t)); }
  for (const [kind, rs] of Object.entries(recs)) for (const [id, r] of Object.entries(rs)) {
    problems.push(...urlProblems(`${kind}/${id}`, r.command), ...syntheticProblems(`${kind}/${id}`, `${r.command}\n${r.output}`), ...guardProblems(kind, id, r.command));
  }

  const { sre } = loadModule("lib/data/prep/sre/index.ts");
  const { prepSreMock } = loadModule("lib/data/practice/sets/prep-sre-mock.ts");
  const runIds = Object.values(recs).flatMap((r) => Object.keys(r));
  const shownFiles = Object.fromEntries(Object.values(SHOWN).map((f) => [f, readFileSync(join(PS_DIR, f), "utf8").replace(/\r\n/g, "\n")]));
  problems.push(...workbookProblems(sre, runIds, shownFiles));
  const flat = Object.fromEntries(Object.entries(recs).flatMap(([k, rs]) => Object.entries(rs).map(([id, r]) => [`${k}:${id}`, r])));
  const rawMock = [...prepSreMock.questions].sort((a, b) => (a.id < b.id ? -1 : 1));
  problems.push(...numberProblems(sre.sections.flatMap((s) => s.items), rawMock, flat));

  if (problems.length) { console.log(`test:prep-sre — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  for (const n of notes) console.log(`  note: ${n}`);
  const n = (k) => Object.keys(recs[k]).length, m = (k) => Object.keys(fresh[k]).length;
  console.log(`test:prep-sre — OK: ${Object.keys(onDisk).length} downloads identical to the practice service; ${n("build")} build record(s) re-run (${exact ? "output identical" : "tests and counts identical"}); ${n("tool")} tool, ${n("py")} pytest and ${n("chaos")} chaos record(s) match their scripts (${m("tool")}, ${m("py")} and ${m("chaos")} re-run); ${n("once")} once-run record(s) match; ${NUMBER_CLAIMS.length + MOCK_CLAIMS.length} numbers traced to records; every URL stays on 127.0.0.1, localhost or example.com; the page claims exactly these records.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const clean = (name, probs) => { if (probs.length) { fail++; console.log(`  FAIL: ${name} — flagged: ${probs[0]}`); } };
  let cases = 0;
  const H = (...a) => { cases++; hit(...a); }, C = (...a) => { cases++; clean(...a); };
  const js = "test('x', () => {});";
  const out = "✔ x\nℹ tests 1\nℹ pass 1";
  const r = { sha: sha(js), command: js, output: out, exit: 0, engine: "Node.js v24 (node:test)", date: "2027-01-02" };
  C("clean record", recordProblems("build", { eb02: js }, { eb02: r }, { eb02: { code: 0, output: out } }));
  H("no record", recordProblems("build", { eb02: js }, {}), "no record");
  H("script edited", recordProblems("build", { eb02: js + "\n" }, { eb02: r }), "changed since");
  H("re-run differs", recordProblems("build", { eb02: js }, { eb02: r }, { eb02: { code: 0, output: out + " " } }), "differs from the record");
  C("other Node.js, same tests", recordProblems("build", { eb02: js }, { eb02: r }, { eb02: { code: 0, output: "▶ s\n✔ x\nℹ tests 1\nℹ pass 1\nℹ duration_ms 3" } }, false));
  H("other Node.js, a test changed", recordProblems("build", { eb02: js }, { eb02: r }, { eb02: { code: 0, output: "✖ x\nℹ tests 1\nℹ fail 1" } }, false), "tests or counts differ");
  H("re-run fails", recordProblems("build", { eb02: js }, { eb02: r }, { eb02: { code: 1, output: out } }), "re-run exited 1");
  H("failed record", recordProblems("once", { cp07: js }, { cp07: { ...r, exit: 1 } }), "exited 1");
  H("no date", recordProblems("tool", { al04: js }, { al04: { ...r, date: "today" } }), "ISO date");
  H("error text", recordProblems("py", { cr01: js }, { cr01: { ...r, output: "ModuleNotFoundError: No module named pytest" } }), "error text");
  const lp = ["C:", "Users", "someone", "x"].join("\\");
  H("local path", recordProblems("chaos", { ch05: js }, { ch05: { ...r, output: `run in ${lp}` } }), "local user path");
  H("check on a run", recordProblems("build", { eb02: js }, { eb02: { ...r, check: "x" } }), "never carry a check");
  H("orphan record", recordProblems("build", {}, { eb02: r }), "record without a script");
  const g = { "service.mjs": Buffer.from("x\n") };
  C("clean downloads", downloadProblems(g, { "service.mjs": Buffer.from("x\n") }));
  H("download edited", downloadProblems(g, { "service.mjs": Buffer.from("y\n") }), "differs");
  H("download missing", downloadProblems(g, {}), "missing");
  H("stray download", downloadProblems(g, { "service.mjs": Buffer.from("x\n"), "x.zip": Buffer.from("") }), "not generated");
  C("practice unchanged", practiceHashProblems({ a: "1" }, { a: "1" }));
  H("practice changed", practiceHashProblems({ a: "2" }, { a: "1" }), "changed since");
  H("practice file dropped", practiceHashProblems({}, { a: "1" }), "no longer a practice file");
  // Numbers.
  const item = (id, text, extra = {}) => ({ id, type: "qa", answer: text, verification: { status: "source-checked", method: "m" }, ...extra });
  const recsN = { "build:eb02": { output: "99.9% over 30 days: 43.2 minutes" }, "once:cp07": { output: "http_reqs: 156763" } };
  const mq = [{ question: "How many minutes?", options: ["43.2 minutes", "4.32"], explanation: "x" }];
  C("numbers match", numberProblems([item("q03", "**43.2 minutes**"), item("cp07", "156,763 requests")], mq, recsN, [["q03", "43.2 minutes", "build:eb02"], ["cp07", "156,763 requests", "once:cp07", "http_reqs: 156763"]], [[1, "43.2 minutes", "build:eb02"]]));
  H("number edited on the page", numberProblems([item("q03", "44 minutes")], [], recsN, [["q03", "43.2 minutes", "build:eb02"]], []), "no longer on the page");
  H("number not from a test", numberProblems([item("q03", "43.3 minutes")], [], recsN, [["q03", "43.3 minutes", "build:eb02"]], []), "must come from a test");
  H("number only in the stored output", numberProblems([item("cp07", "many requests", { output: { text: "156763" } })], [], recsN, [["cp07", "156763", "once:cp07"]], []), "no longer on the page");
  H("claim on a missing record", numberProblems([item("q03", "43.2")], [], {}, [["q03", "43.2", "build:eb02"]], []), "has no record");
  H("mock number changed", numberProblems([], [{ ...mq[0], options: ["44 minutes", "4.32"] }], recsN, [], [[1, "43.2 minutes", "build:eb02"]]), "mock 1");
  // Safety.
  C("localhost URL", urlProblems("t", "fetch('http://127.0.0.1:3400/healthz'); http://localhost:9093; https://runbooks.example.com/x"));
  H("outside URL", urlProblems("t", ["http", "://", "shop", ".invalid/api"].join("")), "outside 127.0.0.1");
  C("HOST placeholder set to 127.0.0.1", urlProblems("t", 'const HOST = "127.0.0.1";\nnew URL(u, `http://${"$"}{HOST}`)'.replace('${"$"}', "$")));
  H("HOST placeholder set elsewhere", urlProblems("t", 'const HOST = "0.0.0.0";\nnew URL(u, `http://${"$"}{HOST}`)'.replace('${"$"}', "$")), "outside 127.0.0.1");
  C("chaos guard present", guardProblems("chaos", "ch05", 'assert PROXY.startswith("http://127.0.0.1"), "localhost only"'));
  H("chaos guard removed", guardProblems("chaos", "ch05", "PROXY = os.environ['PROXY_URL']"), "localhost-only assert");
  C("k6 guard present", guardProblems("once", "cp07", 'import http from "k6/http";\nif (!/^http:\\/\\/(127\\.0\\.0\\.1|localhost)[:/]/.test(BASE)) throw new Error("localhost only");'));
  H("k6 guard removed", guardProblems("once", "cp07", 'import http from "k6/http";'), "localhost-only check");
  C("example.com address", syntheticProblems("t", "ops@example.com"));
  H("real-looking address", syntheticProblems("t", "someone@mail.invalid"), "outside example.com");
  // The page.
  const yml = { "slo-rules.yml": "a: 1\n", "alertmanager.yml": "b: 1\n", "otelcol.yml": "c: 1\n" };
  const note = (id, c) => ({ id, type: "note", body: [{ code: { code: c } }], verification: { status: "source-checked", method: "m" } });
  const task = (id, status, method = "m", t = "on 127.0.0.1") => ({ id, type: "task", task: t, verification: { status, method } });
  const base = [note("al02", "a: 1"), note("al11", "b: 1"), note("ob07", "c: 1"), ...LOCAL_TASKS.map((id) => task(id, "run-verified"))];
  const wb = (...items) => ({ sections: [{ slug: "chaos", intro: "on 127.0.0.1", items: [...base, ...items] }, { slug: "capacity", intro: "127.0.0.1", items: [] }] });
  C("clean page", workbookProblems(wb(task("eb02", "run-verified"), task("kr01", "code-reviewed", "Reviewed, not executed.")), [...LOCAL_TASKS, "eb02"], yml, base.length + 2));
  H("run task not run-verified", workbookProblems(wb(task("eb02", "author-reviewed")), [...LOCAL_TASKS, "eb02"], yml, base.length + 1), 'shows "author-reviewed"');
  H("stray run", workbookProblems(wb(task("sl01", "run-verified")), LOCAL_TASKS, yml, base.length + 1), "no run record");
  H("a definition marked run", workbookProblems(wb({ ...item("sl01", "x"), verification: { status: "run-verified", method: "m" } }), [...LOCAL_TASKS], yml, base.length + 1), "only tasks may be run-verified");
  H("reviewed without not executed", workbookProblems(wb(task("kr01", "code-reviewed", "Reviewed.")), LOCAL_TASKS, yml, base.length + 1), "not executed");
  H("chaos task without localhost", workbookProblems({ sections: [{ slug: "chaos", intro: "127.0.0.1", items: [...base.filter((i) => i.id !== "ch05"), task("ch05", "run-verified", "m", "break the service")] }, { slug: "capacity", intro: "127.0.0.1", items: [] }] }, LOCAL_TASKS, yml, base.length), "ch05: a chaos or load task");
  H("intro without localhost", workbookProblems({ sections: [{ slug: "chaos", intro: "chaos", items: base }, { slug: "capacity", intro: "127.0.0.1", items: [] }] }, LOCAL_TASKS, yml, base.length), "chaos: the section intro");
  H("file shown differs", workbookProblems({ sections: [{ slug: "chaos", intro: "127.0.0.1", items: [note("al02", "x: 2"), ...base.slice(1)] }, { slug: "capacity", intro: "127.0.0.1", items: [] }] }, LOCAL_TASKS, yml, base.length), "al02: the file shown differs");
  H("outside URL in shown code", workbookProblems(wb({ ...task("kr01", "code-reviewed", "not executed"), solution: [{ code: ["curl ", "https", "://", "api", ".invalid/x"].join("") }] }), LOCAL_TASKS, yml, base.length + 1), "outside 127.0.0.1");
  H("item count", workbookProblems(wb(), LOCAL_TASKS, yml, 248), "the task's table says 248");
  console.log(fail ? `test:prep-sre self-test — ${fail} FAIL` : `test:prep-sre self-test — OK (${cases} cases)`);
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
