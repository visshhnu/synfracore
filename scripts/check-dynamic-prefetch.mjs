#!/usr/bin/env node
// check:dynamic-prefetch (PERF5, 2026-12-19). Next.js prefetches a <Link>
// when it enters the viewport. For a page rendered on every request (Clerk
// auth, Supabase, searchParams) that is a real Worker request the user may
// never click — measured 19 Dec: /dashboard's load ran beside automatic
// admin?_rsc (2.04 s) and onboarding?_rsc (2.24 s) prefetches.
//
// Rule: every <Link> in app/ and components/ whose href can reach a dynamic
// route has prefetch={false}.
//   - A literal href ("/admin", `/question-bank/${slug}`) is checked
//     against DYNAMIC_ROUTES directly.
//   - An expression href (href={item.href}) must have prefetch={false} or an
//     entry in EXPRESSION_ALLOW saying why it can only reach static pages.
//   - With a build present, DYNAMIC_ROUTES must equal the pages the build
//     renders on demand (.next prerender + app-paths manifests), so a page
//     that becomes dynamic later cannot be missed.
// `--self-test` plants violations in memory only.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");

/** Pages rendered on demand (ƒ in the build output), as URL patterns. */
export const DYNAMIC_ROUTES = [
  "/admin", "/dashboard", "/onboarding",
  "/pyq-bank", "/pyq-bank/[slug]",
  "/question-bank", "/question-bank/[paperSlug]",
  "/question-bank/[paperSlug]/attempt/[attemptId]",
  "/question-bank/[paperSlug]/attempt/[attemptId]/results",
  "/schemes", "/settings/social",
  "/sign-in/[[...sign-in]]", "/sign-up/[[...sign-up]]",
];

/** Expression hrefs that only ever hold static pages: "file|expression": why. */
export const EXPRESSION_ALLOW = {
  "app/academies/page.tsx|p.href": "academy/roadmap content links",
  "app/career/CareerPageClient.tsx|career.roadmap": "/roadmaps/* (static)",
  "app/career/CareerPageClient.tsx|career.academy": "/academies/* (static)",
  "app/certifications/[id]/page.tsx|m.href": "academy section links",
  "app/interview/[role]/journey/page.tsx|link.href": "content links from the interview bank",
  "app/interview/[role]/page.tsx|link.href": "content links from the interview bank",
  "app/page.tsx|r.cta": "homepage CTAs to static sections",
  "app/page.tsx|d.href": "homepage academy cards",
  "app/prep/[workbook]/page.tsx|l.href": "workbook related links (check:prep resolves them)",
  "app/projects/ProjectsPageClient.tsx|proj.link": "project content pages",
  "app/pyqs/PyqsPageClient.tsx|exam.slug": "/pyqs/* (static)",
  "app/roadmaps/[slug]/page.tsx|l.href": "roadmap learn links",
  "app/roadmaps/[slug]/page.tsx|p.href": "roadmap practice links",
  "app/roadmaps/[slug]/page.tsx|detail.nextSteps.interview.href": "/interview/* (static)",
  "app/roadmaps/[slug]/page.tsx|e.href": "roadmap exam links",
  "app/search/SearchPageClient.tsx|r.url": "search index of content pages",
  "components/interview/SessionRunner.tsx|href": "lesson links from the skills dictionary",
  "components/prep/PrepChrome.tsx|t.href": "prep breadcrumbs",
};

const toRe = (route) => new RegExp("^" + route.replace(/\/\[\[\.\.\.[^\]]+\]\]/g, "(?:/.*)?").replace(/\/\[[^\]]+\]/g, "/[^/?#]+") + "(?:[?#].*)?$");

/** True if a literal or template href can reach a dynamic route. Template
 * holes (${...}) count as any one path segment or query value. */
export function hitsDynamic(href, routes = DYNAMIC_ROUTES) {
  const sample = href.replace(/\$\{[^}]*\}/g, "x");
  return routes.some((r) => toRe(r).test(sample));
}

/** Every <Link ...> opening tag: its attributes, line and href. */
export function findLinks(src) {
  const out = [];
  for (const m of src.matchAll(/<Link\b/g)) {
    let i = m.index + 5, depth = 0, q = null;
    for (; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === q && src[i - 1] !== "\\") q = null; continue; }
      if (c === '"' || c === "`" || (c === "'" && depth > 0)) { q = c; continue; }
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    const attrs = src.slice(m.index + 5, i);
    const h = attrs.match(/href=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\}|\{([^}]*)\})/);
    if (!h) continue;
    out.push({ line: src.slice(0, m.index).split("\n").length, literal: h[1] ?? h[2] ?? h[3], expr: h[4]?.trim(), noPrefetch: /prefetch=\{false\}/.test(attrs) });
  }
  return out;
}

