// Upload-size fix (2026-12-13): tests for scripts/lib/build-id.mjs, run in a
// throwaway temp folder (no git there, so the file-walk path is used).
// Run with: npm run test:build-id
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BUILD_ID_RE, computeBuildId } from "./lib/build-id.mjs";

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
  for (const k of Object.keys(process.env)) if (k.startsWith("NEXT_PUBLIC_") || k === "BUILD_ID_SALT") delete process.env[k];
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
} finally {
  process.env = savedEnv;
  rmSync(dir, { recursive: true, force: true });
}

console.log(failures ? `\ntest:build-id — FAIL: ${failures}` : "\ntest:build-id — all checks passed.");
process.exit(failures ? 1 : 0);
