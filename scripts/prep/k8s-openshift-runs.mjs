// Kubernetes & OpenShift prep workbook (Phase 10, 2026-12-22): runs each
// task script and stores the real output as a RUN RECORD. The workbook's
// "Run by …" labels are generated only from these records
// (lib/data/prep/k8s-openshift/sources.ts); check:prep fails on any item that
// claims a run with no matching record.
//
//   node scripts/prep/k8s-openshift-runs.mjs --kind <id|all> … --kubeconfig <file>
//        Runs lib/data/prep/k8s-openshift/runs/kind/<id>.sh once on a
//        throwaway kind cluster, inside alpine/k8s on the "kind" Docker
//        network, and writes runs/kind-records.json. Never part of a build.
//   node scripts/prep/k8s-openshift-runs.mjs --dry-run --kubeconfig <file>
//        Sends every YAML heredoc in runs/kind/*.sh to
//        `kubectl apply --dry-run=server` on the same kind cluster and writes
//        runs/dry-run-records.json { sha, exit, output, engine, date } per
//        YAML block ("<id>#<n>"). Never part of a build.
//   node scripts/prep/k8s-openshift-runs.mjs --build
//        Runs runs/build/<id>.sh (bash/awk on the downloadable cluster
//        snapshot, no cluster) and writes runs/build-records.json. The same
//        runner is used by `npm run test:prep-k8s-openshift` (predeploy),
//        which compares instead of writing.
//
// A record is { sha, command, output, exit, engine, date }: the SHA-256 and
// full text of the script that ran, its output, exit code, the engine and
// versions it ran on, and the UTC date of the run.
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/k8s-openshift/runs");
export const KIND_DIR = join(RUNS, "kind");
export const BUILD_DIR = join(RUNS, "build");
export const KIND_RECORDS = join(RUNS, "kind-records.json");
export const BUILD_RECORDS = join(RUNS, "build-records.json");
export const DRY_RUN_RECORDS = join(RUNS, "dry-run-records.json");
/** The YAML heredocs of one script (<<'YAML' … YAML), in order. */
export const yamlBlocks = (script) => [...script.matchAll(/<<'YAML'[^\n]*\n([\s\S]*?)\nYAML(?:\n|$)/g)].map((m) => m[1]);
export const SNAPSHOT_DIR = join(ROOT, "public/downloads/prep/k8s-openshift");
const IMAGE = "alpine/k8s:1.37.4"; // kubectl v1.37.4 + Helm v4.3.3
const KIND_VERSION = "kind v0.33.0";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const scriptsIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".sh")).map((f) => f.slice(0, -3)).sort() : []);
export const readScript = (dir, id) => readFileSync(join(dir, `${id}.sh`), "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const save = (file, o) => writeFileSync(file, JSON.stringify(sortKeys(o), null, 1) + "\n");
const today = () => new Date().toISOString().slice(0, 10);

function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 60_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end(opts.input ?? "");
  });
}

/** Git's own bash on Windows; never System32\bash.exe (that one is WSL). */
export function findBash() {
  if (process.platform !== "win32") return "bash";
  const exec = execFileSync("git", ["--exec-path"], { encoding: "utf8" }).trim();
  for (const up of ["../../../bin/bash.exe", "../../../usr/bin/bash.exe"]) {
    const p = resolve(exec, up);
    if (existsSync(p)) return p;
  }
  throw new Error("Git for Windows' bash.exe not found next to git --exec-path");
}

// --- kind (run once) ----------------------------------------------------------
function kindRunner(kubeconfig) {
  const dir = resolve(dirname(kubeconfig));
  const file = kubeconfig.slice(dir.length + 1) || "kubeconfig";
  const env = { ...process.env, MSYS_NO_PATHCONV: "1" };
  // The script travels in an environment variable and runs from a file with
  // stdin at /dev/null. (Fed on stdin, `kubectl run -i` / `kubectl debug -i`
  // swallowed the rest of the script: found and fixed 2026-12-22.)
  return (script, timeout = 600_000) => run("docker", ["run", "--rm", "--network", "kind", "-v", `${dir}:/kc:ro`, "-e", `KUBECONFIG=/kc/${file}`, "-e", "TASK_SCRIPT", IMAGE, "bash", "-c", 'mkdir -p /work && cd /work && printf "%s\\n" "$TASK_SCRIPT" > /tmp/task.sh && bash /tmp/task.sh < /dev/null'], { env: { ...env, TASK_SCRIPT: script }, timeout });
}

