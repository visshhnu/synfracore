// SynfraCore — page-weight budget (PERF2, 2026-12-16).
//
// Every cache hit on the live Worker parses the page's whole prerendered
// entry (HTML + RSC) and hashes the body (docs/perf/slow-pages-2026-12.md,
// Q4/Q5), so page weight is CPU on Workers Free (10 ms per request). This
// check reads the build output (.next/server/app, which the OpenNext build
// produces too) and fails when a budgeted page grows past its budget + 10 %.
//
//   node scripts/check-page-weight.mjs                 check (needs a build)
//   node scripts/check-page-weight.mjs --if-built      check, or SKIP when there is no build output
//   node scripts/check-page-weight.mjs --measure       print the table only
//   node scripts/check-page-weight.mjs --write-budget  record the current sizes as the budget
//   node scripts/check-page-weight.mjs --self-test     test the logic on in-memory fixtures
//
// Budget: scripts/perf/page-weight-budget.json (raw bytes, uncompressed:
// what the Worker parses). Raise it only deliberately, in a reviewed PR.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = join(ROOT, ".next", "server", "app");
const BUDGET_FILE = join(ROOT, "scripts", "perf", "page-weight-budget.json");
export const TOLERANCE = 0.10;

// route -> prerender file stem under .next/server/app
export const PAGES = {
  "/": "index",
  "/academies": "academies",
  "/privacy": "privacy",
  "/academies/devops/linux/fundamentals": "academies/devops/linux/fundamentals",
  "/roadmaps/cybersecurity-ethical-hacking": "roadmaps/cybersecurity-ethical-hacking",
  // Prep workbooks (Phase 1, 2026-12-18): hub, workbook home, both pilot
  // sections and the print view (every answer inline: the heaviest page).
  "/prep": "prep",
  "/prep/home-health": "prep/home-health",
  "/prep/home-health/doubts": "prep/home-health/doubts",
  "/prep/home-health/glossary": "prep/home-health/glossary",
  "/prep/home-health/print": "prep/home-health/print",
  // Phase 2 (2026-12-19): the heaviest new sections, plus the mock test.
  "/prep/home-health/practice-charts": "prep/home-health/practice-charts",
  "/prep/home-health/coding-rules": "prep/home-health/coding-rules",
  "/prep/home-health/interview-questions": "prep/home-health/interview-questions",
  "/prep/home-health/sdoh": "prep/home-health/sdoh",
  "/practice/prep-home-health-mock": "practice/prep-home-health-mock",
  // Home Health print split into 4 parts (2026-12-19; was one 599 KB page).
  "/prep/home-health/print/basics": "prep/home-health/print/basics",
  "/prep/home-health/print/coding": "prep/home-health/print/coding",
  "/prep/home-health/print/practice-charts": "prep/home-health/print/practice-charts",
  "/prep/home-health/print/interview": "prep/home-health/print/interview",
  // Phase 3 (2026-12-19), MIS: the workbook home, the heaviest sections
  // (stored SQL/pandas outputs), every print part (each kept lighter than
  // the homepage) and the mock test.
  "/prep/mis": "prep/mis",
  "/prep/mis/sql-tasks": "prep/mis/sql-tasks",
  "/prep/mis/sql-tasks-advanced": "prep/mis/sql-tasks-advanced",
  "/prep/mis/python-tasks": "prep/mis/python-tasks",
  "/prep/mis/print/sql": "prep/mis/print/sql",
  "/prep/mis/print/sql-advanced": "prep/mis/print/sql-advanced",
  "/prep/mis/print/power-query-power-bi": "prep/mis/print/power-query-power-bi",
  "/prep/mis/print/python-senior": "prep/mis/print/python-senior",
  "/practice/prep-mis-mock": "practice/prep-mis-mock",
  // Phase 4 (2026-12-19), Excel & VBA: the workbook home, the heaviest
  // sections (code-heavy labs, Excel tasks), every print part and the mock.
  "/prep/excel-vba": "prep/excel-vba",
  "/prep/excel-vba/excel-tasks": "prep/excel-vba/excel-tasks",
  "/prep/excel-vba/vba-labs": "prep/excel-vba/vba-labs",
  "/prep/excel-vba/vba-labs-advanced": "prep/excel-vba/vba-labs-advanced",
  "/prep/excel-vba/print/excel": "prep/excel-vba/print/excel",
  "/prep/excel-vba/print/vba-labs": "prep/excel-vba/print/vba-labs",
  "/prep/excel-vba/print/vba-labs-advanced": "prep/excel-vba/print/vba-labs-advanced",
  "/prep/excel-vba/print/interview": "prep/excel-vba/print/interview",
  // Phase 9: the DevOps workbook, its heaviest sections and every print part.
  "/prep/devops": "prep/devops",
  "/prep/devops/linux-tasks": "prep/devops/linux-tasks",
  "/prep/devops/shell-tasks": "prep/devops/shell-tasks",
  "/prep/devops/git": "prep/devops/git",
  "/prep/devops/docker": "prep/devops/docker",
  "/prep/devops/kubernetes": "prep/devops/kubernetes",
  "/prep/devops/cicd": "prep/devops/cicd",
  "/prep/devops/terraform": "prep/devops/terraform",
  "/prep/devops/monitoring": "prep/devops/monitoring",
  "/prep/devops/troubleshooting": "prep/devops/troubleshooting",
  "/prep/devops/interview-questions": "prep/devops/interview-questions",
  "/prep/devops/print/linux-shell": "prep/devops/print/linux-shell",
  "/prep/devops/print/git-docker": "prep/devops/print/git-docker",
  "/prep/devops/print/kubernetes": "prep/devops/print/kubernetes",
  "/prep/devops/print/pipelines": "prep/devops/print/pipelines",
  "/prep/devops/print/operate": "prep/devops/print/operate",
  "/prep/devops/print/interview": "prep/devops/print/interview",
  "/practice/prep-devops-mock": "practice/prep-devops-mock",
  // Phase 10 (2026-12-22): the Kubernetes & OpenShift workbook, every page.
  "/prep/k8s-openshift": "prep/k8s-openshift",
  "/prep/k8s-openshift/one-hour-plan": "prep/k8s-openshift/one-hour-plan",
  "/prep/k8s-openshift/doubts": "prep/k8s-openshift/doubts",
  "/prep/k8s-openshift/core-objects": "prep/k8s-openshift/core-objects",
  "/prep/k8s-openshift/scheduling": "prep/k8s-openshift/scheduling",
  "/prep/k8s-openshift/networking": "prep/k8s-openshift/networking",
  "/prep/k8s-openshift/storage": "prep/k8s-openshift/storage",
  "/prep/k8s-openshift/security": "prep/k8s-openshift/security",
  "/prep/k8s-openshift/troubleshooting": "prep/k8s-openshift/troubleshooting",
  "/prep/k8s-openshift/cluster-ops": "prep/k8s-openshift/cluster-ops",
  "/prep/k8s-openshift/openshift-essentials": "prep/k8s-openshift/openshift-essentials",
  "/prep/k8s-openshift/openshift-ops": "prep/k8s-openshift/openshift-ops",
  "/prep/k8s-openshift/helm-gitops": "prep/k8s-openshift/helm-gitops",
  "/prep/k8s-openshift/scenarios": "prep/k8s-openshift/scenarios",
  "/prep/k8s-openshift/interview-questions": "prep/k8s-openshift/interview-questions",
  "/prep/k8s-openshift/hr-round": "prep/k8s-openshift/hr-round",
  "/prep/k8s-openshift/study-plan": "prep/k8s-openshift/study-plan",
  "/prep/k8s-openshift/print": "prep/k8s-openshift/print",
  "/prep/k8s-openshift/print/objects": "prep/k8s-openshift/print/objects",
  "/prep/k8s-openshift/print/scheduling-network": "prep/k8s-openshift/print/scheduling-network",
  "/prep/k8s-openshift/print/storage-security": "prep/k8s-openshift/print/storage-security",
  "/prep/k8s-openshift/print/operate": "prep/k8s-openshift/print/operate",
  "/prep/k8s-openshift/print/openshift": "prep/k8s-openshift/print/openshift",
  "/prep/k8s-openshift/print/scenarios": "prep/k8s-openshift/print/scenarios",
  "/prep/k8s-openshift/print/interview": "prep/k8s-openshift/print/interview",
  "/practice/prep-k8s-openshift-mock": "practice/prep-k8s-openshift-mock",
  "/paths/kubernetes-openshift-engineer": "paths/kubernetes-openshift-engineer",
  // PREP11 (2026-12-23): the Cloud Engineer (AWS + Azure) workbook, every page,
  // its mock and path, and pages that gained its entry point.
  "/prep/cloud": "prep/cloud",
  "/prep/cloud/one-hour-plan": "prep/cloud/one-hour-plan",
  "/prep/cloud/doubts": "prep/cloud/doubts",
  "/prep/cloud/fundamentals": "prep/cloud/fundamentals",
  "/prep/cloud/identity": "prep/cloud/identity",
  "/prep/cloud/networking": "prep/cloud/networking",
  "/prep/cloud/compute": "prep/cloud/compute",
  "/prep/cloud/storage": "prep/cloud/storage",
  "/prep/cloud/serverless": "prep/cloud/serverless",
  "/prep/cloud/iac": "prep/cloud/iac",
  "/prep/cloud/security": "prep/cloud/security",
  "/prep/cloud/cost": "prep/cloud/cost",
  "/prep/cloud/troubleshooting": "prep/cloud/troubleshooting",
  "/prep/cloud/architecture": "prep/cloud/architecture",
  "/prep/cloud/interview-questions": "prep/cloud/interview-questions",
  "/prep/cloud/hr-round": "prep/cloud/hr-round",
  "/prep/cloud/study-plan": "prep/cloud/study-plan",
  "/prep/cloud/print": "prep/cloud/print",
  "/prep/cloud/print/foundations": "prep/cloud/print/foundations",
  "/prep/cloud/print/network": "prep/cloud/print/network",
  "/prep/cloud/print/compute-storage": "prep/cloud/print/compute-storage",
  "/prep/cloud/print/iac-security": "prep/cloud/print/iac-security",
  "/prep/cloud/print/operate": "prep/cloud/print/operate",
  "/prep/cloud/print/interview": "prep/cloud/print/interview",
  "/practice/prep-cloud-mock": "practice/prep-cloud-mock",
  "/paths/cloud-engineer-aws-azure": "paths/cloud-engineer-aws-azure",
  "/roadmaps/cloud-architect": "roadmaps/cloud-architect",
  "/academies/cloud/aws": "academies/cloud/aws",
  "/academies/cloud/azure": "academies/cloud/azure",
  // PREP12 (2026-12-23): the AI-DevOps workbook, every page, its mock and
  // path, and pages that gained its entry point.
  "/prep/ai-devops": "prep/ai-devops",
  "/prep/ai-devops/one-hour-plan": "prep/ai-devops/one-hour-plan",
  "/prep/ai-devops/doubts": "prep/ai-devops/doubts",
  "/prep/ai-devops/foundations": "prep/ai-devops/foundations",
  "/prep/ai-devops/serving": "prep/ai-devops/serving",
  "/prep/ai-devops/gpu": "prep/ai-devops/gpu",
  "/prep/ai-devops/pipelines": "prep/ai-devops/pipelines",
  "/prep/ai-devops/llmops": "prep/ai-devops/llmops",
  "/prep/ai-devops/observability": "prep/ai-devops/observability",
  "/prep/ai-devops/aiops": "prep/ai-devops/aiops",
  "/prep/ai-devops/agents-cicd": "prep/ai-devops/agents-cicd",
  "/prep/ai-devops/security-governance": "prep/ai-devops/security-governance",
  "/prep/ai-devops/cost-capacity": "prep/ai-devops/cost-capacity",
  "/prep/ai-devops/troubleshooting": "prep/ai-devops/troubleshooting",
  "/prep/ai-devops/architecture": "prep/ai-devops/architecture",
  "/prep/ai-devops/interview-questions": "prep/ai-devops/interview-questions",
  "/prep/ai-devops/hr-round": "prep/ai-devops/hr-round",
  "/prep/ai-devops/study-plan": "prep/ai-devops/study-plan",
  "/prep/ai-devops/print": "prep/ai-devops/print",
  "/prep/ai-devops/print/foundations": "prep/ai-devops/print/foundations",
  "/prep/ai-devops/print/gpu-pipelines": "prep/ai-devops/print/gpu-pipelines",
  "/prep/ai-devops/print/llmops": "prep/ai-devops/print/llmops",
  "/prep/ai-devops/print/aiops-security": "prep/ai-devops/print/aiops-security",
  "/prep/ai-devops/print/operate": "prep/ai-devops/print/operate",
  "/prep/ai-devops/print/interview": "prep/ai-devops/print/interview",
  "/practice/prep-ai-devops-mock": "practice/prep-ai-devops-mock",
  "/paths/ai-devops-mlops-engineer": "paths/ai-devops-mlops-engineer",
  // PREP13 (2026-12-25): the SOC workbook, its mock and path.
  "/prep/soc": "prep/soc",
  "/prep/soc/one-hour-plan": "prep/soc/one-hour-plan",
  "/prep/soc/doubts": "prep/soc/doubts",
  "/prep/soc/foundations": "prep/soc/foundations",
  "/prep/soc/logs": "prep/soc/logs",
  "/prep/soc/siem": "prep/soc/siem",
  "/prep/soc/triage": "prep/soc/triage",
  "/prep/soc/incident-response": "prep/soc/incident-response",
  "/prep/soc/endpoint-network": "prep/soc/endpoint-network",
  "/prep/soc/phishing": "prep/soc/phishing",
  "/prep/soc/cloud-monitoring": "prep/soc/cloud-monitoring",
  "/prep/soc/threat-intel": "prep/soc/threat-intel",
  "/prep/soc/compliance": "prep/soc/compliance",
  "/prep/soc/troubleshooting": "prep/soc/troubleshooting",
  "/prep/soc/interview-questions": "prep/soc/interview-questions",
  "/prep/soc/hr-round": "prep/soc/hr-round",
  "/prep/soc/study-plan": "prep/soc/study-plan",
  "/prep/soc/print": "prep/soc/print",
  "/prep/soc/print/foundations": "prep/soc/print/foundations",
  "/prep/soc/print/logs": "prep/soc/print/logs",
  "/prep/soc/print/siem-triage": "prep/soc/print/siem-triage",
  "/prep/soc/print/respond": "prep/soc/print/respond",
  "/prep/soc/print/cloud-intel": "prep/soc/print/cloud-intel",
  "/prep/soc/print/interview": "prep/soc/print/interview",
  "/practice/prep-soc-mock": "practice/prep-soc-mock",
  "/paths/soc-analyst": "paths/soc-analyst",
  "/prep/data-engineer": "prep/data-engineer",
  "/prep/data-engineer/one-hour-plan": "prep/data-engineer/one-hour-plan",
  "/prep/data-engineer/doubts": "prep/data-engineer/doubts",
  "/prep/data-engineer/foundations": "prep/data-engineer/foundations",
  "/prep/data-engineer/sql": "prep/data-engineer/sql",
  "/prep/data-engineer/python": "prep/data-engineer/python",
  "/prep/data-engineer/spark": "prep/data-engineer/spark",
  "/prep/data-engineer/orchestration": "prep/data-engineer/orchestration",
  "/prep/data-engineer/dbt": "prep/data-engineer/dbt",
  "/prep/data-engineer/table-formats": "prep/data-engineer/table-formats",
  "/prep/data-engineer/streaming": "prep/data-engineer/streaming",
  "/prep/data-engineer/data-quality": "prep/data-engineer/data-quality",
  "/prep/data-engineer/cloud-platforms": "prep/data-engineer/cloud-platforms",
  "/prep/data-engineer/troubleshooting": "prep/data-engineer/troubleshooting",
  "/prep/data-engineer/interview-questions": "prep/data-engineer/interview-questions",
  "/prep/data-engineer/system-design": "prep/data-engineer/system-design",
  "/prep/data-engineer/hr-round": "prep/data-engineer/hr-round",
  "/prep/data-engineer/study-plan": "prep/data-engineer/study-plan",
  "/prep/data-engineer/print": "prep/data-engineer/print",
  "/prep/data-engineer/print/foundations": "prep/data-engineer/print/foundations",
  "/prep/data-engineer/print/sql": "prep/data-engineer/print/sql",
  "/prep/data-engineer/print/python-spark": "prep/data-engineer/print/python-spark",
  "/prep/data-engineer/print/orchestration-dbt": "prep/data-engineer/print/orchestration-dbt",
  "/prep/data-engineer/print/tables-streaming": "prep/data-engineer/print/tables-streaming",
  "/prep/data-engineer/print/quality-cloud": "prep/data-engineer/print/quality-cloud",
  "/prep/data-engineer/print/interview": "prep/data-engineer/print/interview",
  "/prep/data-engineer/print/design-plan": "prep/data-engineer/print/design-plan",
  "/practice/prep-data-engineer-mock": "practice/prep-data-engineer-mock",
  "/paths/data-engineer": "paths/data-engineer",
  // PREP15 (2026-12-28): the AI Engineer workbook, its parts, mock and path.
  "/prep/ai-engineer": "prep/ai-engineer",
  "/prep/ai-engineer/one-hour-plan": "prep/ai-engineer/one-hour-plan",
  "/prep/ai-engineer/doubts": "prep/ai-engineer/doubts",
  "/prep/ai-engineer/foundations": "prep/ai-engineer/foundations",
  "/prep/ai-engineer/prompting": "prep/ai-engineer/prompting",
  "/prep/ai-engineer/rag": "prep/ai-engineer/rag",
  "/prep/ai-engineer/agents": "prep/ai-engineer/agents",
  "/prep/ai-engineer/mcp": "prep/ai-engineer/mcp",
  "/prep/ai-engineer/frameworks": "prep/ai-engineer/frameworks",
  "/prep/ai-engineer/evaluation": "prep/ai-engineer/evaluation",
  "/prep/ai-engineer/guardrails": "prep/ai-engineer/guardrails",
  "/prep/ai-engineer/cost-latency": "prep/ai-engineer/cost-latency",
  "/prep/ai-engineer/shipping": "prep/ai-engineer/shipping",
  "/prep/ai-engineer/troubleshooting": "prep/ai-engineer/troubleshooting",
  "/prep/ai-engineer/interview-questions": "prep/ai-engineer/interview-questions",
  "/prep/ai-engineer/system-design": "prep/ai-engineer/system-design",
  "/prep/ai-engineer/hr-round": "prep/ai-engineer/hr-round",
  "/prep/ai-engineer/study-plan": "prep/ai-engineer/study-plan",
  "/prep/ai-engineer/print": "prep/ai-engineer/print",
  "/prep/ai-engineer/print/foundations": "prep/ai-engineer/print/foundations",
  "/prep/ai-engineer/print/prompting-rag": "prep/ai-engineer/print/prompting-rag",
  "/prep/ai-engineer/print/agents-mcp": "prep/ai-engineer/print/agents-mcp",
  "/prep/ai-engineer/print/frameworks-evals": "prep/ai-engineer/print/frameworks-evals",
  "/prep/ai-engineer/print/guardrails-ops": "prep/ai-engineer/print/guardrails-ops",
  "/prep/ai-engineer/print/interview": "prep/ai-engineer/print/interview",
  "/prep/ai-engineer/print/design-plan": "prep/ai-engineer/print/design-plan",
  "/practice/prep-ai-engineer-mock": "practice/prep-ai-engineer-mock",
  "/paths/ai-engineer": "paths/ai-engineer",
  "/roadmaps/ai-engineer": "roadmaps/ai-engineer",
  // PREP16 (2026-12-29): the QA & Test Automation workbook, its mock, path and roadmap.
  "/prep/qa-automation": "prep/qa-automation",
  "/prep/qa-automation/one-hour-plan": "prep/qa-automation/one-hour-plan",
  "/prep/qa-automation/doubts": "prep/qa-automation/doubts",
  "/prep/qa-automation/foundations": "prep/qa-automation/foundations",
  "/prep/qa-automation/test-design": "prep/qa-automation/test-design",
  "/prep/qa-automation/playwright": "prep/qa-automation/playwright",
  "/prep/qa-automation/selenium": "prep/qa-automation/selenium",
  "/prep/qa-automation/api-testing": "prep/qa-automation/api-testing",
  "/prep/qa-automation/unit-tests": "prep/qa-automation/unit-tests",
  "/prep/qa-automation/test-data": "prep/qa-automation/test-data",
  "/prep/qa-automation/ci-gates": "prep/qa-automation/ci-gates",
  "/prep/qa-automation/flaky-tests": "prep/qa-automation/flaky-tests",
  "/prep/qa-automation/performance": "prep/qa-automation/performance",
  "/prep/qa-automation/accessibility-visual": "prep/qa-automation/accessibility-visual",
  "/prep/qa-automation/mobile": "prep/qa-automation/mobile",
  "/prep/qa-automation/ai-in-testing": "prep/qa-automation/ai-in-testing",
  "/prep/qa-automation/troubleshooting": "prep/qa-automation/troubleshooting",
  "/prep/qa-automation/interview-questions": "prep/qa-automation/interview-questions",
  "/prep/qa-automation/framework-design": "prep/qa-automation/framework-design",
  "/prep/qa-automation/hr-round": "prep/qa-automation/hr-round",
  "/prep/qa-automation/study-plan": "prep/qa-automation/study-plan",
  "/prep/qa-automation/print": "prep/qa-automation/print",
  "/prep/qa-automation/print/foundations": "prep/qa-automation/print/foundations",
  "/prep/qa-automation/print/playwright": "prep/qa-automation/print/playwright",
  "/prep/qa-automation/print/selenium-api": "prep/qa-automation/print/selenium-api",
  "/prep/qa-automation/print/unit-data-ci": "prep/qa-automation/print/unit-data-ci",
  "/prep/qa-automation/print/flaky-perf-a11y": "prep/qa-automation/print/flaky-perf-a11y",
  "/prep/qa-automation/print/interview": "prep/qa-automation/print/interview",
  "/prep/qa-automation/print/design-plan": "prep/qa-automation/print/design-plan",
  "/practice/prep-qa-automation-mock": "practice/prep-qa-automation-mock",
  "/paths/qa-automation": "paths/qa-automation",
  "/roadmaps/qa-automation-engineer": "roadmaps/qa-automation-engineer",
  // PREP18 (2027-01-02): the SRE workbook, its mock, and the pages that gained its card.
  "/prep/sre": "prep/sre",
  "/prep/sre/one-hour-plan": "prep/sre/one-hour-plan",
  "/prep/sre/doubts": "prep/sre/doubts",
  "/prep/sre/slis-slos": "prep/sre/slis-slos",
  "/prep/sre/error-budgets": "prep/sre/error-budgets",
  "/prep/sre/alerting": "prep/sre/alerting",
  "/prep/sre/observability": "prep/sre/observability",
  "/prep/sre/incident-response": "prep/sre/incident-response",
  "/prep/sre/postmortems": "prep/sre/postmortems",
  "/prep/sre/debugging": "prep/sre/debugging",
  "/prep/sre/reliability-design": "prep/sre/reliability-design",
  "/prep/sre/capacity": "prep/sre/capacity",
  "/prep/sre/toil-automation": "prep/sre/toil-automation",
  "/prep/sre/chaos": "prep/sre/chaos",
  "/prep/sre/k8s-reliability": "prep/sre/k8s-reliability",
  "/prep/sre/ai-in-sre": "prep/sre/ai-in-sre",
  "/prep/sre/coding-round": "prep/sre/coding-round",
  "/prep/sre/interview-questions": "prep/sre/interview-questions",
  "/prep/sre/system-design": "prep/sre/system-design",
  "/prep/sre/hr-round": "prep/sre/hr-round",
  "/prep/sre/study-plan": "prep/sre/study-plan",
  "/prep/sre/print": "prep/sre/print",
  "/prep/sre/print/slos": "prep/sre/print/slos",
  "/prep/sre/print/budgets-incidents": "prep/sre/print/budgets-incidents",
  "/prep/sre/print/alerting": "prep/sre/print/alerting",
  "/prep/sre/print/observability": "prep/sre/print/observability",
  "/prep/sre/print/debugging-chaos": "prep/sre/print/debugging-chaos",
  "/prep/sre/print/design-capacity": "prep/sre/print/design-capacity",
  "/prep/sre/print/toil-k8s": "prep/sre/print/toil-k8s",
  "/prep/sre/print/coding": "prep/sre/print/coding",
  "/prep/sre/print/interview": "prep/sre/print/interview",
  "/practice/prep-sre-mock": "practice/prep-sre-mock",
  "/roadmaps/sre-engineer": "roadmaps/sre-engineer",
  // PREP19 (2027-01-02): the Senior DevOps & Platform Engineer workbook, every section and print part, its mock, path and roadmap.
  "/prep/senior-platform": "prep/senior-platform",
  "/prep/senior-platform/one-hour-plan": "prep/senior-platform/one-hour-plan",
  "/prep/senior-platform/doubts": "prep/senior-platform/doubts",
  "/prep/senior-platform/senior-loop": "prep/senior-platform/senior-loop",
  "/prep/senior-platform/how-to-speak": "prep/senior-platform/how-to-speak",
  "/prep/senior-platform/coding-python": "prep/senior-platform/coding-python",
  "/prep/senior-platform/coding-python-advanced": "prep/senior-platform/coding-python-advanced",
  "/prep/senior-platform/coding-bash": "prep/senior-platform/coding-bash",
  "/prep/senior-platform/read-code": "prep/senior-platform/read-code",
  "/prep/senior-platform/design": "prep/senior-platform/design",
  "/prep/senior-platform/resume": "prep/senior-platform/resume",
  "/prep/senior-platform/openshift-labs": "prep/senior-platform/openshift-labs",
  "/prep/senior-platform/cloud-mapping": "prep/senior-platform/cloud-mapping",
  "/prep/senior-platform/ai-ops": "prep/senior-platform/ai-ops",
  "/prep/senior-platform/behavioural": "prep/senior-platform/behavioural",
  "/prep/senior-platform/job-search": "prep/senior-platform/job-search",
  "/prep/senior-platform/full-loop": "prep/senior-platform/full-loop",
  "/prep/senior-platform/six-week-plan": "prep/senior-platform/six-week-plan",
  "/prep/senior-platform/print": "prep/senior-platform/print",
  "/prep/senior-platform/print/loop": "prep/senior-platform/print/loop",
  "/prep/senior-platform/print/python": "prep/senior-platform/print/python",
  "/prep/senior-platform/print/python-advanced": "prep/senior-platform/print/python-advanced",
  "/prep/senior-platform/print/shell": "prep/senior-platform/print/shell",
  "/prep/senior-platform/print/review": "prep/senior-platform/print/review",
  "/prep/senior-platform/print/design": "prep/senior-platform/print/design",
  "/prep/senior-platform/print/resume-behavioural": "prep/senior-platform/print/resume-behavioural",
  "/prep/senior-platform/print/labs": "prep/senior-platform/print/labs",
  "/prep/senior-platform/print/mapping-ai-search": "prep/senior-platform/print/mapping-ai-search",
  "/practice/prep-senior-platform-mock": "practice/prep-senior-platform-mock",
  "/paths/senior-platform-engineer": "paths/senior-platform-engineer",
  "/roadmaps/senior-platform-engineer": "roadmaps/senior-platform-engineer",
  // PREP17 (in review: hidden, noindex) — budgets for new pages only.
  "/prep/hcc-em": "prep/hcc-em",
  "/prep/hcc-em/one-hour-plan": "prep/hcc-em/one-hour-plan",
  "/prep/hcc-em/doubts": "prep/hcc-em/doubts",
  "/prep/hcc-em/icd10-risk": "prep/hcc-em/icd10-risk",
  "/prep/hcc-em/ra-basics": "prep/hcc-em/ra-basics",
  "/prep/hcc-em/v28-py2027": "prep/hcc-em/v28-py2027",
  "/prep/hcc-em/documentation": "prep/hcc-em/documentation",
  "/prep/hcc-em/audits": "prep/hcc-em/audits",
  "/prep/hcc-em/em-foundations": "prep/hcc-em/em-foundations",
  "/prep/hcc-em/em-practice": "prep/hcc-em/em-practice",
  "/prep/hcc-em/charts": "prep/hcc-em/charts",
  "/prep/hcc-em/charts-2": "prep/hcc-em/charts-2",
  "/prep/hcc-em/tools-ai": "prep/hcc-em/tools-ai",
  "/prep/hcc-em/interview-questions": "prep/hcc-em/interview-questions",
  "/prep/hcc-em/coding-tests": "prep/hcc-em/coding-tests",
  "/prep/hcc-em/hr-round": "prep/hcc-em/hr-round",
  "/prep/hcc-em/study-plan": "prep/hcc-em/study-plan",
  "/prep/hcc-em/print": "prep/hcc-em/print",
  "/prep/hcc-em/print/coding": "prep/hcc-em/print/coding",
  "/prep/hcc-em/print/hcc-compliance": "prep/hcc-em/print/hcc-compliance",
  "/prep/hcc-em/print/em": "prep/hcc-em/print/em",
  "/prep/hcc-em/print/charts": "prep/hcc-em/print/charts",
  "/prep/hcc-em/print/interview": "prep/hcc-em/print/interview",
  "/practice/prep-hcc-em-mock": "practice/prep-hcc-em-mock",
  "/paths/hcc-em-coder": "paths/hcc-em-coder",
  "/academies/ai/llmops": "academies/ai/llmops",
  "/practice/prep-excel-vba-mock": "practice/prep-excel-vba-mock",
  // Phase 5 (2026-12-19): pages that gained a prep-workbook entry point.
  "/interview": "interview",
  "/roadmaps/healthcare-coder": "roadmaps/healthcare-coder",
  "/roadmaps/risk-adjustment-coder": "roadmaps/risk-adjustment-coder", // PREP17 launch (2027-01-01)
  "/roadmaps/ai-devops-engineer": "roadmaps/ai-devops-engineer", // PREP18 Option A (2027-01-02)
  "/paths/sre": "paths/sre", // PREP18 Option A (2027-01-02)
  "/roadmaps/data-analyst": "roadmaps/data-analyst",
  "/roadmaps/mis-executive": "roadmaps/mis-executive",
  "/academies/healthcare/home-health-coding": "academies/healthcare/home-health-coding",
  "/academies/data/mis-executive": "academies/data/mis-executive",
  "/academies/data/excel": "academies/data/excel",
  "/emr-practice/case-01": "emr-practice/case-01",
  // DASH2 (2026-12-19): /dashboard is dynamic (signed in), so it is measured
  // from the fixture render of the same component (DashboardScreen) with
  // fictional data — present only after `npm run build:dashboard-fixture`.
  "/dashboard": "fixture/dashboard",
  // Learning paths (Phase 8, 2026-12-20): the index and both paths.
  "/paths": "paths",
  "/paths/mis-executive": "paths/mis-executive",
  "/paths/home-health-coder": "paths/home-health-coder",
  "/paths/devops-engineer": "paths/devops-engineer",
  "/academies/devops/docker/labs": "academies/devops/docker/labs",
};

