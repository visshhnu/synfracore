#!/usr/bin/env node
// check:trust-wording (TRUST2, 2026-12-22). SynfraCore speaks as "we / the
// SynfraCore team", founded by Vishnu B. External AI summaries were calling
// the site "solo-built … still being built" because our own pages said so
// ("one person — me", "Built by a practitioner", "being prepared", "coming
// soon", "Not yet written"). This guard keeps that wording out:
//
//  - SITE: app/, components/, lib/ and proxy.ts (every line, comments too):
//    the status phrases plus the identity phrases ("one person", "solo",
//    "early stage", "beta", …), except the allow-listed lesson uses below.
//  - LESSONS: public/content/**/*.md and public/llms.txt: the status
//    phrases only. Lessons legitimately say "under construction" (an
//    analogy), "work in progress" (git stash), "being prepared to …".
//
// Allowed wording instead: "Our team is growing — reviewers and contributors
// are welcome." To allow a new legitimate lesson use, add {file, phrase,
// line} to ALLOW with the reason; never widen a whole phrase.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

// Status phrases: banned everywhere scanned.
const STATUS = [
  ["coming soon", /\bcoming[\s-]+soon\b/i],
  ["check back soon/later", /\bcheck back (soon|later)\b/i],
  ["launching soon", /\blaunching soon\b/i],
  ["stay tuned", /\bstay tuned\b/i],
  ["not yet written", /\bnot yet written\b/i],
  ["our experts are writing", /\bour experts are writing\b/i],
  ["built by a practitioner", /\bbuilt by a practitioner\b/i],
  ["startup phase", /\bstartup phase\b/i],
];
// Identity / build-state phrases: banned in the site code (app, components, lib).
const IDENTITY = [
  ["one person", /\bone person\b/i],
  ["solo", /\bsolo\b/i],
  ["early stage", /\bearly[\s-]+stage\b/i],
  ["beta", /\bbeta\b/i],
  ["being prepared", /\bbeing prepared\b/i],
  ["being developed", /\bbeing developed\b/i],
  ["under construction", /\bunder construction\b/i],
  ["work in progress", /\bwork[\s-]+in[\s-]+progress\b/i],
];

// Legitimate lesson uses in lib/ (each: file regex, phrase, line regex, why).
const ALLOW = [
  [/^lib\/data\/emr\/cases\/case-0[36]\.ts$/, "one person", /one person's help|help from one person/i, "EMR case: physical help needed from one person"],
  [/^lib\/data\/interview-bank\/[a-z-]+\.ts$/, "one person", /./, "interview answers (team practice, SOPs, pressure)"],
  [/^lib\/data\/interview-bank\/[a-z-]+\.ts$/, "solo", /solo testing|going solo/i, "interview answers"],
  [/^lib\/data\/interview-bank\/[a-z-]+\.ts$/, "early stage", /early-stage CKD/i, "home health coding: CKD stage"],
  [/^lib\/data\/labs(\/devops)?\.ts$/, "one person", /only one person can apply at a time/, "Terraform state lock"],
  [/^lib\/data\/prep\/devops\/troubleshooting\.ts$/, "one person", /name one person who leads it/, "incident lead"],
  [/^lib\/data\/roadmapDetails\.ts$/, "early stage", /early-stage startup vs\. scaleup/, "salary by company stage"],
];

const allowed = (file, phrase, line) => ALLOW.some(([f, p, l]) => p === phrase && f.test(file) && l.test(line));

/** Problems in one file's text. `kind`: "site" or "lessons". */
export function scan(file, text, kind) {
  const rules = kind === "site" ? [...STATUS, ...IDENTITY] : STATUS;
  const out = [];
  text.split("\n").forEach((line, i) => {
    for (const [phrase, re] of rules) {
      if (re.test(line) && !allowed(file, phrase, line)) out.push(`${file}:${i + 1}: "${phrase}"`);
    }
  });
  return out;
}

const git = (args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean);
const siteFiles = git(["ls-files", "--", "app", "components", "lib", "proxy.ts"]).filter((f) => /\.(tsx?|mjs|js|md)$/.test(f));
const lessonFiles = [...git(["ls-files", "--", "public/content"]).filter((f) => f.endsWith(".md")), "public/llms.txt"];

const problems = [];
for (const f of siteFiles) problems.push(...scan(f, readFileSync(join(ROOT, f), "utf8"), "site"));
for (const f of lessonFiles) problems.push(...scan(f, readFileSync(join(ROOT, f), "utf8"), "lessons"));

// Self-test: planted lines, in memory only.
const planted = [
  ["about page 'one person'", "app/about/page.tsx", "Right now, SynfraCore is one person building it.", "site", true],
  ["footer 'Built by a practitioner'", "components/layout/Footer.tsx", "Built by a practitioner.", "site", true],
  ["404 'being prepared'", "app/not-found.tsx", "This content is being prepared.", "site", true],
  ["'Coming Soon' badge", "components/tech/LabsSection.tsx", '"Labs Coming Soon"', "site", true],
  ["'check back soon'", "app/schemes/page.tsx", "No schemes yet — check back soon.", "site", true],
  ["'Not yet written' tab", "components/tech/WhatNext.tsx", "Not yet written", "site", true],
  ["'beta' label", "components/layout/Navbar.tsx", "<span>Beta</span>", "site", true],
  ["'solo' outside the interview bank", "app/about/page.tsx", "a solo-built project", "site", true],
  ["'early stage' outside the allow-list", "app/page.tsx", "SynfraCore is at an early stage", "site", true],
  ["'stay tuned' in a lesson", "public/content/devops/docker/overview.md", "More labs: stay tuned!", "lessons", true],
  ["lesson analogy 'under construction' is allowed", "public/content/web-dev/html/overview.md", "a house under construction", "lessons", false],
  ["git 'work in progress' in a lesson is allowed", "public/content/infrastructure/git/fundamentals.md", "# Stash work in progress", "lessons", false],
  ["Terraform lock 'one person' is allowed", "lib/data/labs/devops.ts", "The lock means only one person can apply at a time.", "site", false],
  ["allow-list is per file", "lib/data/prep/mis/sql.ts", "only one person can apply at a time", "site", true],
];
let failed = 0;
for (const [name, file, line, kind, expectHit] of planted) {
  const hit = scan(file, line, kind).length > 0;
  const ok = hit === expectHit;
  console.log(`  ${ok ? "ok  " : "FAIL"} - ${expectHit ? "catches" : "allows"}: ${name}`);
  if (!ok) failed++;
}

for (const p of problems) console.log(`  FAIL - ${p}`);
console.log(`\ncheck:trust-wording — ${siteFiles.length} site files, ${lessonFiles.length} lesson files, ${problems.length} problem(s), ${failed} self-test failure(s).`);
if (problems.length) console.log('Use "we / the SynfraCore team"; hide an empty block or point to related content instead of promising it.');
process.exit(problems.length || failed ? 1 : 0);
