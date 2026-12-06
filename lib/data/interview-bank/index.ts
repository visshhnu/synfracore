import type { InterviewQuestion, Level } from "./types";
import { questions as devopsEngineerQuestions } from "./devops-engineer";
import { questions as sreEngineerQuestions } from "./sre-engineer";
import { questions as platformEngineerQuestions } from "./platform-engineer";
import { questions as cloudArchitectQuestions } from "./cloud-architect";
import { questions as aiEngineerQuestions } from "./ai-engineer";
import { questions as fullStackDeveloperQuestions } from "./full-stack-developer";
import { questions as dataAnalystQuestions } from "./data-analyst";
import { questions as dataEngineerQuestions } from "./data-engineer";
import { questions as securityEngineerQuestions } from "./security-engineer";
import { questions as databaseEngineerQuestions } from "./database-engineer";
import { questions as hrBehaviouralQuestions } from "./hr-behavioural";
import { questions as campusPlacementQuestions } from "./campus-placement";
import { questions as homeHealthCoderQuestions } from "./home-health-coder";
import { questions as misExecutiveQuestions } from "./mis-executive";
import { questions as communicationTestQuestions } from "./communication-test";

// Server-side only — pulls in every role's full question bank (answers,
// lookFor bullets, everything), which is fine for a build-time prerendered
// page but should never be imported from a Client Component bundle. Only
// roles with an actual bank file belong here; a role existing on
// /careers/[role] does not by itself mean it has an interview bank yet.
// "tech" = a specific engineering/analytics discipline (the original 5 +
// Wave A's 5 tech roles). "common" = a round every candidate sits regardless
// of discipline (HR/Behavioural, Campus Placement). "industry"/"government"
// are reserved for later waves — the /interview hub only renders a heading
// for a category once at least one role actually has it.
export type InterviewRoleCategory = "tech" | "industry" | "government" | "common";

export interface InterviewRole {
  title: string;
  summary: string;
  category: InterviewRoleCategory;
  // Overrides the Fresher/Mid-Level/Senior labels shown on this role's
  // pages (app/interview/[role]/page.tsx, PracticeClient) without changing
  // the underlying `level` value questions are keyed/filtered/best-scored
  // by — e.g. campus-placement labels the same three tiers Easy/Medium/Hard
  // since every candidate sitting that round is a fresher by definition.
  levelLabels?: Partial<Record<Level, string>>;
  // "How interviewers score you" — 5-6 dimensions, each with what a 1, 3,
  // and 5 look like. Optional: only the roles built with an explicit
  // interviewer rubric (home-health-coder, mis-executive so far) carry it.
  rubric?: { dimension: string; one: string; three: string; five: string }[];
  // Phase-C3 Part 3 (widened Phase-C4 Part 4 to allow more than one):
  // additive "Related" links shown in the page intro, under the summary —
  // used to point to a relevant technology (AI at Work, Statistics,
  // Machine Learning) from the roles it's most relevant to, without
  // touching the journey structure for roles that don't have one
  // (data-analyst, hr-behavioural).
  relatedLinks?: { label: string; href: string }[];
  // Shown directly under the role title on its page. Reserved for a role
  // whose content is tied to external, time-sensitive rules (coding
  // guidelines, payment-model rules) that change on their own schedule —
  // not a disclaimer every role needs, just the ones where "this was
  // accurate as of when it was written" genuinely matters.
  disclaimer?: string;
  // Optional, ordered map of the real hiring-process stages this role's
  // candidates typically go through (IP-7 Part D). Only roles with a
  // dedicated journey get one — app/interview/[role]/journey/page.tsx only
  // statically generates for roles where this is present and non-empty.
  journey?: {
    id: string;
    title: string;
    whatItTests: string;
    howToPrepare: string;
    links: { label: string; href: string }[];
  }[];
  questions: InterviewQuestion[];
}