/** Pages measured only from a fixture build; skipped (not failed) when the
 * last build was a normal one. */
export const FIXTURE_PAGES = new Set(["/dashboard"]);

/** Bytes of the inline RSC payload (self.__next_f.push scripts) in an HTML page. */
export function inlineRscBytes(html) {
  let n = 0;
  for (const m of html.matchAll(/<script>self\.__next_f\.push\([\s\S]*?\)<\/script>/g)) n += Buffer.byteLength(m[0]);
  return n;
}

/** Sizes for one page from its HTML text and .rsc text. */
export function measure(html, rsc) {
  return {
    html: Buffer.byteLength(html),
    inlineRsc: inlineRscBytes(html),
    rsc: Buffer.byteLength(rsc),
  };
}

/** Problems for one page against its budget; [] when within budget + tolerance. */
export function overBudget(route, sizes, budget, tolerance = TOLERANCE) {
  const b = budget?.[route];
  if (!b) return [`${route}: no budget recorded (run --write-budget in a reviewed change)`];
  const out = [];
  for (const k of ["html", "inlineRsc", "rsc"]) {
    const limit = Math.floor(b[k] * (1 + tolerance));
    if (sizes[k] > limit) out.push(`${route}: ${k} ${sizes[k]} B > budget ${b[k]} B + ${Math.round(tolerance * 100)} % (${limit} B)`);
  }
  return out;
}

