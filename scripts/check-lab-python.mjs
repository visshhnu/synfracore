// LESSON9b (2026-12-23): every Python lab step must compile.
//
// Loads every lib/data/labs/*.ts (esbuild, the same way test:labs does) and
// compiles, without running:
//   - each step with language "python";
//   - each Python file a shell step writes with a heredoc
//     (cat > name.py << 'EOF' … EOF).
// Why: a "\n" written inside a TS template literal becomes a real newline,
// which splits a Python string in two. LESSON9 found 4 such lines in ai.ts and
// 6 in data.ts; the page showed code that could not run.
//
// Needs a Python 3 interpreter (python3, python or the Windows py launcher).
// Unlike check:python-blocks, a missing interpreter is a failure: the owner
// rule is "Python lab steps must compile". Self-tests run in memory only.
//
// Run with: npm run check:lab-python
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { buildSync } from "esbuild";

const ROOT = process.cwd();
const DIR = join(ROOT, "lib/data/labs");
const HEREDOC = /cat\s*>\s*\S+\.py\s*<<\s*['"]?(\w+)['"]?\r?\n([\s\S]*?)\r?\n\1\s*$/gm;
const COMPILE = "import sys; src = sys.stdin.buffer.read().decode('utf-8'); compile(src, sys.argv[1], 'exec')";

function findPython() {
  for (const c of ["python3", "python", "py"]) {
    try {
      const v = execFileSync(c, ["--version"], { stdio: "pipe" }).toString();
      if (/Python 3\./.test(v)) return c;
    } catch { /* next */ }
  }
  return null;
}

/** null when `src` compiles, else the last line of Python's error. */
function compileError(py, src, name) {
  try {
    execFileSync(py, ["-c", COMPILE, name], { input: src, stdio: ["pipe", "pipe", "pipe"] });
    return null;
  } catch (err) {
    return (err.stderr?.toString().trim().split(/\r?\n/).pop()) || err.message;
  }
}

/** The Python sources a step carries: the step itself, or heredoc bodies. */
export function pythonSources(step) {
  if (!step?.code) return [];
  if (step.language === "python") return [step.code];
  return [...step.code.matchAll(HEREDOC)].map((m) => m[2]);
}

function loadLabs() {
  const labs = [];
  for (const f of readdirSync(DIR).filter((x) => x.endsWith(".ts"))) {
    const code = buildSync({ entryPoints: [join(DIR, f)], bundle: true, platform: "node", format: "cjs", write: false, logLevel: "silent" }).outputFiles[0].text;
    const mod = { exports: {} };
    new Function("module", "exports", "require", code)(mod, mod.exports, () => ({}));
    const seen = new Set();
    const visit = (v) => {
      if (!v || typeof v !== "object" || seen.has(v)) return;
      seen.add(v);
      if (Array.isArray(v)) return v.forEach(visit);
      if (typeof v.id === "string" && Array.isArray(v.steps)) { labs.push({ file: f, lab: v }); return; }
      Object.values(v).forEach(visit);
    };
    visit(mod.exports);
  }
  return labs;
}

const py = findPython();
if (!py) {
  console.error("check:lab-python — no Python 3 interpreter found (python3, python or py). Install Python 3: lab steps must compile.");
  process.exit(1);
}

// Self-tests, in memory: the template-literal newline bug must fail; good code and heredocs must pass.
const fails = [];
const bad = [{ language: "python", code: 'print("\nA")' }, { language: "python", code: "def f(:\n  pass" }, { code: "cat > app.py << 'EOF'\nprint(\"x\n\")\nEOF\npython3 app.py" }];
const good = [{ language: "python", code: 'print("\\nA")' }, { code: "cat > app.py << 'EOF'\nimport json\nprint(json.dumps({}))\nEOF\npython3 app.py" }, { language: "bash", code: "echo hi" }];
for (const s of bad) if (!pythonSources(s).some((src) => compileError(py, src, "<self-test>"))) fails.push(`self-test: not caught: ${JSON.stringify(s.code)}`);
for (const s of good) for (const src of pythonSources(s)) { const e = compileError(py, src, "<self-test>"); if (e) fails.push(`self-test: false alarm (${e}): ${JSON.stringify(s.code)}`); }

let n = 0;
for (const { file, lab } of loadLabs()) {
  for (const step of lab.steps) {
    for (const src of pythonSources(step)) {
      n++;
      const e = compileError(py, src, `${file}:${lab.id}/${step.id}`);
      if (e) fails.push(`lib/data/labs/${file} ${lab.id}/${step.id}: ${e}`);
    }
  }
}
if (fails.length) {
  console.error(`check:lab-python — ${fails.length} problem(s):`);
  for (const f of fails) console.error("  " + f);
  process.exit(1);
}
console.log(`check:lab-python — ${n} Python lab source(s) compile (${bad.length + good.length} self-tests).`);
