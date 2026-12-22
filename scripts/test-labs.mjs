#!/usr/bin/env node
// test:labs (LAB1, 2026-12-20): the DevOps labs in lib/data/labs/devops.ts.
// Static and offline: nothing is executed except `bash -n` (syntax only).
//  - a lab with a `run` record must still have the code that was run
//    (SHA-256 in scripts/labs/devops-lab-runs.json);
//  - the outdated or failing patterns fixed in LAB1 must not come back;
//  - YAML heredocs and JSON request bodies must parse.
// After re-running a changed lab: node scripts/test-labs.mjs --write-hashes
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { parseAllDocuments } from "yaml";

const ROOT = process.cwd();
const SRC = join(ROOT, "lib/data/labs/devops.ts");
const HASHES = join(ROOT, "scripts/labs/devops-lab-runs.json");

function load() {
  const code = buildSync({ entryPoints: [SRC], bundle: true, platform: "node", format: "cjs", write: false, logLevel: "silent" }).outputFiles[0].text;
  const mod = { exports: {} };
  new Function("module", "exports", code)(mod, mod.exports);
  return Object.values(mod.exports.labs_devops).flat();
}
const hashOf = (lab) => createHash("sha256").update(lab.steps.map((s) => `${s.id}\n${s.code ?? ""}`).join("\n\0")).digest("hex");
// TRUST2: run records speak as the team. LESSON5: each run date needs a
// "Tested by the SynfraCore team …" line in LAB_TESTED_LINES
// (LabEnvironment.tsx) that states the same date.
const RUN = /^Run by the SynfraCore team on .+ \((\d{4}-\d{2}-\d{2})\)(: .+)?\.$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TESTED = Object.fromEntries([...readFileSync(join(ROOT, "components/tech/LabEnvironment.tsx"), "utf8")
  .matchAll(/^ {2}"(\d{4}-\d{2}-\d{2})": "(Tested by the SynfraCore team on [^"]+)",$/gm)].map((m) => [m[1], m[2]]));
if (!Object.keys(TESTED).length) { console.error("test:labs — LAB_TESTED_LINES not found in components/tech/LabEnvironment.tsx"); process.exit(1); }
const human = (d) => { const [y, m, day] = d.split("-").map(Number); return `(${day} ${MONTHS[m - 1]} ${y})`; };
const lineProblems = Object.entries(TESTED).filter(([d, line]) => !line.includes(human(d))).map(([d]) => `LAB_TESTED_LINES["${d}"] does not state ${human(d)}`);

const BANNED = [
  [/^version: *['"]?[23](\.\d)?['"]? *$/m, "Compose version line (obsolete)"],
  [/\bdynamodb_table *=/, "DynamoDB state locking (deprecated)"],
  [/\bnode:(1\d|20|2[135])\b/, "Node.js version past its end of life"],
  [/charts\.helm\.sh\/stable/, "archived Helm stable repository"],
  [/charts\.bitnami\.com/, "Bitnami chart repository (images moved in 2025)"],
  [/- type: log\b/, "Filebeat log input (disabled in 9.0)"],
  [/docker\.sock:/, "host Docker socket mounted into a container"],
  [/\{[^{}"\n]*=[^{}\n]*;[^{}\n]*\}/, "two HCL arguments on one line"],
  [/timestamp\(\)/, "timestamp() in a resource (never-ending diff)"],
  [/npm install --production\b/, "npm --production (use --omit=dev)"],
  // LESSON5: a TTY flag on exec whose output goes into a pipe.
  [/\bexec\s+-(?:it|ti|t)\b[^\n]*\|/, "kubectl exec -t/-it piped into another command (drop -t: no TTY for a pipe)"],
  // LESSON5: nginx release lines older than the current legacy one (1.28).
  [/\bnginx:1\.(?:[0-9]|1\d|2[0-7])(?:\.\d+)?\b/, "nginx tag older than 1.28 (out of support; use the stable 1.30 or mainline 1.31 line)"],
];

/** Every heredoc in a step: [file name, body]. */
const heredocs = (code) => [...code.matchAll(/cat (?:<<'?(\w+)'? \| [^\n]+|> (\S+) << ?'?(\w+)'?)\n([\s\S]*?)\n(?:\1|\3)(?=\n|$)/g)].map((m) => [m[2] ?? "stdin.yaml", m[4]]);

function check(labs, hashes, source) {
  const out = [];
  for (const lab of labs) {
    if (lab.run !== undefined) {
      const m = RUN.exec(lab.run);
      if (!m || Number.isNaN(Date.parse(m[1]))) out.push(`${lab.id}: run record must read "Run by the SynfraCore team on … (YYYY-MM-DD)…."`);
      else if (!TESTED[m[1]]) out.push(`${lab.id}: run date ${m[1]} has no "Tested by" line in LAB_TESTED_LINES (LabEnvironment.tsx)`);
      if (hashes[lab.id] !== hashOf(lab)) out.push(`${lab.id}: code changed since the recorded run. Run it again, update "run", then --write-hashes`);
    }
    if (lab.sources) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lab.checkedOn ?? "")) out.push(`${lab.id}: sources need checkedOn`);
      for (const s of lab.sources) if (!/^https:\/\//.test(s.url) || !s.label) out.push(`${lab.id}: bad source ${s.url}`);
    }
    for (const step of lab.steps) {
      const code = step.code ?? "", at = `${lab.id} ${step.id}`;
      for (const [re, why] of BANNED) if (re.test(code)) out.push(`${at}: ${why}`);
      for (const [file, body] of heredocs(code)) {
        if (!/\.ya?ml$/.test(file)) continue;
        for (const d of parseAllDocuments(body)) if (d.errors.length) out.push(`${at}: ${file} is not valid YAML (${d.errors[0].message.split("\n")[0]})`);
      }
      for (const m of code.matchAll(/ -d '(\{[\s\S]*?\})'(?=\n|$)/g)) {
        try { JSON.parse(m[1]); } catch (e) { out.push(`${at}: request body is not valid JSON (${e.message})`); }
      }
    }
  }
  // In a template literal, one backslash before a line break is dropped, so
  // the learner would see the whole command on one line.
  source.split("\n").forEach((l, i) => { if (/(^|[^\\])\\$/.test(l.replace(/\r$/, ""))) out.push(`line ${i + 1}: write \\\\ for a shell line continuation`); });
  return out;
}

const labs = load(), source = readFileSync(SRC, "utf8");
if (process.argv.includes("--write-hashes")) {
  writeFileSync(HASHES, JSON.stringify(Object.fromEntries(labs.filter((l) => l.run).map((l) => [l.id, hashOf(l)])), null, 2) + "\n");
  console.log(`test:labs — hashes written to ${HASHES}`);
  process.exit(0);
}
const hashes = JSON.parse(readFileSync(HASHES, "utf8"));
const problems = [...lineProblems, ...check(labs, hashes, source)];

// bash -n on the shell steps of labs that were run.
for (const lab of labs.filter((l) => l.run)) for (const s of lab.steps) {
  if (!s.code || !["command", "verify"].includes(s.type) || (s.language && s.language !== "bash")) continue;
  try { execFileSync("bash", ["-n"], { input: s.code, stdio: ["pipe", "ignore", "pipe"] }); }
  catch (e) { problems.push(`${lab.id} ${s.id}: bash -n: ${String(e.stderr).trim().split("\n")[0]}`); }
}

// Self-test: each planted problem (in memory only) must be caught.
const mutate = (id, fn) => { const copy = structuredClone(labs); fn(copy.find((l) => l.id === id)); return copy; };
const step = (lab, id) => lab.steps.find((s) => s.id === id);
const rep = (lab, id, a, b) => { const s = step(lab, id); if (!s.code.includes(a)) throw new Error(`self-test: "${a}" not in ${id}`); s.code = s.code.replace(a, () => b); };
const planted = [
  ["changed code after a run", mutate("git-lab-1", (l) => rep(l, "g1-2", "git init", "git init .")), /git-lab-1: code changed/],
  ["run record without a date", mutate("git-lab-1", (l) => { l.run = "Run by someone."; }), /run record/],
  ["run record not in the team's voice", mutate("git-lab-1", (l) => { l.run = l.run.replace("the SynfraCore team", "a tool"); }), /run record/],
  ["run date with no Tested-by line", mutate("git-lab-1", (l) => { l.run = l.run.replace(/\(\d{4}-\d{2}-\d{2}\)/, "(2026-12-21)"); }), /has no "Tested by" line/],
  ["kubectl exec -it into a pipe", mutate("k8s-lab-2", (l) => rep(l, "k2-4", "kubectl exec deploy", "kubectl exec -it deploy")), /exec -t\/-it piped/],
  ["old nginx tag", mutate("k8s-lab-3", (l) => rep(l, "k3-1", "nginx:1.30-alpine", "nginx:1.24-alpine")), /nginx tag older/],
  ["Compose version line", mutate("grafana-lab-1", (l) => rep(l, "g1-1", "services:", "version: '3.8'\nservices:")), /Compose version/],
  ["one-line HCL block", mutate("tf-lab-2", (l) => rep(l, "tf2-1", '{ type = string }', "{ type = number; default = 1 }")), /two HCL/],
  ["unescaped quote in JSON", mutate("grafana-lab-1", (l) => rep(l, "g1-4", '\\"idle\\"', '"idle"')), /not valid JSON/],
  ["broken YAML", mutate("elk-lab-1", (l) => rep(l, "e1-1", "services:", "services: [")), /not valid YAML/],
  ["DynamoDB locking", mutate("tf-lab-2", (l) => rep(l, "tf2-3", "use_lockfile = true", 'dynamodb_table = "x"')), /DynamoDB/],
  ["Filebeat log input", mutate("elk-lab-1", (l) => rep(l, "e1-3", "type: filestream", "type: log")), /Filebeat/],
];
let failed = 0;
for (const [name, copy, re] of planted) { const ok = check(copy, hashes, source).some((p) => re.test(p)); console.log(`  ${ok ? "ok  " : "FAIL"} - catches: ${name}`); if (!ok) failed++; }
const lc = check(labs, hashes, `${source}\nhelm install x \\\n  --wait`).some((p) => /line continuation/.test(p));
console.log(`  ${lc ? "ok  " : "FAIL"} - catches: dropped line continuation`); if (!lc) failed++;

for (const p of problems) console.log(`  FAIL - ${p}`);
console.log(`\ntest:labs — ${labs.length} labs, ${labs.filter((l) => l.run).length} with a run record, ${problems.length} problem(s), ${failed} self-test failure(s).`);
process.exit(problems.length || failed ? 1 : 0);
