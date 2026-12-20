// DevOps prep workbook gate (Phase 9, 2026-12-20). Run with:
//   npm run test:prep-devops      (self-test: node scripts/test-prep-devops.mjs --self-test)
//
// 1. EVERY BUILD: each bash/git task marked "Output (re-run on every build)"
//    is executed (scripts/prep/devops-runs.mjs: child_process, a fresh temp
//    folder, an isolated git identity, no network, no Docker). Its output must
//    equal lib/data/prep/devops/build-results.json byte for byte.
// 2. RUN ONCE: Linux/Docker/Kubernetes/Terraform/PromQL outputs are not
//    re-run here. The stored entry must name its engine and hold the SHA-256
//    of exactly the code on the page, so an edit without a new run fails.
//    The script must also pass `bash -n`.
// 3. YAML: every YAML block, and every YAML file written inside a bash
//    solution, must parse (package `yaml`). Workflow blocks also need
//    top-level `permissions`, jobs, steps, a full action reference and no
//    secret or input pasted into a `run:` script. They are teaching examples
//    with tags (@v6), so this repo's own SHA-pin rule does not apply.
// 4. Jenkinsfiles: the repo has no Groovy parser, so only the structure is
//    checked (balanced braces, agent, stages, steps in every stage).
// 5. HCL: the repo has no HCL parser. Terraform code is covered by rule 2
//    (terraform itself ran it) plus a brace check.
// 6. Labs: components/tech/LabEnvironment.tsx keeps the "Simulated output"
//    label on the console, the sample outputs and the top of every lab list.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseAllDocuments } from "yaml";
import { BUILD_FILE, ONCE_FILE, findBash, loadDevops, pool, runBuildTask, runKind, sha } from "./prep/devops-runs.mjs";

const LAB_LABEL = "Simulated output — run it yourself to see real results";
const LAB_FILE = "components/tech/LabEnvironment.tsx";