/** Pure: problems for these { file: source } entries. */
export function checkSources(files, allow = EXPRESSION_ALLOW) {
  const problems = [];
  for (const [file, src] of Object.entries(files)) {
    for (const l of findLinks(src)) {
      if (l.noPrefetch) continue;
      if (l.literal !== undefined) {
        if (hitsDynamic(l.literal)) problems.push(`${file}:${l.line} <Link href="${l.literal}"> reaches a dynamic page: add prefetch={false}`);
      } else if (!allow[`${file}|${l.expr}`]) {
        problems.push(`${file}:${l.line} <Link href={${l.expr}}> may reach a dynamic page: add prefetch={false}, or list it in EXPRESSION_ALLOW with why it only reaches static pages`);
      }
    }
  }
  return problems;
}

/** With a build: the on-demand pages it produced (null without one). */
export function builtDynamicRoutes(root = ROOT) {
  const pm = join(root, ".next/prerender-manifest.json"), am = join(root, ".next/server/app-paths-manifest.json");
  if (!existsSync(pm) || !existsSync(am)) return null;
  const pre = JSON.parse(readFileSync(pm, "utf8"));
  const routes = new Set(Object.keys(pre.routes)), ssg = new Set(Object.keys(pre.dynamicRoutes));
  return Object.keys(JSON.parse(readFileSync(am, "utf8")))
    .filter((k) => k.endsWith("/page"))
    .map((k) => k.slice(0, -"/page".length) || "/")
    .filter((p) => !routes.has(p) && !ssg.has(p) && !p.startsWith("/_"))
    .sort();
}

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith(".tsx")) out.push(p);
  }
  return out;
}

function selfTest() {
  let fail = 0;
  const t = (name, ok) => { if (!ok) { fail++; console.log(`  FAIL: ${name}`); } };
  t("literal /admin caught", checkSources({ "x.tsx": `<Link href="/admin">a</Link>` }).length === 1);
  t("template /question-bank/${slug} caught", checkSources({ "x.tsx": "<Link style={{a:1}} href={`/question-bank/${s}`}>a</Link>" }).length === 1);
  t("query /pyq-bank?subject= caught", checkSources({ "x.tsx": "<Link href={`/pyq-bank?subject=${s}`}>a</Link>" }).length === 1);
  t("sign-in catch-all caught", checkSources({ "x.tsx": `<Link href="/sign-in/factor-one">a</Link>` }).length === 1);
  t("onClick arrow before href still parsed", checkSources({ "x.tsx": `<Link onClick={() => go()} href="/dashboard">a</Link>` }).length === 1);
  t("prefetch={false} passes", checkSources({ "x.tsx": `<Link prefetch={false} href="/admin">a</Link>` }).length === 0);
  t("static page passes", checkSources({ "x.tsx": `<Link href="/academies/data">a</Link>` }).length === 0);
  t("/dashboards (other page) passes", checkSources({ "x.tsx": `<Link href="/dashboards">a</Link>` }).length === 0);
  t("unlisted expression caught", checkSources({ "x.tsx": `<Link href={item.href}>a</Link>` }).length === 1);
  t("listed expression passes", checkSources({ "x.tsx": `<Link href={item.href}>a</Link>` }, { "x.tsx|item.href": "why" }).length === 0);
  console.log(fail ? `check:dynamic-prefetch self-test — ${fail} failed` : "check:dynamic-prefetch self-test — all checks passed.");
  process.exit(fail ? 1 : 0);
}

if (process.argv[1] && import.meta.filename === process.argv[1]) {
  if (process.argv.includes("--self-test")) selfTest();
  const files = {};
  for (const dir of ["app", "components"]) for (const f of walk(join(ROOT, dir))) files[relative(ROOT, f).replace(/\\/g, "/")] = readFileSync(f, "utf8");
  const problems = checkSources(files);
  // Allow-list entries that no longer match a link are stale.
  const seen = new Set(Object.entries(files).flatMap(([f, s]) => findLinks(s).filter((l) => l.expr).map((l) => `${f}|${l.expr}`)));
  for (const k of Object.keys(EXPRESSION_ALLOW)) if (!seen.has(k)) problems.push(`EXPRESSION_ALLOW entry "${k}" matches no link (remove it)`);
  const built = builtDynamicRoutes();
  if (built) {
    const want = [...DYNAMIC_ROUTES].sort();
    const missing = built.filter((r) => !want.includes(r)), extra = want.filter((r) => !built.includes(r));
    if (missing.length) problems.push(`build renders on demand but DYNAMIC_ROUTES lacks: ${missing.join(", ")}`);
    if (extra.length) problems.push(`DYNAMIC_ROUTES lists pages the build prerenders: ${extra.join(", ")}`);
  }
  const links = Object.values(files).reduce((n, s) => n + findLinks(s).length, 0);
  if (problems.length) { console.error(`check:dynamic-prefetch: FAIL — ${problems.length} problem(s)`); for (const p of problems) console.error(`  - ${p}`); process.exit(1); }
  console.log(`check:dynamic-prefetch — ${links} links in ${Object.keys(files).length} files, ${DYNAMIC_ROUTES.length} dynamic routes${built ? " (matched to the build)" : " (no build: route list not cross-checked)"}: Pass.`);
}
