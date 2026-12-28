// Agentic & Applied AI Engineer prep workbook (PREP15, 2026-12-28): runs each
// task on the synthetic SynfraCore Helpdesk files and stores the real output
// as a RUN RECORD { sha, command, output, exit, engine, date }. The
// workbook's "Run by …" labels come only from these records
// (lib/data/prep/ai-engineer/sources.ts); check:prep fails on any item that
// claims a run with no matching record. Offline only: no Docker, no paid API,
// no hosted model. Agent loops use a SCRIPTED fake model (fixed replies).
//
//   PREP_AIE_PYTHON=<python with rank-bm25, numpy, jsonschema, mcp> \
//     node scripts/prep/aie-runs.mjs --build
//        runs/build/<id>.py in a temp folder holding the practice files;
//        writes runs/build-records.json. `npm run test:prep-ai-engineer`
//        re-runs them and compares byte for byte when PREP_AIE_PYTHON points
//        at the recorded versions.
//   PREP_AIE_PYTHON=<… plus fastembed, faiss-cpu> AIE_MODEL_CACHE=<folder> \
//     node scripts/prep/aie-runs.mjs --once
//        runs/once/<id>.py (local embedding and reranking models, downloaded
//        once from Hugging Face into AIE_MODEL_CACHE); writes
//        runs/once-records.json. Not re-run on every build (the model files
//        are a download): the test compares each script's SHA-256 and the
//        practice files' hashes (runs/inputs.json) instead.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { generate } from "./aie-data.mjs";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/ai-engineer/runs");
export const BUILD_DIR = join(RUNS, "build");
export const ONCE_DIR = join(RUNS, "once");
export const RECORDS = { build: join(RUNS, "build-records.json"), once: join(RUNS, "once-records.json") };
export const INPUTS = join(RUNS, "inputs.json");
export const RUN_DATE = "2026-12-28";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
/** SHA-256 of every practice file the tasks read. */
export const inputs = () => Object.fromEntries(Object.entries(generate()).filter(([n]) => n !== "README.md").sort().map(([n, b]) => [n, sha(b)]));

/** Scripts in a folder: id -> { ext, path }. */
export function tasksIn(dir) {
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".py")).sort().map((f) => [f.replace(/\.py$/, ""), { ext: "py", path: join(dir, f) }]));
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
const baseEnv = (dir) => {
  const env = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, TEMP: dir, TMP: dir, HOME: dir, USERPROFILE: dir, LC_ALL: "C.UTF-8", LANG: "C.UTF-8", TZ: "UTC", PYTHONUTF8: "1", PYTHONHASHSEED: "0", HF_HUB_DISABLE_TELEMETRY: "1", HF_HUB_DISABLE_SYMLINKS_WARNING: "1", HF_HUB_DISABLE_PROGRESS_BARS: "1", DO_NOT_TRACK: "1" };
  if (process.env.AIE_MODEL_CACHE) env.FASTEMBED_CACHE_PATH = process.env.AIE_MODEL_CACHE;
  for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
  return env;
};

/** The versions an interpreter has, as the engine label. */
export async function engines(py) {
  const code = `import sys, importlib.metadata as m
def v(p):
    try: return m.version(p)
    except Exception: return None
print("|".join(str(x) for x in [sys.version.split()[0], v("rank-bm25"), v("numpy"), v("jsonschema"), v("mcp"), v("fastembed"), v("faiss-cpu"), v("onnxruntime")]))`;
  const r = await run(py, ["-I", "-c", code]);
  if (r.code !== 0) throw new Error(`cannot run ${py}: ${r.err.slice(-300)}`);
  const [python, bm25, numpy, jsonschema, mcp, fastembed, faiss, ort] = r.out.trim().split("|");
  return {
    python,
    build: `Python ${python} with rank-bm25 ${bm25}, NumPy ${numpy}, jsonschema ${jsonschema} and the MCP Python SDK (mcp) ${mcp}`,
    once: `fastembed ${fastembed} (ONNX Runtime ${ort}) and faiss-cpu ${faiss}, with rank-bm25 ${bm25} and NumPy ${numpy}, on Python ${python}, CPU only`,
  };
}

/** A temp folder holding the practice files. */
function workdir() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-aie-run-"));
  for (const [name, buf] of Object.entries(generate())) if (name !== "README.md") writeFileSync(join(dir, name), buf);
  return dir;
}

/** Runs one task in a fresh folder; returns { code, output, err }. */
export async function runTask(task, py) {
  const dir = workdir();
  try {
    writeFileSync(join(dir, "task.py"), readScript(task.path) + "\n");
    const r = await run(py, ["-I", "-X", "utf8", "-W", "ignore", "task.py"], { cwd: dir, env: baseEnv(dir) });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

async function runAll(kind, only) {
  const py = process.env.PREP_AIE_PYTHON;
  if (!py) throw new Error("set PREP_AIE_PYTHON to a Python with the packages listed at the top of this file");
  const e = await engines(py);
  const file = RECORDS[kind];
  const records = only ? readRecords(file) : {};
  for (const [id, task] of Object.entries(tasksIn(kind === "build" ? BUILD_DIR : ONCE_DIR))) {
    if (only && !only.includes(id)) continue;
    const command = readScript(task.path);
    const r = await runTask(task, py);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: e[kind], date: RUN_DATE };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() && r.code ? `\n--- stderr\n${r.err.trim().slice(-1500)}` : ""}`);
  }
  save(file, records);
  writeFileSync(INPUTS, JSON.stringify(inputs(), null, 1) + "\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const only = a.includes("--only") ? a[a.indexOf("--only") + 1].split(",") : null;
  if (a.includes("--build")) await runAll("build", only);
  else if (a.includes("--once")) await runAll("once", only);
  else { console.error("usage: node scripts/prep/aie-runs.mjs --build | --once [--only id,id]"); process.exit(2); }
}
