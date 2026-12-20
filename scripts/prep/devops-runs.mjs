// DevOps prep workbook (Phase 9): runs each task's own solution code and
// stores the real output. Outputs are never typed by hand.
//
//   node scripts/prep/devops-runs.mjs --build            re-run every bash/git
//        task and write lib/data/prep/devops/build-results.json. The same
//        runner is used by `npm run test:prep-devops` (predeploy), which
//        compares instead of writing.
//   node scripts/prep/devops-runs.mjs --once <id|prefix> [...]   run Linux /
//        Docker / Kubernetes / Terraform / PromQL tasks once and write
//        once-results.json. Needs the two throwaway containers described in
//        docs/OPERATIONAL-GUIDE.md ("DevOps workbook"). Never part of a build.
//   node scripts/prep/devops-runs.mjs --workflows        actionlint + YAML parse
//
// No network, no secrets and no real host is used by the build tasks.
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
export const ROOT = process.cwd();
const DATA = join(ROOT, "lib/data/prep/devops");
export const BUILD_FILE = join(DATA, "build-results.json");
export const ONCE_FILE = join(DATA, "once-results.json");
const SETUP = join(ROOT, "public/downloads/prep/devops/practice-setup.sh");

export const sha = (code) => createHash("sha256").update(code).digest("hex");

export function loadDevops() {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-devops-"));
  try {
    const r = buildSync({ entryPoints: [join(DATA, "index.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs")).devops;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** "build" = re-run on every predeploy; "once" = stored run; null = not run. */
export function runKind(item) {
  if (item.type !== "task" || !item.output) return null;
  return item.output.label.startsWith("Output (re-run") ? "build" : "once";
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

function sh(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { cwd: opts.cwd, env: opts.env ?? process.env, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 60_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out: out.replace(/\r\n/g, "\n"), err }); });
    p.stdin.on("error", () => {});
    p.stdin.end(opts.input ?? "");
  });
}

/** Trailing spaces and the last newline are not part of the shown output. */
const tidy = (s) => s.split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");

/** Runs one bash/git task in a fresh temp folder with an isolated git identity. */
export async function runBuildTask(item, bash = findBash()) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-devops-run-"));
  try {
    const home = join(dir, "home"), work = join(dir, "work");
    mkdirSync(home); mkdirSync(work);
    writeFileSync(join(home, "gitconfig"), "[core]\n\tautocrlf = false\n\tsafecrlf = false\n[advice]\n\tdetachedHead = false\n");
    const env = {
      PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, HOME: home, TMPDIR: process.platform === "win32" ? undefined : dir,
      LC_ALL: "C", TZ: "Asia/Kolkata", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: join(home, "gitconfig"),
      GIT_AUTHOR_NAME: "Asha M.", GIT_AUTHOR_EMAIL: "asha@example.com", GIT_COMMITTER_NAME: "Asha M.", GIT_COMMITTER_EMAIL: "asha@example.com",
      GIT_EDITOR: "true", GIT_TERMINAL_PROMPT: "0",
    };
    if (process.platform === "win32") env.TEMP = env.TMP = dir;
    for (const k of Object.keys(env)) if (env[k] === undefined) delete env[k];
    let cwd = work;
    if (!item.id.startsWith("g")) {
      const s = await sh(bash, ["-c", `export PATH=/usr/bin:/bin:"$PATH"; bash -s`], { cwd: work, env, input: readFileSync(SETUP, "utf8").replace(/\r\n/g, "\n") });
      if (s.code !== 0) return { ok: false, text: "", err: `practice-setup.sh failed: ${s.err}` };
      cwd = join(work, "devops-practice");
    }
    writeFileSync(join(dir, "task.sh"), item.solution[0].code + "\n");
    const r = await sh(bash, ["-c", `export PATH=/usr/bin:/bin:"$PATH"; bash ../${cwd === work ? "" : "../"}task.sh`], { cwd, env });
    return { ok: true, code: r.code, text: tidy(r.out), err: r.err };
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

export async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

export const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const save = (file, o) => writeFileSync(file, JSON.stringify(sortKeys(o), null, 1) + "\n");
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});

