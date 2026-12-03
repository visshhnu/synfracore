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

// `docx`, `mammoth`, and `pdfjs-dist` are all allowed as plain package
// imports — they're local, bundled libraries that do their work entirely
// in-browser/in-process with no network call of their own; this list is
// about *this feature's* code calling out to a network or AI endpoint, or
// pdfjs's worker being pointed at a remote host, not about using a local
// library.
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
  { pattern: /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.com/i, label: "reference to a third-party CDN host" },
];

// pdfjs-dist's worker must only ever be pointed at this repo's own
// /public/pdf-worker copy (see lib/resume-builder/uploadParse.ts and
// CLAUDE.md's "Resume Builder" section) — never a CDN URL like
// cdnjs.cloudflare.com/.../pdf.worker.min.js, which some pdfjs examples
// default to. A `workerSrc` assignment that isn't this exact local path
// is flagged, whatever the pattern list above already caught or missed.
const EXPECTED_WORKER_SRC = "/pdf-worker/pdf.worker.min.mjs";
// Matches both a direct `workerSrc = "..."` assignment and the named
// constant uploadParse.ts actually assigns it from (PDF_WORKER_SRC = "...")
// — the production code path uses the latter, with an optional
// (test-only) override parameter threaded through as a plain identifier,
// which this intentionally does NOT match: a non-literal `workerSrc =
// workerSrc` assignment can't be checked statically, so the constant
// definition itself is what this verifies instead.
const WORKER_SRC_LINE_RE = /(?:workerSrc|PDF_WORKER_SRC)\s*=\s*["']([^"']+)["']/;

function checkWorkerSrc(file, src) {
  const issues = [];
  for (const line of src.split("\n")) {
    const m = line.match(WORKER_SRC_LINE_RE);
    if (m && m[1] !== EXPECTED_WORKER_SRC) {
      issues.push(`${file}: pdfjs workerSrc set to "${m[1]}" — must be the local path "${EXPECTED_WORKER_SRC}"`);
    }
  }
  return issues;
}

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
    const relFile = file.replace(ROOT + "\\", "").replace(ROOT + "/", "");
    for (const { pattern, label } of FORBIDDEN_PATTERNS) {
      if (pattern.test(src)) {
        failures.push(`${relFile}: contains forbidden pattern "${label}"`);
      }
    }
    failures.push(...checkWorkerSrc(relFile, src));
  }
}

if (filesScanned === 0) {
  console.error("Resume-offline check found no files to scan — expected lib/resume-builder, components/resume-builder, and app/resume-builder to exist.");
  process.exit(1);
}

const WORKER_FILE_PATH = join(ROOT, "public", ...EXPECTED_WORKER_SRC.split("/").filter(Boolean));
let workerFileSrc = null;
try {
  workerFileSrc = readFileSync(WORKER_FILE_PATH, "utf8");
} catch {
  failures.push(`public${EXPECTED_WORKER_SRC}: expected local pdfjs worker file is missing from /public`);
}

// The committed worker file is a manual copy (see CLAUDE.md's "Standard
// Resume Builder" section), not something `npm install` regenerates, so an
// `npm install pdfjs-dist@<newer>` can silently leave the library at one
// version while the worker it loads at runtime is still the old one —
// pdfjs refuses to run at all when its API and worker versions don't
// match. Catches that drift here, at check time, rather than only when a
// real PDF upload fails for a user.
if (workerFileSrc) {
  let libraryVersion = null;
  try {
    libraryVersion = JSON.parse(readFileSync(join(ROOT, "node_modules/pdfjs-dist/package.json"), "utf8")).version;
  } catch {
    // pdfjs-dist isn't installed (e.g. a fresh checkout before `npm
    // install`) — nothing to compare the worker file against yet.
  }
  if (libraryVersion) {
    const workerVersionMatch = workerFileSrc.match(/"(\d+\.\d+\.\d+)"/);
    const workerVersion = workerVersionMatch?.[1];
    if (workerVersion !== libraryVersion) {
      failures.push("pdf.js worker/library version mismatch: re-copy build/pdf.worker.min.mjs");
    }
  }
}

if (failures.length > 0) {
  console.error(`Resume-offline check FAILED (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
} else {
  console.log(`Resume Offline OK — ${filesScanned} file(s) scanned across lib/resume-builder, components/resume-builder, and app/resume-builder; no network/AI call found.`);
}
