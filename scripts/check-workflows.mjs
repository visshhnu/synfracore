// GHA1 (2026-12-17): guard for .github/workflows/*.yml (part of predeploy).
//
// Fails when:
//   - a deploy workflow (deploy-*.yml) or ANY workflow that reads a secret
//     has a trigger other than workflow_dispatch (no push / pull_request /
//     pull_request_target / schedule: fork or PR code must never see a secret);
//   - a workflow's top-level permissions are not exactly `contents: read`;
//   - a `uses:` is not pinned to a full 40-hex commit SHA (local ./ actions
//     are allowed; docker:// is not);
//   - a deploy workflow is missing `concurrency.group: deploy-production`
//     with cancel-in-progress false, or a job lacks the main-only guard;
//   - a `run:` script interpolates ${{ secrets.* }} or ${{ inputs.* }}
//     directly (secrets/inputs go through env:), or turns on `set -x`;
//   - deploy-upload.yml or deploy-promote.yml is missing.
//
//   node scripts/check-workflows.mjs              check the repo
//   node scripts/check-workflows.mjs --self-test  mutation tests, in memory only

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const DIR = ".github/workflows";
const REQUIRED_DEPLOY = ["deploy-upload.yml", "deploy-promote.yml"];
const SHA_PIN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(\/[^@\s]+)?@[0-9a-f]{40}$/;
const MAIN_GUARD = /github\.ref\s*==\s*'refs\/heads\/main'/;
const SET_X = /(^|[\s;&|])set\s+-[a-wyz]*x|set\s+-o\s+xtrace/m;
const DIRECT_EXPR = /\$\{\{\s*(secrets|inputs|github\.event\.inputs)\./;

function triggers(on) {
  if (typeof on === "string") return [on];
  if (Array.isArray(on)) return on;
  if (on && typeof on === "object") return Object.keys(on);
  return [];
}

function* allSteps(wf) {
  for (const [jobName, job] of Object.entries(wf.jobs ?? {})) {
    for (const step of job?.steps ?? []) yield { jobName, job, step };
  }
}

/** Returns a list of problems for one workflow (name, raw YAML text). */
export function checkWorkflow(name, text) {
  const problems = [];
  let wf;
  try {
    wf = parse(text);
  } catch (e) {
    return [`${name}: YAML does not parse: ${e.message.split("\n")[0]}`];
  }
  if (!wf || typeof wf !== "object") return [`${name}: empty workflow`];

  const isDeploy = /^deploy-/.test(name);
  const readsSecrets = /\$\{\{\s*secrets\./.test(text);
  const on = triggers(wf.on);
  if (on.length === 0) problems.push(`${name}: no triggers found`);
  if (isDeploy || readsSecrets) {
    const extra = on.filter((t) => t !== "workflow_dispatch");
    if (extra.length) problems.push(`${name}: ${isDeploy ? "deploy workflow" : "workflow that reads secrets"} has non-dispatch trigger(s): ${extra.join(", ")}`);
  }

  const perms = wf.permissions;
  const permsOk = perms && typeof perms === "object" && Object.keys(perms).length === 1 && perms.contents === "read";
  if (!permsOk) problems.push(`${name}: top-level permissions must be exactly { contents: read }`);
  for (const [jobName, job] of Object.entries(wf.jobs ?? {})) {
    if (job?.permissions !== undefined) problems.push(`${name}: job ${jobName} overrides permissions (not allowed)`);
    if (isDeploy && !MAIN_GUARD.test(String(job?.if ?? ""))) problems.push(`${name}: job ${jobName} lacks the main-only guard (if: github.ref == 'refs/heads/main')`);
    if (job?.uses) problems.push(`${name}: job ${jobName} calls a reusable workflow (not allowed)`);
  }

  if (isDeploy) {
    const c = wf.concurrency;
    if (!c || c.group !== "deploy-production" || c["cancel-in-progress"] !== false)
      problems.push(`${name}: concurrency must be { group: deploy-production, cancel-in-progress: false }`);
  }

  for (const { jobName, step } of allSteps(wf)) {
    const label = `${name}: job ${jobName} step "${step.name ?? step.uses ?? "?"}"`;
    if (step.uses !== undefined) {
      const u = String(step.uses);
      if (!u.startsWith("./") && !SHA_PIN.test(u)) problems.push(`${label}: action not pinned to a full commit SHA: ${u}`);
    }
    if (typeof step.run === "string") {
      if (DIRECT_EXPR.test(step.run)) problems.push(`${label}: run: interpolates secrets/inputs directly — pass them via env:`);
      if (SET_X.test(step.run)) problems.push(`${label}: run: enables set -x (could print secrets)`);
    }
  }
  return problems;
}

export function checkAll(files) {
  const problems = [];
  for (const req of REQUIRED_DEPLOY) if (!(req in files)) problems.push(`${DIR}/${req} is missing`);
  for (const [name, text] of Object.entries(files)) problems.push(...checkWorkflow(name, text));
  return problems;
}

function loadRepo() {
  if (!existsSync(DIR)) return {};
  return Object.fromEntries(
    readdirSync(DIR)
      .filter((f) => /\.ya?ml$/.test(f))
      .map((f) => [f, readFileSync(join(DIR, f), "utf8").replace(/\r\n/g, "\n")]),
  );
}

function selfTest() {
  const real = loadRepo();
  let failed = 0;
  const expect = (label, files, shouldFail) => {
    const p = checkAll(files);
    const ok = shouldFail ? p.length > 0 : p.length === 0;
    if (!ok) {
      failed++;
      console.error(`FAIL ${label}: ${shouldFail ? "violation not caught" : p.join("; ")}`);
    } else console.log(`ok   ${label}`);
  };
  const mut = (file, from, to) => {
    if (!real[file]?.includes(from)) throw new Error(`self-test anchor missing in ${file}: ${from}`);
    return { ...real, [file]: real[file].replace(from, () => to) };
  };
  expect("repo workflows pass", real, false);
  expect("upload gains a push trigger", mut("deploy-upload.yml", "on:\n  workflow_dispatch:", "on:\n  push:\n    branches: [main]\n  workflow_dispatch:"), true);
  expect("promote gains pull_request_target", mut("deploy-promote.yml", "on:\n  workflow_dispatch:", "on:\n  pull_request_target:\n  workflow_dispatch:"), true);
  expect("upload loses contents: read", mut("deploy-upload.yml", "permissions:\n  contents: read", "permissions:\n  contents: write"), true);
  expect("promote loses permissions block", mut("deploy-promote.yml", "permissions:\n  contents: read\n", ""), true);
  expect("ci.yml loses contents: read", mut("ci.yml", "permissions:\n  contents: read", "permissions: write-all"), true);
  expect("action pinned to a tag", mut("deploy-upload.yml", "actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1", "actions/checkout@v7"), true);
  expect("action pinned to a short SHA", mut("deploy-promote.yml", "actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce", "actions/setup-node@8fccf15"), true);
  expect("ci.yml action pinned to a branch", mut("ci.yml", "actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1", "actions/checkout@main"), true);
  expect("ci.yml starts reading a secret", mut("ci.yml", "run: npm ci", "run: npm ci\n        env:\n          T: ${{ secrets.CLOUDFLARE_API_TOKEN }}"), true);
  expect("secret interpolated in run:", mut("deploy-promote.yml", 'run: npx wrangler versions deploy "${VERSION_ID}@100%"', 'run: npx wrangler versions deploy "${{ inputs.version_id }}@100%"'), true);
  expect("set -x added", mut("deploy-upload.yml", "set -o pipefail", "set -xo pipefail"), true);
  expect("concurrency cancels", mut("deploy-upload.yml", "cancel-in-progress: false", "cancel-in-progress: true"), true);
  expect("main-only guard removed", mut("deploy-promote.yml", "    if: github.ref == 'refs/heads/main'\n", ""), true);
  const { ["deploy-promote.yml"]: _drop, ...noPromote } = real;
  expect("promote workflow missing", noPromote, true);
  if (failed) {
    console.error(`check-workflows self-test: ${failed} failed`);
    process.exit(1);
  }
  console.log("check-workflows self-test: all passed");
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const files = loadRepo();
  const problems = checkAll(files);
  if (problems.length) {
    for (const p of problems) console.error(`FAIL ${p}`);
    process.exit(1);
  }
  console.log(`check-workflows: PASS (${Object.keys(files).length} workflows)`);
}
