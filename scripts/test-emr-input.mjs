// fix/emr-code-input: tests for lib/emr-practice/normalizeIcdCode.ts and its
// use inside lib/emr-practice/scoring.ts's codeMatchesAnswer — the Practice
// EMR's forgiving ICD-10-CM code entry (trim/uppercase/space-removal,
// comma-as-decimal, leading-1/0-vs-I/O, missing dot, multi-code detection).
// Run with: npm run test:emr-input

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-test-emr-input-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { normalizeIcdCode, leadingDigitCorrection, looksLikeMultipleCodes } = loadModule(join(ROOT, "lib/emr-practice/normalizeIcdCode.ts"));
const { codeMatchesAnswer } = loadModule(join(ROOT, "lib/emr-practice/scoring.ts"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

// ── normalizeIcdCode: the exact cases from the task spec ──────────────────
const NORMALIZE_CASES = [
  ["113.0", "I13.0"],
  ["i13.0", "I13.0"],
  [" I13.0 ", "I13.0"],
  ["I130", "I13.0"],
  ["150,32", "I50.32"],
  ["N1830", "N18.30"],
  ["Z794", "Z79.4"],
  ["S72001D", "S72.001D"],
];

for (const [input, expected] of NORMALIZE_CASES) {
  const actual = normalizeIcdCode(input);
  check(`normalizeIcdCode(${JSON.stringify(input)}) === ${JSON.stringify(expected)}`, actual === expected, `got ${JSON.stringify(actual)}`);
}

// ── multi-code detection ────────────────────────────────────────────────
check(
  '"150,32 N18.30" is detected as two codes',
  looksLikeMultipleCodes("150,32 N18.30") === true
);
check(
  '"150,32" alone (comma as decimal) is NOT detected as two codes',
  looksLikeMultipleCodes("150,32") === false
);
check(
  '"I13.0 N18.30" (two real codes, space-separated) is detected as two codes',
  looksLikeMultipleCodes("I13.0 N18.30") === true
);
check(
  '"I13.0" alone is NOT detected as two codes',
  looksLikeMultipleCodes("I13.0") === false
);
check(
  '"I13.0; N18.30" (semicolon-separated) is detected as two codes',
  looksLikeMultipleCodes("I13.0; N18.30") === true
);

// ── leadingDigitCorrection ──────────────────────────────────────────────
check('leadingDigitCorrection("113.0") === "I"', leadingDigitCorrection("113.0") === "I");
check('leadingDigitCorrection("0789") === "O"', leadingDigitCorrection("0789") === "O");
check('leadingDigitCorrection("I13.0") === null (already a letter)', leadingDigitCorrection("I13.0") === null);
check('leadingDigitCorrection("N1830") === null (leading letter, not 1/0)', leadingDigitCorrection("N1830") === null);

// ── codeMatchesAnswer: normalization also drives scoring, not just lookup ──
check(
  'codeMatchesAnswer("113.0", "I13.0") — leading-digit typo still scores correct',
  codeMatchesAnswer("113.0", "I13.0") === true
);
check(
  'codeMatchesAnswer("i130", "I13.0") — lowercase + missing dot still scores correct',
  codeMatchesAnswer("i130", "I13.0") === true
);
check(
  'codeMatchesAnswer("N1830", "N18.30") — missing dot still scores correct',
  codeMatchesAnswer("N1830", "N18.30") === true
);
check(
  'codeMatchesAnswer("", "I13.0") — an empty box never matches',
  codeMatchesAnswer("", "I13.0") === false
);
check(
  'codeMatchesAnswer("Z79.4", "Z79.5") — a genuinely different code still does not match',
  codeMatchesAnswer("Z79.4", "Z79.5") === false
);
check(
  'codeMatchesAnswer respects acceptAlso with a normalized typo',
  codeMatchesAnswer("s72001d", "S72.001A", { "S72.001A": ["S72.001D"] }) === true
);

if (failures > 0) {
  console.error(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("\ntest:emr-input — all checks passed.");
