// SRE Interview Prep workbook (PREP18, 2027-01-02): runs each task and stores
// the real output as a RUN RECORD { sha, command, output, exit, engine, date }.
// The workbook's "Run by …" labels come only from these records
// (lib/data/prep/sre/sources.ts); check:prep fails on any item that claims a
// run with no matching record. No Docker, no paid service, nothing outside
// 127.0.0.1: the practice service, the fault proxy, Alertmanager and the
// Collector all listen on localhost only.
//
//   node scripts/prep/sre-runs.mjs --build
//        runs/build/<id>.mjs: node:test files (SLO maths from slo-math.mjs,
//        and two tasks against the practice service). Re-run on every
//        predeploy by `npm run test:prep-sre`.
//   PREP_SRE_TOOLS="<dir with promtool>;<dir with amtool + alertmanager>" \
//     node scripts/prep/sre-runs.mjs --tool
//        runs/tool/<id>.sh: promtool / amtool / Alertmanager scripts, run with
//        bash in a folder holding the practice rule and Alertmanager files.
//        Re-run by the test when PREP_SRE_TOOLS has the recorded versions.
//   PREP_SRE_PYTHON=<python with pytest> node scripts/prep/sre-runs.mjs --py
//        runs/py/<id>.py: coding-round files (solution + pytest tests).
//   PREP_SRE_PYTHON=<python> node scripts/prep/sre-runs.mjs --chaos
//        runs/chaos/<id>.py: standard-library scripts against the fault proxy
//        (fault_proxy.py --outage 0:10) in front of the practice service.
//   PREP_SRE_OTEL_PYTHON=<python with the OpenTelemetry SDK + OTLP exporter>
//   PREP_SRE_OTELCOL=<otelcol-contrib binary> K6_BIN=<k6 binary> \
//     node scripts/prep/sre-runs.mjs --once [--only id,id]
//        runs/once/<id>.otel.py (SDK -> local Collector -> file exporter) and
//        <id>.k6.js (k6, at most 20 s and 10 VUs). Run once: the test
//        compares each script's SHA-256.
//
// Timings are removed from re-runnable output ("in 0.03s", "(12.3ms)");
// once-run output keeps them (it says so on the page).
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const PS_DIR = join(ROOT, "lib/data/prep/sre/practice-service");
export const RUNS = join(ROOT, "lib/data/prep/sre/runs");
export const KINDS = { build: [".mjs"], tool: [".sh"], py: [".py"], chaos: [".py"], once: [".otel.py", ".k6.js"] };
export const DIRS = Object.fromEntries(Object.keys(KINDS).map((k) => [k, join(RUNS, k)]));
export const RECORDS = Object.fromEntries(Object.keys(KINDS).map((k) => [k, join(RUNS, `${k}-records.json`)]));
export const PRACTICE_HASH = join(RUNS, "practice-hash.json");
export const RUN_DATE = "2027-01-02";
export const PORT = 3400, PROXY_PORT = 3410;
export const BASE_URL = `http://127.0.0.1:${PORT}`;
export const PRACTICE_FILES = ["service.mjs", "slo-math.mjs", "slo-rules.yml", "alertmanager.yml", "otelcol.yml", "fault_proxy.py"];

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Durations removed, trailing spaces trimmed, CRLF normalised, stack frames dropped. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")
  .replace(/ \(\d+(?:\.\d+)?(?:ms|s|m)\)/g, "").replace(/ in \d+(?:\.\d+)?s\b/g, "")
  .split("\n").filter((l) => !/^ℹ duration_ms /.test(l) && !/^\s+at /.test(l))
  .map((l) => l.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
/** SHA-256 of the practice files the runs used. */
export const practiceHash = () => Object.fromEntries(PRACTICE_FILES.map((f) => [f, sha(readFileSync(join(PS_DIR, f), "utf8").replace(/\r\n/g, "\n"))]));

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
export const env = (dir, extra = {}) => {
  const e = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, SystemDrive: process.env.SystemDrive, TEMP: dir, TMP: dir, LC_ALL: "C.UTF-8", LANG: "C.UTF-8", TZ: "UTC", PYTHONUTF8: "1", PYTHONHASHSEED: "0", NO_COLOR: "1", BASE_URL, ...extra };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  return e;
};
const copyPractice = (dir) => { for (const f of PRACTICE_FILES) copyFileSync(join(PS_DIR, f), join(dir, f)); };
const tmp = () => mkdtempSync(join(tmpdir(), "synfracore-sre-run-"));
const clean = (dir) => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { /* a file still locked by a just-stopped process: the temp folder is left for the OS */ } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(url, what) {
  for (let i = 0; i < 100; i++) { try { const r = await fetch(url); if (r.status < 500) return; } catch {} await sleep(100); }
  throw new Error(`${what} did not start on ${url} (is the port busy?)`);
}
function background(cmd, args, dir, extra = {}) {
  const p = spawn(cmd, args, { cwd: dir, env: env(dir, extra), windowsHide: true });
  p.stdout.on("data", () => {}); p.stderr.on("data", () => {});
  return p;
}
const stop = (p) => new Promise((done) => { if (!p || p.exitCode !== null) return done(); p.on("close", done); p.kill(); });

