// Phase 5 (2026-12-19): where the prep workbooks are linked from outside
// /prep. Pure data + lookups, no DOM; scripts/check-prep.mjs checks that
// every path here is a real page and every workbook slug exists.
import { getWorkbook, isListedWorkbook, prepWorkbooks, workbookItemIds } from "./index";

/** Site page → the workbook(s) its callout cards link to (a list shows
 * one card per workbook, in that order). */
export const PREP_ENTRY_LINKS: Record<string, string | string[]> = {
  // PREP17: hcc-em cards since its launch (2027-01-01); it has its own roadmap too.
  "/roadmaps/healthcare-coder": ["home-health", "hcc-em"],
  "/roadmaps/risk-adjustment-coder": "hcc-em",
  "/academies/healthcare/icd-10-cm": "hcc-em",
  "/academies/healthcare/home-health-coding": "home-health",
  "/academies/healthcare/coding-guidelines": "hcc-em",
  "/academies/healthcare/cpt": "hcc-em",
  "/roadmaps/data-analyst": ["mis", "data-engineer"], // PREP14: the data engineer workbook as the next step
  "/roadmaps/mis-executive": "mis",
  "/academies/data/mis-overview": "mis",
  "/academies/data/mis-executive": "mis",
  "/academies/data/excel": "excel-vba",
  "/roadmaps/devops-engineer": "devops",
  "/roadmaps/platform-engineer": ["devops", "k8s-openshift", "senior-platform"], // Phase 10: both (owner review, 2026-12-23); PREP19: the senior workbook as the next level
  "/academies/devops/linux": "devops",
  "/academies/devops/shell-scripting": "devops",
  "/academies/devops/git": "devops",
  "/academies/devops/docker": "devops",
  "/academies/devops/kubernetes": "k8s-openshift", // Phase 10: was devops (its basics stay linked from the workbook)
  "/academies/devops/openshift": ["k8s-openshift", "senior-platform"], // PREP19: the senior workbook as the next level
  "/academies/devops/helm": "k8s-openshift",
  "/academies/devops/jenkins": "devops",
  "/academies/devops/github-actions": "devops",
  "/academies/devops/terraform": "devops",
  "/academies/devops/argocd": "devops",
  "/academies/devops/prometheus": ["devops", "sre"], // PREP18: the reliability side
  // PREP11 (2026-12-23): the cloud workbook, on the cloud academy pages and the cloud roadmap.
  "/roadmaps/cloud-architect": "cloud",
  "/academies/cloud/cloud-fundamentals": "cloud",
  "/academies/cloud/aws": "cloud",
  "/academies/cloud/aws-ec2": "cloud",
  "/academies/cloud/aws-iam": "cloud",
  "/academies/cloud/aws-vpc": "cloud",
  "/academies/cloud/aws-s3": "cloud",
  "/academies/cloud/aws-rds": "cloud",
  "/academies/cloud/aws-lambda": "cloud",
  "/academies/cloud/aws-eks": ["cloud", "k8s-openshift"],
  "/academies/cloud/route53": "cloud",
  "/academies/cloud/cloudformation": "cloud",
  "/academies/cloud/azure": "cloud",
  "/academies/cloud/azure-vms": "cloud",
  "/academies/cloud/azure-vnets": "cloud",
  "/academies/cloud/azure-entra": "cloud",
  "/academies/cloud/azure-aks": ["cloud", "k8s-openshift"],
  "/academies/cloud/azure-devops": "cloud",
  "/academies/cloud/cloud-security": "cloud",
  "/academies/cloud/networking-security": "cloud",
  "/academies/cloud/landing-zones": "cloud",
  "/academies/cloud/cost-optimization": "cloud",
  "/academies/cloud/architecture-patterns": "cloud",
  "/academies/cloud/multi-cloud": "cloud",
  // PREP12 (2026-12-23): the AI-DevOps workbook, on the AI operations lessons and the AI engineer roadmap.
  // PREP15 (2026-12-28): the build-side AI engineer workbook first, then AI-DevOps for the serving side.
  "/roadmaps/ai-engineer": ["ai-engineer", "ai-devops"],
  "/academies/ai/llmops": "ai-devops",
  "/academies/ai/llm-engineering": ["ai-engineer", "ai-devops"],
  "/academies/ai/ai-evals": ["ai-engineer", "ai-devops"],
  "/academies/ai/ai-agents": ["ai-engineer", "ai-devops"],
  "/academies/ai/mcp": ["ai-engineer", "ai-devops"],
  "/academies/ai/rag": "ai-engineer",
  "/academies/devops/opentelemetry": "ai-devops",
  "/academies/security/ai-security": ["ai-engineer", "ai-devops"],
  // PREP13 (2026-12-25): the SOC workbook, on the security academy pages and the cybersecurity roadmap.
  "/roadmaps/cybersecurity-ethical-hacking": "soc",
  "/academies/security/soc": "soc",
  "/academies/security/siem": "soc",
  "/academies/security/incident-response": "soc",
  "/academies/security/security-fundamentals": "soc",
  "/academies/security/network-security": "soc",
  "/academies/security/cloud-security": "soc",
  "/academies/devops/splunk": "soc",
  "/academies/devops/elk-stack": ["soc", "sre"], // PREP18
  // PREP14 (2026-12-27): the data engineer workbook, on the data academy pages and the data engineer roadmap.
  "/roadmaps/data-engineer": "data-engineer",
  "/academies/data/sql": "data-engineer",
  "/academies/data/pandas": "data-engineer",
  "/academies/data/spark": "data-engineer",
  "/academies/data/airflow": "data-engineer",
  "/academies/data/dbt": "data-engineer",
  "/academies/data/cloud-data-warehouses": "data-engineer",
  "/academies/data/python-mis-advanced": ["mis", "data-engineer"],
  "/academies/devops/kafka": "data-engineer",
  // PREP16 (2026-12-29): the QA & Test Automation workbook, on its new roadmap and the REST API design lessons.
  "/roadmaps/qa-automation-engineer": "qa-automation",
  "/academies/web-dev/rest-api-design": "qa-automation",
  // PREP18 (2027-01-02): the SRE workbook, on the SRE roadmap and the observability and reliability lessons.
  "/roadmaps/sre-engineer": "sre",
  // PREP18 (2027-01-02): the AI-DevOps path's own roadmap.
  "/roadmaps/ai-devops-engineer": "ai-devops",
  "/academies/devops/slo-error-budgets": "sre",
  "/academies/devops/incident": "sre",
  "/academies/devops/ha-dr": "sre",
  "/academies/devops/loki": "sre",
  // PREP19 (2027-01-02): the senior platform workbook, on its own roadmap.
  "/roadmaps/senior-platform-engineer": "senior-platform",
};