// Titles reuse app/careers/[role]/page.tsx's own title/tagline wording
// where it fits, so the two pages describe the same role consistently.
export const interviewRoles: Record<string, InterviewRole> = {
  "devops-engineer": {
    title: "DevOps Engineer",
    summary:
      "40+ original questions across Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, monitoring, incident response, and the AI-era skills every DevOps interview now touches.",
    category: "tech",
    questions: devopsEngineerQuestions,
  },
  "sre-engineer": {
    title: "Site Reliability Engineer (SRE)",
    summary:
      "40 original questions across SLOs and error budgets, observability, incident response, capacity planning, reliability patterns, Linux performance, Kubernetes reliability, toil reduction, and the AI-era skills every SRE interview now touches.",
    category: "tech",
    questions: sreEngineerQuestions,
  },
  "platform-engineer": {
    title: "Platform Engineer",
    summary:
      "40 original questions across internal developer platforms and golden paths, Kubernetes multi-tenancy, GitOps, infrastructure as code at scale, policy as code, supply-chain security, developer-experience metrics, cost guardrails, and the AI-era skills every platform engineering interview now touches.",
    category: "tech",
    questions: platformEngineerQuestions,
  },
  "cloud-architect": {
    title: "Cloud Architect",
    summary:
      "40 original questions across well-architected trade-offs, network design, IAM and identity, HA/DR, storage and data architecture, cost and FinOps, multi-cloud and migration, security architecture, and the AI-era skills every cloud architect interview now touches.",
    category: "tech",
    questions: cloudArchitectQuestions,
  },
  "ai-engineer": {
    title: "AI Engineer",
    summary:
      "40 original questions across LLM fundamentals, RAG, agents and tool use, evals, MCP, prompt injection and agent permissions, LLMOps and serving, latency and cost trade-offs, Python for AI, and the evolving AI-era practice of evals over vibes and knowing when not to use an LLM at all.",
    category: "tech",
    relatedLinks: [{ label: "Machine Learning Fundamentals →", href: "/academies/ai/machine-learning/overview" }],
    questions: aiEngineerQuestions,
  },
  "full-stack-developer": {
    title: "Full-Stack Developer",
    summary:
      "40+ original questions across HTML/CSS, JavaScript, TypeScript, React, Next.js, Node.js/Express, REST API design, authentication, databases, testing and deployment, and the AI-era skills every full-stack interview now touches.",
    category: "tech",
    questions: fullStackDeveloperQuestions,
  },
  "data-analyst": {
    title: "Data Analyst",
    summary:
      "40 original questions across SQL, Excel, pandas, data visualization, Power BI, Tableau, statistics fundamentals, stakeholder communication, and the AI-era skills every data analyst interview now touches.",
    category: "tech",
    relatedLinks: [
      { label: "AI at Work →", href: "/academies/ai/ai-at-work/overview" },
      { label: "Statistics for Analysts →", href: "/academies/data/statistics/overview" },
      { label: "Marketing Analytics & GA4 →", href: "/academies/marketing/marketing-analytics/overview" },
    ],
    questions: dataAnalystQuestions,
  },
  "data-engineer": {
    title: "Data Engineer",
    summary:
      "40+ original questions across SQL, data modeling, Spark, Airflow, dbt, batch vs streaming, data quality, cloud data warehouses, and the AI-era skills every data engineering interview now touches.",
    category: "tech",
    questions: dataEngineerQuestions,
  },
  "security-engineer": {
    title: "Security Engineer",
    summary:
      "40+ original questions across security fundamentals, network security, SOC and SIEM operations, incident response, penetration testing, cloud security, AI security, and the AI-era skills every security engineering interview now touches.",
    category: "tech",
    questions: securityEngineerQuestions,
  },
  "database-engineer": {
    title: "Database Engineer",
    summary:
      "40+ original questions across SQL, database design, PostgreSQL, MySQL, indexing and performance tuning, replication and backup, NoSQL (MongoDB, Redis, Cassandra, DynamoDB), and the AI-era skills every database engineering interview now touches.",
    category: "tech",
    questions: databaseEngineerQuestions,
  },
  "hr-behavioural": {
    title: "HR & Behavioural Round",
    summary:
      "45 original questions covering the behavioral round every interview process includes, regardless of discipline — self-introduction, motivation, strengths and weaknesses, teamwork and conflict, failure, pressure, leadership, career gaps, questions to ask the panel, and honest AI use. Frameworks and example answers, never a single 'correct' script.",
    category: "common",
    relatedLinks: [{ label: "AI at Work →", href: "/academies/ai/ai-at-work/overview" }],
    questions: hrBehaviouralQuestions,
  },
  "campus-placement": {
    title: "Campus Placement",
    summary:
      "40 original questions for the full campus placement round — aptitude and reasoning (with the method shown, not a trick), CS fundamentals (OS, DBMS, networks, OOP), DSA, projects and internships, HR for freshers, and honest AI use. Every candidate here is a fresher, so difficulty is labeled Easy / Medium / Hard rather than by seniority.",
    category: "common",
    levelLabels: { fresher: "Easy", mid: "Medium", senior: "Hard" },
    questions: campusPlacementQuestions,
  },
  "home-health-coder": {
    title: "Home Health Medical Coder",
    summary:
      "170 original questions, built for real interview prep, across ICD-10-CM conventions, primary-diagnosis sequencing under PDGM, the uncertain-diagnosis rule, aftercare vs. injury coding, hypertension/diabetes/heart-failure/CKD combination codes, pressure ulcers and surgical wounds, OASIS diagnosis items and OASIS/POC/referral consistency review, hospice basics, medical terminology for coders, documentation queries, RCD/ADR/TPE audit mechanics, EMR/coding-workflow tools, honest AI-assisted coding use, and the screening-call and managerial-round questions a real hiring process asks — with fictional, de-identified chart scenarios and the interviewer's-eye 'red flags' a weak answer shows.",
    category: "industry",
    relatedLinks: [
      { label: "AI at Work →", href: "/academies/ai/ai-at-work/overview" },
      { label: "Practice EMR — code real fictional charts →", href: "/emr-practice" },
    ],
    disclaimer: "Practice material — verify against current ICD-10-CM guidelines, PDGM rules, hospice coverage rules, OASIS/POC requirements, and your agency's policies. Hospice and OASIS content here is educational; your agency's own policy and the current CMS/MAC list always prevail over anything stated here.",
    levelLabels: { fresher: "Entry coder", mid: "Experienced coder", senior: "QA / Lead" },
    rubric: [
      {
        dimension: "Guideline accuracy",
        one: "states a rule confidently but gets the convention or guideline wrong (e.g. confuses Excludes1/Excludes2, misapplies the uncertain-diagnosis rule)",
        three: "gets the common cases right but hesitates or needs a prompt on edge cases like presumption overrides",
        five: "applies conventions and guidelines correctly including edge cases, and can explain why the rule exists, not just what it says",
      },
      {
        dimension: "Sequencing judgment",
        one: "defaults to 'most severe diagnosis' or picks primary diagnosis without reference to what's driving the plan of care",
        three: "generally sequences correctly on single-problem charts but struggles to reason through genuine multi-problem ambiguity",
        five: "consistently anchors sequencing on what's actually driving the plan of care, and knows when to escalate a genuinely ambiguous case rather than guess",
      },
      {
        dimension: "Documentation and query skill",
        one: "either never queries (guesses instead) or writes leading queries that suggest the answer",
        three: "writes compliant queries but inconsistently, or hesitates on when a query is actually needed",
        five: "reliably distinguishes when a query is needed from when the chart already supports a decision, and writes genuinely open, compliant queries",
      },
      {
        dimension: "Chart consistency review",
        one: "codes straight from one document (OASIS, the POC, or the referral) without checking it against the others",
        three: "catches an obvious OASIS/POC/diagnosis mismatch when pointed at it, but doesn't proactively cross-check on every chart",
        five: "proactively cross-checks OASIS items, the POC, and the diagnosis list against each other on every chart, and routes a real mismatch to a query instead of picking a side",
      },
      {
        dimension: "Audit mindset",
        one: "treats an audit finding or reviewer challenge as something to defend against rather than investigate",
        three: "will investigate a flagged pattern but needs guidance on separating real error from caseload noise",
        five: "proactively separates root causes (coding vs. documentation vs. clinical practice, knowledge gap vs. workflow gap) and proposes a systemic fix, not just a chart-level correction",
      },
      {
        dimension: "Communication",
        one: "gives a correct answer that's hard to follow, or an answer that sounds confident but can't be traced back to specific documentation",
        three: "communicates clearly on straightforward questions but loses precision on nuanced, multi-part scenarios",
        five: "explains reasoning clearly enough that a non-coder could follow the logic, and always ties conclusions back to specific documentation",
      },
      {
        dimension: "AI-output validation",
        one: "accepts a CAC/AI suggestion at face value, or treats a 'high confidence' flag as a substitute for review",
        three: "reviews AI suggestions but can't clearly articulate what specifically to check for or where the tool is most likely to be wrong",
        five: "verifies AI suggestions against documentation and conventions the tool is likely to miss (e.g. overridden presumptions), and never puts PHI into an unauthorized tool",
      },
    ],
    journey: [
      {
        id: "application-ats",
        title: "Application & ATS screen",
        whatItTests: "Whether your resume names the right certifications (CPC/CCS/COC) and keywords (ICD-10-CM, OASIS, PDGM) an ATS and a recruiter both scan for.",
        howToPrepare: "Match the job posting's exact terms, and lead with your certification — don't bury it in a paragraph.",
        links: [
          { label: "Resume guide for this role", href: "/learn/career/resume/resume-home-health-coder" },
          { label: "Resume builder", href: "/resume-builder" },
        ],
      },
      {
        id: "recruiter-screen",
        title: "Recruiter screen",
        whatItTests: "Basic fit: certification status, shift availability, and whether you can describe your coding experience in plain terms.",
        howToPrepare: "Have your certification, years of experience, and chart volume ready to state in one sentence each.",
        links: [{ label: "Communication test prep", href: "/interview/communication-test" }],
      },
      {
        id: "screening-call",
        title: "Coding screening call",
        whatItTests: "A short set of real coding scenarios, often over the phone or a video call, to confirm you can apply guidelines under light time pressure.",
        howToPrepare: "Practice the screening-call topic in the question bank below — it's built for exactly this stage.",
        links: [{ label: "Screening-call questions", href: "/interview/home-health-coder#home-health-coder-scr-001" }],
      },
      {
        id: "communication-test",
        title: "Spoken/written English assessment",
        whatItTests: "Sentence repeat/build, passage retelling, and email writing — common at BPO/KPO-style coding employers.",
        howToPrepare: "Run through the retell passages and email tasks in the communication test bank out loud, not just silently.",
        links: [{ label: "Communication test prep", href: "/interview/communication-test" }],
      },
      {
        id: "technical-operations-interview",
        title: "Technical/operations interview",
        whatItTests: "The core of this role: ICD-10-CM conventions, sequencing, OASIS/POC consistency, audits, and documentation queries.",
        howToPrepare: "Work through every level of the main question bank, not just your current level — interviewers often probe one level up.",
        links: [{ label: "Full question bank", href: "/interview/home-health-coder" }],
      },
      {
        id: "client-round",
        title: "Client round",
        whatItTests: "For agency-facing or BPO-model employers, a client or client-facing manager re-checks communication and domain depth together.",
        howToPrepare: "Treat it like the technical interview and the communication assessment combined — don't relax on either.",
        links: [{ label: "Full question bank", href: "/interview/home-health-coder" }, { label: "Communication test prep", href: "/interview/communication-test" }],
      },
      {
        id: "hr-round",
        title: "HR round, offer, and background verification",
        whatItTests: "Behavioural fit, salary expectations, notice period, and standard BGV document checks.",
        howToPrepare: "Prepare STAR-method answers for conflict/failure/pressure questions ahead of time.",
        links: [{ label: "HR & behavioural question bank", href: "/interview/hr-behavioural" }],
      },
      {
        id: "training-nesting",
        title: "Training / nesting",
        whatItTests: "Nothing scored — this is onboarding, shadowing real charts under supervision before going solo.",
        howToPrepare: "Keep notes on agency-specific policy differences from general guidelines; every agency has some.",
        links: [{ label: "Full question bank", href: "/interview/home-health-coder" }],
      },
    ],
    questions: homeHealthCoderQuestions,
  },
  "mis-executive": {
    title: "Senior MIS Executive",
    summary:
      "166 original questions, built for real interview prep, across Excel (XLOOKUP, SUMIFS, dynamic arrays, Power Query, VBA, Power Pivot), SQL (joins, window functions, CTEs, de-duplication), Power BI/DAX, Tableau, Google Sheets, Python for MIS, ERP/CRM data cleanup (SAP, Tally Prime, CRM exports), banking MIS (incentive slabs, DPD buckets), reconciliation and KPI design, Sales/Finance/HR/Operations domain modules, presentations, governance at scale, senior responsibilities, honest AI-assisted work, and the screening-call and managerial-round questions a real hiring process asks — with hands-on tasks carrying real, executable code, every SQL answer verified against this track's own practice dataset in SQLite.",
    category: "industry",
    relatedLinks: [{ label: "AI at Work →", href: "/academies/ai/ai-at-work/overview" }],
    rubric: [
      {
        dimension: "Excel/SQL correctness",
        one: "the formula or query doesn't run, or returns a clearly wrong result on the practice dataset",
        three: "runs and is close, but misses a specificity detail (e.g. doesn't handle the dataset's dirty columns)",
        five: "correct, handles known data-quality issues explicitly, and the candidate can explain exactly why each part of the formula/query is needed",
      },
      {
        dimension: "Data-quality instinct",
        one: "doesn't notice or account for dirty data (text-formatted numbers, blanks, duplicates) at all",
        three: "handles dirty data when prompted, but doesn't proactively check for it unprompted",
        five: "proactively checks for and handles data-quality issues without being asked, and verifies a claimed fix rather than trusting it",
      },
      {
        dimension: "Business communication",
        one: "gives a technically correct answer a non-technical stakeholder couldn't act on",
        three: "communicates clearly on straightforward numbers but struggles to resolve an ambiguous or disputed one",
        five: "resolves ambiguity before computing a number, and can defend or walk back a number under real stakeholder challenge",
      },
      {
        dimension: "Reconciliation discipline",
        one: "trusts a single computed number without comparing it against any independent source",
        three: "will reconcile when asked, but doesn't build reconciliation into the normal workflow",
        five: "treats reconciliation as a default habit, and designs ongoing checks that catch a future regression, not just today's number",
      },
      {
        dimension: "Tool judgment",
        one: "defaults to one tool (Excel, SQL, Power BI, VBA) regardless of fit",
        three: "can name the right tool for a clear-cut case but struggles to articulate the tradeoff on a genuinely close call",
        five: "picks the right tool deliberately based on audience, lifecycle, and scale — and can explain the tradeoff either way",
      },
      {
        dimension: "AI-output validation",
        one: "trusts an AI-generated formula/query because it runs without error",
        three: "reviews AI output but can't articulate a specific, predictable failure mode to check for",
        five: "validates AI output against this dataset's specific known issues and an independent cross-check, and never pastes confidential data into an unapproved tool",
      },
    ],
    journey: [
      {
        id: "application-ats",
        title: "Application & ATS screen",
        whatItTests: "Whether your resume names specific tools and techniques (XLOOKUP, Power Query, window functions) an ATS and a hiring manager both scan for.",
        howToPrepare: "Name the exact Excel/SQL features you use, not just 'Excel' or 'SQL' as bare skills.",
        links: [
          { label: "Resume guide for this role", href: "/learn/career/resume/resume-mis-executive" },
          { label: "Resume builder", href: "/resume-builder" },
        ],
      },
      {
        id: "recruiter-screen",
        title: "Recruiter screen",
        whatItTests: "Basic fit: which tools you've used, report volume, and whether you can describe your role in plain terms.",
        howToPrepare: "Have your tool stack and a one-line summary of your biggest reporting win ready.",
        links: [{ label: "Communication test prep", href: "/interview/communication-test" }],
      },
      {
        id: "practical-excel-test",
        title: "Practical Excel test",
        whatItTests: "A hands-on Excel task, often a live spreadsheet with dirty data to clean and a result to compute.",
        howToPrepare: "Practice the Excel/Google Sheets tasks in the question bank below with a real spreadsheet open, not just reading the answer.",
        links: [{ label: "Excel/Sheets questions", href: "/interview/mis-executive" }],
      },
      {
        id: "sql-technical-round",
        title: "SQL / technical round",
        whatItTests: "Joins, window functions, CTEs, and de-duplication — usually against a sample schema similar to this track's own dataset.",
        howToPrepare: "Work through the SQL questions and actually run them, since every answer here is verified against a real dataset.",
        links: [{ label: "Full question bank", href: "/interview/mis-executive" }],
      },
      {
        id: "managerial-round",
        title: "Managerial round",
        whatItTests: "Tool judgment, reconciliation discipline, and how you'd handle a disputed number or a stakeholder pushing back.",
        howToPrepare: "Review the managerial-round topic specifically — it's built around exactly these scenarios.",
        links: [{ label: "Managerial-round questions", href: "/interview/mis-executive#mis-executive-mgr-001" }],
      },
      {
        id: "hr-round",
        title: "HR round, offer, and background verification",
        whatItTests: "Behavioural fit, salary expectations, notice period, and standard BGV document checks.",
        howToPrepare: "Prepare STAR-method answers for conflict/failure/pressure questions ahead of time.",
        links: [{ label: "HR & behavioural question bank", href: "/interview/hr-behavioural" }],
      },
    ],
    questions: misExecutiveQuestions,
  },
  "communication-test": {
    title: "Communication Test Prep",
    summary:
      "40 original questions preparing for the spoken/written English assessment many Indian BPO/KPO employers run before or alongside the technical interview — sentence repeat and build tasks, short answers, passage retelling (with 5 original practice passages), email writing (with 5 original practice tasks), pacing and pronunciation, and honest AI use while preparing. No score bands or pass marks, since those vary by employer and assessment vendor.",
    category: "common",
    questions: communicationTestQuestions,
  },
};
