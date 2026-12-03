// Starter samples for the Standard Resume Builder (IP-7 Part F) — one per
// real job-title role in lib/data/interview-bank (category "tech" or
// "industry"; "common" roles like hr-behavioural, campus-placement, and
// communication-test are rounds every candidate sits, not job titles
// someone builds a dedicated resume for, so they're deliberately excluded
// here), plus a generic "Any role" starter for anyone not in the list.
//
// All content below is original and fictional. Company and institution
// names are deliberately generic/descriptive ("A mid-sized logistics
// company") rather than invented proper nouns, matching the no-fake-
// company-name convention already used in the resume guides' bullet
// examples (public/content/education/career/resume/resume-*.md).

import { emptyResumeData, type ResumeData } from "./types";

export interface ResumeSample {
  id: string;
  roleId: string | null; // matches an lib/data/interview-bank role id, or null for "Any role"
  label: string;
  data: ResumeData;
}

function sample(
  roleId: string | null,
  label: string,
  overrides: Partial<ResumeData>
): ResumeSample {
  return { id: roleId ?? "any-role", roleId, label, data: { ...emptyResumeData(), ...overrides } };
}

export const resumeSamples: ResumeSample[] = [
  sample("devops-engineer", "DevOps Engineer", {
    fullName: "Aarav Mehta",
    title: "DevOps Engineer",
    phone: "+91 98XXXXXX00",
    email: "aarav.mehta@example.com",
    linkedin: "linkedin.com/in/aarav-mehta-example",
    github: "github.com/aarav-mehta-example",
    location: "Pune, India",
    summary: "DevOps Engineer with 3 years of experience managing Kubernetes clusters, building CI/CD pipelines, and writing Terraform modules for cloud infrastructure.",
    skills: ["Kubernetes", "Docker", "Terraform", "Ansible", "Jenkins", "AWS", "Prometheus", "Grafana", "Linux", "Git"],
    experience: [
      { id: "exp-1", role: "DevOps Engineer", company: "A mid-sized SaaS company", duration: "2023 – Present", bullets: [
        "Managed a 40-node Kubernetes cluster running production workloads with 99.9% uptime.",
        "Built CI/CD pipelines for 15 services, cutting average deployment time from 40 minutes to 8 minutes.",
        "Wrote Terraform modules to provision AWS infrastructure, reducing manual provisioning errors to zero.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Computer Science", institution: "A regional engineering college", year: "2021", details: "" }],
    certifications: ["AWS Certified Solutions Architect – Associate"],
  }),
  sample("sre-engineer", "Site Reliability Engineer (SRE)", {
    fullName: "Sanya Kapoor",
    title: "Site Reliability Engineer",
    phone: "+91 98XXXXXX01",
    email: "sanya.kapoor@example.com",
    linkedin: "linkedin.com/in/sanya-kapoor-example",
    github: "github.com/sanya-kapoor-example",
    location: "Bengaluru, India",
    summary: "SRE with 4 years of experience defining SLOs, reducing toil through automation, and leading incident response for high-traffic production systems.",
    skills: ["SLOs", "Error Budgets", "Observability", "Incident Response", "Kubernetes", "Prometheus", "Grafana", "Python", "Linux Performance Tuning"],
    experience: [
      { id: "exp-1", role: "Site Reliability Engineer", company: "A consumer fintech company", duration: "2022 – Present", bullets: [
        "Defined SLOs for 8 critical services and built error-budget dashboards used in weekly reliability reviews.",
        "Reduced on-call toil by 35% by automating 3 of the team's most frequent manual remediation tasks.",
        "Led incident response for a major outage, writing the postmortem that drove 4 follow-up reliability fixes.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Information Technology", institution: "A regional engineering college", year: "2020", details: "" }],
    certifications: [],
  }),
  sample("platform-engineer", "Platform Engineer", {
    fullName: "Rohan Iyer",
    title: "Platform Engineer",
    phone: "+91 98XXXXXX02",
    email: "rohan.iyer@example.com",
    linkedin: "linkedin.com/in/rohan-iyer-example",
    github: "github.com/rohan-iyer-example",
    location: "Hyderabad, India",
    summary: "Platform Engineer building internal developer platforms and golden paths that cut onboarding time for product teams.",
    skills: ["Kubernetes Multi-Tenancy", "GitOps", "ArgoCD", "Infrastructure as Code", "Policy as Code", "Developer Experience Metrics"],
    experience: [
      { id: "exp-1", role: "Platform Engineer", company: "A multi-product B2B software company", duration: "2022 – Present", bullets: [
        "Built a self-service golden path that cut new-service onboarding time from 2 weeks to 2 days.",
        "Migrated 20+ services to a GitOps workflow using ArgoCD, removing manual deploy steps entirely.",
        "Introduced policy-as-code checks that caught 12 non-compliant infrastructure changes before merge.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.E, Computer Science", institution: "A regional engineering college", year: "2021", details: "" }],
    certifications: [],
  }),
  sample("cloud-architect", "Cloud Architect", {
    fullName: "Kavya Reddy",
    title: "Cloud Architect",
    phone: "+91 98XXXXXX03",
    email: "kavya.reddy@example.com",
    linkedin: "linkedin.com/in/kavya-reddy-example",
    github: "",
    location: "Chennai, India",
    summary: "Cloud Architect designing well-architected, cost-optimized, multi-region AWS infrastructure for enterprise clients.",
    skills: ["AWS", "Well-Architected Framework", "IAM", "HA/DR", "FinOps", "Multi-Cloud Migration", "Network Design"],
    experience: [
      { id: "exp-1", role: "Cloud Architect", company: "A cloud consulting firm", duration: "2021 – Present", bullets: [
        "Designed a multi-region HA/DR architecture for a client, cutting their RTO from 4 hours to 15 minutes.",
        "Led a cost-optimization review that reduced a client's monthly AWS spend by 28%.",
        "Owned IAM architecture across 6 AWS accounts, closing 2 cross-account privilege-escalation gaps.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "M.Tech, Computer Science", institution: "A regional engineering college", year: "2019", details: "" }],
    certifications: ["AWS Certified Solutions Architect – Professional"],
  }),
  sample("ai-engineer", "AI Engineer", {
    fullName: "Dev Sharma",
    title: "AI Engineer",
    phone: "+91 98XXXXXX04",
    email: "dev.sharma@example.com",
    linkedin: "linkedin.com/in/dev-sharma-example",
    github: "github.com/dev-sharma-example",
    location: "Pune, India",
    summary: "AI Engineer building and evaluating RAG pipelines and LLM-powered agents, with an evals-over-vibes approach to shipping AI features.",
    skills: ["LLM Fundamentals", "RAG", "Agents & Tool Use", "Evals", "MCP", "Prompt Injection Defense", "Python"],
    experience: [
      { id: "exp-1", role: "AI Engineer", company: "A product analytics startup", duration: "2023 – Present", bullets: [
        "Built a RAG pipeline for internal documentation search, cutting average support-ticket resolution time by 20%.",
        "Wrote an evals suite covering 50 real queries before shipping a prompt change, catching 3 regressions pre-release.",
        "Hardened an agent's tool permissions after a red-team review flagged an unscoped file-write risk.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Computer Science", institution: "A regional engineering college", year: "2022", details: "" }],
    certifications: [],
  }),
  sample("full-stack-developer", "Full-Stack Developer", {
    fullName: "Priya Nair",
    title: "Full-Stack Developer",
    phone: "+91 98XXXXXX05",
    email: "priya.nair@example.com",
    linkedin: "linkedin.com/in/priya-nair-example",
    github: "github.com/priya-nair-example",
    location: "Bengaluru, India",
    summary: "Full-Stack Developer building React/Next.js front ends and Node.js/Express APIs, with a focus on clean REST API design and test coverage.",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "Express", "REST API Design", "PostgreSQL", "Jest"],
    experience: [
      { id: "exp-1", role: "Full-Stack Developer", company: "An e-commerce platform company", duration: "2022 – Present", bullets: [
        "Rebuilt the checkout flow in Next.js, reducing page load time from 3.2s to 1.1s.",
        "Designed a versioned REST API for the order-management service, adopted by 3 internal teams.",
        "Raised test coverage on the payments module from 40% to 85%, catching 2 pre-release bugs.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Information Technology", institution: "A regional engineering college", year: "2021", details: "" }],
    certifications: [],
  }),
  sample("data-analyst", "Data Analyst", {
    fullName: "Ishaan Verma",
    title: "Data Analyst",
    phone: "+91 98XXXXXX06",
    email: "ishaan.verma@example.com",
    linkedin: "linkedin.com/in/ishaan-verma-example",
    github: "",
    location: "Gurugram, India",
    summary: "Data Analyst turning SQL and Excel analysis into dashboards and reports that drive weekly business decisions.",
    skills: ["SQL", "Excel", "Power BI", "Tableau", "Python (pandas)", "Statistics", "Stakeholder Communication"],
    experience: [
      { id: "exp-1", role: "Data Analyst", company: "A retail analytics team", duration: "2022 – Present", bullets: [
        "Built a Power BI sales dashboard used in every weekly leadership review, replacing 3 manual spreadsheets.",
        "Wrote SQL queries that identified a $40K/month revenue leak from a pricing-rule bug.",
        "Presented monthly analysis to non-technical stakeholders, directly informing 2 product decisions.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Sc, Statistics", institution: "A regional university", year: "2021", details: "" }],
    certifications: [],
  }),
  sample("data-engineer", "Data Engineer", {
    fullName: "Tanvi Joshi",
    title: "Data Engineer",
    phone: "+91 98XXXXXX07",
    email: "tanvi.joshi@example.com",
    linkedin: "linkedin.com/in/tanvi-joshi-example",
    github: "github.com/tanvi-joshi-example",
    location: "Pune, India",
    summary: "Data Engineer building batch and streaming pipelines with Airflow, Spark, and dbt for cloud data warehouses.",
    skills: ["SQL", "Airflow", "Spark", "dbt", "Data Modeling", "Batch & Streaming", "Data Quality", "Snowflake"],
    experience: [
      { id: "exp-1", role: "Data Engineer", company: "A B2B SaaS analytics company", duration: "2021 – Present", bullets: [
        "Built an Airflow pipeline processing 50M+ events daily, cutting data-freshness lag from 6 hours to 30 minutes.",
        "Migrated 12 dbt models to a new warehouse schema with zero downstream reporting breakage.",
        "Added data-quality checks that caught a silent upstream schema change before it reached dashboards.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Computer Science", institution: "A regional engineering college", year: "2020", details: "" }],
    certifications: [],
  }),
  sample("security-engineer", "Security Engineer", {
    fullName: "Arjun Desai",
    title: "Security Engineer",
    phone: "+91 98XXXXXX08",
    email: "arjun.desai@example.com",
    linkedin: "linkedin.com/in/arjun-desai-example",
    github: "github.com/arjun-desai-example",
    location: "Mumbai, India",
    summary: "Security Engineer running SOC/SIEM operations, incident response, and cloud security reviews for a mid-sized engineering org.",
    skills: ["SIEM", "Incident Response", "Penetration Testing", "Cloud Security", "Network Security", "AI Security"],
    experience: [
      { id: "exp-1", role: "Security Engineer", company: "A B2B software company", duration: "2022 – Present", bullets: [
        "Led incident response for a phishing-driven credential compromise, containing it within 3 hours.",
        "Ran quarterly penetration tests, closing 9 findings rated medium or higher within each cycle.",
        "Reviewed an internal AI coding assistant's data access before rollout, restricting it from 2 sensitive repos.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Computer Science", institution: "A regional engineering college", year: "2021", details: "" }],
    certifications: ["CompTIA Security+"],
  }),
  sample("database-engineer", "Database Engineer", {
    fullName: "Meera Pillai",
    title: "Database Engineer",
    phone: "+91 98XXXXXX09",
    email: "meera.pillai@example.com",
    linkedin: "linkedin.com/in/meera-pillai-example",
    github: "github.com/meera-pillai-example",
    location: "Chennai, India",
    summary: "Database Engineer tuning PostgreSQL performance, designing replication/backup strategy, and supporting both SQL and NoSQL workloads.",
    skills: ["PostgreSQL", "MySQL", "Indexing", "Replication", "Backup Strategy", "MongoDB", "Redis", "SQL"],
    experience: [
      { id: "exp-1", role: "Database Engineer", company: "A logistics-software company", duration: "2021 – Present", bullets: [
        "Tuned indexes on the orders table, cutting a key dashboard query from 12s to under 1s.",
        "Designed a replication and backup strategy that met a new 15-minute RPO requirement.",
        "Migrated a high-write service from PostgreSQL to a Redis-backed cache layer, cutting DB load by 40%.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Tech, Computer Science", institution: "A regional engineering college", year: "2020", details: "" }],
    certifications: [],
  }),
  sample("home-health-coder", "Home Health Medical Coder", {
    fullName: "Divya Nair",
    title: "Home Health Medical Coder",
    phone: "+91 98XXXXXX10",
    email: "divya.nair@example.com",
    linkedin: "linkedin.com/in/divya-nair-example",
    github: "",
    location: "Kochi, India",
    summary: "Certified home health medical coder (HCS-D) with 3 years of ICD-10-CM coding experience under PDGM, including OASIS/POC consistency review and physician query writing.",
    skills: ["ICD-10-CM", "OASIS", "PDGM", "HCS-D", "BCHH-C", "Physician Query Writing", "ADR/RCD/TPE Audits"],
    experience: [
      { id: "exp-1", role: "Home Health Medical Coder", company: "A mid-sized home health agency", duration: "2022 – Present", bullets: [
        "Coded an average of 45 home health charts per day under PDGM, maintaining 97%+ coding accuracy.",
        "Queried referring physicians on charts where documentation didn't support the coded diagnosis, resolving each within 2 business days.",
        "Passed 3 consecutive ADR audit cycles with zero denials tied to sequencing errors.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "Diploma, Medical Coding", institution: "A regional coding-certification institute", year: "2021", details: "" }],
    certifications: ["HCS-D (BMSC)", "COS-C"],
  }),
  sample("mis-executive", "Senior MIS Executive", {
    fullName: "Varun Malhotra",
    title: "Senior MIS Executive",
    phone: "+91 98XXXXXX11",
    email: "varun.malhotra@example.com",
    linkedin: "linkedin.com/in/varun-malhotra-example",
    github: "",
    location: "Noida, India",
    summary: "Senior MIS Executive automating reporting with Power Query and SQL, and designing reconciliation checks that catch data-quality issues before they reach stakeholders.",
    skills: ["Excel (XLOOKUP, Power Query)", "SQL", "Power BI", "Tableau", "Google Sheets", "ERP/CRM Data Cleanup", "Reconciliation"],
    experience: [
      { id: "exp-1", role: "Senior MIS Executive", company: "A regional distribution company", duration: "2021 – Present", bullets: [
        "Automated a weekly sales report using Power Query, cutting prep time from a full day to under 20 minutes.",
        "Built a reconciliation check between two systems using SQL, catching 15 mismatched records per month before finance review.",
        "Replaced five duplicate spreadsheet report versions with one Power BI dashboard, resolving a recurring numbers dispute.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "B.Com", institution: "A regional commerce college", year: "2019", details: "" }],
    certifications: [],
  }),
  sample(null, "Any role (generic starter)", {
    fullName: "Your Name",
    title: "Your Target Job Title",
    phone: "+91 XXXXXXXXXX",
    email: "you@example.com",
    linkedin: "linkedin.com/in/your-profile",
    github: "",
    location: "Your City, India",
    summary: "A 2-3 line statement of your experience level and the value you bring to this specific role — tailor it per application.",
    skills: ["Skill 1", "Skill 2", "Skill 3"],
    experience: [
      { id: "exp-1", role: "Your Role", company: "Your Employer", duration: "Start – End", bullets: [
        "Action verb + what you did + measurable result.",
        "Action verb + what you did + measurable result.",
      ] },
    ],
    education: [{ id: "edu-1", degree: "Your Degree", institution: "Your Institution", year: "Year", details: "" }],
    certifications: [],
  }),
];

export function getSampleByRoleId(roleId: string | null): ResumeSample | undefined {
  return resumeSamples.find((s) => s.roleId === roleId);
}
