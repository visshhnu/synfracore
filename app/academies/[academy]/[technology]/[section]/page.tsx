import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAcademy, getTechnology } from "@/lib/data/academies";
import { nonTechAcademyIds, technologyExamTypeMap, technologyPyqSubjectMap, getSectionsForTechnology } from "@/lib/data/navigation";
import { hasContent, fetchContentEdge, getContentFilePath } from "@/lib/content";
import { getLastUpdated } from "@/lib/content/last-updated";
import { getFirstPublicPaperByExamType, getPublicCollectionsBySubject } from "@/lib/supabase/public";
import { academies } from "@/lib/data/academies";
import { Sparkles } from "lucide-react";
import TechIcon from "@/components/icons/TechIcon";
import SectionContent from "@/components/tech/SectionContent";
import LabsSection from "@/components/tech/LabsSection";
import AuthorBadge from "@/components/tech/AuthorBadge";
import WhatNext from "@/components/tech/WhatNext";
import MobileSectionNav from "@/components/tech/MobileSectionNav";
import ProgressTracker from "@/components/tech/ProgressTracker";
import QuickQuiz from "@/components/tech/QuickQuiz";
import SectionQuiz from "@/components/quiz/SectionQuiz";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { CourseJsonLd, BreadcrumbJsonLd, FAQJsonLd } from "@/components/seo/JsonLd";
import TrustLine from "@/components/trust/TrustLine";
import { parseFaqMarkdown } from "@/lib/seo/parseFaq";

type Props = {
  params: Promise<{ academy: string; technology: string; section: string }>;
};

// Map slugs to clean display names for metadata
const techDisplayNames: Record<string, string> = {
  linux: "Linux", docker: "Docker", kubernetes: "Kubernetes", terraform: "Terraform",
  ansible: "Ansible", jenkins: "Jenkins", python: "Python", git: "Git",
  helm: "Helm", argocd: "ArgoCD", prometheus: "Prometheus", grafana: "Grafana",
  "elk-stack": "ELK Stack", nginx: "Nginx", networking: "Networking",
  "shell-scripting": "Shell Scripting", "aws-ec2": "AWS EC2", "aws-s3": "AWS S3",
  "aws-vpc": "AWS VPC", "aws-iam": "AWS IAM", "aws-rds": "AWS RDS",
  "aws-lambda": "AWS Lambda", "aws-eks": "AWS EKS", cloudformation: "CloudFormation",
  route53: "Route 53", "azure-entra": "Azure Entra ID", "azure-vms": "Azure VMs",
  "azure-vnets": "Azure VNets", "azure-aks": "Azure AKS", "azure-devops": "Azure DevOps",
  gke: "Google Kubernetes Engine", bigquery: "BigQuery", "cloud-run": "Cloud Run",
  "cloud-security": "Cloud Security", "cost-optimization": "Cost Optimization",
  "landing-zones": "Landing Zones", postgresql: "PostgreSQL", redis: "Redis",
  mongodb: "MongoDB", mysql: "MySQL", cassandra: "Cassandra", dynamodb: "DynamoDB",
  elasticsearch: "Elasticsearch", sql: "SQL", oracle: "Oracle",
  "ai-fundamentals": "AI Fundamentals", "prompt-engineering": "Prompt Engineering",
  langchain: "LangChain", rag: "RAG", "ai-agents": "AI Agents", llmops: "LLMOps",
  openai: "OpenAI API", excel: "Excel", pandas: "Pandas", "power-bi": "Power BI",
  tableau: "Tableau", "security-fundamentals": "Security Fundamentals",
  "network-security": "Network Security", "ethical-hacking": "Ethical Hacking",
  soc: "SOC", siem: "SIEM", "pen-testing": "Penetration Testing",
  "icd-10-cm": "ICD-10-CM Coding", cpt: "CPT Coding", hcpcs: "HCPCS Coding",
  "coding-guidelines": "Medical Coding Guidelines", "mock-exams": "Medical Coding Mock Exams",
  "home-health-coding": "Home Health Coding", "patient-documentation": "Patient Documentation",
  "healthcare-admin": "Healthcare Administration", "bchhc-prep": "BCHHC Certification Prep", "gut-health": "Gut Health",
  hygiene: "Hygiene", nutrition: "Nutrition", "mental-health": "Mental Health",
  "personal-finance": "Personal Finance", "first-aid": "First Aid",
  dsa: "Data Structures & Algorithms", "system-design": "System Design",
  os: "Operating Systems", dbms: "DBMS", cn: "Computer Networks",
  maths: "Mathematics", science: "Science", "cs-school": "Computer Science",
  "placement-prep": "Placement Preparation", java: "Java", "c-programming": "C Programming",
  cpp: "C++", "jee-maths": "JEE Mathematics", "jee-physics": "JEE Physics",
  "jee-chemistry": "JEE Chemistry", "neet-biology": "NEET Biology",
  "neet-physics": "NEET Physics", "neet-chemistry": "NEET Chemistry",
  "gate-cse": "GATE CSE", "gate-ece": "GATE ECE", "banking-exams": "Banking Exams",
  "ssc-cgl": "SSC CGL", "rrb-ntpc": "RRB NTPC", "upsc-prelims": "UPSC Prelims",
  "upsc-mains": "UPSC Mains",
};

