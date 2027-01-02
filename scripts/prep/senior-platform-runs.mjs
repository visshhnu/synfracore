// Senior DevOps & Platform Engineer workbook (PREP19, 2027-01-02): runs each
// coding task and stores the real output as a RUN RECORD
// { sha, command, output, exit, engine, date }. The workbook's "Run by …"
// labels come only from these records (lib/data/prep/senior-platform/
// sources.ts); check:prep fails on any item that claims a run with no
// matching record. No Docker, no paid service, no network.
//
//   PREP_SP_PYTHON=<python with pytest> node scripts/prep/senior-platform-runs.mjs --py
//        runs/py/<id>.py: solution + pytest tests (coding tasks py01-py30,
//        the Python "read this code" tasks rc03-rc10, where the buggy
//        version is a strict xfail, and the Mock B task fl01).
//   node scripts/prep/senior-platform-runs.mjs --sh          (on Linux)
//        runs/sh/<id>.sh: self-contained bash scripts (sh01-sh15, rc01-rc02)
//        with their data in heredocs. PREP_SP_TOOLS=<dir> puts jq first on PATH.
//
// Timings are removed from the output ("in 0.03s").
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/senior-platform/runs");
export const KINDS = { py: ".py", sh: ".sh" };
export const DIRS = { py: join(RUNS, "py"), sh: join(RUNS, "sh") };
export const RECORDS = { py: join(RUNS, "py-records.json"), sh: join(RUNS, "sh-records.json") };
export const RUN_DATE = "2027-01-02";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Durations removed, trailing spaces trimmed, CRLF normalised. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")
  .replace(/ in \d+(?:\.\d+)?s\b/g, "")
  .split("\n").map((l) => l.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");

/** Scripts in a folder: id -> path. */
export function tasksIn(kind) {
  const dir = DIRS[kind];
  if (!existsSync(dir)) return {};
  const out = {};
  for (const f of readdirSync(dir).sort()) if (f.endsWith(KINDS[kind])) out[f.slice(0, -KINDS[kind].length)] = join(dir, f);
  return out;
}

export function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true, shell: false });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 120_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end("");
  });
}
export const env = (dir, extra = {}) => {
  const e = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, SystemDrive: process.env.SystemDrive, HOME: dir, TEMP: dir, TMP: dir, TMPDIR: dir, LC_ALL: "C.UTF-8", LANG: "C.UTF-8", TZ: "UTC", PYTHONUTF8: "1", PYTHONHASHSEED: "0", NO_COLOR: "1", ...extra };
  for (const k of Object.keys(e)) if (e[k] === undefined) delete e[k];
  return e;
};
const tmp = () => mkdtempSync(join(tmpdir(), "synfracore-sp-run-"));
const clean = (dir) => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { /* left for the OS */ } };

/** Solution + pytest tests. */
export async function runPy(path, py) {
  const dir = tmp();
  try {
    writeFileSync(join(dir, "test_task.py"), readScript(path) + "\n");
    const r = await run(py, ["-I", "-X", "utf8", "-m", "pytest", "-q", "-p", "no:cacheprovider", "-rA", "test_task.py"], { cwd: dir, env: env(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { clean(dir); }
}

/** Bash script in an empty folder; stderr is kept when it fails. */
export async function runSh(path, id, toolsDir) {
  const dir = tmp();
  try {
    writeFileSync(join(dir, `${id}.sh`), readScript(path) + "\n");
    const PATH = [toolsDir, process.env.PATH].filter(Boolean).join(delimiter);
    const r = await run("bash", [`${id}.sh`], { cwd: dir, env: env(dir, { PATH }) });
    return { code: r.code, output: tidy(r.out + (r.code ? r.err : "")), err: r.err };
  } finally { clean(dir); }
}

/** Tool versions, as one engine label. */
export async function engines(kind, tools = {}) {
  if (kind === "py") {
    const r = await run(tools.py, ["-I", "-c", "import sys, importlib.metadata as m\nprint(sys.version.split()[0] + '|' + m.version('pytest'))"]);
    if (r.code !== 0) throw new Error(`cannot run ${tools.py}: ${r.err.slice(-300)}`);
    const [python, pytest] = r.out.trim().split("|");
    return `Python ${python} with pytest ${pytest}`;
  }
  const e = { ...process.env, PATH: [tools.dir, process.env.PATH].filter(Boolean).join(delimiter) };
  const first = async (cmd, args) => (await run(cmd, args, { env: e })).out.split("\n")[0].trim();
  const bash = (await first("bash", ["--version"])).match(/version (\d+\.\d+\.\d+)/)?.[1];
  const awkLine = await first("awk", ["--version"]);
  const awk = /GNU Awk/.test(awkLine) ? `GNU Awk ${awkLine.match(/GNU Awk (\S+?),/)?.[1]}` : (await first("awk", ["-W", "version"])).split(" ").slice(0, 2).join(" ");
  const sed = (await first("sed", ["--version"])).match(/(\d+\.\d+)/)?.[1];
  const grep = (await first("grep", ["--version"])).match(/(\d+\.\d+)/)?.[1];
  const jq = (await first("jq", ["--version"])).replace(/^jq-/, "");
  const os = existsSync("/etc/os-release") ? (readFileSync("/etc/os-release", "utf8").match(/^PRETTY_NAME="([^"]+)"/m)?.[1] ?? "Linux") : process.platform;
  return `GNU bash ${bash}, ${awk}, GNU sed ${sed}, GNU grep ${grep} and jq ${jq} on ${os}`;
}

async function runAll(kind, only) {
  const tools = { py: process.env.PREP_SP_PYTHON, dir: process.env.PREP_SP_TOOLS };
  if (kind === "py" && !tools.py) throw new Error("set PREP_SP_PYTHON");
  if (kind === "sh" && process.platform === "win32") throw new Error("run --sh on Linux");
  const engine = await engines(kind, tools);
  const file = RECORDS[kind];
  const records = only ? readRecords(file) : {};
  for (const [id, path] of Object.entries(tasksIn(kind))) {
    if (only && !only.includes(id)) continue;
    const command = readScript(path);
    const r = kind === "py" ? await runPy(path, tools.py) : await runSh(path, id, tools.dir);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine, date: RUN_DATE };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-1500)}` : ""}`);
  }
  save(file, records);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const only = a.includes("--only") ? a[a.indexOf("--only") + 1].split(",") : null;
  const kind = Object.keys(KINDS).find((k) => a.includes(`--${k}`));
  if (!kind) { console.error("usage: node scripts/prep/senior-platform-runs.mjs --py | --sh [--only id,id]"); process.exit(2); }
  await runAll(kind, only);
}
