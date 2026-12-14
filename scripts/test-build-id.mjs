// Upload-size fix (2026-12-13): tests for scripts/lib/build-id.mjs, run in a
// throwaway temp folder (no git there, so the file-walk path is used).
// Run with: npm run test:build-id
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BUILD_ID_RE, computeBuildId, resolveBuildId } from "./lib/build-id.mjs";
import { clientFingerprint, findReusableId, ledgerErrors } from "./lib/build-fingerprint.mjs";

let failures = 0;
const check = (name, ok) => {
  console.log(`  ${ok ? "ok" : "FAIL"} - ${name}`);
  if (!ok) failures++;
};

const dir = mkdtempSync(join(tmpdir(), "synfracore-build-id-"));
const w = (p, s) => {
  mkdirSync(join(dir, p, ".."), { recursive: true });
  writeFileSync(join(dir, p), s);
};
const savedEnv = { ...process.env };
try {
  for (const k of Object.keys(process.env)) if (k.startsWith("NEXT_PUBLIC_") || k === "BUILD_ID_SALT" || k === "BUILD_ID_REUSE") delete process.env[k];
  w("app/page.tsx", "export default function Page() { return null; }\n");
  w("lib/data/x.ts", "export const x = 1;\n");
  w("package-lock.json", '{"lockfileVersion":3}\n');
  w("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "preserve", paths: { "@/*": ["./*"] } }, include: ["**/*.ts"] }));
  w("next-env.d.ts", '/// <reference types="next" />\n');
  w("public/content/a/b/overview.md", "# Lesson\n\nText.\n");
  w("lib/content/last-updated.ts", "export const d = '2026-01-01';\n");
  w("data/fact-corrections.json", "[]\n");
  w(".env.local", "NEXT_PUBLIC_X=1\nSECRET_KEY=abc\n");

  const base = computeBuildId(dir);
  check("format is c-<20 hex>", BUILD_ID_RE.test(base));
  check("deterministic: same inputs give the same ID", computeBuildId(dir) === base);

  w("public/content/a/b/overview.md", "# Lesson\n\nEdited text.\n");
  w("public/content/a/b/new.md", "# New\n");
  check("markdown edits keep the ID", computeBuildId(dir) === base);
  w("lib/content/last-updated.ts", "export const d = '2026-12-13';\n");
  w("data/fact-corrections.json", '[{"file":"x"}]\n');
  check("generated date file and check-only data keep the ID", computeBuildId(dir) === base);
  w("next-env.d.ts", '/// <reference types="next" />\nimport "./.next/types/routes.d.ts";\n');
  w("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "react-jsx", paths: { "@/*": ["./*"] } }, include: ["**/*.ts", ".next/types/**/*.ts"] }));
  check("Next's own next-env.d.ts / tsconfig rewrites keep the ID", computeBuildId(dir) === base);
  w("app/page.tsx", "export default function Page() { return null; }\r\n");
  check("CRLF line endings keep the ID", computeBuildId(dir) === base);
  w(".env.local", "NEXT_PUBLIC_X=1\nSECRET_KEY=changed\n");
  check("a non-public env value keeps the ID (and is never hashed)", computeBuildId(dir) === base);

  w("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "react-jsx", paths: { "@/*": ["./src/*"] } } }));
  check("a tsconfig paths change gives a new ID", computeBuildId(dir) !== base);
  w("tsconfig.json", JSON.stringify({ compilerOptions: { jsx: "preserve", paths: { "@/*": ["./*"] } }, include: ["**/*.ts"] }));
  check("…and reverting it restores the ID", computeBuildId(dir) === base);
  w("app/page.tsx", "export default function Page() { return 1; }\n");
  check("a code change gives a new ID", computeBuildId(dir) !== base);
  w("app/page.tsx", "export default function Page() { return null; }\n");
  w("lib/data/x.ts", "export const x = 2;\n");
  check("a lib/data change gives a new ID", computeBuildId(dir) !== base);
  w("lib/data/x.ts", "export const x = 1;\n");
  w(".env.local", "NEXT_PUBLIC_X=2\nSECRET_KEY=abc\n");
  check("a NEXT_PUBLIC_* change gives a new ID", computeBuildId(dir) !== base);
  w(".env.local", "NEXT_PUBLIC_X=1\nSECRET_KEY=abc\n");
  check("back to the same inputs gives the original ID", computeBuildId(dir) === base);
  process.env.BUILD_ID_SALT = "force-1";
  check("BUILD_ID_SALT forces a new ID", computeBuildId(dir) !== base);
  delete process.env.BUILD_ID_SALT;

  // Route-cache stability (2026-12-14): BUILD_ID_REUSE and the ledger rules.
  check("resolveBuildId without BUILD_ID_REUSE is the hash", resolveBuildId(dir) === base);
  process.env.BUILD_ID_REUSE = "c-0123456789abcdef0123";
  check("resolveBuildId honours a well-formed BUILD_ID_REUSE", resolveBuildId(dir) === "c-0123456789abcdef0123");
  process.env.BUILD_ID_REUSE = "not-an-id";
  let threw = false;
  try { resolveBuildId(dir); } catch { threw = true; }
  check("resolveBuildId rejects a malformed BUILD_ID_REUSE", threw);
  delete process.env.BUILD_ID_REUSE;

  w(".next/static/chunks/main-aaa.js", "console.log(1);\n");
  w(".next/static/css/app-bbb.css", "a{}\n");
  w(`.next/static/${base}/_buildManifest.js`, "self.x=1;\n");
  w(".next/server/server-reference-manifest.json", '{"node":{}}');
  const f1 = clientFingerprint(dir, base);
  check("fingerprint counts client files, not the build's own folder", f1.files === 2);
  w(`.next/static/${base}/_buildManifest.js`, "self.x=2;\n");
  check("the build's own folder does not change the fingerprint", clientFingerprint(dir, base).contentFingerprint === f1.contentFingerprint);
  w(".next/static/chunks/main-aaa.js", "console.log(2);\n");
  const f2 = clientFingerprint(dir, base);
  check("same names, different bytes: names fingerprint same, content fingerprint differs", f2.fingerprint === f1.fingerprint && f2.contentFingerprint !== f1.contentFingerprint);
  w(".next/static/chunks/main-aaa.js", "console.log(1);\n");
  w(".next/server/server-reference-manifest.json", '{"node":{"abc":{}}}');
  const f3 = clientFingerprint(dir, base);
  check("a server-action change changes both fingerprints", f3.fingerprint !== f1.fingerprint && f3.contentFingerprint !== f1.contentFingerprint);

  const X = "c-11111111111111111111", Y = "c-22222222222222222222", P = "c-33333333333333333333";
  const ledger = {
    [X]: { ...f1, at: "2026-12-01T00:00:00Z", lastBuilt: "2026-12-01T00:00:00Z" },
    [Y]: { ...f1, at: "2026-12-02T00:00:00Z", lastBuilt: "2026-12-05T00:00:00Z" },
    "c-44444444444444444444": { fingerprint: f1.fingerprint, at: "2026-12-09T00:00:00Z" }, // old entry, no content fingerprint
    [P]: { ...f1, at: "2026-12-10T00:00:00Z", lastBuilt: "2026-12-10T00:00:00Z" },
  };
  check("findReusableId picks the most recently built match, never the build's own ID", findReusableId(ledger, f1, P) === Y);
  check("findReusableId ignores entries without a content fingerprint", findReusableId({ "c-44444444444444444444": ledger["c-44444444444444444444"] }, f1, P) === null);
  check("findReusableId finds nothing when client bytes differ", findReusableId(ledger, f2, P) === null);
  check("reuse of a known, identical ID passes", ledgerErrors(ledger, X, f1, true).length === 0);
  check("reuse fails when client bytes differ", ledgerErrors(ledger, X, f2, true).length === 1);
  check("reuse fails when server actions differ", ledgerErrors(ledger, X, f3, true).length === 1);
  check("reuse fails for an ID not in the ledger", ledgerErrors(ledger, "c-55555555555555555555", f1, true).length === 1);
  check("reuse fails for an old entry with no content fingerprint", ledgerErrors(ledger, "c-44444444444444444444", f1, true).length === 1);
  check("normal build: known ID with same names but different bytes fails", ledgerErrors(ledger, X, f2, false).length === 1);
  check("normal build: old entry (names only) still matches by names", ledgerErrors(ledger, "c-44444444444444444444", f2, false).length === 0);
  check("normal build: new ID passes", ledgerErrors(ledger, "c-66666666666666666666", f3, false).length === 0);
} finally {
  process.env = savedEnv;
  rmSync(dir, { recursive: true, force: true });
}

console.log(failures ? `\ntest:build-id — FAIL: ${failures}` : "\ntest:build-id — all checks passed.");
process.exit(failures ? 1 : 0);
