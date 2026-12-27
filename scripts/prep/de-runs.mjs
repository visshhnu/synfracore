// Data Engineer prep workbook (PREP14, 2026-12-27): runs each task and
// stores the real output as a RUN RECORD { sha, command, output, exit,
// engine, date[, check] }. The workbook's "Run by …" and "Validated by …"
// labels are generated only from these records
// (lib/data/prep/data-engineer/sources.ts); check:prep fails on any item that
// claims a run with no matching record. No Docker, no cloud, no broker:
// pip packages only.
//
//   PREP_DE_PYTHON=<python with duckdb, pandas, polars, pyarrow, dbt-core,
//   dbt-duckdb, deltalake, pyiceberg> node scripts/prep/de-runs.mjs --build
//        runs/build/<id>.py (DuckDB, pandas, Polars, PyArrow, standard
//        library) and runs/build/<id>.mjs (node:sqlite) in a temp folder
//        holding the generated practice files; writes runs/build-records.json.
//        `npm run test:prep-data-engineer` re-runs them and compares byte for
//        byte when PREP_DE_PYTHON points at the recorded versions.
//   PREP_DE_PYTHON=... node scripts/prep/de-runs.mjs --once
//        runs/once/<id>.sh (dbt, with the Python's scripts folder on PATH) and
//        runs/once/<id>.py (delta-rs, pyiceberg) once; writes
//        runs/once-records.json. Not re-run (timings and file ids change):
//        the test compares the SHA-256 of each script instead, and of the
//        inputs they ran on (runs/once-inputs.json; a full --once run writes it).
//   PREP_DE_AIRFLOW_PYTHON=<python with apache-airflow> node scripts/prep/de-runs.mjs --airflow
//        parses each DAG file of synframart_dags.zip with ast and imports it
//        with Airflow, listing its tasks; writes runs/airflow-records.json.
//        These records carry `check`: they back a "validated" claim only
//        (the DAGs were never scheduled or run).
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { DAG_FILES, DBT_FILES, generate } from "./de-data.mjs";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/data-engineer/runs");
export const BUILD_DIR = join(RUNS, "build");
export const ONCE_DIR = join(RUNS, "once");
export const RECORDS = { build: join(RUNS, "build-records.json"), once: join(RUNS, "once-records.json"), airflow: join(RUNS, "airflow-records.json") };
/** SHA-256 of the inputs the once-run tasks used (the dbt project and the
 * practice files): the once records are not re-run, so the test checks the
 * inputs have not changed since. */
export const ONCE_INPUTS = join(RUNS, "once-inputs.json");
export function onceInputs() {
  const g = generate();
  const out = { "synframart_dbt (DBT_FILES)": sha(JSON.stringify(Object.entries(DBT_FILES).sort())) };
  for (const n of Object.keys(g).sort()) if (!n.endsWith(".zip") && n !== "README.md") out[n] = sha(g[n]);
  return out;
}
export const RUN_DATE = "2026-12-27";
/** Task id -> DAG file in synframart_dags.zip. */
export const DAG_TASKS = { or02: "synframart_dags/daily_sales.py", or03: "synframart_dags/clickstream_hourly.py", or04: "synframart_dags/funnel_on_asset.py" };
export const AIRFLOW_CHECK = "python -I -X utf8 parse_dag.py <file>: ast.parse, then import the file with Airflow and list its DAG, schedule and task graph";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");

/** Scripts in a folder: id -> { ext, path }. */
export function tasksIn(dir) {
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter((f) => /\.(py|sh|mjs)$/.test(f)).sort().map((f) => [f.replace(/\.(py|sh|mjs)$/, ""), { ext: f.split(".").pop(), path: join(dir, f) }]));
}

