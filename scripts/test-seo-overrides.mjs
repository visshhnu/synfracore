// Phase-B1 Part 1.3 (made branch-independent in review round 2): proves
// lib/data/seoOverrides.ts changed exactly what it was supposed to and
// nothing else — WITHOUT comparing against origin/main, since main itself
// carries the override wiring after this branch merges, which made the
// original "current vs. origin/main" comparison trivially fail on main
// (there's no difference left to detect).
//
// Instead, each page's generateMetadata() is bundled and called TWICE:
// once normally (overrides on), and once with "@/lib/data/seoOverrides"
// aliased to a stub that always returns no override (overrides off) —
// i.e. exactly what that page would have computed before the override
// layer existed, derived from the CURRENT page code, not a git ref. This
// makes every assertion below true in this branch, after merge, and in
// any future branch that adds more overrides.
//
//   1. A path with NO override: overrides-on and overrides-off produce
//      byte-identical Metadata (the override layer is a no-op there).
//   2. A path WITH an override: overrides-on's title/description equal
//      lib/data/seoOverrides.ts's own values for that path (loaded for
//      real, not hand-copied into this test); every other field
//      (canonical, OG image, keywords) is unchanged from overrides-off.
//
// Each page's generateMetadata() is bundled and called directly (same
// esbuild-bundle-and-require + stub-heavy-imports pattern as
// scripts/test-simple-block.mjs) rather than rendered through a real Next
// request, since generateMetadata() has no dependency on the component
// tree it shares a file with.
//
// Run with: npm run test:seo-overrides

import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { build } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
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

function makeStubs(tmpDir, { disableOverrides }) {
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
  // G0: client pages import the progress hook (-> @clerk/nextjs); metadata
  // generation never calls it, so a no-op stub keeps Clerk out of the bundle.
  const progressStubPath = join(tmpDir, "progressStub.ts");
  writeFileSync(progressStubPath, `export function useSaveProgress() { return () => {}; }`, "utf8");
  const navStubPath = join(tmpDir, "navstub.tsx");
  writeFileSync(navStubPath, `export function redirect() {} export function notFound() {}`, "utf8");

  // Only meaningfully different between the two calls: when disabled,
  // getSeoOverride() always returns undefined, so every page computes
  // exactly what it would have before the override layer existed — from
  // the CURRENT page code, not a snapshot of an older git ref.
  const seoOverridesStubPath = join(tmpDir, "seoOverridesStub.ts");
  writeFileSync(seoOverridesStubPath, `export function getSeoOverride() { return undefined; }`, "utf8");

  return { stubPath, navStubPath, seoOverridesStubPath, progressStubPath, disableOverrides };
}

