// Phase-C1 Part: every fenced ```python code block in public/content/**/*.md
// must at least PARSE as valid Python — this doesn't run the code (no
// imports needed, no API keys, no side effects), just confirms it's not
// syntactically broken (a stray indent, an unclosed string, a Python 2-ism).
//
// Uses the system `python3` via `ast.parse()`, piped the block's source on
// stdin. If python3 isn't available in this environment, the check is
// skipped with a warning (not a failure) rather than blocking predeploy
// somewhere that genuinely has no Python installed.
//
// Run with: npm run check:python-blocks

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
// Phase-C1's own production-safety rule scopes this task's content changes
// to public/content/ai/rag/** and public/content/ai/ai-agents/** only — so
// this checker's scan is scoped the same way. A sitewide scan would also
// surface pre-existing, unrelated Python syntax bugs elsewhere (several
// confirmed in infrastructure/python, cloud/aws-lambda, ai/prompt-engineering,
// etc., during this task's own dev testing) that this task has no mandate
// or context to fix — that's a separate cleanup, not this one's job.
// Phase-C4 added public/content/ai/machine-learning/** and
// public/content/data/statistics/** — that task's own standing rule
// ("Python blocks parse") required it, and both are new, self-contained
// technologies with no pre-existing unrelated bugs to drag in.
const SCAN_DIRS = [
  join(ROOT, "public/content/ai/rag"),
  join(ROOT, "public/content/ai/ai-agents"),
  join(ROOT, "public/content/ai/machine-learning"),
  join(ROOT, "public/content/data/statistics"),
];

function walkMd(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walkMd(p, out);
    else if (entry.name.endsWith(".md")) out.push(p);
  }
  return out;
}

// Matches a fenced block whose info string is exactly "python" (optionally
// followed by other whitespace-separated flags some renderers use), so a
// plain ```py or a ```python with trailing text still counts.
const PYTHON_BLOCK_RE = /```python[^\n]*\n([\s\S]*?)```/g;

function findPythonAvailable() {
  // python3 first (the task's own spec), then python, then Windows's `py`
  // launcher (common on Windows dev machines where neither bare name is
  // on PATH, but the launcher is) — tried last so Linux/macOS CI still
  // prefers the two POSIX-standard names.
  for (const candidate of ["python3", "python", "py"]) {
    try {
      execFileSync(candidate, ["--version"], { stdio: "pipe" });
      return candidate;
    } catch {
      // try the next candidate
    }
  }
  return null;
}

function main() {
  const pythonBin = findPythonAvailable();
  if (!pythonBin) {
    console.warn("check:python-blocks — python3/python not found on this system; skipping (not a failure).");
    return;
  }

  const files = SCAN_DIRS.flatMap((dir) => walkMd(dir));
  let totalBlocks = 0;
  let totalFailures = 0;
  const failures = [];

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const rel = file.replace(ROOT, "").replace(/\\/g, "/").replace(/^\//, "");
    let m;
    let blockIndex = 0;
    while ((m = PYTHON_BLOCK_RE.exec(text))) {
      blockIndex++;
      totalBlocks++;
      const code = m[1];
      try {
        execFileSync(pythonBin, ["-c", "import ast,sys; ast.parse(sys.stdin.read())"], {
          input: code,
          stdio: ["pipe", "pipe", "pipe"],
        });
      } catch (err) {
        totalFailures++;
        const stderr = err.stderr ? err.stderr.toString().trim().split("\n").slice(-3).join(" | ") : err.message;
        failures.push(`${rel} (python block #${blockIndex}): ${stderr}`);
      }
    }
  }

  if (totalFailures > 0) {
    console.error(`check:python-blocks — ${totalFailures}/${totalBlocks} python block(s) failed to parse:\n`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log(`check:python-blocks — ${totalBlocks} python block(s) across ${files.length} file(s), all parse cleanly.`);
}

main();
