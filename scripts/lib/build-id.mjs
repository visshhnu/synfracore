// Upload-size fix (2026-12-13): a deterministic Next.js build ID.
//
// Why: Next writes its build ID into every prerendered page (the RSC
// payload), and OpenNext's static-assets cache stores ~4,700 page files per
// build. With Next's default random build ID every one of those files
// changed on every build, so wrangler re-uploaded ~4,950 assets (~1.7 GB)
// each deploy even when nothing changed. wrangler only uploads assets whose
// content hash is new, so a stable ID means unchanged pages upload nothing.
//
// The ID is a SHA-256 of everything that can change the app's code or its
// client bundle — every tracked (and untracked, not git-ignored) file
// EXCEPT markdown content and check-only data — plus the NEXT_PUBLIC_*
// values baked into the client bundle and the Node version. So:
//   - a markdown-only change (public/content/**, any *.md) keeps the ID;
//   - any code, config, lib/data, package-lock or NEXT_PUBLIC_* change
//     gives a new ID, which makes open browsers do a full reload on their
//     next navigation (Next's normal behaviour across deploys).
// Line endings are normalised (CRLF → LF) so a Windows checkout and the
// WSL build folder give the same ID for the same files.
//
// Used by next.config.ts (generateBuildId) and scripts/check-build-id.mjs.
// To force a new ID without a code change, set BUILD_ID_SALT (any string).

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Paths that never change the built app's code or client bundle.
export const EXCLUDE = [
  /\.md$/i, // all markdown: lesson content (public/content/**) and docs
  /^public\/content\//, // lesson content folder (any file type)
  /^lib\/content\/last-updated\.ts$/, // generated from content git history; server-only
  /^lib\/content\/source-dates\.ts$/, // generated from git history; server-only (sitemap)
  /^docs\//,
  /^reports\//,
  /^scripts\//, // build/check scripts; their generated outputs are hashed instead
  /^data\/fact-corrections\.json$/, // check:facts audit trail, never imported by the app
  /^data\/security-safety-allowlist\.json$/,
  /^data\/content-expansion\.json$/,
  /^\.github\//,
  /^\.claude\//,
  /^\.vscode\//,
  /(^|\/)\.env(\.|$)/, // env files: secrets are never hashed; NEXT_PUBLIC_* values are added separately below
  /^next-env\.d\.ts$/, // type references only; `next build` rewrites it during the build
];

// `next build` rewrites tsconfig.json during the build (e.g. "jsx" and
// "include"), after generateBuildId has run, so hashing the raw file would
// make the ID differ from a recomputation after the build. Only these
// compilerOptions change the bundle Next's SWC compiler emits:
const TSCONFIG_KEYS = ["baseUrl", "paths", "jsxImportSource", "experimentalDecorators", "emitDecoratorMetadata"];
function tsconfigBuildView(buf) {
  try {
    const co = JSON.parse(buf.toString("utf8")).compilerOptions ?? {};
    return Buffer.from(JSON.stringify(TSCONFIG_KEYS.map((k) => [k, co[k] ?? null])));
  } catch {
    return buf; // not plain JSON: hash the raw file
  }
}
const SKIP_DIRS = new Set(["node_modules", ".next", ".open-next", ".git", ".wrangler", ".vercel"]);

function listFiles(root) {
  try {
    const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1024 * 1024 * 64, stdio: ["ignore", "pipe", "ignore"] });
    return out.split("\0").filter(Boolean);
  } catch {
    // No git (should not happen in the build folder, which keeps .git): walk the tree.
    const walk = (d, rel) =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => {
        if (SKIP_DIRS.has(e.name)) return [];
        const r = rel ? `${rel}/${e.name}` : e.name;
        return e.isDirectory() ? walk(join(d, e.name), r) : [r];
      });
    return walk(root, "");
  }
}

function publicEnv(root) {
  const vals = new Map();
  for (const f of [".env", ".env.production", ".env.local", ".env.production.local"]) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*(NEXT_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*)$/);
      if (m) vals.set(m[1], m[2].trim().replace(/^["']|["']$/g, ""));
    }
  }
  for (const [k, v] of Object.entries(process.env)) if (k.startsWith("NEXT_PUBLIC_")) vals.set(k, v ?? "");
  return [...vals.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/** Returns { id, files } — files is the sorted list of hashed paths. */
export function computeBuildIdDetails(root = process.cwd()) {
  const files = listFiles(root)
    .map((f) => f.replace(/\\/g, "/"))
    .filter((f) => !EXCLUDE.some((re) => re.test(f)))
    .filter((f) => {
      const p = join(root, f);
      return existsSync(p) && statSync(p).isFile();
    })
    .sort();
  const h = createHash("sha256");
  h.update("synfracore-build-id-v1\n");
  h.update(`node ${process.versions.node.split(".")[0]}\n`);
  h.update(`salt ${process.env.BUILD_ID_SALT ?? ""}\n`);
  for (const f of files) {
    const raw = readFileSync(join(root, f));
    const buf = f === "tsconfig.json" ? tsconfigBuildView(raw) : raw;
    const text = buf.includes(0) ? buf : Buffer.from(buf.toString("latin1").replace(/\r\n/g, "\n"), "latin1");
    h.update(f).update("\0").update(createHash("sha256").update(text).digest("hex")).update("\n");
  }
  for (const [k, v] of publicEnv(root)) h.update(`env ${k}=${v}\n`);
  return { id: `c-${h.digest("hex").slice(0, 20)}`, files };
}

export function computeBuildId(root = process.cwd()) {
  return computeBuildIdDetails(root).id;
}

export const BUILD_ID_RE = /^c-[0-9a-f]{20}$/;

// Route-cache stability (2026-12-14): BUILD_ID_REUSE=<earlier id> makes the
// build use an earlier ID instead of the hash. Only safe when the client
// output is byte-identical to that earlier build; scripts/check-build-id.mjs
// fails the build otherwise and, after a normal build, says when it
// applies. See docs/OPERATIONAL-GUIDE.md ("Build ID").
export function resolveBuildId(root = process.cwd()) {
  const reuse = process.env.BUILD_ID_REUSE?.trim();
  if (reuse) {
    if (!BUILD_ID_RE.test(reuse)) throw new Error(`BUILD_ID_REUSE "${reuse}" is not a deterministic build ID (c-<20 hex>)`);
    return reuse;
  }
  return computeBuildId(root);
}
