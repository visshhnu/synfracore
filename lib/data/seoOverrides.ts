// Phase-B1 Part 1: a path -> {title, description} override layer for pages
// that rank well in Google Search Console but get 0 clicks (e.g.
// "typescript certification" — position 3.6, 1,287 impressions, 0 clicks)
// or whose auto-generated snippet no longer matches corrected facts.
//
// Deliberately NOT a URL/routing change: every path below already resolves
// through its existing dynamic route exactly as before. This only swaps
// which <title>/<meta name="description"> that route's generateMetadata()
// emits for an exact path match — canonical URL, OG image, and robots
// logic (see each page's own generateMetadata) are untouched.
//
// Keys are the exact pathname (no trailing slash, no query string) as it
// appears in the browser's address bar. Add new entries here, never by
// hand-editing a page's generateMetadata().
export type SeoOverride = {
  /** Keep to 60 characters or fewer — Google truncates longer titles. */
  title: string;
  /** Keep to 155 characters or fewer — Google truncates longer descriptions. */
  description: string;
};

export const seoOverrides: Record<string, SeoOverride> = {
  "/academies/web-dev/typescript/certification": {
    title: "TypeScript Certification 2026: Is There an Official One?",
    description: "No official TypeScript exam exists. Here's what actually proves your skills instead: projects, related certs, and interview questions.",
  },
  "/academies/web-dev/nodejs/certification": {
    title: "Node.js Certification (JSNAD/JSNSD): Current Status",
    description: "OpenJS Foundation's Node.js certifications exist, but exam registration has closed. What that means for you, and how to check current status.",
  },
  "/academies/web-dev/typescript/installation": {
    title: "How to Install TypeScript: npm, npx tsc, tsconfig",
    description: "Install TypeScript in 3 steps: npm install, npx tsc --init, then compile. Full tsconfig.json walkthrough and common setup mistakes.",
  },
  "/academies/devops/docker/certification": {
    title: "Docker Certified Associate (DCA) 2026: Cost & Format",
    description: "The DCA is still offered, now run by Mirantis: $199, 55 questions, 90 minutes. Is it worth it, or should you go straight to CKA/CKAD?",
  },
  "/academies/healthcare/home-health-coding/certification": {
    title: "HCS-D vs BCHH-C vs COS-C vs HCS-O: Which One?",
    description: "Four different home health credentials, four different issuers. A clear breakdown of which one fits a coder vs. a clinician, and why.",
  },
  "/academies/databases/redis/certification": {
    title: "Redis Certification 2026: Associate Developer & Operator",
    description: "Redis retired its old certification in 2024 and launched new Associate exams in 2026. Here's what they cover.",
  },
  "/academies/devops/prometheus/certification": {
    title: "Prometheus Certified Associate (PCA): Worth It?",
    description: "The Linux Foundation's PCA exam: cost, format, and what it tests. Plus how it compares to learning PromQL through the Grafana Associate path.",
  },
  "/academies/devops/helm/roadmap": {
    title: "Helm Learning Roadmap: From kubectl to GitOps",
    description: "A phase-by-phase Helm learning path, templates to production. Is there a dedicated Helm certification? Here's the honest answer.",
  },
  "/academies/devops/argocd/fundamentals": {
    title: "Learn ArgoCD Free: GitOps Fundamentals",
    description: "ArgoCD fundamentals, free: GitOps vs. traditional CD, the Application object, and the App of Apps pattern. Plus the official CAPA certification.",
  },
  "/academies/databases/postgresql/projects": {
    title: "3 PostgreSQL Portfolio Projects, Beginner to Advanced",
    description: "Three real PostgreSQL portfolio projects: e-commerce schema design, TimescaleDB IoT analytics, and HA setup with Patroni and pgBouncer.",
  },
  "/learn/class-12/maths/vectors-3d-geometry": {
    title: "Vectors & 3D Geometry Class 12: Notes + Examples",
    description: "CBSE Class 12 Vectors and 3D Geometry — dot/cross product, lines, planes, and solved board examples with formulas and PYQs.",
  },
  "/academies/data/data-visualization/cheatsheets": {
    title: "Data Visualization Cheat Sheet: Chart Choice Guide",
    description: "Which chart type to use, at a glance — line, bar, pie, scatter, heatmap and more. Plus encoding priority and common mistakes to avoid.",
  },
  // Phase-C5 Part 5: 3 board overviews, 3 representative pattern pages (one
  // per board), and the negative-marking strategy chapter.
  "/learn/railway": {
    title: "RRB NTPC & Group D Prep: Pattern & Topics",
    description: "Free RRB NTPC and Group D preparation: exam pattern, negative-marking strategy, and Class 10-level General Science, Maths, and Reasoning.",
  },
  "/learn/teaching": {
    title: "CTET Paper 1 & 2 Prep: Pattern & Pedagogy",
    description: "Free CTET preparation: Paper 1 and Paper 2 pattern, Child Development & Pedagogy, and subject pedagogy for Maths, EVS, and Language.",
  },
  "/learn/police": {
    title: "SSC GD & Telangana Police Constable Prep",
    description: "Free SSC GD Constable and Telangana Police Constable preparation: exam pattern, physical test training, polity, and the new criminal laws.",
  },
  "/learn/railway/exam-guide/rrb-ntpc-pattern": {
    title: "RRB NTPC Exam Pattern 2026: CBT 1 and CBT 2",
    description: "RRB NTPC's CBT 1 and CBT 2 pattern: section-wise marks, timing, and the +1/-1/3 negative-marking scheme, explained section by section.",
  },
  "/learn/teaching/exam-guide/ctet-pattern": {
    title: "CTET Exam Pattern 2026: Paper 1 and Paper 2",
    description: "CTET Paper 1 (Classes 1-5) and Paper 2 (Classes 6-8) exam pattern: section-wise marks, and why there's no negative marking.",
  },
  "/learn/police/exam-guide/ssc-gd-pattern": {
    title: "SSC GD Constable Exam Pattern 2026",
    description: "SSC GD Constable's CBE pattern: 80 questions, 160 marks, and a +2/-0.25 marking scheme that rewards guessing, explained with the maths.",
  },
  "/learn/railway/exam-guide/negative-marking-strategy": {
    title: "Negative Marking Strategy: RRB, SSC GD, CTET",
    description: "The expected-value maths behind guessing on RRB, SSC GD, Telangana Police, and CTET: when a guess helps, and when it doesn't.",
  },
  // Phase-C6 Part 5: the 4 marketing academy technology overviews.
  "/academies/marketing/seo-fundamentals/overview": {
    title: "SEO Fundamentals: Crawl, Index, Rank",
    description: "Learn how search engines crawl, index, and rank pages, in plain English -- the foundation every other SEO topic builds on.",
  },
  "/academies/marketing/paid-ads/overview": {
    title: "Paid Ads Basics: Google & Meta Explained",
    description: "The ad auction, campaign structure, and the 6 metrics that actually matter, each worked through by hand with real numbers.",
  },
  "/academies/marketing/marketing-analytics/overview": {
    title: "GA4 & Marketing Analytics Fundamentals",
    description: "GA4 events and sessions, the marketing funnel, CAC, lifetime value, and attribution, explained with a formula for every metric.",
  },
  "/academies/marketing/content-social-email/overview": {
    title: "Content, Social & Email Marketing Basics",
    description: "Content calendars, organic vs. paid social, consent-based email list building, and why open rate misleads -- marketing basics.",
  },
  // Phase-D1 Part 5: 6 priority career-track roadmap pages.
  "/roadmaps/data-analyst": {
    title: "How to Become a Data Analyst in India",
    description: "Free step-by-step roadmap to become a data analyst in India: SQL, Python, Power BI, practice questions, and real interview prep questions.",
  },
  "/roadmaps/mis-executive": {
    title: "How to Become an MIS Executive in India",
    description: "Free roadmap to become an MIS Executive: Excel, SQL, Power BI and statistics, with practice questions and interview prep for the role.",
  },
  "/roadmaps/healthcare-coder": {
    title: "How to Become a Medical Coder in India",
    description: "Free roadmap to become a medical coder in India: ICD-10-CM, CPT, HCPCS, with practice questions and interview prep for home health coding.",
  },
  "/roadmaps/railway-police-govt-jobs": {
    title: "How to Crack Railway, SSC and Police Exams",
    description: "Free roadmap for Railway (RRB), SSC and Police exams: quant, reasoning and general science practice plus an exam strategy guide.",
  },
  "/roadmaps/ctet-teacher": {
    title: "How to Become a CTET-Qualified Teacher",
    description: "Free roadmap to become a CTET-qualified teacher: Child Development and Pedagogy for Paper I and II, with exam strategy practice.",
  },
  "/roadmaps/digital-marketer": {
    title: "How to Become a Digital Marketer in India",
    description: "Free roadmap to become a digital marketer: SEO, paid ads, content and email, with practice questions and a resume builder.",
  },
  // Phase-D2 Part 4: the Practice EMR landing page.
  "/emr-practice": {
    title: "Free Home Health Coding Practice EMR",
    description: "Read a fictional patient chart, choose the ICD-10-CM codes, and get instant guideline-based feedback. A free training demo, not a real EMR.",
  },
  // Phase-D3 Part 5: the Daily 5 quiz landing page.
  "/daily": {
    title: "Daily 5: Free Daily Quiz for Exams & Tech",
    description: "5 free questions a day, a streak to keep, and a countdown to your exam. No login, no app — just 5 questions, every day.",
  },
  // CC-TASK-P1 Part 3: what Premium is, and that it is free during launch.
  // Title kept to 47 characters or fewer, so it still fits in 60 with the
  // " | SynfraCore" suffix the root layout adds.
  "/premium": {
    title: "Premium Practice — Free During Launch",
    description: "What SynfraCore Premium is: full practice papers, free for signed-in users during our launch period. Core lessons always stay free.",
  },
};

export function getSeoOverride(path: string): SeoOverride | undefined {
  return seoOverrides[path];
}