function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 300_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end("");
  });
}
export function findBash() {
  if (process.platform !== "win32") return "bash";
  for (const p of ["C:/Program Files/Git/bin/bash.exe", "C:/Program Files (x86)/Git/bin/bash.exe"]) if (existsSync(p)) return p;
  return "bash";
}
const baseEnv = (dir, extraPath) => {
  const sep = process.platform === "win32" ? ";" : ":";
  const env = { PATH: (extraPath ? extraPath + sep : "") + process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, TEMP: dir, TMP: dir, HOME: dir, USERPROFILE: dir, LC_ALL: "C.UTF-8", LANG: "C.UTF-8", TZ: "UTC", DBT_SEND_ANONYMOUS_USAGE_STATS: "false", DO_NOT_TRACK: "1" };
  for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
  return env;
};

/** The versions an interpreter has, as the engine label. */
export async function engines(py) {
  const code = `import sys, importlib.metadata as m
def v(p):
    try: return m.version(p)
    except Exception: return None
print("|".join(str(x) for x in [sys.version.split()[0], v("duckdb"), v("pandas"), v("polars"), v("pyarrow"), v("dbt-core"), v("dbt-duckdb"), v("deltalake"), v("pyiceberg"), v("apache-airflow"), v("apache-airflow-task-sdk"), v("apache-airflow-providers-standard")]))`;
  const r = await run(py, ["-I", "-c", code]);
  if (r.code !== 0) throw new Error(`cannot run ${py}: ${r.err.slice(-300)}`);
  const [python, duckdb, pandas, polars, pyarrow, dbt, dbtDuckdb, deltalake, pyiceberg, airflow, sdk, std] = r.out.trim().split("|");
  return {
    python, duckdb, pandas, polars, pyarrow,
    build: `DuckDB ${duckdb}, pandas ${pandas}, Polars ${polars} and PyArrow ${pyarrow} on Python ${python}`,
    dbt: `dbt-core ${dbt} with dbt-duckdb ${dbtDuckdb} (DuckDB ${duckdb}) on Python ${python}`,
    delta: `deltalake ${deltalake} (delta-rs) with PyArrow ${pyarrow} on Python ${python}`,
    iceberg: `pyiceberg ${pyiceberg} with a local SQLite catalog, PyArrow ${pyarrow}, on Python ${python}`,
    airflow: `apache-airflow ${airflow} (task SDK ${sdk}, standard provider ${std}) on Python ${python}`,
  };
}
export const nodeEngine = async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const v = new DatabaseSync(":memory:").prepare("select sqlite_version() as v").get().v;
  return `node:sqlite (Node.js ${process.versions.node}, SQLite ${v})`;
};

/** A temp folder holding the practice files and the unzipped dbt project. */
function workdir() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-de-run-"));
  for (const [name, buf] of Object.entries(generate())) if (!name.endsWith(".zip") && name !== "README.md") writeFileSync(join(dir, name), buf);
  for (const [name, text] of Object.entries({ ...DBT_FILES, ...DAG_FILES })) { mkdirSync(dirname(join(dir, name)), { recursive: true }); writeFileSync(join(dir, name), text); }
  return dir;
}

