import { MetadataRoute } from "next";
import { academies, getAllTechnologies } from "@/lib/data/academies";
import { roadmaps, certifications, nonTechAcademyIds, getWrittenSectionsForTechnology } from "@/lib/data/navigation";
import { hasContent, getContentFilePath } from "@/lib/content";
import { getLastUpdated } from "@/lib/content/last-updated";
import { getSourceDate } from "@/lib/content/source-dates";
import { articles as blogArticles } from "@/lib/data/blogPosts";
import { interviewRoles } from "@/lib/data/interview-bank";
import { practiceSets } from "@/lib/data/practice";
import { emrCases } from "@/lib/data/emr";
import { prepWorkbooks } from "@/lib/data/prep";
import { educationBoards } from "@/lib/data/education";
import { hindiPilotPages } from "@/lib/data/hindiPilot";
import { tracks } from "@/lib/data/tracks/cybersecurity";
import { learningPaths } from "@/lib/data/paths";

const BASE = "https://synfracore.com";

// Generated from the same source-of-truth data every route actually reads
// (lib/data/academies.ts, lib/data/navigation.ts, the content registry, and
// the blog's own articles map) instead of a separately hand-maintained slug
// list — that list had already drifted (68 real technology slugs missing,
// confirmed in docs/audit/03-performance-seo-a11y.md Finding 3), which this
// structurally prevents from happening again: a technology/roadmap/cert/post
// added to its real data source is automatically in the sitemap.

// ── Static, non-catalog pages — these have no underlying data source to
// derive from, so they stay as an explicit list. ──────────────────────────
const staticPages = [
  { url: "/",              priority: 1.0, freq: "daily"   },
  { url: "/academies",     priority: 0.9, freq: "weekly"  },
  { url: "/roadmaps",      priority: 0.9, freq: "weekly"  },
  { url: "/certifications",priority: 0.8, freq: "weekly"  },
  { url: "/interview",     priority: 0.8, freq: "weekly"  },
  { url: "/pyqs",          priority: 0.8, freq: "weekly"  },
  { url: "/blog",          priority: 0.8, freq: "daily"   },
  { url: "/labs",          priority: 0.7, freq: "weekly"  },
  { url: "/projects",      priority: 0.7, freq: "weekly"  },
  { url: "/career",        priority: 0.7, freq: "weekly"  },
  { url: "/learn",         priority: 0.8, freq: "weekly"  },
  { url: "/resume-builder",priority: 0.7, freq: "monthly" },
  { url: "/practice",      priority: 0.7, freq: "weekly"  },
  { url: "/emr-practice",  priority: 0.7, freq: "weekly"  },
  { url: "/daily",         priority: 0.8, freq: "daily"   },
  { url: "/premium",       priority: 0.5, freq: "monthly" },
  { url: "/search",        priority: 0.5, freq: "monthly" },
  { url: "/about",         priority: 0.5, freq: "monthly" },
  { url: "/contact",       priority: 0.4, freq: "monthly" },
] as const;

