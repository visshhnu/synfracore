// SOC Analyst & Blue Team prep workbook (PREP13, 2026-12-25): runs each task
// and stores the real output as a RUN RECORD. The workbook's "Run by …" and
// "Validated and converted …" labels are generated only from these records
// (lib/data/prep/soc/sources.ts); check:prep fails on any item that claims a
// run or a validation with no matching record. No Docker, no SIEM, no cloud.
//
//   node scripts/prep/soc-runs.mjs --build
//        Runs runs/build/<id>.py (Python 3, standard library) and
//        runs/build/<id>.sh (bash with grep/awk/sed/sort, LC_ALL=C) in a
//        temp folder holding the downloadable practice files, and writes
//        runs/build-records.json. `npm run test:prep-soc` (predeploy)
//        re-runs them and compares byte for byte instead of writing.
//   node scripts/prep/soc-runs.mjs --sigma <path to the sigma executable>
//        Validates runs/sigma/<id>.yml with `sigma check` and converts it to
//        Splunk SPL and Kusto (KQL) with sigma-cli, once, and writes
//        runs/sigma-records.json. A sigma record carries `check` (the
//        validator command): it backs a "validated" claim only, never a run
//        (nothing ran in a SIEM).
//
// A record is { sha, command, output, exit, engine, date[, check] }.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { generate } from "./soc-data.mjs";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/soc/runs");
export const BUILD_DIR = join(RUNS, "build");
export const SIGMA_DIR = join(RUNS, "sigma");
export const RECORDS = { build: join(RUNS, "build-records.json"), sigma: join(RUNS, "sigma-records.json") };
export const SCRIPTS = join(RUNS, "scripts.json");
export const BUILD_ENGINE = "every build (Python 3 standard library, or bash with grep/awk/sed/sort, on the downloadable practice files)";
export const SIGMA_ENGINE = "sigma-cli 3.1.0 (pySigma 1.5.1, Splunk backend 2.1.0, Kusto backend 1.0.1)";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const save = (file, o) => writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
const today = () => new Date().toISOString().slice(0, 10);

/** Build tasks: id -> { ext, path }. */
export function buildTasks() {
  if (!existsSync(BUILD_DIR)) return {};
  return Object.fromEntries(readdirSync(BUILD_DIR).filter((f) => /\.(py|sh)$/.test(f)).sort().map((f) => [f.replace(/\.(py|sh)$/, ""), { ext: f.slice(-2), path: join(BUILD_DIR, f) }]));
}
export const sigmaIds = () => (existsSync(SIGMA_DIR) ? readdirSync(SIGMA_DIR).filter((f) => f.endsWith(".yml")).map((f) => f.slice(0, -4)).sort() : []);
export const readScript = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
/** What the page shows for a Sigma rule with no record yet. */
export const scriptsNow = () => ({ sigma: Object.fromEntries(sigmaIds().map((id) => [id, readScript(join(SIGMA_DIR, `${id}.yml`))])) });

function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 120_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.on("error", () => {});
    p.stdin.end("");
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
/** bash: on PATH (Linux, macOS, Git Bash), else Git for Windows' default location. */
export function findBash() {
  if (process.platform !== "win32") return "bash";
  for (const p of ["C:/Program Files/Git/bin/bash.exe", "C:/Program Files (x86)/Git/bin/bash.exe"]) if (existsSync(p)) return p;
  return "bash";
}