/** Runs one task (py / mjs / sh) in a fresh folder; returns { code, output, err }. */
export async function runTask(task, py) {
  const dir = workdir();
  try {
    const code = readScript(task.path) + "\n";
    const scripts = dirname(py);
    let r;
    if (task.ext === "py") { writeFileSync(join(dir, "task.py"), code); r = await run(py, ["-I", "-X", "utf8", "task.py"], { cwd: dir, env: baseEnv(dir) }); }
    else if (task.ext === "mjs") { writeFileSync(join(dir, "task.mjs"), code); r = await run(process.execPath, ["--no-warnings", "task.mjs"], { cwd: dir, env: baseEnv(dir) }); }
    else { writeFileSync(join(dir, "task.sh"), code); r = await run(findBash(), ["task.sh"], { cwd: dir, env: { ...baseEnv(dir, scripts), PYTHONUTF8: "1" } }); }
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

const PARSE_DAG = `import ast, importlib.util, sys
from pathlib import Path
path = Path(sys.argv[1])
ast.parse(path.read_text(encoding="utf-8"))
print("ast.parse: ok")
spec = importlib.util.spec_from_file_location(path.stem, path)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
from airflow.sdk import DAG
dags = [v for v in vars(mod).values() if isinstance(v, DAG)]
for d in dags:
    s = d.schedule
    shown = [str(a.uri) for a in s] if isinstance(s, (list, tuple)) else f"{type(s).__name__}({s.summary})" if hasattr(s, "summary") else s
    print("dag:", d.dag_id, "| schedule:", shown, "| catchup:", d.catchup)
    for t in sorted(d.task_dict):
        down = sorted(d.task_dict[t].downstream_task_ids)
        print("  task:", t, "->", ", ".join(down) if down else "(end)")
if not dags:
    raise SystemExit("no DAG object at module level")
`;

async function buildAll() {
  const py = process.env.PREP_DE_PYTHON;
  if (!py) throw new Error("set PREP_DE_PYTHON to a Python with the data packages");
  const e = await engines(py), ne = await nodeEngine();
  const records = {};
  for (const [id, task] of Object.entries(tasksIn(BUILD_DIR))) {
    const command = readScript(task.path);
    const r = await runTask(task, py);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: task.ext === "mjs" ? ne : e.build, date: RUN_DATE };
    console.log(`\n===== ${id}.${task.ext} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
  }
  save(RECORDS.build, records);
}
async function onceAll(only) {
  const py = process.env.PREP_DE_PYTHON;
  if (!py) throw new Error("set PREP_DE_PYTHON");
  const e = await engines(py);
  const records = readRecords(RECORDS.once);
  for (const [id, task] of Object.entries(tasksIn(ONCE_DIR))) {
    if (only && !only.includes(id)) continue;
    const command = readScript(task.path);
    const engine = task.ext === "sh" ? e.dbt : /deltalake/.test(command) ? e.delta : e.iceberg;
    const r = await runTask(task, py);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine, date: RUN_DATE };
    console.log(`\n===== ${id}.${task.ext} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-1500)}` : ""}`);
  }
  save(RECORDS.once, records);
  if (!only) writeFileSync(ONCE_INPUTS, JSON.stringify(onceInputs(), null, 1) + "\n");
}
async function airflowAll() {
  const py = process.env.PREP_DE_AIRFLOW_PYTHON;
  if (!py) throw new Error("set PREP_DE_AIRFLOW_PYTHON to a Python with apache-airflow");
  const e = await engines(py);
  const records = {};
  for (const [id, file] of Object.entries(DAG_TASKS)) {
    const dir = mkdtempSync(join(tmpdir(), "synfracore-de-dag-"));
    try {
      const command = DAG_FILES[file].replace(/\n+$/, "");
      const name = file.split("/").pop();
      writeFileSync(join(dir, name), command + "\n");
      writeFileSync(join(dir, "parse_dag.py"), PARSE_DAG);
      const r = await run(py, ["-I", "-X", "utf8", "-W", "ignore", "parse_dag.py", name], { cwd: dir, env: { ...baseEnv(dir), AIRFLOW_HOME: join(dir, "airflow_home") } });
      records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine: e.airflow, date: RUN_DATE, check: AIRFLOW_CHECK.replace("<file>", name) };
      console.log(`\n===== ${id} ${name} (exit ${r.code})\n${tidy(r.out)}${r.code ? `\n--- stderr\n${r.err.slice(-1500)}` : ""}`);
    } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
  }
  save(RECORDS.airflow, records);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const only = a.includes("--only") ? a[a.indexOf("--only") + 1].split(",") : null;
  if (a.includes("--build")) await buildAll();
  else if (a.includes("--once")) await onceAll(only);
  else if (a.includes("--airflow")) await airflowAll();
  else { console.error("usage: node scripts/prep/de-runs.mjs --build | --once [--only id,id] | --airflow"); process.exit(2); }
}
