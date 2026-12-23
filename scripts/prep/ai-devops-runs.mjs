// AI for DevOps (AIOps, MLOps & LLMOps) prep workbook (PREP12, 2026-12-23):
// runs each task and stores the real output as a RUN RECORD. The workbook's
// "Run by …" labels are generated only from these records
// (lib/data/prep/ai-devops/sources.ts); check:prep fails on any item that
// claims a run with no matching record. Only --build is part of a build.
//
//   node scripts/prep/ai-devops-runs.mjs --build
//        Runs runs/build/<id>.py (Python 3, standard library only) in a temp
//        folder holding the downloadable practice files, and writes
//        runs/build-records.json. `npm run test:prep-ai-devops` (predeploy)
//        re-runs them and compares instead of writing.
//   node scripts/prep/ai-devops-runs.mjs --ollama <id|all> …
//        Runs runs/ollama/<id>.sh once in alpine/k8s on the "synfra-ai"
//        Docker network against an Ollama container named "ollama" (CPU
//        only), and writes runs/ollama-records.json.
//   node scripts/prep/ai-devops-runs.mjs --kind <id|all> … --kubeconfig <file>
//        Runs runs/kind/<id>.sh once on a throwaway kind cluster, in
//        alpine/k8s on the "kind" Docker network, and writes
//        runs/kind-records.json.
//   node scripts/prep/ai-devops-runs.mjs --mlflow <id|all> …
//        Runs runs/mlflow/<id>.sh once in the MLflow image on "synfra-ai"
//        against an MLflow tracking server named "mlflow", and writes
//        runs/mlflow-records.json.
//
// A record is { sha, command, output, exit, engine, date }: the SHA-256 and
// full text of what ran, its output, exit code, the engine and versions,
// and the UTC date.
// Prerequisites (once, for the run-once engines):
//   docker network create synfra-ai
//   docker run -d --name ollama --network synfra-ai -v synfra-ollama:/root/.ollama ollama/ollama:0.40.25
//   docker run -d --name mlflow --network synfra-ai ghcr.io/mlflow/mlflow:v3.19.0 \
//     mlflow server --host 0.0.0.0 --port 5000 --allowed-hosts '*'
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/ai-devops/runs");
export const DIRS = { build: join(RUNS, "build"), ollama: join(RUNS, "ollama"), kind: join(RUNS, "kind"), mlflow: join(RUNS, "mlflow") };
export const RECORDS = Object.fromEntries(Object.keys(DIRS).map((k) => [k, join(RUNS, `${k}-records.json`)]));
export const EXT = { build: ".py", ollama: ".sh", kind: ".sh", mlflow: ".sh" };
export const DATA_DIR = join(ROOT, "public/downloads/prep/ai-devops");
const TASK_IMAGE = "alpine/k8s:1.37.4"; // kubectl v1.37.4, Helm v4.3.3, curl, jq
const MLFLOW_IMAGE = "ghcr.io/mlflow/mlflow:v3.19.0";
const KIND_VERSION = "kind v0.33.0";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const idsIn = (kind) => (existsSync(DIRS[kind]) ? readdirSync(DIRS[kind]).filter((f) => f.endsWith(EXT[kind])).map((f) => f.slice(0, -EXT[kind].length)).sort() : []);
export const readTask = (kind, id) => readFileSync(join(DIRS[kind], `${id}${EXT[kind]}`), "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const save = (file, o) => writeFileSync(file, JSON.stringify(sortKeys(o), null, 1) + "\n");
const today = () => new Date().toISOString().slice(0, 10);

function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 120_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end(opts.input ?? "");
  });
}

/** A Python 3 interpreter: python3, python, then the Windows launcher `py -3`. */
export async function findPython() {
  for (const [cmd, pre] of [["python3", []], ["python", []], ["py", ["-3"]]]) {
    const r = await run(cmd, [...pre, "--version"]);
    if (r.code === 0 && /Python 3\./.test(r.out + r.err)) return [cmd, pre];
  }
  return null;
}

// --- build (every predeploy) ---------------------------------------------------
/** Runs one Python task in a fresh temp folder holding the downloaded files. */
export async function runBuildTask(command, py) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-ai-run-"));
  try {
    for (const f of readdirSync(DATA_DIR)) if (!f.endsWith(".md")) copyFileSync(join(DATA_DIR, f), join(dir, f));
    writeFileSync(join(dir, "task.py"), command + "\n");
    const env = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, HOME: dir, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" };
    for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
    const r = await run(py[0], [...py[1], "-I", "task.py"], { cwd: dir, env });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
export const BUILD_ENGINE = "every build (Python 3, standard library, on the downloadable practice files)";

async function build() {
  const py = await findPython();
  if (!py) throw new Error("no Python 3 found (python3, python or py -3)");
  const records = {};
  for (const id of idsIn("build")) {
    const command = readTask("build", id);
    const r = await runBuildTask(command, py);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: BUILD_ENGINE, date: "every build" };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-500)}` : ""}`);
  }
  save(RECORDS.build, records);
}

