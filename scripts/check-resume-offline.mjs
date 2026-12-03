// Guardrail that the Standard Resume Builder (IP-7 Part F) stays what it
// was built to be: a rule-based tool with no AI call and no network
// request anywhere in its code path. Static source scan, not a runtime
// check — deliberately simple (a short forbidden-pattern list over a known
// set of directories) rather than a sandboxed execution trace, same
// "lightweight on-demand script" posture CLAUDE.md's Section 5 calls for.
//
// Run with: npm run check:resume-offline

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = [
  join(ROOT, "lib/resume-builder"),
  join(ROOT, "components/resume-builder"),
  join(ROOT, "app/resume-builder"),
];

// `docx`'s own import is allowed — it's a local, bundled library that
// builds the .docx file bytes entirely in-browser/in-process with no
// network call of its own; this list is about *this feature's* code
// calling out to a network or AI endpoint, not about using a local library.
const FORBIDDEN_PATTERNS = [
  { pattern: /\bfetch\s*\(/, label: "fetch(" },
  { pattern: /\bXMLHttpRequest\b/, label: "XMLHttpRequest" },
  { pattern: /\bWebSocket\b/, label: "WebSocket" },
  { pattern: /\baxios\b/, label: "axios" },
  { pattern: /\bnavigator\.sendBeacon\b/, label: "navigator.sendBeacon" },
  { pattern: /from\s+["']@anthropic-ai\//, label: "Anthropic SDK import" },
  { pattern: /\bopenai\b/i, label: "OpenAI reference" },
  { pattern: /env\.AI\b/, label: "Cloudflare Workers AI binding (env.AI)" },
  { pattern: /\/api\/ai\b/, label: "reference to the site's /api/ai endpoint" },
  { pattern: /from\s+["']@supabase\//, label: "Supabase import — this feature must not read/write the database" },
  { pattern: /from\s+["']@clerk\//, label: "Clerk import — this feature must not depend on server-side auth" },
  { pattern: /["']\/api\//, label: "reference to a site API route (\"/api/...\")" },
  { pattern: /import\s*\(\s*["']http/, label: "dynamic import of an http(s) module/URL" },
];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else if (/\.(ts|tsx|js|jsx)$/.test(entry)) files.push(full);
  }
  return files;
}

const failures = [];
let filesScanned = 0;

for (const dir of SCAN_DIRS) {
  let files;
  try {
    files = walk(dir);
  } catch {
    continue; // directory doesn't exist yet — nothing to scan
  }
  for (const file of files) {
    filesScanned++;
    const src = readFileSync(file, "utf8");
    for (const { pattern, label } of FORBIDDEN_PATTERNS) {
      if (pattern.test(src)) {
        failures.push(`${file.replace(ROOT + "\\", "").replace(ROOT + "/", "")}: contains forbidden pattern "${label}"`);
      }
    }
  }
}

if (filesScanned === 0) {
  console.error("Resume-offline check found no files to scan — expected lib/resume-builder, components/resume-builder, and app/resume-builder to exist.");
  process.exit(1);
}

if (failures.length > 0) {
  console.error(`Resume-offline check FAILED (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
} else {
  console.log(`Resume Offline OK — ${filesScanned} file(s) scanned across lib/resume-builder, components/resume-builder, and app/resume-builder; no network/AI call found.`);
}