export type PrepCard = { slug: string; title: string; tagline: string; items: number; color: string };

export function prepCard(slug: string): PrepCard | undefined {
  // A workbook in expert review gets no card anywhere (PREP17).
  const w = isListedWorkbook(slug) ? getWorkbook(slug) : undefined;
  return w && { slug: w.slug, title: w.title, tagline: w.tagline, items: workbookItemIds(w).length, color: w.color };
}

export function prepCardsForPath(path: string): PrepCard[] {
  const v = PREP_ENTRY_LINKS[path];
  const slugs = v === undefined ? [] : Array.isArray(v) ? v : [v];
  return slugs.map((s) => prepCard(s)).filter((c): c is PrepCard => Boolean(c));
}


/** Phase 7: the workbooks /interview shows first, most relevant first
 * (owner-curated). check:prep fails on an unknown slug. The strip is
 * topped up from the registry order when this lists fewer than asked. */
export const PREP_INTERVIEW_FEATURED: string[] = ["mis", "devops", "cloud", "k8s-openshift", "ai-devops", "ai-engineer", "qa-automation", "sre", "senior-platform", "soc", "data-engineer", "home-health", "hcc-em", "excel-vba"];

export function featuredPrepCards(n = 3): PrepCard[] {
  const order = [...new Set([...PREP_INTERVIEW_FEATURED, ...prepWorkbooks.map((w) => w.slug)])];
  return order.map((slug) => prepCard(slug)).filter((c): c is PrepCard => Boolean(c)).slice(0, n);
}

/** The Home Health practice chart whose emrCase is this Practice EMR case
 * (c01–c10 ↔ case-01–case-10, read from the chart data, not a second list). */
export function practiceChartForEmrCase(caseId: string): { href: string; title: string; related: boolean } | undefined {
  for (const section of getWorkbook("home-health")?.sections ?? []) {
    for (const item of section.items) {
      if (item.type === "chart" && item.emrCase?.id === caseId) {
        return { href: `/prep/home-health/${section.slug}#${item.id}`, title: item.title, related: Boolean(item.emrCase?.related) };
      }
    }
  }
  return undefined;
}
