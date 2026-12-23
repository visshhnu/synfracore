// Cloud Engineer (AWS + Azure) prep workbook (PREP11, 2026-12-23): runs each
// task and stores the real output as a RUN RECORD. The workbook's "Run by …"
// and "Validated …" labels are generated only from these records
// (lib/data/prep/cloud/sources.ts); check:prep fails on any item that claims
// a run or a validation with no matching record. Never part of a build.
//
//   node scripts/prep/cloud-runs.mjs --localstack <id|all> …
//        Runs runs/localstack/<id>.sh in amazon/aws-cli on the "synfra-ls"
//        Docker network against a LocalStack container named "localstack"
//        (localstack/localstack:4.14.0, the last open-source release: newer
//        images need an account token). LocalStack is restarted before every
//        task, so each task starts on an empty emulator.
//   node scripts/prep/cloud-runs.mjs --moto <id|all> …
//        Runs runs/moto/<id>.sh against a fresh moto server
//        (motoserver/moto:5.2.7) with IAM enforcement on: the first
//        MOTO_SETUP[id] requests (the setup an admin would do) are not
//        checked, every later request is. LocalStack's open-source edition
//        does not enforce IAM, so the policy-logic tasks run here.
//   node scripts/prep/cloud-runs.mjs --iac <id|all> …
//        runs/iac/<id>.tf: `terraform fmt -check`, `terraform init
//        -backend=false`, `terraform validate` (hashicorp/terraform:1.17.3).
//        runs/iac/<id>.bicep: `az bicep build` (Azure CLI 2.94.1, Bicep
//        v0.50.24). Syntax and schema only: nothing is deployed.
//
// A record is { sha, command, output, exit, engine, date } (+ `check`, the
// validator command, for IaC): the SHA-256 and full text of what ran, its
// output, exit code, the engine and versions, and the UTC date.
// Prerequisite (once): docker network create synfra-ls; docker run -d --name
// localstack --network synfra-ls -v /var/run/docker.sock:/var/run/docker.sock
// localstack/localstack:4.14.0
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

export const ROOT = process.cwd();
export const RUNS = join(ROOT, "lib/data/prep/cloud/runs");
export const LS_DIR = join(RUNS, "localstack");
export const MOTO_DIR = join(RUNS, "moto");
export const IAC_DIR = join(RUNS, "iac");
export const LS_RECORDS = join(RUNS, "localstack-records.json");
export const MOTO_RECORDS = join(RUNS, "moto-records.json");
export const IAC_RECORDS = join(RUNS, "iac-records.json");
const AWS_CLI = "amazon/aws-cli:2.44.7";
const MOTO = "motoserver/moto:5.2.7";
const TERRAFORM = "hashicorp/terraform:1.17.3";
const AZ_CLI = "mcr.microsoft.com/azure-cli:2.94.1";
const BICEP = "v0.50.24";
/** Unchecked setup requests per moto task (create user, policy, keys, bucket, objects). */
export const MOTO_SETUP = { id05: 6, t04: 5 };
export const TF_CHECK = "terraform fmt -check && terraform init -backend=false -input=false -no-color > /dev/null && terraform validate -no-color";
export const BICEP_CHECK = "az bicep build --file main.bicep && ls main.json";

export const sha = (code) => createHash("sha256").update(code).digest("hex");
/** Trailing spaces and the last newline are not part of the shown output. */
export const tidy = (s) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").replace(/^\n+|\s+$/g, "");
export const filesIn = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)).sort() : []);
export const readText = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\n+$/, "");
export const readRecords = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
/** IaC ids: "<id>.tf" or "<id>.bicep". */
export const iacFiles = () => [...filesIn(IAC_DIR, ".tf").map((id) => [id, "tf"]), ...filesIn(IAC_DIR, ".bicep").map((id) => [id, "bicep"])].sort();
const sortKeys = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const save = (file, o) => writeFileSync(file, JSON.stringify(sortKeys(o), null, 1) + "\n");
const today = () => new Date().toISOString().slice(0, 10);
const ENV = { ...process.env, MSYS_NO_PATHCONV: "1" };

function run(cmd, args, opts = {}) {
  return new Promise((done) => {
    const p = spawn(cmd, args, { env: opts.env ?? ENV, windowsHide: true });
    let out = "", err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), opts.timeout ?? 300_000);
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(timer); done({ code: -1, out, err: String(e) }); });
    p.on("close", (code) => { clearTimeout(timer); done({ code, out, err }); });
    p.stdin.end();
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The script travels in an environment variable and runs from a file, stdin at /dev/null. */
const inCli = (script, endpoint) => run("docker", ["run", "--rm", "--network", "synfra-ls", "--entrypoint", "bash",
  "-e", `AWS_ENDPOINT_URL=${endpoint}`, "-e", "AWS_DEFAULT_REGION=ap-south-1", "-e", "AWS_PAGER=",
  "-e", "AWS_ACCESS_KEY_ID=test", "-e", "AWS_SECRET_ACCESS_KEY=test",
  "-e", "TASK_SCRIPT", AWS_CLI, "-c", 'mkdir -p /work && cd /work && printf "%s\\n" "$TASK_SCRIPT" > /tmp/task.sh && bash /tmp/task.sh < /dev/null 2>&1'],
  { env: { ...ENV, TASK_SCRIPT: script } });

