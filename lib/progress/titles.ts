// DASH2 fix 4 (2026-12-19): real titles for the dashboard instead of
// slug-cased text ("Power bi", "Mis", "docker dca practice"). Titles come
// from the content registry (academies, /learn boards, career tracks, prep
// workbooks, section labels) and the generated practice-set / interview-role
// title map. slugTitle() with its small acronym map is only the fallback
// for a slug that has no title anywhere (e.g. a question-bank paper, whose
// title lives only in the database). Pure (no DB), fixture-tested.
import { getAllTechnologies, getTechnology } from "@/lib/data/academies";
import { getChapter, getSubject } from "@/lib/data/education";
import { nonTechSections, techSections } from "@/lib/data/navigation";
import { getWorkbook } from "@/lib/data/prep";
import { getTrack, getTrackModule } from "@/lib/data/tracks/cybersecurity";
import { INTERVIEW_ROLE_TITLES, PRACTICE_SET_TITLES } from "@/lib/data/titles.generated";
import { PREP_ACADEMY, prepItemLabel } from "./prepProgress";

/** Words that are not plain Title Case. Keys are lower case. */
export const ACRONYMS: Record<string, string> = {
  ai: "AI", ml: "ML", bi: "BI", mis: "MIS", sql: "SQL", aws: "AWS", gcp: "GCP", dca: "DCA",
  vba: "VBA", oasis: "OASIS", poc: "POC", sdoh: "SDOH", emr: "EMR", icd: "ICD", cm: "CM",
  pcs: "PCS", cpt: "CPT", hcc: "HCC", api: "API", ci: "CI", cd: "CD", ui: "UI", ux: "UX",
  llm: "LLM", llmops: "LLMOps", rag: "RAG", nlp: "NLP", seo: "SEO", it: "IT", os: "OS",
  dbms: "DBMS", dsa: "DSA", html: "HTML", css: "CSS", pca: "PCA", capa: "CAPA",
  rhcsa: "RHCSA", jee: "JEE", neet: "NEET", upsc: "UPSC", ssc: "SSC", rrb: "RRB",
  ctet: "CTET", cdp: "CDP", gate: "GATE", hal: "HAL", ibps: "IBPS", sbi: "SBI", cbse: "CBSE",
  icse: "ICSE", ncert: "NCERT", pyq: "PYQ", faq: "FAQ", sre: "SRE", hr: "HR", kpi: "KPI",
  etl: "ETL", erp: "ERP", crm: "CRM", iot: "IoT", devops: "DevOps", devsecops: "DevSecOps",
  postgresql: "PostgreSQL", mysql: "MySQL", mongodb: "MongoDB", nosql: "NoSQL",
  typescript: "TypeScript", javascript: "JavaScript", nodejs: "Node.js", github: "GitHub",
  gitlab: "GitLab", dynamodb: "DynamoDB", powershell: "PowerShell",
};

/** Fallback only: "docker-dca-practice" -> "Docker DCA Practice". */
export function slugTitle(slug: string): string {
  return slug
    .split(/[-_/\s]+/)
    .filter(Boolean)
    .map((w) => ACRONYMS[w.toLowerCase()] ?? w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

let techBySlug: Map<string, string> | null = null;

/** A technology's own title. /learn content is academy "education" with a
 * "board/subject" technology; career tracks are "roadmaps"; prep workbooks
 * are "prep". */
export function technologyTitle(academy: string | null | undefined, technology: string): string {
  return registryTechnologyTitle(academy, technology) ?? slugTitle(technology);
}

/** The registry title, or null when the content registry has none. */
export function registryTechnologyTitle(academy: string | null | undefined, technology: string): string | null {
  if (academy === "education" && technology.includes("/")) {
    const [board, subject] = technology.split("/");
    const s = getSubject(board, subject);
    if (s) return s.name;
  }
  if (academy === "roadmaps") {
    const t = getTrack(technology);
    if (t) return t.title;
  }
  if (academy === PREP_ACADEMY) {
    const w = getWorkbook(technology);
    if (w) return w.title;
  }
  if (academy) {
    const t = getTechnology(academy, technology);
    if (t) return t.name;
  }
  // Same slug under another academy (e.g. a renamed academy's old rows).
  techBySlug ??= new Map(getAllTechnologies().map((t) => [t.slug, t.name]));
  return techBySlug.get(technology) ?? null;
}

/** A section's own label ("Intermediate", "Interview Q&A", a track module
 * or /learn chapter title). */
export function sectionTitle(academy: string | null | undefined, technology: string, section: string): string {
  if (academy === "education" && technology.includes("/")) {
    const [board, subject] = technology.split("/");
    const c = getChapter(board, subject, section);
    if (c) return c.title;
  }
  if (academy === "roadmaps") {
    const m = getTrackModule(technology, section);
    if (m) return m.title;
  }
  const s = techSections.find((x) => x.slug === section) ?? nonTechSections.find((x) => x.slug === section);
  return s ? s.label : slugTitle(section);
}

/** "Power BI — Intermediate"; a prep item reads "Section: Item". */
export function topicTitle(academy: string | null | undefined, technology: string, section?: string | null): string {
  const sec = section || "overview";
  if (academy === PREP_ACADEMY) {
    const item = prepItemLabel(technology, sec);
    if (item) return item;
  }
  return `${technologyTitle(academy, technology)} — ${sectionTitle(academy, technology, sec)}`;
}

/** A saved topic's title: from the registry when its technology is known,
 * else the title stored with the bookmark. */
export function bookmarkTitle(b: { academy_slug: string | null; technology_slug: string | null; section_slug: string | null; title: string | null }): string {
  if (b.technology_slug && registryTechnologyTitle(b.academy_slug, b.technology_slug)) return topicTitle(b.academy_slug, b.technology_slug, b.section_slug);
  return b.title || (b.technology_slug ? topicTitle(b.academy_slug, b.technology_slug, b.section_slug) : "Saved topic");
}

/** A practice set's own title, or null if the slug is unknown. */
export function practiceSetTitle(slug: string): string | null {
  return PRACTICE_SET_TITLES[slug] ?? null;
}

/** An interview role's own title ("Data Analyst"), else the fallback. */
export function interviewRoleTitle(slug: string): string {
  return INTERVIEW_ROLE_TITLES[slug] ?? slugTitle(slug);
}
