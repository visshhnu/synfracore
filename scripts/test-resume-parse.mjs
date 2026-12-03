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

// ───────────────────────── Table-based .docx bug fix (real-resume report, reproduced fictionally) ─────────────────────────
// scripts/fixtures/resume-builder/table-resume.docx is a FICTIONAL
// replica of the structure that broke parsing on a real resume: tables
// for the header/skills/education blocks, a 2-column header row (job
// title in one cell, date range in the next), emoji icons, checkmark (✓)
// bullets typed as plain characters, and Currently Upskilling/
// Certifications/Languages/Declaration placed after Experience. Before
// the fix in this same commit, running this fixture through the pipeline
// reproduced every reported symptom exactly: every bullet duplicated as
// "X — X", the job title duplicated the same way, dates garbled into
// three joined tokens ("Present — Present — Nov 2023"), the location/
// headline-title/one certification/Languages content lost, Currently
// Upskilling and Certifications swallowed as bullets of the previous job,
// Core Competencies merged into the summary, and skill categories
// flattened into one comma blob.

// Every non-trivial word (3+ letters, so "a"/"of"/"in" noise doesn't
// inflate false failures) from `source` must appear somewhere in
// `haystack` — the general "nothing silently disappeared" check this task
// asks for, applied below to both the upload path and the plain-paste
// path. The Declaration sentence is deliberately excluded by the caller
// (passed as `excludeWords`), since dropping it is an intentional,
// surfaced choice (see `declarationDropped`), not data loss.
function wordsOf(text) {
  return (text.match(/[A-Za-z]{3,}/g) ?? []).map((w) => w.toLowerCase());
}

function checkNoWordsLost(label, source, haystack, excludeWords = new Set()) {
  const haystackWords = new Set(wordsOf(haystack));
  const missing = [...new Set(wordsOf(source))].filter((w) => !excludeWords.has(w) && !haystackWords.has(w));
  check(`${label}-no-words-lost`, missing.length === 0, `word(s) present in the source text but missing from the parsed output + Unsorted: ${JSON.stringify(missing)}`);
}

// No experience/project entry's role should ever equal its own company —
// the exact shape of the duplicate-title bug ("Senior MIS Executive —
// Senior MIS Executive"), and the same duplication showing up as a
// bullet-turned-into-an-entry ("✓ Automated weekly reporting..." — "✓
// Automated weekly reporting...").
function checkNoDuplicateHeaders(label, entries) {
  for (const e of entries) {
    const role = e.role ?? e.name ?? "";
    const other = e.company ?? e.stack ?? "";
    check(`${label}-no-duplicate-header-${e.id}`, !(role && other && role === other), `entry "${e.id}" has role/company (or name/stack) both equal to "${role}" — the duplicate-title bug`);
  }
  // No two consecutive identical bullets within the same entry either.
  for (const e of entries) {
    for (let i = 1; i < e.bullets.length; i++) {
      check(`${label}-no-duplicate-bullet-${e.id}-${i}`, e.bullets[i] !== e.bullets[i - 1], `entry "${e.id}" has the same bullet text twice in a row: "${e.bullets[i]}"`);
    }
  }
}

// A real date range ("Nov 2023 – Present") carries exactly one internal
// dash — three-dash garbling ("Present — Present — Nov 2023") is the
// literal symptom reported, so a duration string splitting into more than
// 2 pieces on a dash is itself the bug, regardless of what the pieces say.
function checkDateOrder(label, entries) {
  for (const e of entries) {
    if (!e.duration) continue;
    const pieces = e.duration.split(/\s*[-–—]\s*/).filter(Boolean);
    check(`${label}-date-order-${e.id}`, pieces.length <= 2, `duration "${e.duration}" split into ${pieces.length} pieces, expected at most 2 (start, end): ${JSON.stringify(pieces)}`);
  }
}