async function waitFor(url, re, tries = 60) {
  for (let i = 0; i < tries; i++) {
    const r = await run("docker", ["run", "--rm", "--network", "synfra-ls", "--entrypoint", "curl", AWS_CLI, "-s", url], { timeout: 20_000 });
    if (re.test(r.out)) return r.out;
    await sleep(2000);
  }
  throw new Error(`${url} did not come up`);
}

async function localstack(ids) {
  const all = filesIn(LS_DIR, ".sh");
  const records = readRecords(LS_RECORDS);
  for (const id of ids.includes("all") ? all : ids) {
    if (!all.includes(id)) throw new Error(`no script runs/localstack/${id}.sh`);
    await run("docker", ["restart", "localstack"]);
    const health = JSON.parse(await waitFor("http://localstack:4566/_localstack/health", /"edition"/));
    await waitFor("http://localstack:4566/_localstack/init/ready", /"completed": ?true/);
    const engine = `LocalStack ${health.version.replace(/^(\d+\.\d+\.\d+).*/, "$1")} (AWS emulator)`;
    const command = readText(join(LS_DIR, `${id}.sh`));
    const r = await inCli(command, "http://localstack:4566");
    records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine, date: today() };
    console.log(`\n===== ${id} (exit ${r.code}) on ${engine}\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
    save(LS_RECORDS, records);
  }
}

async function moto(ids) {
  const all = filesIn(MOTO_DIR, ".sh");
  const records = readRecords(MOTO_RECORDS);
  for (const id of ids.includes("all") ? all : ids) {
    if (!all.includes(id)) throw new Error(`no script runs/moto/${id}.sh`);
    if (!MOTO_SETUP[id]) throw new Error(`${id}: add its setup request count to MOTO_SETUP`);
    await run("docker", ["rm", "-f", "moto"]);
    await run("docker", ["run", "-d", "--name", "moto", "--network", "synfra-ls", "-e", `INITIAL_NO_AUTH_ACTION_COUNT=${MOTO_SETUP[id]}`, MOTO]);
    await waitFor("http://moto:5000/moto-api/", /moto|<html/i);
    const command = readText(join(MOTO_DIR, `${id}.sh`));
    const r = await inCli(command, "http://moto:5000");
    const engine = `moto ${MOTO.split(":")[1]} (AWS emulator, IAM enforcement on)`;
    records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine, date: today() };
    console.log(`\n===== ${id} (exit ${r.code}) on ${engine}\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
    save(MOTO_RECORDS, records);
  }
  await run("docker", ["rm", "-f", "moto"]);
}

async function iac(ids) {
  const all = iacFiles();
  const records = readRecords(IAC_RECORDS);
  const cache = join(tmpdir(), "synfracore-tf-plugin-cache");
  mkdirSync(cache, { recursive: true });
  for (const [id, kind] of all.filter(([i]) => ids.includes("all") || ids.includes(i))) {
    const command = readText(join(IAC_DIR, `${id}.${kind}`));
    const dir = mkdtempSync(join(tmpdir(), "synfracore-iac-"));
    try {
      writeFileSync(join(dir, kind === "tf" ? "main.tf" : "main.bicep"), command + "\n");
      let r, engine, check;
      if (kind === "tf") {
        check = TF_CHECK;
        r = await run("docker", ["run", "--rm", "-v", `${dir}:/w`, "-v", `${cache}:/cache`, "-e", "TF_PLUGIN_CACHE_DIR=/cache", "-w", "/w", "--entrypoint", "sh", TERRAFORM, "-c", `${check} 2>&1`], { timeout: 600_000 });
        const lock = existsSync(join(dir, ".terraform.lock.hcl")) ? readFileSync(join(dir, ".terraform.lock.hcl"), "utf8") : "";
        const providers = [...lock.matchAll(/provider "registry\.terraform\.io\/([^"]+)" \{\s*\n\s*version\s*=\s*"([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`);
        engine = `Terraform ${TERRAFORM.split(":")[1]}${providers.length ? `, ${providers.join(", ")}` : ""}`;
      } else {
        check = BICEP_CHECK;
        r = await run("docker", ["run", "--rm", "-v", `${dir}:/w`, "-w", "/w", AZ_CLI, "bash", "-c", `az bicep install --version ${BICEP} > /dev/null 2>&1; ${check} 2>&1`], { timeout: 600_000 });
        engine = `Bicep ${BICEP} (Azure CLI ${AZ_CLI.split(":")[1]})`;
      }
      records[id] = { sha: sha(command), command, output: tidy(r.out), exit: r.code, engine, date: today(), check };
      console.log(`\n===== ${id}.${kind} (exit ${r.code}) on ${engine}\n${tidy(r.out)}${r.err.trim() ? `\n--- stderr\n${r.err.trim().slice(-900)}` : ""}`);
      save(IAC_RECORDS, records);
    } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, ...ids] = process.argv.slice(2);
  if (!ids.length) { console.error("Usage: --localstack|--moto|--iac <id|all> …"); process.exit(2); }
  if (mode === "--localstack") await localstack(ids);
  else if (mode === "--moto") await moto(ids);
  else if (mode === "--iac") await iac(ids);
  else { console.error("Usage: --localstack|--moto|--iac <id|all> …"); process.exit(2); }
}
