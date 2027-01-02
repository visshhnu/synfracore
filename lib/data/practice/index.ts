// Phase-B2 Part 1.2: index of every static practice set. Add a new set by
// creating lib/data/practice/sets/<slug>.ts and listing it here — both
// /practice (hub) and /practice/[slug] (generateStaticParams) read from
// this single source of truth.
import type { PracticeSet } from "./types";
import { homeHealthIcd10Practice } from "./sets/home-health-icd10-practice";
import { oasisPocPractice } from "./sets/oasis-poc-practice";
import { prometheusPcaPractice } from "./sets/prometheus-pca-practice";
import { argoCapaPractice } from "./sets/argo-capa-practice";
import { dockerDcaPractice } from "./sets/docker-dca-practice";
import { rhcsaEx200Practice } from "./sets/rhcsa-ex200-practice";
import { typescriptPractice } from "./sets/typescript-practice";
import { nodejsPractice } from "./sets/nodejs-practice";
import { aiRagAgentsPractice } from "./sets/ai-rag-agents-practice";
import { aiEvalsLlmopsPractice } from "./sets/ai-evals-llmops-practice";
import { aiAtWorkPractice } from "./sets/ai-at-work-practice";
import { statisticsPractice } from "./sets/statistics-practice";
import { mlFundamentalsPractice } from "./sets/ml-fundamentals-practice";
import { rrbGeneralSciencePractice } from "./sets/rrb-general-science-practice";
import { ctetCdpPractice } from "./sets/ctet-cdp-practice";
import { examStrategyPractice } from "./sets/exam-strategy-practice";
import { seoPractice } from "./sets/seo-practice";
import { paidAdsAnalyticsPractice } from "./sets/paid-ads-analytics-practice";
import { contentEmailPractice } from "./sets/content-email-practice";
import { cybersecurityLevel1Practice } from "./sets/cybersecurity-level-1";
import { cybersecurityLevel2Practice } from "./sets/cybersecurity-level-2";
import { cybersecurityLevel3Practice } from "./sets/cybersecurity-level-3";
import { cybersecurityMockExam } from "./sets/cybersecurity-mock-exam";
import { prepHomeHealthMock } from "./sets/prep-home-health-mock";
import { prepMisMock } from "./sets/prep-mis-mock";
import { prepExcelVbaMock } from "./sets/prep-excel-vba-mock";
import { prepDevopsMock } from "./sets/prep-devops-mock";
import { prepK8sOpenshiftMock } from "./sets/prep-k8s-openshift-mock";
import { prepCloudMock } from "./sets/prep-cloud-mock";
import { prepAiDevopsMock } from "./sets/prep-ai-devops-mock";
import { prepSocMock } from "./sets/prep-soc-mock";
import { prepDataEngineerMock } from "./sets/prep-data-engineer-mock";
import { prepAiEngineerMock } from "./sets/prep-ai-engineer-mock";
import { prepQaAutomationMock } from "./sets/prep-qa-automation-mock";
import { prepHccEmMock } from "./sets/prep-hcc-em-mock";
import { prepSreMock } from "./sets/prep-sre-mock";
import { prepSeniorPlatformMock } from "./sets/prep-senior-platform-mock";

/** Every set, including any in expert review (status "review"): the
 * /practice/<slug> pages build from this. The hub, sitemap and Daily pool
 * read `practiceSets` (listed only). */
export const allPracticeSets: PracticeSet[] = [
  homeHealthIcd10Practice,
  oasisPocPractice,
  prometheusPcaPractice,
  argoCapaPractice,
  dockerDcaPractice,
  rhcsaEx200Practice,
  typescriptPractice,
  nodejsPractice,
  aiRagAgentsPractice,
  aiEvalsLlmopsPractice,
  aiAtWorkPractice,
  statisticsPractice,
  mlFundamentalsPractice,
  rrbGeneralSciencePractice,
  ctetCdpPractice,
  examStrategyPractice,
  seoPractice,
  paidAdsAnalyticsPractice,
  contentEmailPractice,
  cybersecurityLevel1Practice,
  cybersecurityLevel2Practice,
  cybersecurityLevel3Practice,
  // Prep workbook mock tests (each /prep workbook links to its own).
  prepHomeHealthMock,
  prepMisMock,
  prepExcelVbaMock,
  prepDevopsMock,
  prepK8sOpenshiftMock,
  prepCloudMock,
  prepAiDevopsMock,
  prepSocMock,
  prepDataEngineerMock,
  prepAiEngineerMock,
  prepQaAutomationMock,
  prepHccEmMock, // PREP17: status "review" (hidden until coder sign-off)
  prepSreMock, // PREP18
  prepSeniorPlatformMock, // PREP19
];

/** Listed sets only (no status). */
export const practiceSets: PracticeSet[] = allPracticeSets.filter((s) => !s.status);

// SEC1 Stage 3: timed mock exams. Validated like every set (the sets folder
// is what validate:practice reads) but deliberately NOT in practiceSets:
// no untimed /practice page and no Daily-pool questions. Each is linked
// from its track (lib/data/tracks/*.ts, `mockExam.setSlug`).
export const mockExamSets: PracticeSet[] = [cybersecurityMockExam];

export function getMockExamSet(slug: string): PracticeSet | undefined {
  return mockExamSets.find((s) => s.slug === slug);
}

export function getPracticeSet(slug: string): PracticeSet | undefined {
  return allPracticeSets.find((s) => s.slug === slug);
}

/** Every page to build, review sets included (they are noindex). */
export function getAllPracticeSlugs(): string[] {
  return allPracticeSets.map((s) => s.slug);
}

export function getPracticeSetsByAcademy(): Map<string, PracticeSet[]> {
  const map = new Map<string, PracticeSet[]>();
  for (const set of practiceSets) {
    if (!map.has(set.academy)) map.set(set.academy, []);
    map.get(set.academy)!.push(set);
  }
  return map;
}