{
  const tableDocxFile = makeFile("table-resume.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  const uploadResult = await parseUploadedResume(tableDocxFile);
  check("table-docx-kind", uploadResult.kind === "text", `expected kind "text", got ${JSON.stringify(uploadResult)}`);

  const { data, declarationDropped } = parsePaste(uploadResult.text ?? "");

  check("table-docx-name", data.fullName === "Fictional MIS Candidate", `got fullName "${data.fullName}"`);
  check("table-docx-title", data.title === "Senior MIS Executive", `got title "${data.title}" — the headline title must not be lost`);
  check("table-docx-location", data.location === "Pune, India", `got location "${data.location}" — must not be lost`);
  check("table-docx-email", data.email === "fictional.mis@example.com", `got email "${data.email}"`);
  check("table-docx-core-competencies-not-in-summary", data.summary === "", `Core Competencies content leaked into summary: "${data.summary}"`);
  check("table-docx-skills-labelled", data.skills.includes("Technical: Excel, SQL, Power BI"), `expected a labelled skills line to survive intact, got ${JSON.stringify(data.skills)}`);
  check("table-docx-experience-count", data.experience.length === 2, `expected 2 experience entries (not bullets/sections misparsed as entries), got ${data.experience.length}: ${JSON.stringify(data.experience.map((e) => e.role))}`);
  check("table-docx-bullets-not-lost", data.experience[0]?.bullets.length === 2 && data.experience[1]?.bullets.length === 2, `expected 2 bullets per job, got ${JSON.stringify(data.experience.map((e) => e.bullets.length))}`);
  check("table-docx-duration-0", data.experience[0]?.duration === "Nov 2023 – Present", `got duration "${data.experience[0]?.duration}"`);
  check("table-docx-duration-1", data.experience[1]?.duration === "Apr 2021 – Sep 2023", `got duration "${data.experience[1]?.duration}"`);
  check("table-docx-currently-upskilling-not-swallowed", data.otherSections.some((s) => s.heading === "Currently Upskilling" && s.items.includes("Advanced Excel certification in progress")), `Currently Upskilling section missing/wrong: ${JSON.stringify(data.otherSections)}`);
  check("table-docx-certifications-not-swallowed", data.certifications.includes("Tally Prime Certified"), `certification line missing, got ${JSON.stringify(data.certifications)}`);
  check("table-docx-declaration-dropped", declarationDropped === true, "expected declarationDropped to be true for a resume with a Declaration section");
  check("table-docx-declaration-text-absent", !resumeToText(data).toLowerCase().includes("hereby declare"), "the dropped Declaration sentence must not appear anywhere in the exported text");

  // Round-2 fix item 1: arrows become ", ", never get stripped like
  // decorative emoji.
  check("table-docx-arrow-to-comma", data.experience[0]?.bullets[0] === "Streamlined the process: export, cleaning, delivery", `got bullet "${data.experience[0]?.bullets[0]}"`);

  // Round-2 fix item 2: "Workflow — ✓ Excel — ✓ SQL — ✓ Power BI" splits
  // into 4 separate skill entries with every ✓ removed, not one entry
  // shaped like "A — ✓ B — ✓ C".
  check("table-docx-skills-checkmark-split", ["Workflow", "Excel", "SQL", "Power BI"].every((s) => data.skills.includes(s)), `expected Workflow/Excel/SQL/Power BI as separate skills, got ${JSON.stringify(data.skills)}`);
  check("table-docx-skills-no-leftover-checkmark", !data.skills.some((s) => /[✓✔☑]/.test(s)), `a skill entry still contains a checkmark character: ${JSON.stringify(data.skills)}`);

  // Round-2 fix item 4: "Certifications — Planned / In Progress" still
  // maps to Certifications, with the suffix kept as its first line.
  check("table-docx-heading-suffix-kept", data.certifications.includes("Planned / In Progress"), `expected the heading's suffix text to survive as a certification line, got ${JSON.stringify(data.certifications)}`);

  // Round-2 fix item 5: a declaration sentence with no heading of its
  // own, leaked right after the Education table, must still be dropped
  // rather than squashed into that education entry's details.
  check("table-docx-education-details-clean", data.education[0]?.details === "67%", `expected education details to hold only the grade ("67%"), not the leaked declaration sentence: "${data.education[0]?.details}"`);
  check("table-docx-leaked-declaration-text-absent", !resumeToText(data).toLowerCase().includes("academic details mentioned above"), "the leaked (headerless) Declaration sentence must not appear anywhere in the exported text");

  // Round-3 review fix (b) + round-4 fix 1: a row with email/phone/
  // location AND globe+languages cells all mixed together (the exact
  // shape reported from a real resume) must put ONLY the known
  // languages in Languages — exactly [Telugu, Hindi, English] — and must
  // NOT touch the already-set real contact fields (set by the earlier,
  // genuine header row) with the literal "email"/"phone"/"City" cell text.
  const languagesSection = data.otherSections.find((s) => s.heading === "Languages");
  check("table-docx-languages-exact", JSON.stringify(languagesSection?.items) === JSON.stringify(["Telugu", "Hindi", "English"]), `expected Languages = [Telugu, Hindi, English] exactly, got ${JSON.stringify(languagesSection)}`);
  check("table-docx-languages-not-unsorted", !data.unsorted.some((u) => ["Telugu", "Hindi", "English"].includes(u)), `a per-cell language leaked into Unsorted: ${JSON.stringify(data.unsorted)}`);
  check("table-docx-contact-unchanged-email", data.email === "fictional.mis@example.com", `email field was corrupted by the mixed languages row, got "${data.email}"`);
  check("table-docx-contact-unchanged-location", data.location === "Pune, India", `location field was corrupted by the mixed languages row, got "${data.location}"`);
  check("table-docx-contact-placeholder-words-not-languages", !["email", "phone", "City"].some((w) => languagesSection?.items.includes(w)), `a contact placeholder word leaked into Languages: ${JSON.stringify(languagesSection)}`);

  // Round-3 review fix (a): "Excel — PSU reports monthly, daily,
  // quarterly, half-yearly and FY" must survive as ONE skill entry —
  // "daily"/"quarterly" must never appear as their own skill, nor inside
  // the synthesized "Core Skills" group.
  check("table-docx-trailing-list-kept-intact", data.skills.includes("Excel: PSU reports monthly, daily, quarterly, half-yearly and FY"), `expected the trailing comma list kept inside one Excel skill line, got ${JSON.stringify(data.skills)}`);
  check("table-docx-no-standalone-daily", !data.skills.includes("daily") && !data.skills.includes("quarterly"), `"daily"/"quarterly" leaked out as standalone skills: ${JSON.stringify(data.skills)}`);

  // Round-4 fix 2: a plain hyphen inside an ordinary token is never
  // treated as a label separator — "INDEX-MATCH" and "end-to-end" must
  // survive exactly, as their own distinct skills.
  check("table-docx-index-match-survives", data.skills.includes("INDEX-MATCH"), `expected "INDEX-MATCH" to survive exactly, got ${JSON.stringify(data.skills)}`);
  check("table-docx-end-to-end-survives", data.skills.includes("end-to-end testing"), `expected "end-to-end testing" to survive exactly, got ${JSON.stringify(data.skills)}`);

  {
    const { groupSkills } = loadModule(join(ROOT, "lib/resume-builder/skillsGrouping.ts"));
    const groups = groupSkills(data.skills);
    const coreSkills = groups.find((g) => g.category === "Core Skills");
    check("table-docx-no-daily-in-core-skills", !(coreSkills?.items.includes("daily") || coreSkills?.items.includes("quarterly")), `"daily"/"quarterly" leaked into Core Skills: ${JSON.stringify(coreSkills)}`);
    check("table-docx-index-match-in-core-skills", coreSkills?.items.includes("INDEX-MATCH"), `expected "INDEX-MATCH" in Core Skills unsplit, got ${JSON.stringify(coreSkills)}`);
    const excelGroup = groups.find((g) => g.category === "Excel");
    check("table-docx-excel-group-has-trailing-list", excelGroup?.items.includes("daily") && excelGroup?.items.includes("quarterly"), `expected "daily"/"quarterly" inside the Excel group (not lost, not elsewhere), got ${JSON.stringify(excelGroup)}`);
  }

  // Round-3 review fix (c): the grade lands in `details`, not mistaken
  // for the institution, and renders on the SAME line as the degree
  // (separated by " | "), with the year right-aligned — no separate
  // italic institution line.
  check("table-docx-education-grade-not-institution", data.education[0]?.institution === "Andhra Pradesh", `expected institution "Andhra Pradesh", the grade must not have been popped into it instead, got ${JSON.stringify(data.education[0])}`);
  check("table-docx-education-grade-in-details", data.education[0]?.details === "67%", `expected the grade "67%" in details, got ${JSON.stringify(data.education[0])}`);
  check("table-docx-education-year", data.education[0]?.year === "2021", `got year "${data.education[0]?.year}"`);

  checkNoDuplicateHeaders("table-docx", data.experience);
  checkDateOrder("table-docx", data.experience);

  const source = "Fictional MIS Candidate Senior MIS Executive Pune India fictional mis example com email phone City Telugu Hindi English Technical Excel SQL Power BI Soft Skills Communication Leadership Teamwork Tools Power Query Tableau Workflow INDEX MATCH VLOOKUP end to end testing Streamlined the process export cleaning delivery Reconciled vendor data monthly across two systems Maintained Excel based MIS dashboards for the sales team Supported month end closing with reconciliation reports Advanced Excel certification in progress Planned Progress Tally Prime Certified PSU reports monthly daily quarterly half yearly and FY BBA Krishna University Andhra Pradesh";
  checkNoWordsLost("table-docx", source, resumeToText(data) + " " + data.unsorted.join(" "));
}

// ───────────────────────── Same bug class, exercised through the plain-paste path ─────────────────────────
// A pasted equivalent of the table-walked text above (what parsePaste.ts
// itself receives, regardless of whether it came from a paste or an
// upload) — this is the fix applied directly to parsePaste.ts's own
// logic (date-range extraction, never duplicating role/company, ✓
// bullet recognition, the new headings), independent of the docx/HTML
// extraction layer.
const TABLE_STYLE_PASTE = `Fictional Accountant Candidate — Mumbai, India
Senior Accountant — fictional.accountant@example.com
📧 email — 📱 phone — 📍 City — 🌐 Kannada — Tamil — Malayalam
Core Competencies
Technical: Tally, SAP, Excel
Soft Skills: Attention to Detail, Communication
Workflow — ✓ Invoicing — ✓ Reconciliation
Excel — PSU reports monthly, daily, quarterly, half-yearly and FY
INDEX-MATCH, VLOOKUP, end-to-end testing
Experience
Senior Accountant — Jan 2022 – Present
✓ Automated the close: collection → review → filing
✓ Reconciled bank statements monthly across three accounts
Accountant — Jun 2019 – Dec 2021
✓ Prepared monthly financial reporting for leadership
✓ Supported year-end audit documentation
Training
✓ GST compliance workshop completed
Certifications — Renewed Annually
✓ Tally Certified Professional
Education
BBA, Krishna University, Andhra Pradesh, 71%, 2018
I hereby declare that the education details above are accurate.
Languages
✓ English
✓ Marathi
Declaration
I hereby declare that the above information is correct to the best of my knowledge.`;

{
  const { data, declarationDropped } = parsePaste(TABLE_STYLE_PASTE);

  check("paste-table-style-name", data.fullName === "Fictional Accountant Candidate", `got fullName "${data.fullName}"`);
  check("paste-table-style-title", data.title === "Senior Accountant", `got title "${data.title}"`);
  check("paste-table-style-location", data.location === "Mumbai, India", `got location "${data.location}"`);
  check("paste-table-style-experience-count", data.experience.length === 2, `expected 2 experience entries, got ${data.experience.length}`);
  check("paste-table-style-duration-0", data.experience[0]?.duration === "Jan 2022 – Present", `got duration "${data.experience[0]?.duration}"`);
  check("paste-table-style-duration-1", data.experience[1]?.duration === "Jun 2019 – Dec 2021", `got duration "${data.experience[1]?.duration}"`);
  check("paste-table-style-training-not-swallowed", data.otherSections.some((s) => s.heading === "Training" && s.items.includes("GST compliance workshop completed")), `Training section missing/wrong: ${JSON.stringify(data.otherSections)}`);
  check("paste-table-style-declaration-dropped", declarationDropped === true, "expected declarationDropped to be true");

  check("paste-table-style-arrow-to-comma", data.experience[0]?.bullets[0] === "Automated the close: collection, review, filing", `got bullet "${data.experience[0]?.bullets[0]}"`);
  check("paste-table-style-skills-checkmark-split", ["Workflow", "Invoicing", "Reconciliation"].every((s) => data.skills.includes(s)), `expected Workflow/Invoicing/Reconciliation as separate skills, got ${JSON.stringify(data.skills)}`);
  check("paste-table-style-skills-no-leftover-checkmark", !data.skills.some((s) => /[✓✔☑]/.test(s)), `a skill entry still contains a checkmark character: ${JSON.stringify(data.skills)}`);
  check("paste-table-style-heading-suffix-kept", data.certifications.includes("Renewed Annually"), `expected the heading's suffix text to survive as a certification line, got ${JSON.stringify(data.certifications)}`);
  check("paste-table-style-leaked-declaration-text-absent", !resumeToText(data).toLowerCase().includes("education details above"), "the leaked (headerless) Declaration sentence must not appear anywhere in the exported text");

  // Round-3 review fix (b) + round-4 fix 1: a dash-joined row mixing
  // email/phone/location cells with globe+languages cells (the exact
  // shape reported from a real resume) must put ONLY the known
  // languages in Languages, never the contact placeholder words, and
  // must not corrupt the real contact fields already set above.
  const languagesSection = data.otherSections.find((s) => s.heading === "Languages");
  check("paste-table-style-globe-dash-languages", JSON.stringify(languagesSection?.items.slice(0, 3)) === JSON.stringify(["Kannada", "Tamil", "Malayalam"]), `expected Kannada/Tamil/Malayalam from the dash-joined globe line, got ${JSON.stringify(languagesSection)}`);
  check("paste-table-style-languages-heading-merged", languagesSection?.items.includes("English") && languagesSection?.items.includes("Marathi"), `expected the heading-based English/Marathi merged into the same Languages section, got ${JSON.stringify(languagesSection)}`);
  check("paste-table-style-globe-languages-not-unsorted", !data.unsorted.some((u) => ["Kannada", "Tamil", "Malayalam"].includes(u)), `globe-icon languages leaked into Unsorted: ${JSON.stringify(data.unsorted)}`);
  check("paste-table-style-contact-unchanged-email", data.email === "fictional.accountant@example.com", `email field was corrupted by the mixed languages row, got "${data.email}"`);
  check("paste-table-style-contact-placeholder-words-not-languages", !["email", "phone", "City"].some((w) => languagesSection?.items.includes(w)), `a contact placeholder word leaked into Languages: ${JSON.stringify(languagesSection)}`);

  // Round-3 review fix (a): the trailing comma list stays inside the
  // Excel skill line — "daily"/"quarterly" must never stand alone.
  check("paste-table-style-trailing-list-kept-intact", data.skills.includes("Excel: PSU reports monthly, daily, quarterly, half-yearly and FY"), `expected the trailing comma list kept inside one Excel skill line, got ${JSON.stringify(data.skills)}`);
  check("paste-table-style-no-standalone-daily", !data.skills.includes("daily") && !data.skills.includes("quarterly"), `"daily"/"quarterly" leaked out as standalone skills: ${JSON.stringify(data.skills)}`);

  // Round-4 fix 2: a plain hyphen inside an ordinary token is never a
  // label separator — "INDEX-MATCH"/"end-to-end" survive exactly.
  check("paste-table-style-index-match-survives", data.skills.includes("INDEX-MATCH"), `expected "INDEX-MATCH" to survive exactly, got ${JSON.stringify(data.skills)}`);
  check("paste-table-style-end-to-end-survives", data.skills.includes("end-to-end testing"), `expected "end-to-end testing" to survive exactly, got ${JSON.stringify(data.skills)}`);

  // Round-3 review fix (c): the grade lands in `details`, not mistaken
  // for the institution.
  check("paste-table-style-education-grade-not-institution", data.education[0]?.institution === "Andhra Pradesh", `expected institution "Andhra Pradesh", got ${JSON.stringify(data.education[0])}`);
  check("paste-table-style-education-grade-in-details", data.education[0]?.details === "71%", `expected grade "71%" in details, got ${JSON.stringify(data.education[0])}`);

  checkNoDuplicateHeaders("paste-table-style", data.experience);
  checkDateOrder("paste-table-style", data.experience);

  const source = "Fictional Accountant Candidate Senior Accountant Mumbai India fictional accountant example com email phone City Kannada Tamil Malayalam Technical Tally SAP Excel Soft Skills Attention Detail Communication Workflow Invoicing Reconciliation INDEX MATCH VLOOKUP end to end testing PSU reports monthly daily quarterly half yearly and FY Automated the close collection review filing Reconciled bank statements monthly across three accounts Prepared monthly financial reporting for leadership Supported year end audit documentation GST compliance workshop completed Renewed Annually Tally Certified Professional BBA Krishna University Andhra Pradesh English Marathi";
  checkNoWordsLost("paste-table-style", source, resumeToText(data) + " " + data.unsorted.join(" "));
}

// ───────────────────────── DOCX export snapshot check (resume builder round 3) ─────────────────────────
// Verifies the v2 templates' shared style actually lands in the real
// generated file: Calibri/Arial only (no serif font slipped back in),
// bullets never bold, and a job/project title's date sitting on a real
// right tab stop (not two separate paragraphs, not plain spaces).
{
  const { buildResumeDocxBlob } = loadModule(join(ROOT, "lib/resume-builder/exportDocx.ts"), "browser");
  const tableDocxFile = makeFile("table-resume.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  const uploadResult = await parseUploadedResume(tableDocxFile);
  const { data } = parsePaste(uploadResult.text ?? "");

  const blob = await buildResumeDocxBlob(data, "experienced");
  const arrayBuffer = await blob.arrayBuffer();
  const mammoth = require("mammoth");
  const { value: html } = await mammoth.convertToHtml({ buffer: Buffer.from(arrayBuffer) });

  const JSZip = require("jszip");
  const zip = await JSZip.loadAsync(Buffer.from(arrayBuffer));
  const documentXml = await zip.file("word/document.xml").async("string");

  const fontsUsed = new Set([...documentXml.matchAll(/w:ascii="([^"]+)"/g)].map((m) => m[1]));
  check("docx-fonts-only-calibri-arial", [...fontsUsed].every((f) => f === "Calibri" || f === "Arial"), `expected only Calibri/Arial, found: ${JSON.stringify([...fontsUsed])}`);
  check("docx-no-serif-font", ![...fontsUsed].some((f) => /times|georgia|serif|garamond/i.test(f)), `a serif font slipped into the export: ${JSON.stringify([...fontsUsed])}`);
  check("docx-has-tab-stops", documentXml.includes("w:tabs"), "expected a right tab stop (w:tabs) defined for job/project/education header lines");

  for (const bullet of data.experience.flatMap((e) => e.bullets)) {
    const escaped = bullet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const boldBulletRe = new RegExp(`<strong>[^<]*${escaped}`, "i");
    check(`docx-export-bullet-not-bold-${bullet.slice(0, 20)}`, !boldBulletRe.test(html), `bullet "${bullet}" appears bold in the DOCX export`);
    check(`docx-export-bullet-present-${bullet.slice(0, 20)}`, html.includes(bullet), `bullet "${bullet}" missing from the DOCX export`);
  }

  // Job title bold on the left, date right-aligned via the tab character
  // mammoth's own round-trip preserves literally — and the date itself
  // must NOT be bold, since only the title is.
  for (const e of data.experience) {
    const titleEscaped = e.role.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const dateEscaped = e.duration.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    check(`docx-export-job-title-bold-${e.id}`, new RegExp(`<strong>${titleEscaped}</strong>`, "i").test(html), `job title "${e.role}" should be bold in the DOCX export`);
    check(`docx-export-job-date-right-tab-${e.id}`, new RegExp(`<strong>${titleEscaped}</strong>\\t${dateEscaped}`, "i").test(html), `expected "${e.role}" and "${e.duration}" on one tab-separated line, got: ${html}`);
    check(`docx-export-job-date-not-bold-${e.id}`, !new RegExp(`<strong>[^<]*${dateEscaped}`, "i").test(html), `date "${e.duration}" must not be bold in the DOCX export`);
  }

  // Resume builder round 3, Part A: skills render as "Category: item,
  // item, item" lines (grouped, via skillsGrouping.ts), never the old
  // one-<li>-per-raw-array-entry shape and never one comma-joined blob
  // of the whole array.
  const { groupSkills: groupSkillsForTest, formatSkillGroupLines } = loadModule(join(ROOT, "lib/resume-builder/skillsGrouping.ts"));
  const expectedSkillLines = formatSkillGroupLines(groupSkillsForTest(data.skills));
  for (const line of expectedSkillLines) {
    check(`docx-export-skill-group-line-${line.slice(0, 20)}`, html.includes(line), `expected grouped skill line "${line}" in the DOCX export`);
  }
  check("docx-export-skills-not-comma-joined-raw-array", !html.includes(data.skills.join(", ")), "skills must never appear as the raw, un-grouped array comma-joined into one paragraph");

  // Round-3 review fix (c): degree, institution, and grade all on ONE
  // line separated by " | ", with the year on a real right tab stop —
  // no separate italic institution paragraph.
  const edu = data.education[0];
  const expectedEduLeft = `${edu.degree}, ${edu.institution} | ${edu.details}`;
  check("docx-export-education-one-line", new RegExp(`${expectedEduLeft.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\t${edu.year}`).test(html), `expected education on one tab-separated line "${expectedEduLeft}\\t${edu.year}", got: ${html}`);
  check("docx-export-education-no-separate-italic-line", !new RegExp(`<em>${edu.institution}</em>`).test(html), `institution must not render as a separate italic line, got: ${html}`);
}

// ───────────────────────── Skills grouping (resume builder round 3, Part A) ─────────────────────────
{
  const { groupSkills, formatSkillGroupLines } = loadModule(join(ROOT, "lib/resume-builder/skillsGrouping.ts"));

  const groups = groupSkills([
    "Technical — Excel · SQL · Power BI",
    "Soft Skills: Communication, Leadership",
    "Leadership", // bare standalone item
    "Excel", // duplicate of an item already under "Technical", different case/source
    "technical — Tableau · Power Automate", // same label, different case — must merge into the SAME group, not a new one
  ]);

  check("skills-group-count", groups.length === 3, `expected 3 groups (Technical, Soft Skills, Core Skills), got ${groups.length}: ${JSON.stringify(groups)}`);
  const technical = groups.find((g) => g.category.toLowerCase() === "technical");
  check("skills-group-technical-merged", technical && technical.items.includes("Tableau"), `expected the second "technical" line to merge into the same group, got ${JSON.stringify(technical)}`);
  check("skills-group-technical-deduped", technical && technical.items.filter((i) => i.toLowerCase() === "excel").length === 1, `expected "Excel" de-duplicated within the Technical group, got ${JSON.stringify(technical)}`);
  const coreSkills = groups.find((g) => g.category === "Core Skills");
  check("skills-group-core-skills-exists", !!coreSkills, `expected a synthesized "Core Skills" group for the standalone "Leadership" item, got ${JSON.stringify(groups)}`);
  check("skills-group-core-skills-has-leadership", coreSkills?.items.includes("Leadership"), `expected "Leadership" in Core Skills, got ${JSON.stringify(coreSkills)}`);

  const lines = formatSkillGroupLines(groups);
  check("skills-group-line-format", lines.every((l) => /^[^:]+: .+$/.test(l)), `expected every line shaped "Category: item, item", got ${JSON.stringify(lines)}`);

  // Round-4 fix 2: a plain hyphen (not an em-dash) inside an ordinary
  // token is never a label separator, regardless of label word count —
  // "INDEX-MATCH" and "Full-Stack Developer" both survive exactly,
  // landing in Core Skills, not split into a bogus label/items pair.
  const hyphenGroups = groupSkills(["INDEX-MATCH", "Full-Stack Developer", "end-to-end testing"]);
  const hyphenCore = hyphenGroups.find((g) => g.category === "Core Skills");
  check("skills-group-hyphen-not-separator", ["INDEX-MATCH", "Full-Stack Developer", "end-to-end testing"].every((s) => hyphenCore?.items.includes(s)), `a plain hyphen was misread as a label separator, got ${JSON.stringify(hyphenGroups)}`);

  // Separators (·, comma, semicolon) all normalize to ", " once inside a category.
  const mixedSepGroups = groupSkills(["Tools — Excel · SQL; Power BI, Tableau"]);
  check("skills-group-mixed-separators-normalized", JSON.stringify(mixedSepGroups[0]?.items) === JSON.stringify(["Excel", "SQL", "Power BI", "Tableau"]), `expected ·/;/, all split uniformly, got ${JSON.stringify(mixedSepGroups)}`);
  check("skills-group-mixed-separators-display", formatSkillGroupLines(mixedSepGroups)[0] === "Tools: Excel, SQL, Power BI, Tableau", `expected a single ", "-joined line, got ${JSON.stringify(formatSkillGroupLines(mixedSepGroups))}`);
}

// ───────────────────────── No Unsorted duplication after 3 re-uploads/re-pastes (resume builder round 3, Part B) ─────────────────────────
// Simulates exactly what ResumeBuilderClient.tsx's applyParsedText() does
// on each re-import: REPLACE the previous ResumeData wholesale with the
// fresh parsePaste() result, then de-duplicate `unsorted` — never merge
// the new unsorted lines on top of the old ones. Re-parsing the exact
// same source 3 times in a row must leave `unsorted` exactly as long as
// a single pass would, not 3x longer.
{
  const REUPLOAD_TEXT = `Random stray note one
Another stray note two
Skills
Excel, SQL`;

  let simulated = null;
  for (let i = 0; i < 3; i++) {
    const result = parsePaste(REUPLOAD_TEXT);
    const unsorted = [...new Set(result.data.unsorted)];
    simulated = { ...result.data, unsorted };
  }

  const singlePass = parsePaste(REUPLOAD_TEXT);
  const expectedUnsortedCount = new Set(singlePass.data.unsorted).size;

  check("reupload-no-accumulation", simulated.unsorted.length === expectedUnsortedCount, `expected ${expectedUnsortedCount} unsorted line(s) after 3 re-imports of the same text, got ${simulated.unsorted.length}: ${JSON.stringify(simulated.unsorted)}`);
  check("reupload-no-duplicates", new Set(simulated.unsorted).size === simulated.unsorted.length, `unsorted contains duplicate lines after 3 re-imports: ${JSON.stringify(simulated.unsorted)}`);
  check("reupload-skills-not-accumulated", simulated.skills.length === singlePass.data.skills.length, `expected skills to also come from a wholesale replace, not accumulate across re-imports, got ${JSON.stringify(simulated.skills)}`);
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