// lastModified = the page's last git change date, never the build time, so
// sitemap.xml is byte-identical between builds unless a page changed (this
// keeps the deploy upload small — see docs/OPERATIONAL-GUIDE.md, build ID).
// Content pages use their markdown file's last commit (last-updated.ts);
// other pages use the newest of their source files (source-dates.ts). A
// page with no known date gets no lastModified at all — never a guess.
const newest = (...dates: (string | null | undefined)[]) => {
  const d = dates.filter((x): x is string => !!x).sort();
  return d.length ? d[d.length - 1] : undefined;
};
const src = (...paths: string[]) => newest(...paths.map((p) => getSourceDate(p)));
const contentDate = (a: string, t: string, s: string) => {
  const f = getContentFilePath(a, t, s);
  return f ? getLastUpdated(f)?.date : undefined;
};
const staticSource = (url: string) => (url === "/" ? "app/page.tsx" : `app${url}/page.tsx`);

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // 1. Static pages
  staticPages.forEach(({ url, priority, freq }) => {
    entries.push({
      url: `${BASE}${url}`,
      lastModified: src(staticSource(url)),
      changeFrequency: freq as MetadataRoute.Sitemap[0]["changeFrequency"],
      priority,
    });
  });

  // 2. Every real roadmap detail page
  roadmaps.forEach((r) => {
    entries.push({ url: `${BASE}/roadmaps/${r.slug}`, lastModified: src("lib/data/navigation.ts", "lib/data/roadmapDetails.ts"), changeFrequency: "monthly", priority: 0.8 });
  });

  // 2b. Career-track module lesson pages (/roadmaps/<track>/<module>) —
  // dated by the lesson file and the track data, whichever changed last.
  tracks.forEach((t) => {
    t.modules.forEach((m) => {
      entries.push({ url: `${BASE}/roadmaps/${t.slug}/${m.slug}`, lastModified: newest(getLastUpdated(m.contentPath)?.date, src("lib/data/tracks/cybersecurity.ts")), changeFrequency: "monthly", priority: 0.7 });
    });
    // SEC1 Stage 3: the track's mock exam (the certificate page is per-user and noindex).
    if (t.mockExam) {
      entries.push({ url: `${BASE}/roadmaps/${t.slug}/mock-exam`, lastModified: src(`lib/data/practice/sets/${t.mockExam.setSlug}.ts`, "lib/data/tracks/cybersecurity.ts"), changeFrequency: "monthly", priority: 0.6 });
    }
  });

  // 3. Every real certification detail page
  certifications.forEach((c) => {
    entries.push({ url: `${BASE}/certifications/${c.id}`, lastModified: src("lib/data/navigation.ts"), changeFrequency: "monthly", priority: 0.75 });
  });

  // 4. Every real academy hub page
  academies.forEach((a) => {
    entries.push({ url: `${BASE}/academies/${a.slug}`, lastModified: src("lib/data/academies.ts"), changeFrequency: "weekly", priority: 0.8 });
  });

  // 5. Every real technology hub page + every WRITTEN tab: exactly the
  // tabs getWrittenSectionsForTechnology() lists, which is what the tab
  // navigation shows and what the section route prerenders. That includes
  // a labs tab with interactive labs only (no labs.md; dated by its
  // lib/data/labs file). Unwritten tabs redirect, so they are never listed.
  // check:sitemap-tabs requires the two lists to match exactly.
  const seenTechPages = new Set<string>();
  getAllTechnologies().forEach((t) => {
    const techKey = `${t.academy}/${t.slug}`;
    if (!seenTechPages.has(techKey)) {
      seenTechPages.add(techKey);
      entries.push({ url: `${BASE}/academies/${t.academy}/${t.slug}`, lastModified: src("lib/data/academies.ts"), changeFrequency: "weekly", priority: 0.75 });
    }

    getWrittenSectionsForTechnology(t, nonTechAcademyIds.includes(t.academy), t.academy, t.slug).forEach((s) => {
      entries.push({
        url: `${BASE}/academies/${t.academy}/${t.slug}/${s.slug}`,
        lastModified: contentDate(t.academy, t.slug, s.slug) ?? (s.slug === "labs" ? src(`lib/data/labs/${t.academy}.ts`) : undefined),
        changeFrequency: "monthly",
        priority: 0.65,
      });
    });
  });

  // 6. Every real blog post
  Object.keys(blogArticles).forEach((slug) => {
    entries.push({ url: `${BASE}/blog/${slug}`, lastModified: src("lib/data/blogPosts.ts"), changeFrequency: "monthly", priority: 0.7 });
  });

  // 7. Every role that has an interview bank (lib/data/interview-bank),
  // plus its journey page for the roles that actually define one (checked
  // via the same `journey` field app/interview/[role]/journey/page.tsx's
  // generateStaticParams filters on, so this never lists a journey URL
  // that wouldn't actually prerender).
  Object.entries(interviewRoles).forEach(([role, r]) => {
    entries.push({ url: `${BASE}/interview/${role}`, lastModified: src(`lib/data/interview-bank/${role}.ts`), changeFrequency: "weekly", priority: 0.7 });
    entries.push({ url: `${BASE}/interview/${role}/practice`, lastModified: src(`lib/data/interview-bank/${role}.ts`), changeFrequency: "weekly", priority: 0.6 });
    if (r.journey && r.journey.length > 0) {
      entries.push({ url: `${BASE}/interview/${role}/journey`, lastModified: src(`lib/data/interview-bank/${role}.ts`), changeFrequency: "monthly", priority: 0.6 });
    }
  });

  // 8. JD Match — a static page, but a prominent one (banner on the
  // interview hub), hence the higher-than-role-page priority.
  entries.push({ url: `${BASE}/interview/jd-match`, lastModified: src("app/interview/jd-match/page.tsx"), changeFrequency: "weekly", priority: 0.8 });

  // 9. Every free, static practice set (Phase-B2) — /question-bank's
  // Supabase-backed papers stay completely separate and are not listed here.
  practiceSets.forEach((set) => {
    entries.push({ url: `${BASE}/practice/${set.slug}`, lastModified: src(`lib/data/practice/sets/${set.slug}.ts`), changeFrequency: "monthly", priority: 0.7 });
  });

  // 9b. Every Practice EMR case (Phase-D2) — fictional-patient charts
  // under /emr-practice, separate from both /practice and /question-bank.
  emrCases.forEach((c) => {
    entries.push({ url: `${BASE}/emr-practice/${c.id}`, lastModified: src(`lib/data/emr/cases/${c.id}.ts`, `lib/data/emr/cases/${c.id}-review.ts`), changeFrequency: "monthly", priority: 0.6 });
  });

  // 9c. Prep workbooks (Phase 1, 2026-12-18): the hub, each workbook and
  // each section. The /print view is noindex and not listed.
  entries.push({ url: `${BASE}/prep`, lastModified: src("app/prep/page.tsx"), changeFrequency: "weekly", priority: 0.7 });
  prepWorkbooks.forEach((w) => {
    entries.push({ url: `${BASE}/prep/${w.slug}`, lastModified: src(`lib/data/prep/${w.slug}/index.ts`), changeFrequency: "monthly", priority: 0.7 });
    w.sections.forEach((s) => {
      entries.push({ url: `${BASE}/prep/${w.slug}/${s.slug}`, lastModified: src(`lib/data/prep/${w.slug}/${s.slug}.ts`), changeFrequency: "monthly", priority: 0.6 });
    });
  });

  // 9d. Learning paths (Phase 8, 2026-12-20): the index and each path.
  entries.push({ url: `${BASE}/paths`, lastModified: src("app/paths/page.tsx", "lib/data/paths/index.ts"), changeFrequency: "monthly", priority: 0.7 });
  learningPaths.forEach((p) => {
    entries.push({ url: `${BASE}/paths/${p.slug}`, lastModified: src("lib/data/paths/index.ts"), changeFrequency: "monthly", priority: 0.7 });
  });

  // 10. /learn (lib/data/education.ts) — a board page, every subject page,
  // and every chapter that actually has registered content (same
  // hasContent() registry check as the academies section above, so a
  // placeholder chapter is never submitted). This was entirely missing
  // before Phase-C5's fix round (CC-TASK-PHASE-C5-FIX Part 1) — about 309
  // real /learn content pages were never in the sitemap at all.
  educationBoards.forEach((b) => {
    entries.push({ url: `${BASE}/learn/${b.slug}`, lastModified: src("lib/data/education.ts"), changeFrequency: "monthly", priority: 0.7 });
    b.subjects.forEach((s) => {
      entries.push({ url: `${BASE}/learn/${b.slug}/${s.slug}`, lastModified: src("lib/data/education.ts"), changeFrequency: "monthly", priority: 0.65 });
      s.chapters.forEach((c) => {
        if (hasContent("education", `${b.slug}/${s.slug}`, c.slug)) {
          entries.push({ url: `${BASE}/learn/${b.slug}/${s.slug}/${c.slug}`, lastModified: contentDate("education", `${b.slug}/${s.slug}`, c.slug), changeFrequency: "monthly", priority: 0.6 });
        }
      });
    });
  });

  // 11. Phase D4 — the 8 Hindi pilot pages, each carrying `alternates.languages`
  // in both directions (the English twin's own sitemap entry above doesn't
  // carry it — MetadataRoute.Sitemap entries don't support per-URL hreflang
  // the way page-level `generateMetadata` does; the real <link rel="alternate">
  // tags live on the pages themselves, per Part 2/6 of this task).
  hindiPilotPages.forEach((p) => {
    const enUrl = `${BASE}/learn/${p.board}/${p.subject}/${p.chapter}`;
    const hiUrl = `${BASE}/hi/learn/${p.board}/${p.subject}/${p.chapter}`;
    entries.push({
      url: hiUrl,
      lastModified: newest(contentDate("education", `${p.board}/${p.subject}`, p.chapter), src("lib/data/hindiPilot.ts")),
      changeFrequency: "monthly",
      priority: 0.6,
      alternates: { languages: { en: enUrl, hi: hiUrl } },
    });
  });

  return entries;
}