const sectionDescriptions: Record<string, (tech: string) => string> = {
  overview: (t) => `What is ${t}? Architecture, core concepts, and why it matters in 2025. Complete overview for beginners and experienced engineers.`,
  prerequisites: (t) => `What you need to know or set up before learning ${t} — background knowledge, tools, and accounts to have ready.`,
  installation: (t) => `Step-by-step ${t} installation guide — get a working setup with common install issues covered.`,
  fundamentals: (t) => `${t} fundamentals — core concepts, commands, and hands-on examples. Learn ${t} from scratch with real-world practice.`,
  intermediate: (t) => `Intermediate ${t} — real-world patterns, best practices, and deeper topics. Take your ${t} skills to the next level.`,
  advanced: (t) => `Advanced ${t} — production patterns, performance tuning, and security hardening. Expert-level ${t} for senior engineers.`,
  labs: (t) => `Hands-on ${t} labs — practice with real scenarios and environments. Build practical ${t} skills through doing.`,
  projects: (t) => `${t} projects for your portfolio — build real-world applications and demonstrate your ${t} expertise to employers.`,
  interview: (t) => `Top ${t} interview questions and answers — prepare for DevOps interviews with real questions asked at top companies.`,
  certification: (t) => `${t} certification guide — exam prep, practice questions, and study strategies to pass your ${t} certification.`,
  cheatsheets: (t) => `${t} cheatsheet — quick reference for commands, syntax, and patterns. Keep this open during your ${t} work.`,
  troubleshooting: (t) => `${t} troubleshooting guide — debug common issues with root cause analysis and production-tested fixes.`,
  roadmap: (t) => `${t} learning roadmap — structured step-by-step path from beginner to expert. Know exactly what to learn and in what order.`,
};

const sectionTitles: Record<string, string> = {
  overview: "Overview",
  prerequisites: "Prerequisites",
  installation: "Installation",
  fundamentals: "Fundamentals",
  intermediate: "Intermediate",
  advanced: "Advanced",
  labs: "Labs",
  projects: "Projects",
  interview: "Interview Q&A",
  certification: "Certification Guide",
  cheatsheets: "Cheatsheet",
  troubleshooting: "Troubleshooting",
  roadmap: "Learning Roadmap",
};

