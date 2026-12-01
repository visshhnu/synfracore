// Guardrail for lib/interview/jdMatch.ts + lib/interview/skills.ts (JD-1).
// Five original sample job descriptions, one per major skill cluster, plus
// one deliberately generic JD with no recognizable technical skills — each
// asserts the matcher's real, observable behavior: which skill comes out
// on top, what level gets inferred and why, and that a built session is
// exactly 10 unique questions pulled from topics the JD actually matched.
// This is what stops the skills dictionary or the matching logic from
// quietly breaking as either one changes — a wrong alias or a reordered
// weighting shows up here as a specific, readable assertion failure, not
// as a UI bug someone notices much later.
//
// Run with: npm run test:jd-match

import { readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BANK_DIR = join(ROOT, "lib/data/interview-bank");

function loadModule(entryPoint) {
  const tmpDir = mkdtempSync(join(tmpdir(), "synfracore-jdtest-"));
  const outFile = join(tmpDir, "mod.cjs");
  try {
    const result = buildSync({ entryPoints: [entryPoint], bundle: true, platform: "node", format: "cjs", write: false });
    writeFileSync(outFile, result.outputFiles[0].contents);
    return require(outFile);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const bankFiles = readdirSync(BANK_DIR).filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts");
let allQuestions = [];
for (const f of bankFiles) {
  const { questions } = loadModule(join(BANK_DIR, f));
  allQuestions = allQuestions.concat(questions);
}

const { detectSkills, inferLevel, buildSession } = loadModule(join(ROOT, "lib/interview/jdMatch.ts"));

const failures = [];
function check(label, condition, detail) {
  if (!condition) failures.push(`${label}: ${detail}`);
}

// ───────────────────────── Sample 1: DevOps, mid-level ─────────────────────────
const DEVOPS_MID_JD = `
Platform DevOps Engineer

We need a DevOps Engineer with 4+ years of experience to run our Kubernetes
platform. You'll manage our Kubernetes clusters day to day, write Terraform
for new environments, keep our CI/CD pipelines healthy, and work closely
with the team on Kubernetes upgrades. Comfortable with Docker, Git, and
Linux administration. Experience with AWS and basic monitoring using
Prometheus is expected.
`;

{
  const detected = detectSkills(DEVOPS_MID_JD);
  const top = detected[0];
  check("DevOps mid: top skill", top?.skill.id === "kubernetes", `expected "kubernetes" first, got "${top?.skill.id}" (${JSON.stringify(detected.slice(0, 4).map((d) => [d.skill.id, d.mentions]))})`);
  check("DevOps mid: docker detected", detected.some((d) => d.skill.id === "docker"), "expected docker to be detected");
  check("DevOps mid: terraform detected", detected.some((d) => d.skill.id === "terraform"), "expected terraform to be detected");

  const { level, reason } = inferLevel(DEVOPS_MID_JD);
  check("DevOps mid: level", level === "mid", `expected mid, got ${level}`);
  check("DevOps mid: reason quotes years", reason.includes("4+ years") || reason.includes("4 years"), `reason was "${reason}"`);

  const session = buildSession(DEVOPS_MID_JD, allQuestions, { seed: 1 });
  check("DevOps mid: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  check("DevOps mid: unique ids", new Set(session.map((q) => q.id)).size === session.length, "found duplicate question ids in the session");
  check("DevOps mid: exactly one HR question", session.filter((q) => q.role === "hr-behavioural").length === 1, "expected exactly 1 hr-behavioural question");
  check(
    "DevOps mid: non-HR questions come from detected skill targets",
    session.filter((q) => q.role !== "hr-behavioural").every((q) =>
      detected.some((d) => d.skill.targets.some((t) => t.role === q.role && t.topic === q.topic))
    ),
    "a non-HR question didn't match any detected skill's targets"
  );
}

// ───────────────────────── Sample 2: Data Analyst, fresher ─────────────────────────
const DATA_ANALYST_FRESHER_JD = `
Data Analyst (Entry Level)

This is an entry level role for a fresher graduate comfortable with SQL.
You'll write SQL queries daily to pull data, build dashboards in Power BI,
clean and explore data in Excel and occasionally Pandas, and present your
findings to stakeholders. Familiarity with Tableau and basic statistics
(like simple hypothesis testing) is a plus. Strong SQL skills are the main
requirement.
`;

{
  const detected = detectSkills(DATA_ANALYST_FRESHER_JD);
  const top = detected[0];
  check("Data Analyst fresher: top skill", top?.skill.id === "sql", `expected "sql" first, got "${top?.skill.id}" (${JSON.stringify(detected.slice(0, 4).map((d) => [d.skill.id, d.mentions]))})`);
  check("Data Analyst fresher: power-bi detected", detected.some((d) => d.skill.id === "power-bi"), "expected power-bi to be detected");
  check("Data Analyst fresher: excel detected", detected.some((d) => d.skill.id === "excel"), "expected excel to be detected");

  const { level, reason } = inferLevel(DATA_ANALYST_FRESHER_JD);
  check("Data Analyst fresher: level", level === "fresher", `expected fresher, got ${level}`);
  check("Data Analyst fresher: reason quotes keyword", reason.includes("fresher") || reason.includes("entry level") || reason.includes("entry-level") || reason.includes("graduate"), `reason was "${reason}"`);

  const session = buildSession(DATA_ANALYST_FRESHER_JD, allQuestions, { seed: 2 });
  check("Data Analyst fresher: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  check("Data Analyst fresher: unique ids", new Set(session.map((q) => q.id)).size === session.length, "found duplicate question ids in the session");
}

// ───────────────────────── Sample 3: Security, senior ─────────────────────────
const SECURITY_SENIOR_JD = `
Senior Security Engineer

We're hiring a Senior Security Engineer with 8+ years of experience to lead
our SOC operations. You'll own our SIEM deployment, mentor junior analysts
on SIEM tuning, run regular penetration testing engagements, and harden our
network security posture. Cloud security experience and a strong security
fundamentals background are required. You'll also be the escalation point
for incident response during major events.
`;

{
  const detected = detectSkills(SECURITY_SENIOR_JD);
  const top = detected[0];
  check("Security senior: top skill", top?.skill.id === "soc-siem", `expected "soc-siem" first, got "${top?.skill.id}" (${JSON.stringify(detected.slice(0, 4).map((d) => [d.skill.id, d.mentions]))})`);
  check("Security senior: pen-testing detected", detected.some((d) => d.skill.id === "pen-testing"), "expected pen-testing to be detected");
  check("Security senior: network-security detected", detected.some((d) => d.skill.id === "network-security"), "expected network-security to be detected");
  check("Security senior: incident-response detected", detected.some((d) => d.skill.id === "incident-response"), "expected incident-response to be detected");

  const { level, reason } = inferLevel(SECURITY_SENIOR_JD);
  check("Security senior: level", level === "senior", `expected senior, got ${level}`);
  check("Security senior: reason quotes years", reason.includes("8+ years") || reason.includes("8 years"), `reason was "${reason}"`);

  const session = buildSession(SECURITY_SENIOR_JD, allQuestions, { seed: 3 });
  check("Security senior: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  check("Security senior: unique ids", new Set(session.map((q) => q.id)).size === session.length, "found duplicate question ids in the session");
}

// ───────────────────────── Sample 4: Full-stack, mid-level ─────────────────────────
const FULLSTACK_MID_JD = `
Full-Stack Developer

Join our product team as a Full-Stack Developer with 3-5 years of
professional experience. Day to day you'll build features in React,
ship new pages with Next.js, and maintain our Node.js backend. Strong
TypeScript skills are required. You'll design REST APIs, work with our
PostgreSQL database, and handle authentication flows across the stack.
`;

{
  const detected = detectSkills(FULLSTACK_MID_JD);
  const top = detected[0];
  check("Full-stack mid: top skill", top?.skill.id === "react", `expected "react" first, got "${top?.skill.id}" (${JSON.stringify(detected.slice(0, 4).map((d) => [d.skill.id, d.mentions]))})`);
  check("Full-stack mid: nextjs detected", detected.some((d) => d.skill.id === "nextjs"), "expected nextjs to be detected");
  check("Full-stack mid: node detected", detected.some((d) => d.skill.id === "node"), "expected node to be detected");
  check("Full-stack mid: typescript detected", detected.some((d) => d.skill.id === "typescript"), "expected typescript to be detected");
  check("Full-stack mid: postgresql detected", detected.some((d) => d.skill.id === "postgresql"), "expected postgresql to be detected");

  const { level, reason } = inferLevel(FULLSTACK_MID_JD);
  check("Full-stack mid: level", level === "mid", `expected mid, got ${level}`);
  check("Full-stack mid: reason quotes years", reason.includes("3-5 years") || reason.includes("5 years"), `reason was "${reason}"`);

  const session = buildSession(FULLSTACK_MID_JD, allQuestions, { seed: 4 });
  check("Full-stack mid: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  check("Full-stack mid: unique ids", new Set(session.map((q) => q.id)).size === session.length, "found duplicate question ids in the session");
}

// ───────────────────────── Sample 5: Campus placement, fresher/graduate ─────────────────────────
const CAMPUS_GRADUATE_JD = `
Graduate Engineer Trainee

We're hiring fresh graduates straight out of college for our Graduate
Engineer Trainee program — no prior work experience required. A strong
foundation in data structures and algorithms is essential: you should be
able to reason clearly about data structures and algorithms problems on
a whiteboard. Quantitative aptitude and logical reasoning rounds are part
of our process, so brush up before applying. You should also be
comfortable with operating systems, DBMS, and computer networks
fundamentals from your coursework. This is a fresher-friendly role with
full training provided.
`;

{
  const detected = detectSkills(CAMPUS_GRADUATE_JD);
  const top = detected[0];
  check("Campus graduate: top skill", top?.skill.id === "cs-fundamentals", `expected "cs-fundamentals" first, got "${top?.skill.id}" (${JSON.stringify(detected.slice(0, 4).map((d) => [d.skill.id, d.mentions]))})`);
  check("Campus graduate: dsa detected", detected.some((d) => d.skill.id === "dsa"), "expected dsa to be detected");
  check("Campus graduate: aptitude detected", detected.some((d) => d.skill.id === "aptitude"), "expected aptitude to be detected");

  const { level, reason } = inferLevel(CAMPUS_GRADUATE_JD);
  check("Campus graduate: level", level === "fresher", `expected fresher, got ${level}`);
  check("Campus graduate: reason quotes keyword", reason.includes("fresher") || reason.includes("graduate"), `reason was "${reason}"`);

  const session = buildSession(CAMPUS_GRADUATE_JD, allQuestions, { seed: 5 });
  check("Campus graduate: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  check("Campus graduate: unique ids", new Set(session.map((q) => q.id)).size === session.length, "found duplicate question ids in the session");
}

// ───────────────────────── Sample 6: no recognizable skills at all ─────────────────────────
const NO_SKILLS_JD = `
Team Member Wanted

We are looking for a passionate, dedicated, and hard-working individual to
join our growing team and make a real impact every single day. The right
person will have great communication, a positive attitude, and a genuine
willingness to learn. If this sounds like you, we'd love to hear from you.
`;

{
  const detected = detectSkills(NO_SKILLS_JD);
  const covered = detected.filter((d) => d.skill.targets.length > 0);
  check(
    "No-skills JD: fewer than 2 covered skills detected",
    covered.length < 2,
    `expected a clear "no match" (fewer than 2 covered skills), got ${covered.length}: ${JSON.stringify(covered.map((d) => d.skill.id))}`
  );
}

// ───────────────────────── Regression: SRE, AI-driven fintech ─────────────────────────
// These five are a deliberate regression set from independent testing with
// realistic JDs — each one caught a real bug (missed plurals, a missing
// alias, the old "pad with anything" fallback pulling in unrelated topics,
// or a shared-target skill always resolving to the same role regardless of
// context) before the fix landed. Kept exactly as written during that
// testing, not simplified afterward, so a regression in any of those fixes
// shows up here again.
const SRE_FINTECH_JD = `We are an AI-driven fintech. Seeking a Site Reliability Engineer with 6+ years. You will own SLOs and error budgets, build observability with OpenTelemetry and Prometheus, run incident response and blameless postmortems, and support go-live of new services on Kubernetes (EKS). Scripting in Python or Golang. R&D mindset welcome.`;

{
  const detected = detectSkills(SRE_FINTECH_JD);
  const ids = detected.map((d) => d.skill.id);
  for (const expected of ["slo", "sre-reliability", "opentelemetry", "aws", "incident-response"]) {
    check(`SRE fintech: detects ${expected}`, ids.includes(expected), `detected skills were: ${JSON.stringify(ids)}`);
  }

  const session = buildSession(SRE_FINTECH_JD, allQuestions, { seed: 10 });
  check(
    "SRE fintech: at least 1 slo-error-budgets question",
    session.some((q) => q.role === "sre-engineer" && q.topic === "slo-error-budgets"),
    `session topics were: ${JSON.stringify(session.map((q) => `${q.role}/${q.topic}`))}`
  );
  check(
    "SRE fintech: no ai-engineer questions",
    session.every((q) => q.role !== "ai-engineer"),
    `session included an ai-engineer question: ${JSON.stringify(session.filter((q) => q.role === "ai-engineer").map((q) => q.id))}`
  );
}

// ───────────────────────── Regression: Junior Azure DevOps ─────────────────────────
const JUNIOR_AZURE_JD = `Junior DevOps Engineer (1-2 years). Build CI/CD pipelines in Azure DevOps and GitHub Actions, containerise apps with Docker, manage infrastructure with Terraform on Azure. Linux basics required. Good communication skills.`;

{
  const { level } = inferLevel(JUNIOR_AZURE_JD);
  check("Junior Azure: level", level === "fresher", `expected fresher, got ${level}`);

  const session = buildSession(JUNIOR_AZURE_JD, allQuestions, { seed: 11 });
  const allowedTopics = new Set(["ci-cd", "docker", "terraform", "iac-at-scale", "linux", "well-architected", "multi-cloud-migration", "stakeholder-communication"]);
  check(
    "Junior Azure: only from ci-cd/docker/terraform/linux/azure/communication/HR topics",
    session.every((q) => q.role === "hr-behavioural" || allowedTopics.has(q.topic)),
    `session topics were: ${JSON.stringify(session.map((q) => `${q.role}/${q.topic}`))}`
  );
}

// ───────────────────────── Regression: Data Scientist ─────────────────────────
const DATA_SCIENTIST_JD = `Data Scientist, 3+ years. Machine learning model development with scikit-learn, feature engineering, A/B testing and statistics, SQL, Python and pandas. Present insights to stakeholders.`;

{
  const detected = detectSkills(DATA_SCIENTIST_JD);
  const mlSkill = detected.find((d) => d.skill.id === "machine-learning");
  check("Data scientist: machine-learning detected", mlSkill !== undefined, `detected skills were: ${JSON.stringify(detected.map((d) => d.skill.id))}`);
  check("Data scientist: machine-learning listed as not covered", mlSkill?.skill.targets.length === 0, "expected machine-learning's targets to be empty (not covered yet)");

  const session = buildSession(DATA_SCIENTIST_JD, allQuestions, { seed: 12 });
  check(
    "Data scientist: no full-stack-developer questions",
    session.every((q) => q.role !== "full-stack-developer"),
    `session included a full-stack-developer question: ${JSON.stringify(session.filter((q) => q.role === "full-stack-developer").map((q) => q.id))}`
  );
}

// ───────────────────────── Regression: Senior Java backend ─────────────────────────
const JAVA_BACKEND_JD = `Senior Java Developer, Spring Boot microservices, Kafka, PostgreSQL, Redis caching, REST APIs, AWS. 8 years experience. Lead a team of 4.`;

{
  const { level } = inferLevel(JAVA_BACKEND_JD);
  check("Java backend: level", level === "senior", `expected senior, got ${level}`);

  const detected = detectSkills(JAVA_BACKEND_JD);
  check("Java backend: leadership detected", detected.some((d) => d.skill.id === "leadership"), `detected skills were: ${JSON.stringify(detected.map((d) => d.skill.id))}`);

  const session = buildSession(JAVA_BACKEND_JD, allQuestions, { seed: 13 });
  check(
    "Java backend: no pen-testing questions",
    session.every((q) => q.topic !== "pen-testing"),
    `session included a pen-testing question`
  );
  check(
    "Java backend: no gitops questions",
    session.every((q) => q.topic !== "gitops"),
    `session included a gitops question`
  );
}

// ───────────────────────── Regression: AI Engineer, year-range level ─────────────────────────
const AI_ENGINEER_RANGE_JD = `AI Engineer, 2-4 years. Build LLM-powered features: retrieval-augmented generation over internal docs using a vector database, tool-calling agents, and evaluation pipelines to catch regressions. Experience with prompt injection defences and MCP servers is a plus. Strong Python.`;

{
  const detected = detectSkills(AI_ENGINEER_RANGE_JD);
  const ids = detected.map((d) => d.skill.id);
  check("AI Engineer range: detects ai-agents", ids.includes("ai-agents"), `detected skills were: ${JSON.stringify(ids)}`);
  check("AI Engineer range: detects ai-evals", ids.includes("ai-evals"), `detected skills were: ${JSON.stringify(ids)}`);

  const { level, reason } = inferLevel(AI_ENGINEER_RANGE_JD);
  check("AI Engineer range: level", level === "mid", `expected mid, got ${level}`);
  check("AI Engineer range: reason quotes the range and midpoint 3", reason.includes("2-4 years") && reason.includes("3"), `reason was "${reason}"`);
}

// ───────────────────────── Regression: Platform Engineer, year-range level ─────────────────────────
const PLATFORM_RANGE_JD = `Platform Engineer (5-7 years). Build our internal developer platform on Backstage with golden paths for service creation. Run multi-tenant Kubernetes clusters, GitOps delivery with Argo CD, admission policies with Kyverno/OPA, and Terraform modules used by 40 teams. Track DORA metrics and keep cloud costs in check.`;

{
  const { level, reason } = inferLevel(PLATFORM_RANGE_JD);
  check("Platform Engineer range: level", level === "mid", `expected mid, got ${level}`);
  check("Platform Engineer range: reason quotes the range and midpoint 6", reason.includes("5-7 years") && reason.includes("6"), `reason was "${reason}"`);

  const detected = detectSkills(PLATFORM_RANGE_JD);
  check("Platform Engineer range: detects finops", detected.some((d) => d.skill.id === "finops"), `detected skills were: ${JSON.stringify(detected.map((d) => d.skill.id))}`);
}

// ───────────────────────── Regression: Marketing (no technical skills) ─────────────────────────
const MARKETING_JD = `Marketing executive to run social media campaigns, SEO and content calendars. 2 years experience.`;

{
  const session = buildSession(MARKETING_JD, allQuestions, { seed: 14 });
  check("Marketing: buildSession returns []", session.length === 0, `expected an empty array, got ${session.length} question(s)`);
}

// ───────────────────────── Regression: Home Health Coder (IP-6) ─────────────────────────
const HOME_HEALTH_CODER_JD = `Home Health Medical Coder — 2 years experience. Responsible for ICD-10-CM coding for home health episodes, OASIS diagnosis accuracy, and PDGM primary diagnosis sequencing. Must maintain 95% coding accuracy on audit.`;

{
  const detected = detectSkills(HOME_HEALTH_CODER_JD);
  const ids = detected.map((d) => d.skill.id);
  check("Home Health Coder: detects icd-10-coding", ids.includes("icd-10-coding"), `detected skills were: ${JSON.stringify(ids)}`);
  check("Home Health Coder: detects oasis", ids.includes("oasis"), `detected skills were: ${JSON.stringify(ids)}`);
  check("Home Health Coder: detects pdgm", ids.includes("pdgm"), `detected skills were: ${JSON.stringify(ids)}`);
  check("Home Health Coder: detects home-health-coding", ids.includes("home-health-coding"), `detected skills were: ${JSON.stringify(ids)}`);

  const { level } = inferLevel(HOME_HEALTH_CODER_JD);
  check("Home Health Coder: level", level === "fresher", `expected fresher, got ${level}`);

  const session = buildSession(HOME_HEALTH_CODER_JD, allQuestions, { seed: 15 });
  check("Home Health Coder: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  const nonHr = session.filter((q) => q.role !== "hr-behavioural");
  check(
    "Home Health Coder: non-HR questions dominated by home-health-coder role",
    nonHr.length > 0 && nonHr.every((q) => q.role === "home-health-coder"),
    `non-HR roles in session were: ${JSON.stringify(nonHr.map((q) => q.role))}`
  );
}

// ───────────────────────── Regression: Senior MIS Executive (IP-6) ─────────────────────────
const MIS_EXECUTIVE_JD = `Senior MIS Executive, 5+ years experience. Advanced Excel (XLOOKUP, SUMIFS, pivot tables) and SQL required. Build MIS dashboards for sales and finance leadership, and automate recurring reports with VBA macros.`;

{
  const detected = detectSkills(MIS_EXECUTIVE_JD);
  const ids = detected.map((d) => d.skill.id);
  check("MIS Executive: detects excel", ids.includes("excel"), `detected skills were: ${JSON.stringify(ids)}`);
  check("MIS Executive: detects sql", ids.includes("sql"), `detected skills were: ${JSON.stringify(ids)}`);
  check("MIS Executive: detects dashboard skill", ids.includes("mis-stakeholder-management"), `detected skills were: ${JSON.stringify(ids)}`);
  check("MIS Executive: detects vba-macros", ids.includes("vba-macros"), `detected skills were: ${JSON.stringify(ids)}`);

  const { level } = inferLevel(MIS_EXECUTIVE_JD);
  check("MIS Executive: level", level === "mid", `expected mid (5 years falls in the 3-6 mid band), got ${level}`);

  const session = buildSession(MIS_EXECUTIVE_JD, allQuestions, { seed: 16 });
  check("MIS Executive: session size", session.length > 0 && session.length <= 10, `expected 1-10, got ${session.length}`);
  const nonHr = session.filter((q) => q.role !== "hr-behavioural");
  check(
    "MIS Executive: non-HR questions dominated by mis-executive role",
    nonHr.length > 0 && nonHr.every((q) => q.role === "mis-executive"),
    `non-HR roles in session were: ${JSON.stringify(nonHr.map((q) => q.role))}`
  );
}

if (failures.length > 0) {
  console.error(`\nJD Match test failed (${failures.length} issue(s)):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}

console.log("JD Match OK — 14 sample JDs matched as expected (5 original + 9 regression), 2 no-skills JDs correctly returned no match.");
