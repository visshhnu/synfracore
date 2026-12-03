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
    description: "OpenJS Foundation's Node.js certifications exist, but exam registration has paused. What that means for you, and how to check current status.",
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
    description: "Redis replaced its old certification in 2024. Here's what the new Redis Associate Developer and Software Operator exams actually cover.",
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
};

export function getSeoOverride(path: string): SeoOverride | undefined {
  return seoOverrides[path];
}
