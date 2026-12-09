// CC-TASK-P1 Part 1: keeps the launch-period flag, the access check and the
// labels in step, so they can never disagree.
//
//   lib/billing/config.ts  PREMIUM_FREE_DURING_LAUNCH, premiumLabel()
//   lib/billing/access.ts  hasActivePremiumAccess()
//
// While the flag is true:
//   - hasActivePremiumAccess("any") must be true (nobody is locked out)
//   - premiumLabel() must return the "Free during launch" badge and note
// Whatever the flag is:
//   - premiumLabel() with no argument must equal premiumLabel(<the flag>)
//   - the two label sets must be different and non-empty
//   - the files that show a premium label must get it from premiumLabel(),
//     not from a hard-coded "Premium" string that could drift from the flag
//
// Runs the real TypeScript (bundled with esbuild), not a copy of it.
// Branch-independent: reads only the current working tree.
// Run with: npm run test:premium

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadTs(relPath) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-premium-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({
      entryPoints: [join(ROOT, relPath)],
      bundle: true, platform: "node", format: "cjs", write: false,
      absWorkingDir: ROOT, tsconfig: join(ROOT, "tsconfig.json"),
    });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

const config = loadTs("lib/billing/config.ts");
const access = loadTs("lib/billing/access.ts");

const flag = config.PREMIUM_FREE_DURING_LAUNCH;
const LAUNCH_BADGE = "✨ Premium · Free during launch";
const LAUNCH_NOTE = "Premium papers are free for signed-in users during our launch period. Later they may need a paid plan. Core lessons always stay free.";
const PAID_BADGE = "✨ Premium";
const PAID_NOTE = "This paper needs a premium plan.";

console.log(`test:premium — PREMIUM_FREE_DURING_LAUNCH is ${flag}`);

check("the flag is a boolean", typeof flag === "boolean", `got ${typeof flag}`);

const current = config.premiumLabel();
check("premiumLabel() follows the flag", JSON.stringify(current) === JSON.stringify(config.premiumLabel(flag)));
check("premiumLabel(true) is the launch label", config.premiumLabel(true).badge === LAUNCH_BADGE && config.premiumLabel(true).note === LAUNCH_NOTE, JSON.stringify(config.premiumLabel(true)));
check("premiumLabel(false) is the paid label", config.premiumLabel(false).badge === PAID_BADGE && config.premiumLabel(false).note === PAID_NOTE, JSON.stringify(config.premiumLabel(false)));

const hasAccess = await access.hasActivePremiumAccess("any");

if (flag === true) {
  check("flag true: hasActivePremiumAccess(\"any\") is true", hasAccess === true, `got ${hasAccess}`);
  check("flag true: premiumLabel() returns the launch badge", current.badge === LAUNCH_BADGE, `got ${JSON.stringify(current.badge)}`);
  check("flag true: premiumLabel() returns the launch note", current.note === LAUNCH_NOTE, `got ${JSON.stringify(current.note)}`);
  check("flag true: the label says it is free during launch", /free during launch/i.test(current.badge) && /free for signed-in users/i.test(current.note));
} else {
  check("flag false: premiumLabel() returns the paid badge", current.badge === PAID_BADGE, `got ${JSON.stringify(current.badge)}`);
  check("flag false: premiumLabel() returns the paid note", current.note === PAID_NOTE, `got ${JSON.stringify(current.note)}`);
  check("flag false: the label no longer says \"free\"", !/free/i.test(current.badge + current.note));
  // The labels now say "needs a premium plan". If everyone still gets in,
  // the labels and the behaviour disagree — the real subscription lookup
  // in lib/billing/access.ts was not written before the flag was flipped.
  check(
    "flag false: hasActivePremiumAccess() no longer lets everyone in (real subscription lookup is in place)",
    hasAccess === false,
    "lib/billing/access.ts still returns true for any user. Write the real subscription lookup before setting PREMIUM_FREE_DURING_LAUNCH to false."
  );
}

// The UI must take its wording from the helper, never hard-code it.
const UI_FILES = [
  "components/question-bank/PremiumBadge.tsx",
  "app/question-bank/[paperSlug]/page.tsx",
  "app/question-bank/page.tsx",
  "app/premium/page.tsx",
  "app/pyq-bank/[slug]/page.tsx",
];
for (const file of UI_FILES) {
  const src = readFileSync(join(ROOT, file), "utf8");
  check(`${file} uses premiumLabel()`, /premiumLabel\(/.test(src));
  check(
    `${file} does not hard-code a label or the old "requires premium access" text`,
    !src.includes(LAUNCH_BADGE) && !src.includes(LAUNCH_NOTE) && !src.includes(PAID_NOTE) && !/requires premium access/i.test(src)
  );
}
const cardSrc = readFileSync(join(ROOT, "components/question-bank/PaperCard.tsx"), "utf8");
check("PaperCard.tsx shows the badge through <PremiumBadge>", /<PremiumBadge\b/.test(cardSrc) && !/>\s*Premium\s*</.test(cardSrc));

const accessSrc = readFileSync(join(ROOT, "lib/billing/access.ts"), "utf8");
const pyqListSrc = readFileSync(join(ROOT, "app/pyq-bank/page.tsx"), "utf8");
check("pyq-bank/page.tsx shows the badge through <PremiumBadge>", /<PremiumBadge\b/.test(pyqListSrc) && !/>\s*Premium\s*</.test(pyqListSrc));

// EMR v2.1 Part 6: the two messages in the "no access" box on
// /pyq-bank/[slug] — signed out, and signed in without access.
const PYQ_SIGN_IN_LAUNCH = "Sign in (free) to see the full model answers — premium is free during launch.";
const pyqDetailSrc = readFileSync(join(ROOT, "app/pyq-bank/[slug]/page.tsx"), "utf8");
check("pyqSignInPrompt(true) is the launch sign-in text", config.pyqSignInPrompt(true) === PYQ_SIGN_IN_LAUNCH, JSON.stringify(config.pyqSignInPrompt(true)));
check("pyqSignInPrompt(false) does not say \"free\" or \"launch\"", !/free|launch/i.test(config.pyqSignInPrompt(false)), JSON.stringify(config.pyqSignInPrompt(false)));
check("pyqSignInPrompt() follows the flag", config.pyqSignInPrompt() === config.pyqSignInPrompt(flag));
check("pyq-bank/[slug]: signed-out text comes from pyqSignInPrompt()", /pyqSignInPrompt\(\)/.test(pyqDetailSrc) && !pyqDetailSrc.includes(PYQ_SIGN_IN_LAUNCH));
check("pyq-bank/[slug]: locked text is premiumLabel(false).note", /userId \? premiumLabel\(false\)\.note : pyqSignInPrompt\(\)/.test(pyqDetailSrc));
check(
  "pyq-bank/[slug]: the old \"unlock full model answers\" texts are gone",
  !/unlock full model answers/i.test(pyqDetailSrc) && !/This is premium content/i.test(pyqDetailSrc)
);

check("access.ts reads the flag from lib/billing/config.ts", /PREMIUM_FREE_DURING_LAUNCH/.test(accessSrc) && /from "\.\/config"/.test(accessSrc));

if (failures > 0) {
  console.error(`\ntest:premium — ${failures} failure(s).`);
  process.exit(1);
}
console.log("\ntest:premium — the flag, the access check and the labels agree. Pass.");