// Loads a page module's generateMetadata from the CURRENT working tree,
// with the real lib/data/seoOverrides.ts in play unless `disableOverrides`
// is set, in which case it's swapped for a stub that never overrides
// anything.
async function loadGenerateMetadata(relPath, { disableOverrides = false } = {}) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-seo-"));
  const { stubPath, navStubPath, seoOverridesStubPath, progressStubPath } = makeStubs(tmpDir, { disableOverrides });
  try {
    const result = await build({
      entryPoints: [join(ROOT, relPath)],
      bundle: true,
      platform: "node",
      format: "cjs",
      write: false,
      jsx: "automatic",
      absWorkingDir: ROOT,
      tsconfig: join(ROOT, "tsconfig.json"),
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
        "@/lib/progress/useSaveProgress": progressStubPath,
        "lucide-react": rootRequire.resolve("lucide-react"),
        "react/jsx-runtime": rootRequire.resolve("react/jsx-runtime"),
        "react": rootRequire.resolve("react"),
        ...(disableOverrides ? { "@/lib/data/seoOverrides": seoOverridesStubPath } : {}),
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

async function loadSeoOverrides() {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-seo-map-"));
  try {
    const result = await build({
      entryPoints: [join(ROOT, "lib/data/seoOverrides.ts")],
      bundle: true,
      platform: "node",
      format: "cjs",
      write: false,
    });
    const outFile = join(tmpDir, "mod.cjs");
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile).seoOverrides;
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log("Testing SEO override wiring (lib/data/seoOverrides.ts)...\n");

  const seoOverrides = await loadSeoOverrides();

  // ── Academies section page ────────────────────────────────────────────
  const academiesOn = await loadGenerateMetadata("app/academies/[academy]/[technology]/[section]/page.tsx");
  const academiesOff = await loadGenerateMetadata("app/academies/[academy]/[technology]/[section]/page.tsx", { disableOverrides: true });

  // No override exists for this path — overrides on/off must be byte-identical.
  const noOverrideParams = { params: Promise.resolve({ academy: "devops", technology: "docker", section: "overview" }) };
  const onNoOverride = await academiesOn(noOverrideParams);
  const offNoOverride = await academiesOff(noOverrideParams);
  check(
    "academies page, no override (devops/docker/overview): overrides on/off are byte-identical",
    deepEqual(onNoOverride, offNoOverride),
    `on=${JSON.stringify(onNoOverride)}\n         off=${JSON.stringify(offNoOverride)}`
  );

  // An overridden path uses the new title/description, keeps everything else.
  const overridePath = "/academies/devops/docker/certification";
  const overrideParams = { params: Promise.resolve({ academy: "devops", technology: "docker", section: "certification" }) };
  const onOverride = await academiesOn(overrideParams);
  const offOverride = await academiesOff(overrideParams);
  check(
    "academies page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    onOverride.title === seoOverrides[overridePath].title && onOverride.description === seoOverrides[overridePath].description,
    `got title=${JSON.stringify(onOverride.title)}, description=${JSON.stringify(onOverride.description)}\n         expected=${JSON.stringify(seoOverrides[overridePath])}`
  );
  check("academies page, overridden path: title differs from the un-overridden computation", onOverride.title !== offOverride.title);
  check("academies page, overridden path: description differs from the un-overridden computation", onOverride.description !== offOverride.description);
  check(
    "academies page, overridden path: canonical/OG image/keywords unchanged from the un-overridden computation",
    onOverride.alternates.canonical === offOverride.alternates.canonical &&
      onOverride.openGraph.images[0].url === offOverride.openGraph.images[0].url &&
      deepEqual(onOverride.keywords, offOverride.keywords)
  );

  // ── /learn chapter page ────────────────────────────────────────────────
  const learnOn = await loadGenerateMetadata("app/learn/[board]/[subject]/[chapter]/page.tsx");
  const learnOff = await loadGenerateMetadata("app/learn/[board]/[subject]/[chapter]/page.tsx", { disableOverrides: true });

  const learnNoOverrideParams = { params: Promise.resolve({ board: "class-10", subject: "maths", chapter: "real-numbers" }) };
  const learnOnNoOverride = await learnOn(learnNoOverrideParams);
  const learnOffNoOverride = await learnOff(learnNoOverrideParams);
  check(
    "/learn page, no override (class-10/maths/real-numbers): overrides on/off are byte-identical",
    deepEqual(learnOnNoOverride, learnOffNoOverride),
    `on=${JSON.stringify(learnOnNoOverride)}\n         off=${JSON.stringify(learnOffNoOverride)}`
  );

  const learnOverridePath = "/learn/class-12/maths/vectors-3d-geometry";
  const learnOverrideParams = { params: Promise.resolve({ board: "class-12", subject: "maths", chapter: "vectors-3d-geometry" }) };
  const learnOnOverride = await learnOn(learnOverrideParams);
  const learnOffOverride = await learnOff(learnOverrideParams);
  check(
    "/learn page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    learnOnOverride.title === seoOverrides[learnOverridePath].title && learnOnOverride.description === seoOverrides[learnOverridePath].description,
    `got title=${JSON.stringify(learnOnOverride.title)}, description=${JSON.stringify(learnOnOverride.description)}\n         expected=${JSON.stringify(seoOverrides[learnOverridePath])}`
  );
  check("/learn page, overridden path: title differs from the un-overridden computation", learnOnOverride.title !== learnOffOverride.title);
  check("/learn page, overridden path: description differs from the un-overridden computation", learnOnOverride.description !== learnOffOverride.description);
  check(
    "/learn page, overridden path: canonical unchanged from the un-overridden computation",
    learnOnOverride.alternates.canonical === learnOffOverride.alternates.canonical
  );

  // ── /roadmaps/[slug] page ───────────────────────────────────────────────
  const roadmapsOn = await loadGenerateMetadata("app/roadmaps/[slug]/page.tsx");
  const roadmapsOff = await loadGenerateMetadata("app/roadmaps/[slug]/page.tsx", { disableOverrides: true });

  const roadmapsNoOverrideParams = { params: Promise.resolve({ slug: "full-stack-developer" }) };
  const roadmapsOnNoOverride = await roadmapsOn(roadmapsNoOverrideParams);
  const roadmapsOffNoOverride = await roadmapsOff(roadmapsNoOverrideParams);
  check(
    "/roadmaps page, no override (full-stack-developer): overrides on/off are byte-identical",
    deepEqual(roadmapsOnNoOverride, roadmapsOffNoOverride),
    `on=${JSON.stringify(roadmapsOnNoOverride)}\n         off=${JSON.stringify(roadmapsOffNoOverride)}`
  );

  const roadmapsOverridePath = "/roadmaps/data-analyst";
  const roadmapsOverrideParams = { params: Promise.resolve({ slug: "data-analyst" }) };
  const roadmapsOnOverride = await roadmapsOn(roadmapsOverrideParams);
  const roadmapsOffOverride = await roadmapsOff(roadmapsOverrideParams);
  check(
    "/roadmaps page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    roadmapsOnOverride.title === seoOverrides[roadmapsOverridePath].title && roadmapsOnOverride.description === seoOverrides[roadmapsOverridePath].description,
    `got title=${JSON.stringify(roadmapsOnOverride.title)}, description=${JSON.stringify(roadmapsOnOverride.description)}\n         expected=${JSON.stringify(seoOverrides[roadmapsOverridePath])}`
  );
  check("/roadmaps page, overridden path: title differs from the un-overridden computation", roadmapsOnOverride.title !== roadmapsOffOverride.title);
  check("/roadmaps page, overridden path: description differs from the un-overridden computation", roadmapsOnOverride.description !== roadmapsOffOverride.description);
  check(
    "/roadmaps page, overridden path: canonical unchanged from the un-overridden computation",
    roadmapsOnOverride.alternates.canonical === roadmapsOffOverride.alternates.canonical
  );

  // ── /emr-practice page (static, no params) ─────────────────────────────
  const emrOn = await loadGenerateMetadata("app/emr-practice/page.tsx");
  const emrOff = await loadGenerateMetadata("app/emr-practice/page.tsx", { disableOverrides: true });
  const emrOnResult = await emrOn({});
  const emrOffResult = await emrOff({});
  check(
    "/emr-practice page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    emrOnResult.title === seoOverrides["/emr-practice"].title && emrOnResult.description === seoOverrides["/emr-practice"].description,
    `got title=${JSON.stringify(emrOnResult.title)}, description=${JSON.stringify(emrOnResult.description)}\n         expected=${JSON.stringify(seoOverrides["/emr-practice"])}`
  );
  check("/emr-practice page, overridden path: title differs from the un-overridden computation", emrOnResult.title !== emrOffResult.title);
  check("/emr-practice page, overridden path: description differs from the un-overridden computation", emrOnResult.description !== emrOffResult.description);
  check(
    "/emr-practice page, overridden path: canonical unchanged from the un-overridden computation",
    emrOnResult.alternates.canonical === emrOffResult.alternates.canonical
  );

  // ── /daily page (static, no params) ────────────────────────────────────
  const dailyOn = await loadGenerateMetadata("app/daily/page.tsx");
  const dailyOff = await loadGenerateMetadata("app/daily/page.tsx", { disableOverrides: true });
  const dailyOnResult = await dailyOn({});
  const dailyOffResult = await dailyOff({});
  check(
    "/daily page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    dailyOnResult.title === seoOverrides["/daily"].title && dailyOnResult.description === seoOverrides["/daily"].description,
    `got title=${JSON.stringify(dailyOnResult.title)}, description=${JSON.stringify(dailyOnResult.description)}\n         expected=${JSON.stringify(seoOverrides["/daily"])}`
  );
  check("/daily page, overridden path: title differs from the un-overridden computation", dailyOnResult.title !== dailyOffResult.title);
  check("/daily page, overridden path: description differs from the un-overridden computation", dailyOnResult.description !== dailyOffResult.description);
  check(
    "/daily page, overridden path: canonical unchanged from the un-overridden computation",
    dailyOnResult.alternates.canonical === dailyOffResult.alternates.canonical
  );

  // ── /premium page (static, no params — CC-TASK-P1 Part 3) ──────────────
  const premiumOn = await loadGenerateMetadata("app/premium/page.tsx");
  const premiumOff = await loadGenerateMetadata("app/premium/page.tsx", { disableOverrides: true });
  const premiumOnResult = await premiumOn({});
  const premiumOffResult = await premiumOff({});
  check(
    "/premium page, overridden path: title/description match lib/data/seoOverrides.ts exactly",
    premiumOnResult.title === seoOverrides["/premium"].title && premiumOnResult.description === seoOverrides["/premium"].description,
    `got title=${JSON.stringify(premiumOnResult.title)}, description=${JSON.stringify(premiumOnResult.description)}\n         expected=${JSON.stringify(seoOverrides["/premium"])}`
  );
  check("/premium page, overridden path: title differs from the un-overridden computation", premiumOnResult.title !== premiumOffResult.title);
  check(
    "/premium page, overridden path: canonical unchanged from the un-overridden computation",
    premiumOnResult.alternates.canonical === premiumOffResult.alternates.canonical
  );
  // 47 = 60 (Google's title limit) minus the 13 characters of the
  // " | SynfraCore" suffix the root layout's title template adds.
  check(
    "/premium override: title is 47 characters or fewer, description 155 or fewer",
    [...seoOverrides["/premium"].title].length <= 47 && [...seoOverrides["/premium"].description].length <= 155,
    `title=${[...seoOverrides["/premium"].title].length}, description=${[...seoOverrides["/premium"].description].length}`
  );

  // ── /certifications/[id] page (override layer wired, no overrides used by Part 2) ──
  const certOn = await loadGenerateMetadata("app/certifications/[id]/page.tsx");
  const certOff = await loadGenerateMetadata("app/certifications/[id]/page.tsx", { disableOverrides: true });
  const certParams = { params: Promise.resolve({ id: "aws-ccp" }) };
  const certOnResult = await certOn(certParams);
  const certOffResult = await certOff(certParams);
  check(
    "/certifications/[id] page, no override exists yet: overrides on/off are byte-identical",
    deepEqual(certOnResult, certOffResult),
    `on=${JSON.stringify(certOnResult)}\n         off=${JSON.stringify(certOffResult)}`
  );

  if (failures > 0) {
    console.error(`\n${failures} failure(s).`);
    process.exit(1);
  }
  console.log("\nAll SEO override checks passed.");
}

main();
