// Phase-B1 Part 1.3: proves lib/data/seoOverrides.ts changed exactly what
// it was supposed to and nothing else:
//   1. A page with NO override produces byte-identical Metadata to
//      origin/main (before this task's seoOverrides wiring existed).
//   2. A page WITH an override uses the new title/description, with every
//      other Metadata field (canonical, OG image, robots, keywords)
//      unchanged from what the un-overridden computation would have produced.
//
// Each page's generateMetadata() is bundled and called directly (same
// esbuild-bundle-and-require + stub-heavy-imports pattern as
// scripts/test-simple-block.mjs) rather than rendered through a real Next
// request, since generateMetadata() has no dependency on the component
// tree it shares a file with.
//
// Run with: npm run test:seo-overrides

import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { build } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
// node_modules resolution for bare package imports (lucide-react,
// react/jsx-runtime) walks up from the entry file's own directory — fine
// for the current working-tree entry point, but the `ref` (origin/main)
// case writes its entry file into an unrelated OS temp dir with no
// node_modules ancestor at all. Resolve those packages explicitly against
// THIS repo's node_modules instead of relying on esbuild's default walk.
const rootRequire = createRequire(join(ROOT, "package.json"));

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log(`  ok - ${name}`);
  } else {
    failures++;
    console.error(`  FAIL - ${name}${detail ? `\n         ${detail}` : ""}`);
  }
}

function makeStubs(tmpDir) {
  const stubPath = join(tmpDir, "stub.tsx");
  writeFileSync(
    stubPath,
    `
    export default function Stub() { return null; }
    export function CourseJsonLd() { return null; }
    export function BreadcrumbJsonLd() { return null; }
    export function FAQJsonLd() { return null; }
    `,
    "utf8"
  );
  const navStubPath = join(tmpDir, "navstub.tsx");
  writeFileSync(navStubPath, `export function redirect() {} export function notFound() {}`, "utf8");
  return { stubPath, navStubPath };
}