// --- once-only engines ------------------------------------------------------
const dk = (args, opts) => sh("docker", args, { env: { ...process.env, MSYS_NO_PATHCONV: "1" }, timeout: 600_000, ...opts });
const ver = async (args) => (await dk(args)).out.trim().split("\n")[0];
const TB = "pw-tb"; // toolbox container: docker CLI, kubectl, kind, terraform, promtool, actionlint

const ENGINES = {
  linux: {
    name: async () => "Ubuntu 24.04 (container), as root",
    run: (code) => dk(["run", "--rm", "-i", "-w", "/root", "pw-linux", "bash", "-s"], { input: code }),
  },
  systemd: {
    name: async () => `${(await ver(["exec", "pw-control-plane", "systemctl", "--version"])).split(" ").slice(0, 2).join(" ")} (Debian 13 container), as root`,
    run: (code) => dk(["exec", "-i", "pw-control-plane", "bash", "-s"], { input: code }),
  },
  docker: {
    name: async () => `Docker Engine ${await ver(["version", "--format", "{{.Server.Version}}"])}`,
    run: (code, id) => toolbox(code, id),
  },
  kind: {
    name: async () => `Kubernetes ${JSON.parse((await dk(["exec", TB, "kubectl", "version", "-o", "json"])).out).serverVersion.gitVersion} (kind)`,
    run: (code, id) => toolbox(code, id),
  },
  terraform: {
    name: async () => await ver(["exec", TB, "terraform", "version"]),
    run: (code, id) => toolbox(code, id),
  },
  promtool: {
    name: async () => (await ver(["exec", TB, "promtool", "--version"])).replace(/ \(.*/, "").replace(", version", ""),
    run: (code, id) => toolbox(code, id),
  },
};
/** A fresh folder inside the toolbox container, removed afterwards. */
const toolbox = (code, id) => dk(["exec", "-i", "-e", "TF_IN_AUTOMATION=", "-e", "NO_COLOR=1", "-e", "TF_CLI_ARGS=-no-color", TB, "bash", "-c", `rm -rf /root/pw/${id} && mkdir -p /root/pw/${id} && cd /root/pw/${id} && bash -s; c=$?; cd /; rm -rf /root/pw/${id}; exit $c`], { input: code });
const engineOf = (id) => id === "l13" ? "systemd" : { l: "linux", d: "docker", k: "kind", t: "terraform", m: "promtool", o: "kind" }[id[0]];

async function once(filters) {
  const tasks = loadDevops().sections.flatMap((s) => s.items).filter((i) => runKind(i) === "once" && filters.some((f) => i.id === f || (f.length === 1 && i.id[0] === f)));
  const store = {}, names = {};
  for (const e of new Set(tasks.map((t) => engineOf(t.id)))) names[e] = await ENGINES[e].name();
  await pool(tasks, 4, async (t) => {
    const e = engineOf(t.id), code = t.solution[0].code;
    const r = await ENGINES[e].run(code + "\n", t.id);
    store[t.id] = { sha: sha(code), engine: names[e], text: tidy(r.out) };
    console.log(`\n===== ${t.id} (exit ${r.code})\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
  });
  save(ONCE_FILE, { ...read(ONCE_FILE), ...store }); // re-read: two runs may overlap
}

async function build() {
  const tasks = loadDevops().sections.flatMap((s) => s.items).filter((i) => runKind(i) === "build");
  const store = {};
  await pool(tasks, 6, async (t) => {
    const r = await runBuildTask(t);
    store[t.id] = { sha: sha(t.solution[0].code), engine: "every build", text: r.text };
    console.log(`\n===== ${t.id} (exit ${r.code})\n${r.text}${r.err?.trim() ? `\n--- stderr\n${r.err.trim().slice(-500)}` : ""}`);
  });
  save(BUILD_FILE, store);
}

async function workflows() {
  for (const i of loadDevops().sections.flatMap((s) => s.items)) for (const c of i.solution ?? []) {
    if (c.lang !== "yaml" || !/^on:/m.test(c.code)) continue;
    const r = await dk(["exec", "-i", TB, "actionlint", "-"], { input: c.code + "\n" });
    console.log(`${i.id}: actionlint exit ${r.code} ${r.out}${r.err}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a[0] === "--build") await build();
  else if (a[0] === "--once" && a.length > 1) await once(a.slice(1));
  else if (a[0] === "--workflows") await workflows();
  else { console.error("Usage: --build | --once <id|letter> … | --workflows"); process.exit(2); }
}
