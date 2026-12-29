// QA & Test Automation prep workbook (PREP16, 2026-12-29): runs each task
// against the practice app (lib/data/prep/qa-automation/practice-app, started
// on 127.0.0.1:3300 for every run) and stores the real output as a RUN RECORD
// { sha, command, output, exit, engine, date }. The workbook's "Run by …"
// labels come only from these records (lib/data/prep/qa-automation/sources.ts);
// check:prep fails on any item that claims a run with no matching record.
// Offline except the one-time browser/driver downloads; no Docker; no paid
// service; nothing outside localhost is ever tested or loaded.
//
//   node scripts/prep/qa-runs.mjs --build
//        runs/build/<id>.mjs: node:test files on Node.js alone (API tests
//        with the built-in fetch, unit tests of pricing.mjs). Re-run on
//        every predeploy by `npm run test:prep-qa-automation`.
//   PREP_QA_PYTHON=<python with pytest, httpx, jsonschema> \
//     node scripts/prep/qa-runs.mjs --py
//        runs/py/<id>.py: pytest files. Re-run by the test when
//        PREP_QA_PYTHON has the recorded versions, otherwise skipped.
//   QA_NODE_PROJECT=<folder with @playwright/test, @axe-core/playwright and
//   vitest installed> PREP_QA_PYTHON=<… plus selenium> K6_BIN=<k6 binary> \
//     node scripts/prep/qa-runs.mjs --once [--only id,id]
//        runs/once/<id>.spec.ts (Playwright), <id>.test.ts (Vitest),
//        <id>.selenium.py (Selenium + Selenium Manager + Microsoft Edge),
//        <id>.k6.js (k6). Run once: the test compares each script's SHA-256.
//
// Timings differ on every run, so the stored output has durations removed
// ("(1.2s)", "(12.3ms)", "in 0.31s"), and stack frames are dropped (they name
// temp folders and runtime internals); the assertion messages are kept.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const APP_DIR = join(ROOT, "lib/data/prep/qa-automation/practice-app");
export const RUNS = join(ROOT, "lib/data/prep/qa-automation/runs");
export const DIRS = { build: join(RUNS, "build"), py: join(RUNS, "py"), once: join(RUNS, "once") };
export const RECORDS = { build: join(RUNS, "build-records.json"), py: join(RUNS, "py-records.json"), once: join(RUNS, "once-records.json") };
export const APP_HASH = join(RUNS, "app-hash.json");
export const RUN_DATE = "2026-12-29";
export const PORT = 3300;
export const BASE_URL = `http://127.0.0.1:${PORT}`;
const APP_FILES = ["server.mjs", "pricing.mjs", "playwright.config.ts"];

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Durations removed, trailing spaces trimmed, CRLF normalised. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")
  .replace(/ \(\d+(?:\.\d+)?(?:ms|s|m)\)/g, "").replace(/ in \d+(?:\.\d+)?s\b/g, "")
  .split("\n").filter((l) => !/^ℹ duration_ms /.test(l))
  // Stack frames and the assertion object dump name temp folders and runtime
  // internals that differ per machine: the assertion message itself is kept.
  .filter((l) => !/^\s+at /.test(l) && !/^\s+(generatedMessage|code|actual|expected|operator|diff): /.test(l) && !/^\s+\}$/.test(l))
  .map((l) => l.trimEnd().replace(/ \{$/, "")).join("\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
/** SHA-256 of the practice-app files the runs used. */
export const appHash = () => Object.fromEntries(APP_FILES.map((f) => [f, sha(readFileSync(join(APP_DIR, f), "utf8").replace(/\r\n/g, "\n"))]));

const KINDS = { build: [".mjs"], py: [".py"], once: [".spec.ts", ".test.ts", ".selenium.py", ".k6.js"] };
/** Scripts in a folder: id -> { ext, path }. */
export function tasksIn(kind) {
  const dir = DIRS[kind];
  if (!existsSync(dir)) return {};
  const out = {};
  for (const f of readdirSync(dir).sort()) {
    const ext = KINDS[kind].find((e) => f.endsWith(e));
    if (ext) out[f.slice(0, -ext.length)] = { ext, path: join(dir, f) };
  }
  return out;
}

export function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true, shell: false });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 300_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end("");
  });
}
const env = (dir, extra = {}) => {
  const e = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, SystemDrive: process.env.SystemDrive, TEMP: dir, TMP: dir, LC_ALL: "C.UTF-8", LANG: "C.UTF-8", TZ: "UTC", PYTHONUTF8: "1", PYTHONHASHSEED: "0", NO_COLOR: "1", BASE_URL, ...extra };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  return e;
};