// Loads a page module's generateMetadata, either from the current working
// tree (entryPoint is a real path) or from a specific git ref (entryPoint
// text is checked out into a temp file first, then bundled from there so
// its own relative/package imports still resolve against THIS repo's
// node_modules and lib/ tree — only the page file itself differs).
async function loadGenerateMetadata(relPath, ref) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-seo-"));
  const { stubPath, navStubPath } = makeStubs(tmpDir);
  try {
    let entryPoint = join(ROOT, relPath);
    if (ref) {
      let text;
      try {
        text = execFileSync("git", ["show", `${ref}:${relPath.replace(/\\/g, "/")}`], { cwd: ROOT, encoding: "utf8" });
      } catch {
        return null; // page didn't exist at that ref
      }
      entryPoint = join(tmpDir, "page.tsx");
      writeFileSync(entryPoint, text, "utf8");
    }
    const result = await build({
      entryPoints: [entryPoint],
      bundle: true,
      platform: "node",
      format: "cjs",
      write: false,
      jsx: "automatic",
      absWorkingDir: ROOT,
      tsconfig: join(ROOT, "tsconfig.json"), // explicit: a temp-dir entryPoint (the `ref` case) won't find it by upward search otherwise, so "@/..." paths would fail to resolve
      alias: {
        "next/navigation": navStubPath,
        "next/link": stubPath,
        "@/components/icons/TechIcon": stubPath,
        "@/components/tech/SectionContent": stubPath,
        "@/components/tech/LabsSection": stubPath,
        "@/components/tech/AuthorBadge": stubPath,
        "@/components/tech/WhatNext": stubPath,
        "@/components/tech/MobileSectionNav": stubPath,
        "@/components/tech/ProgressTracker": stubPath,
        "@/components/tech/QuickQuiz": stubPath,
        "@/components/quiz/SectionQuiz": stubPath,
        "@/components/seo/JsonLd": stubPath,
        "lucide-react": rootRequire.resolve("lucide-react"),
        "react/jsx-runtime": rootRequire.resolve("react/jsx-runtime"),
        "react": rootRequire.resolve("react"),
      },
    });
    const outFile = join(tmpDir, "mod.cjs");
    writeFileSync(outFile, result.outputFiles[0].contents);
    const mod = require(outFile);
    return mod.generateMetadata;
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

async function main() {
  console.log("Testing SEO override wiring (lib/data/seoOverrides.ts)...\n");

  // ── Academies section page ────────────────────────────────────────────
  const currentAcademies = await loadGenerateMetadata("app/academies/[academy]/[technology]/[section]/page.tsx");
  const baselineAcademies = await loadGenerateMetadata("app/academies/[academy]/[technology]/[section]/page.tsx", "origin/main");

  // No override exists for this path — must be byte-identical to origin/main.
  const noOverrideParams = { params: Promise.resolve({ academy: "devops", technology: "docker", section: "overview" }) };
  const curNoOverride = await currentAcademies(noOverrideParams);
  const baseNoOverride = await baselineAcademies(noOverrideParams);
  check(
    "academies page, no override (devops/docker/overview): byte-identical to origin/main",
    deepEqual(curNoOverride, baseNoOverride),
    `current=${JSON.stringify(curNoOverride)}\n         origin/main=${JSON.stringify(baseNoOverride)}`
  );

  // An overridden path uses the new title/description, keeps everything else.
  const overrideParams = { params: Promise.resolve({ academy: "devops", technology: "docker", section: "certification" }) };
  const curOverride = await currentAcademies(overrideParams);
  const baseOverride = await baselineAcademies(overrideParams);
  check("academies page, overridden path: title changed", curOverride.title !== baseOverride.title);
  check("academies page, overridden path: description changed", curOverride.description !== baseOverride.description);
  check(
    "academies page, overridden path: canonical/OG image/keywords unchanged",
    curOverride.alternates.canonical === baseOverride.alternates.canonical &&
      curOverride.openGraph.images[0].url === baseOverride.openGraph.images[0].url &&
      deepEqual(curOverride.keywords, baseOverride.keywords)
  );
  check(
    "academies page, overridden path: new title/description match lib/data/seoOverrides.ts",
    curOverride.title === "Docker Certified Associate (DCA) 2026: Cost & Format" &&
      curOverride.description.startsWith("The DCA is still offered")
  );

  // ── /learn chapter page ────────────────────────────────────────────────
  const currentLearn = await loadGenerateMetadata("app/learn/[board]/[subject]/[chapter]/page.tsx");
  const baselineLearn = await loadGenerateMetadata("app/learn/[board]/[subject]/[chapter]/page.tsx", "origin/main");

  const learnNoOverrideParams = { params: Promise.resolve({ board: "class-10", subject: "maths", chapter: "real-numbers" }) };
  const curLearnNoOverride = await currentLearn(learnNoOverrideParams);
  const baseLearnNoOverride = await baselineLearn(learnNoOverrideParams);
  check(
    "/learn page, no override (class-10/maths/real-numbers): byte-identical to origin/main",
    deepEqual(curLearnNoOverride, baseLearnNoOverride),
    `current=${JSON.stringify(curLearnNoOverride)}\n         origin/main=${JSON.stringify(baseLearnNoOverride)}`
  );

  const learnOverrideParams = { params: Promise.resolve({ board: "class-12", subject: "maths", chapter: "vectors-3d-geometry" }) };
  const curLearnOverride = await currentLearn(learnOverrideParams);
  const baseLearnOverride = await baselineLearn(learnOverrideParams);
  check("/learn page, overridden path: title changed", curLearnOverride.title !== baseLearnOverride.title);
  check("/learn page, overridden path: description changed", curLearnOverride.description !== baseLearnOverride.description);
  check(
    "/learn page, overridden path: canonical unchanged",
    curLearnOverride.alternates.canonical === baseLearnOverride.alternates.canonical
  );

  // ── /certifications/[id] page (override layer wired, no overrides used by Part 2) ──
  const currentCert = await loadGenerateMetadata("app/certifications/[id]/page.tsx");
  const baselineCert = await loadGenerateMetadata("app/certifications/[id]/page.tsx", "origin/main");
  const certParams = { params: Promise.resolve({ id: "aws-ccp" }) };
  const curCert = await currentCert(certParams);
  const baseCert = await baselineCert(certParams);
  check(
    "/certifications/[id] page, no override exists yet: byte-identical to origin/main",
    deepEqual(curCert, baseCert),
    `current=${JSON.stringify(curCert)}\n         origin/main=${JSON.stringify(baseCert)}`
  );

  if (failures > 0) {
    console.error(`\n${failures} failure(s).`);
    process.exit(1);
  }
  console.log("\nAll SEO override checks passed.");
}

main();