/** Starts the practice service from a folder; resolves once /healthz answers. */
export async function startService(dir) {
  const p = background(process.execPath, ["service.mjs"], dir, { PORT: String(PORT), CONSUMER_RATE: "50" });
  await waitFor(`${BASE_URL}/healthz`, "practice service");
  return p;
}

/** node:test task against slo-math.mjs and the practice service. */
export async function runBuild(task) {
  const dir = tmp(); let svc;
  try {
    copyPractice(dir);
    writeFileSync(join(dir, "task.test.mjs"), readScript(task.path) + "\n");
    svc = await startService(dir);
    const r = await run(process.execPath, ["--test", "--test-reporter=spec", "task.test.mjs"], { cwd: dir, env: env(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { await stop(svc); clean(dir); }
}

/** promtool / amtool / Alertmanager script, run with bash. */
export async function runTool(task, tools) {
  const dir = tmp();
  try {
    copyPractice(dir);
    writeFileSync(join(dir, "task.sh"), readScript(task.path) + "\n");
    const r = await run(tools.bash ?? "bash", ["task.sh"], { cwd: dir, env: env(dir, { PATH: [...tools.dirs, process.env.PATH].join(delimiter) }), timeout: 120_000 });
    return { code: r.code, output: tidy(r.out + (r.code ? r.err : "")), err: r.err };
  } finally { clean(dir); }
}

/** Coding-round file: solution + pytest tests. */
export async function runPy(task, py) {
  const dir = tmp();
  try {
    writeFileSync(join(dir, "test_task.py"), readScript(task.path) + "\n");
    const r = await run(py, ["-I", "-X", "utf8", "-m", "pytest", "-q", "-p", "no:cacheprovider", "-rA", "test_task.py"], { cwd: dir, env: env(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { clean(dir); }
}

/** Chaos script against the fault proxy (outage 0-10 s, simulated clock) in front of the service. */
export async function runChaos(task, py) {
  const dir = tmp(); let svc, proxy;
  try {
    copyPractice(dir);
    writeFileSync(join(dir, "task.py"), readScript(task.path) + "\n");
    svc = await startService(dir);
    proxy = background(py, ["-I", "fault_proxy.py", "--port", String(PROXY_PORT), "--target", BASE_URL, "--outage", "0:10"], dir);
    await waitFor(`http://127.0.0.1:${PROXY_PORT}/__proxy/stats`, "fault proxy");
    const r = await run(py, ["-I", "-X", "utf8", "task.py"], { cwd: dir, env: env(dir, { PROXY_URL: `http://127.0.0.1:${PROXY_PORT}` }) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { await stop(proxy); await stop(svc); clean(dir); }
}

/** One OTLP/JSON attribute value (OTLP/JSON sends 64-bit integers as strings). */
const val = (v) => ("intValue" in v ? Number(v.intValue) : Object.values(v)[0]);
/** Summary of the spans the Collector's file exporter wrote: ids replaced by names. */
export function summariseSpans(fileText) {
  const spans = [];
  for (const line of fileText.split("\n").filter(Boolean)) {
    const doc = JSON.parse(line);
    for (const rs of doc.resourceSpans ?? []) {
      const res = Object.fromEntries((rs.resource?.attributes ?? []).map((a) => [a.key, a.key === "service.instance.id" ? "<random id>" : val(a.value)]));
      for (const ss of rs.scopeSpans ?? []) for (const s of ss.spans ?? []) spans.push({ s, res, scope: ss.scope?.name });
    }
  }
  spans.sort((a, b) => Number(BigInt(a.s.startTimeUnixNano) - BigInt(b.s.startTimeUnixNano)));
  const ids = new Map(), name = (id) => (id ? (ids.has(id) ? ids.get(id) : (ids.set(id, `span-${ids.size + 1}`), ids.get(id))) : "none");
  const traces = new Set(spans.map((x) => x.s.traceId));
  const out = [`${spans.length} spans in ${traces.size} trace(s); resource: ${Object.entries(spans[0]?.res ?? {}).filter(([k]) => !k.startsWith("telemetry.")).map(([k, v]) => `${k}=${v}`).join(", ")}`];
  const KIND = { 1: "INTERNAL", 2: "SERVER", 3: "CLIENT" };
  for (const { s } of spans) {
    const attrs = (s.attributes ?? []).map((a) => `${a.key}=${JSON.stringify(val(a.value))}`).join(", ");
    out.push(`- ${name(s.spanId)} "${s.name}" kind=${KIND[s.kind] ?? s.kind} parent=${name(s.parentSpanId)} status=${s.status?.code === 2 ? "ERROR" : "UNSET"}`, `    ${attrs}`);
  }
  return out.join("\n");
}

/** A once task, by its suffix. */
export async function runOnce(id, task, tools) {
  const dir = tmp(); let svc, col;
  try {
    copyPractice(dir);
    svc = await startService(dir);
    if (task.ext === ".otel.py") {
      writeFileSync(join(dir, "app.py"), readScript(task.path) + "\n");
      col = background(tools.otelcol, ["--config=otelcol.yml"], dir);
      for (let i = 0; i < 100; i++) { try { await fetch("http://127.0.0.1:4318/v1/traces", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }); break; } catch {} await sleep(100); }
      const r = await run(tools.otelPy, ["-I", "-X", "utf8", "app.py"], { cwd: dir, env: env(dir) });
      await sleep(3_000); // the batch processor and the file exporter flush
      const spans = existsSync(join(dir, "spans.json")) ? summariseSpans(readFileSync(join(dir, "spans.json"), "utf8")) : "(no spans.json written)";
      return { code: r.code, output: `${tidy(r.out)}\n\n--- spans the Collector wrote to spans.json (ids replaced by names)\n${spans}`, err: r.err };
    }
    if (task.ext === ".k6.js") {
      writeFileSync(join(dir, "script.js"), readScript(task.path) + "\n");
      const r = await run(tools.k6, ["run", "--quiet", "--no-color", "-e", `BASE_URL=${BASE_URL}`, "script.js"], { cwd: dir, env: env(dir, { USERPROFILE: dir, APPDATA: dir, LOCALAPPDATA: dir }) });
      const out = (r.out + "\n" + r.err).replace(/\r\n/g, "\n").split("\n").filter((l) => /console\.log|msg=/.test(l) || !/^time=/.test(l)).map((l) => l.replace(/^time="[^"]+" level=info msg="(.*)" source=console$/, "console: $1").trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
      return { code: r.code, output: out, err: r.err };
    }
    throw new Error(`no runner for ${task.ext}`);
  } finally { await stop(col); await stop(svc); clean(dir); }
}

/** The versions behind each kind of run, as engine labels. */
export async function engines(kind, tools = {}) {
  if (kind === "build") return { all: `Node.js ${process.version} (node:test), with the practice service on 127.0.0.1` };
  const pyv = async (py, pkgs) => {
    const r = await run(py, ["-I", "-c", `import sys, importlib.metadata as m\nprint("|".join([sys.version.split()[0]] + [m.version(p) for p in ${JSON.stringify(pkgs)}]))`]);
    if (r.code !== 0) throw new Error(`cannot run ${py}: ${r.err.slice(-300)}`);
    return r.out.trim().split("|");
  };
  if (kind === "tool") {
    const v = async (bin) => (await run(bin, ["--version"], { env: { ...process.env, PATH: [...tools.dirs, process.env.PATH].join(delimiter) } })).out.split("\n")[0].match(/version (\S+)/)?.[1];
    const pt = await v("promtool"), am = await v("amtool");
    return { promtool: `promtool ${pt} (Prometheus ${pt})`, amtool: `amtool and Alertmanager ${am}, Alertmanager on 127.0.0.1` };
  }
  if (kind === "py") { const [python, pytest] = await pyv(tools.py, ["pytest"]); return { all: `Python ${python} with pytest ${pytest}` }; }
  if (kind === "chaos") { const [python] = await pyv(tools.py, []); return { all: `Python ${python} (standard library), with the fault proxy and the practice service on 127.0.0.1` }; }
  const [python, sdk, exporter] = await pyv(tools.otelPy, ["opentelemetry-sdk", "opentelemetry-exporter-otlp-proto-http"]);
  const col = (await run(tools.otelcol, ["--version"])).out.trim().replace(/^otelcol-contrib(\.exe)? version /, "");
  const k6 = (await run(tools.k6, ["version"])).out.trim().split(" ").slice(0, 2).join(" ").replace(/^k6\.exe/, "k6");
  return {
    ".otel.py": `OpenTelemetry Python SDK ${sdk} (OTLP/HTTP exporter ${exporter}, Python ${python}) and otelcol-contrib ${col}, both on 127.0.0.1`,
    ".k6.js": `${k6} (windows/amd64) on one laptop, against the practice service on 127.0.0.1`,
  };
}
/** Which engine a tool script needs: amtool/Alertmanager or promtool. */
export const toolEngine = (script, e) => (/\b(amtool|alertmanager)\b/.test(script.replace(/^#.*$/gm, "")) ? e.amtool : e.promtool);

export function toolsFromEnv() {
  return {
    dirs: (process.env.PREP_SRE_TOOLS ?? "").split(";").filter(Boolean),
    bash: process.env.PREP_SRE_BASH,
    py: process.env.PREP_SRE_PYTHON,
    otelPy: process.env.PREP_SRE_OTEL_PYTHON,
    otelcol: process.env.PREP_SRE_OTELCOL,
    k6: process.env.K6_BIN,
  };
}

async function runAll(kind, only) {
  const tools = toolsFromEnv();
  if (kind === "tool" && !tools.dirs.length) throw new Error("set PREP_SRE_TOOLS");
  if ((kind === "py" || kind === "chaos") && !tools.py) throw new Error("set PREP_SRE_PYTHON");
  if (kind === "once" && !(tools.otelPy && tools.otelcol && tools.k6)) throw new Error("set PREP_SRE_OTEL_PYTHON, PREP_SRE_OTELCOL and K6_BIN");
  const e = await engines(kind, tools);
  const file = RECORDS[kind];
  const records = only ? readRecords(file) : {};
  for (const [id, task] of Object.entries(tasksIn(kind))) {
    if (only && !only.includes(id)) continue;
    const command = readScript(task.path);
    const r = kind === "build" ? await runBuild(task) : kind === "tool" ? await runTool(task, tools) : kind === "py" ? await runPy(task, tools.py) : kind === "chaos" ? await runChaos(task, tools.py) : await runOnce(id, task, tools);
    const engine = kind === "tool" ? toolEngine(command, e) : e.all ?? e[task.ext];
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine, date: RUN_DATE };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-1500)}` : ""}`);
  }
  save(file, records);
  writeFileSync(PRACTICE_HASH, JSON.stringify(practiceHash(), null, 1) + "\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const only = a.includes("--only") ? a[a.indexOf("--only") + 1].split(",") : null;
  const kind = Object.keys(KINDS).find((k) => a.includes(`--${k}`));
  if (!kind) { console.error("usage: node scripts/prep/sre-runs.mjs --build | --tool | --py | --chaos | --once [--only id,id]"); process.exit(2); }
  await runAll(kind, only);
}