function readPages() {
  const res = {};
  for (const [route, stem] of Object.entries(PAGES)) {
    const h = join(APP, `${stem}.html`), r = join(APP, `${stem}.rsc`);
    if (!existsSync(h) || !existsSync(r)) {
      if (FIXTURE_PAGES.has(route)) { console.log(`check:page-weight: ${route} not measured — needs a fixture build (npm run build:dashboard-fixture).`); continue; }
      throw new Error(`missing prerender output for ${route} (${stem}.html/.rsc) — is the page still static?`);
    }
    res[route] = measure(readFileSync(h, "utf8"), readFileSync(r, "utf8"));
  }
  return res;
}

function table(sizes) {
  const kb = (n) => (n / 1024).toFixed(1);
  console.log("| Page | HTML KB | inline RSC KB | .rsc KB |\n|---|---|---|---|");
  for (const [route, s] of Object.entries(sizes)) console.log(`| ${route} | ${kb(s.html)} | ${kb(s.inlineRsc)} | ${kb(s.rsc)} |`);
}

function selfTest() {
  let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log(`  FAIL: ${m}`); } };
  const html = `<html><body><p>x</p><script>self.__next_f.push([1,"abc"])</script><script>other()</script></body></html>`;
  const s = measure(html, "0:abc");
  ok(s.inlineRsc === Buffer.byteLength(`<script>self.__next_f.push([1,"abc"])</script>`), "inline RSC counted, other scripts not");
  ok(s.html === Buffer.byteLength(html) && s.rsc === 5, "html and rsc byte counts");
  const budget = { "/": { html: 1000, inlineRsc: 500, rsc: 400 } };
  ok(overBudget("/", { html: 1100, inlineRsc: 550, rsc: 440 }, budget).length === 0, "exactly +10 % passes");
  ok(overBudget("/", { html: 1101, inlineRsc: 10, rsc: 10 }, budget).length === 1, "+10 % and 1 byte fails");
  ok(overBudget("/", { html: 10, inlineRsc: 10, rsc: 441 }, budget)[0]?.includes("rsc"), ".rsc growth fails");
  ok(overBudget("/x", { html: 1, inlineRsc: 1, rsc: 1 }, budget)[0]?.includes("no budget"), "unbudgeted page fails");
  const committed = JSON.parse(readFileSync(BUDGET_FILE, "utf8"));
  ok(Object.keys(PAGES).every((r) => committed[r] && ["html", "inlineRsc", "rsc"].every((k) => Number.isInteger(committed[r][k]) && committed[r][k] > 0)), "committed budget covers every page");
  console.log(fail ? `check:page-weight self-test — ${fail} failed` : "check:page-weight self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

const args = new Set(process.argv.slice(2));
if (args.has("--self-test")) selfTest();
if (!existsSync(APP)) {
  if (args.has("--if-built")) { console.log("check:page-weight: SKIP — no build output (.next/server/app); enforced at the end of pages:build."); process.exit(0); }
  console.error("check:page-weight: no build output (.next/server/app). Run after a build."); process.exit(2);
}
const sizes = readPages();
if (args.has("--measure")) { table(sizes); process.exit(0); }
if (args.has("--write-budget")) {
  writeFileSync(BUDGET_FILE, JSON.stringify(sizes, null, 2) + "\n");
  table(sizes); console.log(`budget written: ${BUDGET_FILE}`); process.exit(0);
}
const budget = JSON.parse(readFileSync(BUDGET_FILE, "utf8"));
const problems = Object.entries(sizes).flatMap(([r, s]) => overBudget(r, s, budget));
// DASH2: the signed-in dashboard must also stay lighter than the homepage.
for (const r of FIXTURE_PAGES) if (sizes[r] && sizes["/"] && sizes[r].html >= sizes["/"].html) problems.push(`${r}: html ${sizes[r].html} B is not lighter than the homepage (${sizes["/"].html} B)`);
table(sizes);
if (problems.length) { console.error("\ncheck:page-weight: FAIL\n  " + problems.join("\n  ")); process.exit(1); }
console.log(`check:page-weight: PASS — ${Object.keys(sizes).length} pages within budget + ${TOLERANCE * 100} %`);