const balanced = (code) => {
  const bare = code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, "").replace(/(^|\s)(#|\/\/).*$/gm, "");
  return ["{}", "()", "[]"].every(([a, b]) => bare.split(a).length === bare.split(b).length);
};
const yamlError = (text) => { for (const d of parseAllDocuments(text)) if (d.errors.length) return d.errors[0].message.split("\n")[0]; return null; };

/** Files a bash solution writes with a heredoc: [{ tag, text }]. */
export function heredocs(code) {
  return [...code.matchAll(/<<-?'?([A-Z]+)'?[^\n]*\n([\s\S]*?)\n\1(?=\n|$)/g)].map((m) => ({ tag: m[1], text: m[2] }));
}

export function staticProblems(items, once, build, bash) {
  const out = [], seen = { build: new Set(), once: new Set() };
  for (const i of items) {
    const kind = runKind(i), p = (m) => out.push(`${i.id}: ${m}`);
    if (kind) {
      const r = (kind === "build" ? build : once)[i.id], code = i.solution[0].code;
      seen[kind].add(i.id);
      if (!r) p("no stored run");
      else {
        if (r.sha !== sha(code)) p("the code changed after the stored run (run scripts/prep/devops-runs.mjs again)");
        if (!r.text?.trim()) p("the stored output is empty");
        if (!r.engine?.trim() || r.engine.includes("undefined")) p("the stored run names no engine");
        if (r.text !== i.output.text) p("the page does not show the stored output");
      }
      const n = spawnSync(bash, ["-n"], { input: code + "\n", encoding: "utf8" });
      if (n.status !== 0) p(`bash -n: ${n.stderr.trim().split("\n")[0]}`);
      for (const h of heredocs(code)) {
        // Unquoted heredocs use shell values; a plain word stands in for them.
        if (h.tag === "YAML") { const e = yamlError(h.text.replace(/\$\([^\n]*\)/g, "1").replace(/\$v\b/g, "x")); if (e) p(`YAML in the script does not parse: ${e}`); }
        if (h.tag === "TF" && !balanced(h.text)) p("unbalanced braces in HCL");
      }
    }
    for (const c of i.type === "task" ? i.solution : []) {
      if (c.lang === "yaml") {
        const e = yamlError(c.code);
        if (e) { p(`YAML does not parse: ${e}`); continue; }
        const wf = parseAllDocuments(c.code)[0].toJS();
        if (wf.on !== undefined) {
          if (!wf.permissions) p("workflow has no top-level permissions");
          for (const [n, j] of Object.entries(wf.jobs ?? {})) {
            if (!j["runs-on"] || !j.steps?.length) p(`job ${n} needs runs-on and steps`);
            for (const st of j.steps ?? []) {
              if (!st.uses && !st.run) p(`job ${n}: a step does nothing`);
              if (st.uses && !/^[\w.-]+\/[\w./-]+@\S+$/.test(st.uses)) p(`job ${n}: "${st.uses}" has no version`);
              if (st.run && /\$\{\{\s*(secrets|inputs|github\.event)\./.test(st.run)) p(`job ${n}: a secret or input goes straight into run:`);
            }
          }
        } else if (!wf.apiVersion || !wf.kind) p("Kubernetes YAML without apiVersion/kind");
      }
      if (c.lang === "groovy") {
        if (!balanced(c.code)) p("unbalanced braces in the Jenkinsfile");
        if (/pipeline\s*\{/.test(c.code)) {
          if (!/\bagent\b/.test(c.code) || !/\bstages\s*\{/.test(c.code)) p("pipeline without agent or stages");
          const stages = c.code.split(/\bstage\(/).slice(1);
          if (stages.some((x) => !/\b(steps|parallel)\s*\{/.test(x))) p("a stage has no steps");
        }
      }
    }
  }
  for (const [name, store, ids] of [["build-results.json", build, seen.build], ["once-results.json", once, seen.once]])
    for (const id of Object.keys(store)) if (!ids.has(id)) out.push(`${name}: "${id}" belongs to no task`);
  return out;
}

export function labProblems(src) {
  const out = [];
  if (!src.includes(`SIMULATED_LABEL = "${LAB_LABEL}"`)) out.push("labs: the label text changed");
  if ((src.match(/data-testid="lab-simulated"/g) ?? []).length < 2) out.push("labs: the console header and every sample output must carry the label");
  if (!/data-testid="lab-simulated-note"[\s\S]{0,400}\{SIMULATED_LABEL\}/.test(src)) out.push("labs: the note above the lab list is missing");
  if (!src.includes("newOutput.push(`# ${SIMULATED_LABEL}`)")) out.push("labs: a simulated run must start with the label");
  return out;
}

export function compareRun(id, r, stored) {
  if (!r.ok) return `${id}: ${r.err}`;
  if (r.code !== 0) return `${id}: exit code ${r.code}`;
  if (r.text !== stored?.text) return `${id}: output differs from the stored one\n--- stored\n${stored?.text}\n--- now\n${r.text}\n${r.err}`;
  return null;
}

const items = loadDevops().sections.flatMap((s) => s.items);
const build = JSON.parse(readFileSync(BUILD_FILE, "utf8")), once = JSON.parse(readFileSync(ONCE_FILE, "utf8"));
const lab = readFileSync(LAB_FILE, "utf8"), bash = findBash();

if (process.argv.includes("--self-test")) {
  let fail = 0;
  const ok = (name, hit) => { console.log(`  ${hit ? "ok" : "FAIL"} - ${name}`); if (!hit) fail++; };
  const mutate = (name, fn, want) => {
    const c = structuredClone({ items, build, once }); fn(c, (id) => c.items.find((i) => i.id === id));
    ok(name, staticProblems(c.items, c.once, c.build, bash).some((p) => p.includes(want)));
  };
  mutate("edited once-run code", (c, g) => { g("d01").solution[0].code += "\n# edit"; }, "code changed after");
  mutate("hand-edited output on the page", (c, g) => { g("k04").output.text += "x"; }, "does not show the stored output");
  mutate("missing run", (c) => { delete c.once.t01; }, "no stored run");
  mutate("orphan run", (c) => { c.once.zz = c.once.t01; }, "belongs to no task");
  mutate("bash syntax error", (c, g) => { g("b02").solution[0].code = "if true; then echo"; }, "bash -n");
  mutate("broken YAML block", (c, g) => { g("a01").solution[0].code += "\n  bad: [1"; }, "does not parse");
  mutate("broken YAML inside a script", (c, g) => { const t = g("k04"); t.solution[0].code = t.solution[0].code.replace("kind: Pod", "kind: [Pod"); }, "YAML in the script");
  mutate("workflow without permissions", (c, g) => { const t = g("a01"); t.solution[0].code = t.solution[0].code.replace(/permissions:\n {2}contents: read\n/, ""); }, "no top-level permissions");
  mutate("action without a version", (c, g) => { const t = g("a01"); t.solution[0].code = t.solution[0].code.replace("checkout@v6", "checkout"); }, "has no version");
  mutate("secret pasted into run:", (c, g) => { const t = g("a01"); t.solution[0].code = t.solution[0].code.replace("run: npm test", "run: echo ${{ secrets.X }}"); }, "straight into run:");
  mutate("Jenkinsfile with a missing brace", (c, g) => { const t = g("j01"); t.solution[0].code = t.solution[0].code.replace(/\}\s*$/, ""); }, "unbalanced braces");
  mutate("Jenkins stage without steps", (c, g) => { const t = g("j02"); t.solution[0].code = t.solution[0].code.replace("steps {", "things {"); }, "a stage has no steps");
  ok("lab label removed", labProblems(lab.replace(LAB_LABEL, "Output")).length > 0);
  ok("lab note removed", labProblems(lab.replace("lab-simulated-note", "x")).length > 0);
  const t = structuredClone(items.find((i) => i.id === "l03"));
  ok("the real run passes", compareRun("l03", await runBuildTask(t, bash), build.l03) === null);
  t.solution[0].code = t.solution[0].code.replace("hits[$1]++", "hits[$9]++");
  ok("a wrong script is caught by running it", Boolean(compareRun("l03", await runBuildTask(t, bash), build.l03)));
  if (fail) { console.error(`test:prep-devops self-test: ${fail} failed`); process.exit(1); }
  console.log("test:prep-devops self-test: OK (16 cases, in memory only)");
} else {
  const problems = [...staticProblems(items, once, build, bash), ...labProblems(lab)];
  const tasks = items.filter((i) => runKind(i) === "build");
  const runs = await pool(tasks, 6, (t) => runBuildTask(t, bash));
  runs.forEach((r, n) => { const e = compareRun(tasks[n].id, r, build[tasks[n].id]); if (e) problems.push(e); });
  if (problems.length) { console.error(`test:prep-devops: ${problems.length} problem(s)\n` + problems.join("\n")); process.exit(1); }
  console.log(`test:prep-devops: OK (${tasks.length} bash/git tasks run and equal byte for byte; ${Object.keys(once).length} one-time runs match their code; YAML parses; lab label present)`);
}
