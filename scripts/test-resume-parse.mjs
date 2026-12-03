// Guardrail for the Standard Resume Builder's rule-based logic (IP-7 Part
// F): lib/resume-builder/parsePaste.ts, exportText.ts, and jdMatch.ts.
// Same bundle-and-require pattern as scripts/test-jd-match.mjs — these
// modules are pure (no DOM, no network, no AI), so they can be exercised
// directly from Node against fixed sample input and exact expected output.
//
// Run with: npm run test:resume-parse

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function loadModule(entryPoint, platform = "node") {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-resumetest-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform, format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const { parsePaste } = loadModule(join(ROOT, "lib/resume-builder/parsePaste.ts"));
const { resumeToText, resumeToJson } = loadModule(join(ROOT, "lib/resume-builder/exportText.ts"));
const { checkJdMatch } = loadModule(join(ROOT, "lib/resume-builder/jdMatch.ts"));
const { resumeSamples } = loadModule(join(ROOT, "lib/resume-builder/samples.ts"));
// Bundled for "browser", not "node" — mammoth and pdfjs-dist both branch on
// bundler-target hints (mammoth's package.json `browser` field, pdfjs's own
// environment checks) to pick their browser-safe code paths, the same ones
// that actually run inside ResumeBuilderClient.tsx in the real app.
const { parseUploadedResume } = loadModule(join(ROOT, "lib/resume-builder/uploadParse.ts"), "browser");

const failures = [];
function check(label, condition, detail) {
  if (!condition) failures.push(`${label}: ${detail}`);
}

// ───────────────────────── Sample paste 1: clean, fully-headered resume ─────────────────────────
const PASTE_1 = `Aarav Mehta
aarav.mehta@example.com | +91 9876543210
linkedin.com/in/aarav-mehta-example

Summary
DevOps Engineer with 3 years of experience in Kubernetes and CI/CD.

Skills
Kubernetes, Docker, Terraform, Jenkins

Experience
DevOps Engineer, A SaaS Company — 2023 - Present
- Managed a 40-node Kubernetes cluster with 99.9% uptime
- Built CI/CD pipelines for 15 services

Education
B.Tech, Computer Science, A regional engineering college, 2021

Certifications
AWS Certified Solutions Architect`;

{
  const { data, sectionCounts } = parsePaste(PASTE_1);
  check("paste1-name", data.fullName === "Aarav Mehta", `got "${data.fullName}"`);
  check("paste1-email", data.email === "aarav.mehta@example.com", `got "${data.email}"`);
  check("paste1-phone", data.phone.replace(/\s/g, "").includes("9876543210"), `got "${data.phone}"`);
  check("paste1-linkedin", data.linkedin === "linkedin.com/in/aarav-mehta-example", `got "${data.linkedin}"`);
  check("paste1-summary", data.summary.includes("DevOps Engineer"), `got "${data.summary}"`);
  check("paste1-skills-count", data.skills.length === 4, `got ${data.skills.length}: ${JSON.stringify(data.skills)}`);
  check("paste1-skills-content", data.skills.includes("Kubernetes") && data.skills.includes("Terraform"), `got ${JSON.stringify(data.skills)}`);
  check("paste1-experience-count", data.experience.length === 1, `got ${data.experience.length}`);
  check("paste1-experience-bullets", data.experience[0]?.bullets.length === 2, `got ${JSON.stringify(data.experience[0])}`);
  check("paste1-education-count", data.education.length === 1, `got ${data.education.length}`);
  check("paste1-certifications", data.certifications.length === 1 && data.certifications[0] === "AWS Certified Solutions Architect", `got ${JSON.stringify(data.certifications)}`);
  check("paste1-unsorted-empty", data.unsorted.length === 0, `got ${JSON.stringify(data.unsorted)}`);
  check("paste1-section-counts-exposed", sectionCounts.experience === 1, `got ${JSON.stringify(sectionCounts)}`);
}

// ───────────────────────── Sample paste 2: messy, no headers for some content ─────────────────────────
const PASTE_2 = `Random note that belongs nowhere
Another stray line about a hobby

Skills
SQL, Excel

Experience
MIS Executive | A distribution company | 2021 - Present
- Automated a weekly report`;

{
  const { data } = parsePaste(PASTE_2);
  check("paste2-unsorted-has-strays", data.unsorted.length === 2, `got ${JSON.stringify(data.unsorted)}`);
  check("paste2-unsorted-content", data.unsorted.includes("Another stray line about a hobby"), `got ${JSON.stringify(data.unsorted)}`);
  check("paste2-skills", data.skills.length === 2, `got ${JSON.stringify(data.skills)}`);
  check("paste2-experience-role", data.experience[0]?.role === "MIS Executive", `got "${data.experience[0]?.role}"`);
  check("paste2-experience-company", data.experience[0]?.company === "A distribution company", `got "${data.experience[0]?.company}"`);
}

// ───────────────────────── exportText: round-trips key fields, excludes `unsorted` ─────────────────────────
{
  const { data } = parsePaste(PASTE_1);
  const text = resumeToText(data);
  check("exporttext-has-name", text.includes("Aarav Mehta"), "name missing from text export");
  check("exporttext-has-skill", text.includes("Kubernetes"), "skill missing from text export");
  check("exporttext-no-trailing-whitespace-issue", text.endsWith("\n") && !text.endsWith("\n\n\n"), "unexpected trailing whitespace shape");

  const json = JSON.parse(resumeToJson(data));
  check("exportjson-no-unsorted-key", !("unsorted" in json), "JSON export must never include the `unsorted` staging field");
  check("exportjson-has-experience", Array.isArray(json.experience) && json.experience.length === 1, "JSON export missing experience");
}

// ───────────────────────── Two-layer JD match: exact scan vs. alias-aware skill match ─────────────────────────
{
  const jd = "Looking for an engineer with experience with Kubernetes, Docker, and K8s administration. Strong CI/CD background required.";
  const resumeMentionsOnlyK8s = "Experience running K8s clusters in production. Built CI/CD pipelines end to end.";
  const report = checkJdMatch(jd, resumeMentionsOnlyK8s);

  check("jd-exact-kubernetes-missing", report.exactMissing.some((p) => p.toLowerCase() === "kubernetes"), `expected "Kubernetes" in exactMissing, got ${JSON.stringify(report.exactMissing)}`);
  check("jd-alias-kubernetes-present", report.aliasSkills.find((s) => s.skillId === "kubernetes")?.present === true, "alias layer should find Kubernetes via the K8s alias");
  check("jd-alias-only-match-reported", report.aliasOnlyMatches.includes("Kubernetes"), `expected "Kubernetes" in aliasOnlyMatches, got ${JSON.stringify(report.aliasOnlyMatches)}`);
}

// ───────────────────────── Layer 3 ("general keyword fallback"): 5 fictional non-tech JDs ─────────────────────────
// None of these roles trip Layer 1's acronym/capitalized-term patterns or
// Layer 2's (tech-focused) skills dictionary in any meaningful way, so
// Layer 3 is the only layer that can surface their real must-have phrases.
// Every JD/resume pair below is original and fictional — no real posting
// text, no real company.

const NON_TECH_CASES = [
  {
    label: "sales",
    jd: `Sales Representative

Responsibilities:
- Lead generation and cold calling new prospects
- Territory management across an assigned region
- Closing deals and managing the sales pipeline

Requirements:
- 2+ years in a quota-carrying sales role
- Strong negotiation skills
- Comfortable with cold calling`,
    resume: "Managed a sales pipeline and closed deals across an assigned region, carrying a monthly quota.",
    keyPhrase: "lead generation",
  },
  {
    label: "teacher",
    jd: `Elementary School Teacher

Responsibilities:
- Lesson planning for grade 3 classrooms
- Grading assignments and providing feedback
- Classroom management and parent communication

Requirements:
- Bachelor's degree in Education
- Strong communication skills
- Experience with classroom technology`,
    resume: "Experienced teacher skilled in classroom management and parent communication, with a degree in education.",
    keyPhrase: "lesson planning",
  },
  {
    label: "accountant",
    jd: `Staff Accountant

Responsibilities:
- Inventory management and monthly reconciliation
- Accounts payable processing
- Preparing financial reporting for leadership

Requirements:
- Bachelor's degree in Accounting or Finance
- Attention to detail
- Experience with accounts payable`,
    resume: "Staff accountant handling accounts payable processing and financial reporting for leadership.",
    keyPhrase: "inventory management",
  },
  {
    label: "nurse",
    jd: `Registered Nurse

Responsibilities:
- Patient care across a busy medical-surgical unit
- Medication administration per physician orders
- Charting and care-plan documentation

Requirements:
- Active RN license
- Strong clinical judgment
- Experience with medication administration`,
    resume: "Registered nurse experienced in medication administration and care-plan documentation on a busy unit.",
    keyPhrase: "patient care",
  },
  {
    label: "telecom field engineer",
    jd: `Telecom Field Engineer

Responsibilities:
- Cable splicing and fiber termination at customer sites
- Pole climbing and aerial installation work
- Signal troubleshooting on live customer lines

Requirements:
- Valid driver's license
- Comfortable with pole climbing
- Experience with signal troubleshooting`,
    resume: "Field engineer experienced in pole climbing, aerial installation, and signal troubleshooting at customer sites.",
    keyPhrase: "cable splicing",
  },
];

const NEVER_EXPECTED = ["the", "and", "experience", "team", "candidate", "requirements", "responsibilities", "strong", "excellent"];

for (const { label, jd, resume, keyPhrase } of NON_TECH_CASES) {
  const report = checkJdMatch(jd, resume);
  const lowerMissing = report.generalMissing.map((p) => p.toLowerCase());
  check(`layer3-${label}-key-phrase-present`, lowerMissing.includes(keyPhrase), `expected "${keyPhrase}" in generalMissing, got ${JSON.stringify(report.generalMissing)}`);
  for (const word of NEVER_EXPECTED) {
    check(`layer3-${label}-no-stopword-${word}`, !lowerMissing.includes(word), `stopword/generic word "${word}" leaked into generalMissing: ${JSON.stringify(report.generalMissing)}`);
  }
  check(`layer3-${label}-max-20`, report.generalMissing.length <= 20, `generalMissing exceeded the 20-item cap: ${report.generalMissing.length}`);
}

// ───────────────────────── Upload parser: fixture .docx and .pdf files (IP-7 Part F2) ─────────────────────────
// Fixtures are committed, fictional, text-only files generated by
// scripts/generate-resume-fixtures.mjs — see that file to regenerate them
// if the expected content ever needs to change.
const FIXTURE_DIR = join(ROOT, "scripts/fixtures/resume-builder");
// pdfjs needs a real worker script; in the browser that's the committed
// /public/pdf-worker copy served from the site's own origin, but Node has
// no origin to resolve a "/pdf-worker/..." URL against, so these tests
// pass a file:// override pointing straight at the installed package's
// own worker build — see uploadParse.ts's ParseUploadOptions.pdfWorkerSrc,
// which only this test ever supplies.
const NODE_PDF_WORKER_SRC = "file:///" + join(ROOT, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs").split("\\").join("/");

function makeFile(relPath, mimeType) {
  const buf = readFileSync(join(FIXTURE_DIR, relPath));
  return new File([buf], relPath, { type: mimeType });
}

{
  const docxFile = makeFile("sample.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  const result = await parseUploadedResume(docxFile);
  check("upload-docx-kind", result.kind === "text", `expected kind "text", got ${JSON.stringify(result)}`);
  check("upload-docx-has-summary", result.text?.includes("Sales Representative") ?? false, `docx text missing expected content: ${result.text}`);
  check("upload-docx-has-skills", result.text?.includes("Lead Generation") ?? false, `docx text missing skills line: ${result.text}`);

  // Confirms the extracted text flows into the existing rule-based
  // parser unchanged — the Unsorted box and the rest of the builder's
  // pipeline keep working for an uploaded file exactly as they do for a
  // pasted one, since both paths end up calling the same parsePaste().
  const { data } = parsePaste(result.text ?? "");
  check("upload-docx-feeds-parsePaste", data.skills.includes("Lead Generation"), `parsePaste didn't pick up skills from uploaded docx text: ${JSON.stringify(data.skills)}`);
  check("upload-docx-feeds-parsePaste-experience", data.experience.length === 1, `expected 1 experience entry from uploaded docx, got ${data.experience.length}`);
}

{
  const pdfFile = makeFile("sample.pdf", "application/pdf");
  const result = await parseUploadedResume(pdfFile, { pdfWorkerSrc: NODE_PDF_WORKER_SRC });
  check("upload-pdf-kind", result.kind === "text", `expected kind "text", got ${JSON.stringify(result)}`);
  check("upload-pdf-has-content", result.text?.includes("Patient Care") ?? false, `pdf text missing expected content: ${result.text}`);
  check("upload-pdf-lines-not-merged", (result.text?.match(/Registered Nurse/g) ?? []).length === 2, `expected "Registered Nurse" on two separate lines (name header + experience entry), got: ${result.text}`);

  const { data } = parsePaste(result.text ?? "");
  check("upload-pdf-feeds-parsePaste", data.skills.some((s) => s.includes("Patient Care")), `parsePaste didn't pick up skills from uploaded pdf text: ${JSON.stringify(data.skills)}`);
}

{
  const scannedFile = makeFile("scanned.pdf", "application/pdf");
  const result = await parseUploadedResume(scannedFile, { pdfWorkerSrc: NODE_PDF_WORKER_SRC });
  check("upload-scanned-pdf-detected", result.kind === "scanned", `expected kind "scanned" for a PDF with no text layer, got ${JSON.stringify(result)}`);
  check("upload-scanned-pdf-message", result.message === "This looks like a scanned PDF. Please paste the text instead.", `unexpected message: ${result.message}`);
}

{
  const fakeDocFile = new File([new Uint8Array([1, 2, 3])], "old-resume.doc", { type: "application/msword" });
  const result = await parseUploadedResume(fakeDocFile);
  check("upload-doc-rejected", result.kind === "error" && result.message === "Please save as .docx first.", `expected the .doc rejection message, got ${JSON.stringify(result)}`);
}

{
  const oversized = new File([new Uint8Array(6 * 1024 * 1024)], "huge.pdf", { type: "application/pdf" });
  const result = await parseUploadedResume(oversized);
  check("upload-oversized-rejected", result.kind === "error" && result.message.includes("5 MB"), `expected a 5 MB size rejection, got ${JSON.stringify(result)}`);
}

// ───────────────────────── Samples: exactly one per real job-title role, plus "Any role" ─────────────────────────
{
  const jobRoleIds = ["devops-engineer", "sre-engineer", "platform-engineer", "cloud-architect", "ai-engineer", "full-stack-developer", "data-analyst", "data-engineer", "security-engineer", "database-engineer", "home-health-coder", "mis-executive"];
  for (const roleId of jobRoleIds) {
    const found = resumeSamples.find((s) => s.roleId === roleId);
    check(`sample-exists-${roleId}`, !!found, `no sample found for role "${roleId}"`);
    check(`sample-has-name-${roleId}`, !!found?.data.fullName, `sample for "${roleId}" has no fullName`);
  }
  check("sample-any-role-exists", resumeSamples.some((s) => s.roleId === null), "no generic Any-role sample found");
  check("sample-total-count", resumeSamples.length === jobRoleIds.length + 1, `expected ${jobRoleIds.length + 1} samples, got ${resumeSamples.length}`);
}

if (failures.length > 0) {
  console.error(`Resume parse/export tests FAILED (${failures.length}):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
} else {
  console.log(`Resume Parse OK — ${resumeSamples.length} sample(s) verified, paste import, text/JSON export, and the two-layer JD match all behave as expected.`);
}