/** Runs one build task in a fresh temp folder holding the generated practice files. */
export async function runBuildTask(task, py) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-soc-run-"));
  try {
    for (const [name, buf] of Object.entries(generate())) if (name !== "README.md") writeFileSync(join(dir, name), buf);
    const code = readScript(task.path) + "\n";
    const env = { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, HOME: dir, LC_ALL: "C", LANG: "C", PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" };
    for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
    let r;
    if (task.ext === "py") { writeFileSync(join(dir, "task.py"), code); r = await run(py[0], [...py[1], "-I", "task.py"], { cwd: dir, env }); }
    else { writeFileSync(join(dir, "task.sh"), code); r = await run(findBash(), ["task.sh"], { cwd: dir, env }); }
    return { code: r.code, output: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

async function build() {
  const py = await findPython();
  if (!py) throw new Error("no Python 3 found (python3, python or py -3)");
  const records = {};
  for (const [id, task] of Object.entries(buildTasks())) {
    const command = readScript(task.path);
    const r = await runBuildTask(task, py);
    records[id] = { sha: sha(command), command, output: r.output, exit: r.code, engine: BUILD_ENGINE, date: "every build" };
    console.log(`\n===== ${id}.${task.ext} (exit ${r.code})\n${r.output}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-600)}` : ""}`);
  }
  save(RECORDS.build, records);
}

/** Each rule: `sigma check`, then the conversions this backend set supports
 * (owner decision 2026-12-25: claim only conversions that ran; no custom
 * Kusto pipeline). The Kusto backend maps process creation to Defender XDR's
 * DeviceProcessEvents, but has no table for Windows Security event ids or
 * CloudTrail: those rules are converted to SPL only. */
export const SIGMA_TARGETS = {
  process: [["splunk", "splunk_windows"], ["kusto", "microsoft_xdr"]],
  security: [["splunk", "splunk_windows"]],
  cloud: [["splunk", null]],
};
export const ruleKind = (yml) => (/product:\s*aws/.test(yml) ? "cloud" : /category:\s*process_creation/.test(yml) ? "process" : "security");
/** sigma-cli flags short rule file names: each rule is checked under a name made from its title. */
export const ruleFile = (yml) => (yml.match(/^title:\s*(.+)$/m)?.[1] ?? "rule").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + ".yml";
export const sigmaCheck = (yml) => {
  const file = ruleFile(yml);
  const conv = SIGMA_TARGETS[ruleKind(yml)].map(([t, p]) => `sigma convert -t ${t} ${p ? `-p ${p}` : "--without-pipeline"} ${file}`);
  return [`sigma check ${file}`, ...conv].join(" && ");
};
async function sigma(bin) {
  const records = {};
  for (const id of sigmaIds()) {
    const path = join(SIGMA_DIR, `${id}.yml`);
    const yml = readScript(path);
    const check = sigmaCheck(yml);
    const dir = mkdtempSync(join(tmpdir(), "synfracore-sigma-"));
    let out = "", exit = 0;
    try {
      writeFileSync(join(dir, ruleFile(yml)), yml + "\n");
      for (const step of check.split(" && ")) {
        const args = step.split(" ").slice(1);
        const r = await run(bin, args, { cwd: dir, env: { ...process.env, PYTHONIOENCODING: "utf-8", NO_COLOR: "1" } });
        out += `$ ${step}\n${tidy(r.out + (r.code ? r.err : ""))}\n`;
        if (r.code !== 0) { exit = r.code; break; }
        if (/issue=/.test(r.out)) { exit = 3; out += "(validation issues found: not a pass)\n"; break; }
      }
    } finally { rmSync(dir, { recursive: true, force: true }); }
    records[id] = { sha: sha(yml), command: yml, output: tidy(out), exit, engine: SIGMA_ENGINE, date: today(), check };
    console.log(`\n===== ${id} (exit ${exit})\n${tidy(out)}`);
  }
  save(RECORDS.sigma, records);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a[0] === "--build") await build();
  else if (a[0] === "--sigma" && a[1]) await sigma(a[1]);
  else if (a[0] === "--scripts") { writeFileSync(SCRIPTS, JSON.stringify(scriptsNow(), null, 2) + "\n"); console.log("wrote", basename(SCRIPTS)); }
  else { console.error("Usage: --build | --sigma <sigma executable> | --scripts"); process.exit(2); }
}