// Prerendered at build time (2026-11-25) — see lib/supabase/public.ts for why.
export function generateStaticParams() {
  return academies.flatMap((a) => {
    const isNonTech = nonTechAcademyIds.includes(a.slug);
    return a.domains.flatMap((d) => d.technologies).flatMap((t) =>
      getSectionsForTechnology(t, isNonTech, a.slug, t.slug).map((s) => ({
        academy: a.slug, technology: t.slug, section: s.slug,
      }))
    );
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { academy: aSlug, technology: tSlug, section } = await params;
  const tech = getTechnology(aSlug, tSlug);
  const techName = tech?.name || techDisplayNames[tSlug] || tSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const sectionLabel = sectionTitles[section] || section.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const descFn = sectionDescriptions[section];
  const description = descFn ? descFn(techName) : `${techName} ${sectionLabel} — learn ${techName} with real examples and hands-on practice at SynfraCore.`;

  const title = `${techName} ${sectionLabel}`;

  // Phase-B1 Part 1: exact-path SEO override for pages whose auto-generated
  // title/description underperforms in Search Console (ranking well, 0
  // clicks) or no longer matches a corrected fact — see lib/data/seoOverrides.ts.
  // Everything else (keywords, path, ogImageParams, robots below) is
  // untouched; a page with no override is byte-identical to before.
  const override = getSeoOverride(`/academies/${aSlug}/${tSlug}/${section}`);

  const meta = pageMetadata({
    title: override?.title ?? title,
    description: override?.description ?? description,
    keywords: [techName, sectionLabel, `learn ${techName}`, `${techName} tutorial`, `${techName} course`, "DevOps", "SynfraCore"],
    path: `/academies/${aSlug}/${tSlug}/${section}`,
    ogImageParams: { academy: aSlug, title: techName, section: sectionLabel },
  });

  // Labs never has markdown content by design (it's the interactive labs
  // tab, not a written lesson) — don't noindex it just because hasContent()
  // is false for it. Every other section with no written content yet is a
  // real, live, crawlable "Not yet written" placeholder page (the tab bar
  // links to it unconditionally, see the nav render below) — indexable by
  // default until now, which is exactly the kind of thin-content page
  // Search Console flags as "crawled/discovered — currently not indexed".
  // noindex still allows follow, so link equity through this page (e.g. to
  // sibling sections that DO have content) is unaffected.
  if (section !== "labs" && !hasContent(aSlug, tSlug, section)) {
    meta.robots = { index: false, follow: true };
  }

  return meta;
}

export default async function SectionPage({ params }: Props) {
  const { academy: aSlug, technology: tSlug, section } = await params;
  const academy = getAcademy(aSlug);
  const tech = getTechnology(aSlug, tSlug);
  if (!academy || !tech) redirect("/academies");

  const isNonTech = nonTechAcademyIds.includes(aSlug);
  const activeSections = getSectionsForTechnology(tech, isNonTech, aSlug, tSlug);
  const sectionData = activeSections.find((s) => s.slug === section);
  const currentIndex = activeSections.findIndex((s) => s.slug === section);
  const prevSection = currentIndex > 0 ? activeSections[currentIndex - 1] : null;
  const nextSection = currentIndex < activeSections.length - 1 ? activeSections[currentIndex + 1] : null;

  const isLabs = section === "labs";
  const isInterview = section === "interview";
  const isOverview = section === "overview";

  // Look up quiz from the proper quizzes data store (academy-aware)
  // Only show quiz if the tech has specific quiz content registered
  // Do NOT show generic DevOps quizzes on healthcare/education/essentials pages
  const isTechAcademy = ["devops", "cloud", "databases", "ai", "data", "security"].includes(aSlug);

  // Generic tech-only quiz questions — ONLY shown for tech academies, never for healthcare/education/essentials
  const quizData: Record<string, { q: string; opts: string[]; ans: number; exp: string }[]> = isTechAcademy ? {
    interview: [
      { q: `What is the most important concept to understand about ${tech.name} for interviews?`, opts: ["Its version history", "Core architecture and how components interact", "Exact syntax of every command", "Its license type"], ans: 1, exp: "Interviewers primarily test whether you understand how the system works architecturally — not syntax memorization. Explain the 'why' behind design decisions." },
      { q: "How should you answer a scenario question you're unsure about?", opts: ["Say you don't know and stop", "Think aloud: state your reasoning, what you'd check, and how you'd approach it", "Guess confidently", "Ask the interviewer for the answer"], ans: 1, exp: "Thinking aloud demonstrates problem-solving ability. Interviewers value your reasoning process as much as the correct answer. State assumptions, describe your approach, and ask clarifying questions." },
    ],
    advanced: [
      { q: "What is the first step when optimizing a production system?", opts: ["Apply all optimizations immediately", "Measure first — identify the actual bottleneck with profiling/metrics", "Increase hardware resources", "Rewrite the system"], ans: 1, exp: "Premature optimization is a common mistake. Always measure to identify the actual bottleneck before making changes. Use metrics, profiling tools, and benchmarks to validate your findings." },
    ],
  } : {}; // Non-tech academies: no generic quiz — only show quizzes from the proper quizzes data store

  const currentQuiz = quizData[section] || null;

  const canonicalUrl = `https://synfracore.com/academies/${aSlug}/${tSlug}/${section}`;

  // Resolve lesson content server-side instead of leaving it to a client-side
  // fetch — real lesson text is now present in the initial HTML (crawlers,
  // slow-JS clients), instead of only a loading skeleton. Skipped for Labs,
  // which never renders SectionContent at all. fetchContentEdge() reads the
  // asset directly via the Worker's own ASSETS binding — no Host header or
  // baseUrl needed (fixed 2026-07-18, see lib/content/index.ts's comment;
  // this used to self-fetch the Worker's own public hostname, which proved
  // unreliable under @opennextjs/cloudflare).
  let initialContent: string | null = null;
  if (!isLabs && hasContent(aSlug, tSlug, section)) {
    initialContent = await fetchContentEdge(aSlug, tSlug, section);
  }

  // Real, git-derived last-updated date for this exact file — replaces the
  // previous hardcoded "Updated 2025" literal that rendered unchanged on
  // every page site-wide (see AuthorBadge.tsx and
  // scripts/generate-content-dates.mjs for the full history).
  const contentFilePath = getContentFilePath(aSlug, tSlug, section);
  const lastUpdated = contentFilePath ? getLastUpdated(contentFilePath) : null;

  // FAQPage structured data — parsed from the same markdown already
  // resolved above, no extra fetch. parseFaqMarkdown() returns [] for
  // anything malformed/empty; FAQJsonLd itself also no-ops on an empty
  // array, so this is safe even if a future faq.md doesn't match the
  // expected "## question" format.
  const faqItems = section === "faq" && initialContent ? parseFaqMarkdown(initialContent) : [];

  // Sidebar "Practice Exams" tab — only for technologies with a real
  // question_papers row (technologyExamTypeMap in lib/data/navigation.ts is
  // just the registry of which exam_type to look for; existence is checked
  // live here, not assumed from the map alone, so a mapped-but-empty entry
  // never shows a tab that leads nowhere real). Links to /question-bank
  // scoped to THIS technology's own exam_type (?examType=...), not the bare
  // catalog — a Kubernetes learner should see only Kubernetes' 4 papers,
  // not all 46 (fixed 2026-08-31; previously linked to the full catalog,
  // still not a single paper — linking straight into one paper hid the
  // other 9 BCHHC papers from a user who only found this tab, confirmed
  // live 2026-07-18, which is why the scoping is via query param on the
  // full catalog page, not a link straight into practiceExamPaper itself).
  const examType = technologyExamTypeMap[`${aSlug}/${tSlug}`];
  const practiceExamPaper = examType
    ? await getFirstPublicPaperByExamType(examType)
    : null;
  const practiceExamsHref = examType ? `/question-bank?examType=${examType}` : "/question-bank";

  // Sidebar "PYQ + Model Answers" tab — same existence-check discipline as
  // Practice Exams above, but for the separate PYQ bank (essay-format,
  // ungraded) content type. Only for technologies with a real pyq_collections
  // row (technologyPyqSubjectMap in lib/data/navigation.ts is just the
  // registry of which subject to look for).
  const pyqSubject = technologyPyqSubjectMap[`${aSlug}/${tSlug}`];
  const pyqCollections = pyqSubject ? await getPublicCollectionsBySubject(pyqSubject) : [];
  const pyqBankHref = pyqSubject ? `/pyq-bank?subject=${pyqSubject}` : "/pyq-bank";

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0", minHeight: "80vh" }}>
      <CourseJsonLd
        name={`${tech.name} — ${sectionData?.label || section}`}
        description={tech.description}
        url={canonicalUrl}
        dateModified={lastUpdated?.date}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://synfracore.com" },
          { name: "Academies", url: "https://synfracore.com/academies" },
          { name: academy.title, url: `https://synfracore.com/academies/${aSlug}` },
          { name: tech.name, url: `https://synfracore.com/academies/${aSlug}/${tSlug}` },
          { name: sectionData?.label || section, url: canonicalUrl },
        ]}
      />
      {faqItems.length > 0 && <FAQJsonLd items={faqItems} />}
      {/* Sidebar */}
      <aside
        style={{
          width: "260px",
          flexShrink: 0,
          borderRight: "1px solid #1E2D47",
          background: "var(--bg-1)",
          padding: "24px 16px",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
        }}
        className="sidebar-desktop"
      >
        <div style={{ marginBottom: "16px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>
          <Link href={`/academies/${aSlug}`} style={{ color: "var(--text-4)", fontSize: "12px", textDecoration: "none" }}>
            ← {academy.title}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "10px" }}>
            <TechIcon slug={tSlug} fallback={tech.icon} size={20} />
            <span style={{ fontWeight: 700, fontSize: "16px" }}>{tech.name}</span>
          </div>
        </div>
        <nav>
          {activeSections.map((s) => (
            <Link
              key={s.slug}
              href={`/academies/${aSlug}/${tSlug}/${s.slug}`}
              prefetch={false}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 10px",
                borderRadius: "6px",
                marginBottom: "2px",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: s.slug === section ? 600 : 400,
                color: s.slug === section ? "var(--accent)" : "var(--text-3)",
                background: s.slug === section ? "var(--bg-2)" : "transparent",
                opacity: s.hasContent ? 1 : 0.45,
              }}
            >
              <span style={{ fontSize: "14px" }}>{s.icon}</span>
              {s.label}
              {!s.hasContent && (
                <span style={{ marginLeft: "auto", fontSize: "9px", fontWeight: 600, padding: "1px 6px", borderRadius: "10px", background: "var(--bg-2)", color: "var(--text-4)", whiteSpace: "nowrap" }}>
                  Not yet written
                </span>
              )}
            </Link>
          ))}
          {practiceExamPaper && (
            <Link
              href={practiceExamsHref}
              prefetch={false}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 10px",
                borderRadius: "6px",
                marginBottom: "2px",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 400,
                color: "var(--text-3)",
              }}
            >
              <span style={{ fontSize: "14px" }}>📝</span>
              Practice Exams
              <span style={{ display: "flex", alignItems: "center", gap: "2px", marginLeft: "auto", fontSize: "9px", fontWeight: 700, padding: "2px 7px", borderRadius: "20px", background: "rgba(245,158,11,0.12)", color: "#F59E0B", whiteSpace: "nowrap" }}>
                <Sparkles size={9} /> Premium
              </span>
            </Link>
          )}
          {pyqCollections.length > 0 && (
            <Link
              href={pyqBankHref}
              prefetch={false}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 10px",
                borderRadius: "6px",
                marginBottom: "2px",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 400,
                color: "var(--text-3)",
              }}
            >
              <span style={{ fontSize: "14px" }}>📄</span>
              PYQ + Model Answers
              <span style={{ display: "flex", alignItems: "center", gap: "2px", marginLeft: "auto", fontSize: "9px", fontWeight: 700, padding: "2px 7px", borderRadius: "20px", background: "rgba(245,158,11,0.12)", color: "#F59E0B", whiteSpace: "nowrap" }}>
                <Sparkles size={9} /> Premium
              </span>
            </Link>
          )}
        </nav>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, minWidth: 0, padding: "32px 24px" }}>
        {/* Breadcrumb — each link uses minHeight/inline-flex to reach the
            44px minimum tap-target guideline without inflating the visible
            font size (a 12px breadcrumb is fine visually; a 15px CLICKABLE
            area was the actual mobile-usability problem). */}
        <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px", display: "flex", flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 4px", color: "var(--text-4)", textDecoration: "none" }}>Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/academies" style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 4px", color: "var(--text-4)", textDecoration: "none" }}>Academies</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/academies/${aSlug}`} style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 4px", color: "var(--text-4)", textDecoration: "none" }}>{academy.title}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/academies/${aSlug}/${tSlug}`} style={{ display: "inline-flex", alignItems: "center", minHeight: "44px", padding: "0 4px", color: "var(--text-4)", textDecoration: "none" }}>{tech.name}</Link>
          <span aria-hidden="true">/</span>
          <span style={{ display: "inline-flex", alignItems: "center", padding: "0 4px", color: "var(--text-2)" }}>{sectionData?.label || section}</span>
        </nav>

        {/* Mobile-only equivalent of the desktop sidebar above, which is
            hidden below 768px (globals.css .sidebar-desktop) with no
            replacement — this is that replacement. Hidden on desktop via
            the existing .show-mobile utility. */}
        <MobileSectionNav
          academy={aSlug}
          technology={tSlug}
          currentSection={section}
          techName={tech.name}
          techIcon={tech.icon}
          accentColor="#6366F1"
          practiceExamsHref={practiceExamPaper ? practiceExamsHref : undefined}
          contentScope={tech.contentScope}
        />

        {/* T1 Part 3 — renders only for paths listed in data/page-trust.json */}
        <TrustLine path={`/academies/${aSlug}/${tSlug}/${section}`} />

        <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "8px" }}>
          {tech.name} — {sectionData?.label || section}
        </h1>
        <p style={{ color: "var(--text-3)", fontSize: "14px", marginBottom: "28px" }}>
          {sectionData?.description}
        </p>

        {/* Author badge */}
        <AuthorBadge section={section} accentColor="#6366F1" lastUpdated={lastUpdated?.date} />

        {/* Main content */}
        {isLabs ? (
          <LabsSection academy={aSlug} technology={tSlug} techName={tech.name} accentColor={"#6366F1"} />
        ) : (
          <>
          <ProgressTracker
            academy={aSlug}
            technology={tSlug}
            section={section}
            techName={tech.name}
            accentColor="#3B82F6"
          />
          <SectionContent
            academy={aSlug}
            technology={tSlug}
            section={section}
            techName={tech.name}
            techIcon={tech.icon}
            sectionLabel={sectionData?.label || section}
            accentColor="#6366F1"
            initialContent={initialContent}
            pageUrl={`https://synfracore.com/academies/${aSlug}/${tSlug}/${section}`}
          />
          </>
        )}

        {/* Quick Quiz */}
        {currentQuiz && currentQuiz.length > 0 && (
          <div style={{ marginTop: "40px" }}>
            <QuickQuiz questions={currentQuiz} techName={tech.name} accentColor="#6366F1" />
          </div>
        )}

        {/* Verification quiz — real, DB-backed questions, invisible until a section has some */}
        {!isLabs && (
          <SectionQuiz academy={aSlug} technology={tSlug} section={section} techName={tech.name} accentColor="#6366F1" />
        )}

        {/* What's next */}
        <WhatNext
          academy={aSlug}
          technology={tSlug}
          currentSection={section}
          techName={tech.name}
          accentColor="#6366F1"
          contentScope={tech.contentScope}
        />

        {/* Prev / Next navigation (simplified, WhatNext handles primary) */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "24px", paddingTop: "24px", borderTop: "1px solid var(--border)" }}>
          {prevSection ? (
            <Link href={`/academies/${aSlug}/${tSlug}/${prevSection.slug}`} prefetch={false} style={{ display: "flex", alignItems: "center", gap: "6px", textDecoration: "none", color: "var(--text-3)", fontSize: "13px" }}>
              ← {prevSection.label}
            </Link>
          ) : <div />}
          {nextSection ? (
            <Link href={`/academies/${aSlug}/${tSlug}/${nextSection.slug}`} prefetch={false} style={{ display: "flex", alignItems: "center", gap: "6px", textDecoration: "none", color: "var(--accent)", fontSize: "13px", fontWeight: 600 }}>
              {nextSection.label} →
            </Link>
          ) : <div />}
        </div>
      </main>
    </div>
  );
}