/** Copies the practice app into a folder. */
function copyApp(dir) { for (const f of APP_FILES) copyFileSync(join(APP_DIR, f), join(dir, f)); }

/** Starts the practice app from a folder on PORT; resolves once /api/health answers. */
export async function startApp(dir) {
  const p = spawn(process.execPath, ["server.mjs"], { cwd: dir, env: { ...env(dir), PORT: String(PORT) }, windowsHide: true });
  p.stdout.on("data", () => {}); p.stderr.on("data", () => {});
  for (let i = 0; i < 100; i++) {
    try { const r = await fetch(`${BASE_URL}/api/health`); if (r.ok) return p; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  p.kill(); throw new Error(`practice app did not start on ${BASE_URL} (is the port busy?)`);
}
const stop = (p) => new Promise((done) => { if (p.exitCode !== null) return done(); p.on("close", done); p.kill(); });

/** Node.js-only task (node:test). */
export async function runBuild(task) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-qa-run-"));
  let app;
  try {
    copyApp(dir);
    writeFileSync(join(dir, "task.test.mjs"), readScript(task.path) + "\n");
    app = await startApp(dir);
    const r = await run(process.execPath, ["--test", "--test-reporter=spec", "task.test.mjs"], { cwd: dir, env: env(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { if (app) await stop(app); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

/** pytest task. */
export async function runPy(task, py) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-qa-run-"));
  let app;
  try {
    copyApp(dir);
    writeFileSync(join(dir, "test_task.py"), readScript(task.path) + "\n");
    app = await startApp(dir);
    const r = await run(py, ["-I", "-X", "utf8", "-m", "pytest", "-q", "-p", "no:cacheprovider", "-rA", "test_task.py"], { cwd: dir, env: env(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { if (app) await stop(app); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

/** A once task, by its suffix. */
export async function runOnce(id, task, tools) {
  const work = join(tools.node, `run-${id}`);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  copyApp(work);
  let app;
  try {
    if (task.ext === ".spec.ts") {
      mkdirSync(join(work, "tests"));
      writeFileSync(join(work, "tests", `${id}.spec.ts`), readScript(task.path) + "\n");
      const cli = join(tools.node, "node_modules", "@playwright", "test", "cli.js");
      // The config starts the practice app itself (webServer), as a learner's run would.
      const r = await run(process.execPath, [cli, "test", "--reporter=list", "--workers=1"], { cwd: work, env: env(work, { PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH, LOCALAPPDATA: process.env.LOCALAPPDATA, USERPROFILE: process.env.USERPROFILE }) });
      let output = tidy(r.out);
      const traces = existsSync(join(work, "test-results")) ? walk(join(work, "test-results")).filter((f) => f.endsWith(".zip")).map((f) => relative(work, f).replace(/\\/g, "/")) : [];
      if (traces.length) output += `\n\n--- trace files the run wrote (names only)\n${traces.join("\n")}`;
      return { code: r.code, output, err: r.err };
    }
    if (task.ext === ".test.ts") {
      writeFileSync(join(work, `${id}.test.ts`), readScript(task.path) + "\n");
      const cli = join(tools.node, "node_modules", "vitest", "vitest.mjs");
      const r = await run(process.execPath, [cli, "run", "--reporter=verbose", "--no-color"], { cwd: work, env: env(work) });
      return { code: r.code, output: tidy(r.out).split("\n").filter((l) => !/^\s*(Start at|Duration)\s/.test(l)).map((l) => l.replace(/^(\s*RUN\s+v\S+)\s.*$/, "$1").replace(/ \d+ms$/, "")).join("\n"), err: r.err };
    }
    app = await startApp(work);
    if (task.ext === ".selenium.py") {
      writeFileSync(join(work, "task.py"), readScript(task.path) + "\n");
      const r = await run(tools.py, ["-I", "-X", "utf8", "task.py"], { cwd: work, env: env(work, { USERPROFILE: process.env.USERPROFILE, LOCALAPPDATA: process.env.LOCALAPPDATA, ProgramFiles: process.env.ProgramFiles, "ProgramFiles(x86)": process.env["ProgramFiles(x86)"] }) });
      return { code: r.code, output: tidy(r.out), err: r.err };
    }
    if (task.ext === ".k6.js") {
      writeFileSync(join(work, "script.js"), readScript(task.path) + "\n");
      const r = await run(tools.k6, ["run", "--quiet", "--no-color", "-e", `BASE_URL=${BASE_URL}`, "script.js"], { cwd: work, env: env(work, { USERPROFILE: work, APPDATA: work, LOCALAPPDATA: work }) });
      return { code: r.code, output: tidy(r.out), err: r.err };
    }
    throw new Error(`no runner for ${task.ext}`);
  } finally { if (app) await stop(app); rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
}
function walk(dir, out = []) { for (const n of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, n.name); if (n.isDirectory()) walk(p, out); else out.push(p); } return out; }

/** The versions behind each kind of run, as engine labels. */
export async function engines(kind, tools = {}) {
  if (kind === "build") return { all: `Node.js ${process.version} (node:test and the built-in fetch), against the practice app on 127.0.0.1` };
  const pyv = async (py, pkgs) => {
    const r = await run(py, ["-I", "-c", `import sys, importlib.metadata as m\nprint("|".join([sys.version.split()[0]] + [m.version(p) for p in ${JSON.stringify(pkgs)}]))`]);
    if (r.code !== 0) throw new Error(`cannot run ${py}: ${r.err.slice(-300)}`);
    return r.out.trim().split("|");
  };
  if (kind === "py") {
    const [python, pytest, httpx, jsonschema] = await pyv(tools.py, ["pytest", "httpx", "jsonschema"]);
    return { all: `Python ${python} with pytest ${pytest}, httpx ${httpx} and jsonschema ${jsonschema}, against the practice app on 127.0.0.1` };
  }
  const pkg = (name) => JSON.parse(readFileSync(join(tools.node, "node_modules", ...name.split("/"), "package.json"), "utf8")).version;
  const chromium = (await run(process.execPath, ["-e", "require('@playwright/test').chromium.launch().then(async b=>{console.log(b.version());await b.close()})"], { cwd: tools.node, env: process.env })).out.trim();
  const [python, selenium] = await pyv(tools.py, ["selenium"]);
  const edge = process.env.QA_EDGE_VERSION ?? "installed";
  const k6 = (await run(tools.k6, ["version"])).out.trim().split(" ").slice(0, 2).join(" ").replace(/^k6\.exe/, "k6");
  return {
    ".spec.ts": `@playwright/test ${pkg("@playwright/test")} with Chromium ${chromium} (headless shell), @axe-core/playwright ${pkg("@axe-core/playwright")}, Node.js ${process.version}, against the practice app on 127.0.0.1`,
    ".test.ts": `Vitest ${pkg("vitest")} on Node.js ${process.version}`,
    ".selenium.py": `Selenium ${selenium} (Python ${python}) with Selenium Manager and Microsoft Edge ${edge} (headless), against the practice app on 127.0.0.1`,
    ".k6.js": `${k6} (windows/amd64) on one laptop, against the practice app on 127.0.0.1`,
  };
}

async function runAll(kind, only) {
  const tools = { py: process.env.PREP_QA_PYTHON, node: process.env.QA_NODE_PROJECT, k6: process.env.K6_BIN };
  if (kind === "py" && !tools.py) throw new Error("set PREP_QA_PYTHON");
  if (kind === "once" && !(tools.py && tools.node && tools.k6)) throw new Error("set PREP_QA_PYTHON, QA_NODE_PROJECT and K6_BIN");
  const e = await engines(kind, tools);
  const file = RECORDS[kind];
  const records = only ? readRecords(file) : {};
  for (const [id, task] of Object.entries(tasksIn(kind))) {
    if (only && !only.includes(id)) continue;
    const command = readScript(task.path);
    const r = kind === "build" ? await runBuild(task) : kind === "py" ? await runPy(task, tools.py) : await runOnce(id, task, tools);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: e.all ?? e[task.ext], date: RUN_DATE };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-1500)}` : ""}`);
  }
  save(file, records);
  writeFileSync(APP_HASH, JSON.stringify(appHash(), null, 1) + "\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const only = a.includes("--only") ? a[a.indexOf("--only") + 1].split(",") : null;
  const kind = a.includes("--build") ? "build" : a.includes("--py") ? "py" : a.includes("--once") ? "once" : null;
  if (!kind) { console.error("usage: node scripts/prep/qa-runs.mjs --build | --py | --once [--only id,id]"); process.exit(2); }
  await runAll(kind, only);
}