async function engines(exec) {
  const v = JSON.parse((await exec("kubectl version -o json")).out);
  const k8s = `Kubernetes ${v.serverVersion.gitVersion} (${KIND_VERSION})`;
  const helm = (await exec("helm version --short")).out.trim().replace(/\+.*/, "");
  const eg = (await exec("helm list -n envoy-gateway-system -o json")).out.match(/"app_version":"([^"]+)"/)?.[1];
  return { k8s, helm: `Helm ${helm}, ${k8s}`, gateway: eg ? `Envoy Gateway ${eg}, ${k8s}` : null };
}
/** Which engine string a task's record carries. */
export const engineKey = (id) => (id[0] === "g" ? "helm" : id === "setup" || /^n0[45]$/.test(id) ? "gateway" : "k8s");

async function kind(ids, kubeconfig) {
  const exec = kindRunner(kubeconfig);
  const all = scriptsIn(KIND_DIR);
  const want = ids.includes("all") ? ["setup", ...all.filter((i) => i !== "setup")] : ids;
  const records = readRecords(KIND_RECORDS);
  for (const id of want) {
    if (!all.includes(id)) throw new Error(`no script runs/kind/${id}.sh`);
    const command = readScript(KIND_DIR, id);
    const r = await exec(command);
    const eng = await engines(exec); // read after the run: setup installs Envoy Gateway
    const engine = eng[engineKey(id)];
    if (!engine) throw new Error(`${id}: engine not available (run setup first)`);
    records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine, date: today() };
    console.log(`\n===== ${id} (exit ${r.code}) on ${engine}\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
    save(KIND_RECORDS, records); // after each task, so a long run keeps what it did
  }
}

async function dryRun(kubeconfig) {
  const exec = kindRunner(kubeconfig);
  const eng = await engines(exec);
  const records = {};
  for (const id of scriptsIn(KIND_DIR)) {
    yamlBlocks(readScript(KIND_DIR, id)).forEach((y, n) => (records[`${id}#${n + 1}`] = y));
  }
  // A scratch namespace with the one object a script creates before its YAML
  // (x02's ServiceAccount "app"); YAML that names its own namespace keeps it.
  const NS = "prep-dry-run";
  await exec(`kubectl create namespace ${NS} > /dev/null && kubectl -n ${NS} create serviceaccount app > /dev/null`);
  const out = {};
  for (const [key, y] of Object.entries(records)) {
    const ns = /^\s*namespace:|[{,]\s*namespace:/m.test(y) ? "" : `-n ${NS} `;
    const r = await exec(`kubectl apply --dry-run=server ${ns}-f - <<'YAML'\n${y}\nYAML`);
    out[key] = { sha: sha(y), exit: r.code, output: tidy(r.out + r.err), engine: eng.gateway ?? eng.k8s, date: today() };
    console.log(`${key} (exit ${r.code}): ${tidy(r.out + r.err).replace(/\n/g, " | ")}`);
  }
  await exec(`kubectl delete namespace ${NS} --wait=false > /dev/null`);
  save(DRY_RUN_RECORDS, out);
}

// --- build (every predeploy) -----------------------------------------------------
/** Runs one snapshot task in a fresh temp folder holding the downloaded files. */
export async function runBuildTask(id, command, bash = findBash()) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-k8s-run-"));
  try {
    for (const f of readdirSync(SNAPSHOT_DIR)) if (f.endsWith(".txt")) copyFileSync(join(SNAPSHOT_DIR, f), join(dir, f));
    writeFileSync(join(dir, "task.sh"), command + "\n");
    const env = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, HOME: dir, LC_ALL: "C" };
    for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
    const r = await run(bash, ["-c", `export PATH=/usr/bin:/bin:"$PATH"; bash task.sh`], { cwd: dir, env });
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

async function build() {
  const records = {};
  for (const id of scriptsIn(BUILD_DIR)) {
    const command = readScript(BUILD_DIR, id);
    const r = await runBuildTask(id, command);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: "every build (bash on the downloadable snapshot)", date: "every build" };
    console.log(`\n===== ${id} (exit ${r.code})\n${r.output}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-500)}` : ""}`);
  }
  save(BUILD_RECORDS, records);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const kc = a.indexOf("--kubeconfig");
  if (a[0] === "--build") await build();
  else if (a[0] === "--kind" && kc > 1) await kind(a.slice(1, kc), a[kc + 1]);
  else if (a[0] === "--dry-run" && kc === 1) await dryRun(a[kc + 1]);
  else { console.error("Usage: --kind <id|all> … --kubeconfig <file> | --dry-run --kubeconfig <file> | --build"); process.exit(2); }
}