// --- run once: Ollama, kind, MLflow ---------------------------------------------
const ENV = { ...process.env, MSYS_NO_PATHCONV: "1" };
/** The script travels in an environment variable and runs from a file with stdin at /dev/null. */
const inDocker = (image, network, extra = []) => (script, timeout = 900_000) =>
  run("docker", ["run", "--rm", "--network", network, ...extra, "-e", "TASK_SCRIPT", image, "bash", "-c", 'mkdir -p /work && cd /work && printf "%s\\n" "$TASK_SCRIPT" > /tmp/task.sh && bash /tmp/task.sh < /dev/null'], { env: { ...ENV, TASK_SCRIPT: script }, timeout });

async function ollamaEngine() {
  const r = await run("docker", ["exec", "ollama", "ollama", "--version"], { env: ENV });
  const v = (r.out + r.err).match(/\d+\.\d+\.\d+/)?.[0];
  if (!v) throw new Error("the ollama container is not running");
  const cpu = (await run("docker", ["info", "--format", "{{.NCPU}} CPUs, {{.MemTotal}}"], { env: ENV })).out.trim().replace(/(\d+)$/, (b) => `${Math.round(Number(b) / 2 ** 30)} GiB`);
  return `Ollama ${v} in Docker, CPU only (${cpu}, no GPU)`;
}
async function kindEngine(exec) {
  const v = JSON.parse((await exec("kubectl version -o json")).out);
  return `Kubernetes ${v.serverVersion.gitVersion} (${KIND_VERSION}), CPU only`;
}
const mlflowEngine = () => "MLflow 3.19.0 (ghcr.io/mlflow/mlflow:v3.19.0, tracking server in Docker, local file store)";

async function once(kind, ids, kubeconfig) {
  let exec, engine;
  if (kind === "ollama") { exec = inDocker(TASK_IMAGE, "synfra-ai"); engine = await ollamaEngine(); }
  else if (kind === "mlflow") { exec = inDocker(MLFLOW_IMAGE, "synfra-ai"); engine = mlflowEngine(); }
  else {
    const dir = resolve(dirname(kubeconfig)), file = resolve(kubeconfig).slice(dir.length + 1);
    exec = inDocker(TASK_IMAGE, "kind", ["-v", `${dir}:/kc:ro`, "-e", `KUBECONFIG=/kc/${file}`]);
    engine = await kindEngine(exec);
  }
  const all = idsIn(kind);
  const want = ids.includes("all") ? all : ids;
  const records = readRecords(RECORDS[kind]);
  for (const id of want) {
    if (!all.includes(id)) throw new Error(`no script runs/${kind}/${id}${EXT[kind]}`);
    const command = readTask(kind, id);
    const r = await exec(command);
    records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine, date: today() };
    console.log(`\n===== ${id} (exit ${r.code}) on ${engine}\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
    save(RECORDS[kind], records); // after each task, so a long run keeps what it did
  }
}

/** Every once-run script by kind and id, as the page shows it when there is
 * no record yet (a "reviewed, not executed" task still shows its code).
 * test:prep-ai-devops fails when this file and runs/<kind>/*.sh disagree. */
export const SCRIPTS = join(RUNS, "scripts.json");
export const scriptsNow = () => Object.fromEntries(["ollama", "kind", "mlflow"].map((k) => [k, Object.fromEntries(idsIn(k).map((id) => [id, readTask(k, id)]))]));
function writeScripts() { writeFileSync(SCRIPTS, JSON.stringify(scriptsNow(), null, 2) + "\n"); console.log("wrote", SCRIPTS); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const kc = a.indexOf("--kubeconfig");
  if (a[0] === "--scripts") writeScripts();
  else if (a[0] === "--build") await build();
  else if (a[0] === "--ollama" && a.length > 1) await once("ollama", a.slice(1));
  else if (a[0] === "--mlflow" && a.length > 1) await once("mlflow", a.slice(1));
  else if (a[0] === "--kind" && kc > 1) await once("kind", a.slice(1, kc), a[kc + 1]);
  else { console.error("Usage: --build | --ollama <id|all> … | --mlflow <id|all> … | --kind <id|all> … --kubeconfig <file>"); process.exit(2); }
}
