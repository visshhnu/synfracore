import { prepWorkbooks, workbookItemIds } from "@/lib/data/prep";
import { PREP_DOMAINS, PREP_LEVELS } from "@/lib/data/prep/types";
import { estimateHours, lastUpdated, TIME_BUCKETS, timeBucket } from "@/lib/data/prep/catalog";
import { getPracticeSet } from "@/lib/data/practice";
import { pageMetadata } from "@/lib/seo/metadata";
import { Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PrepHub, { type HubMeta } from "@/components/prep/PrepHub";
import { PathStrip } from "@/components/paths/PathLinks";

// Static, prerendered — /prep is in PUBLIC_STATIC_PREFIXES (proxy.ts) and
// must never call auth()/headers()/cookies() (npm run check:static-no-auth).
// Phase 7 (2026-12-19): a hub. The workbook data is computed here at build
// time; PrepHub prerenders the cards from it into this page's HTML, and in
// the browser adds continue, filters and "% ticked". Styles:
// the .ph-* rules in app/globals.css (kept out of the page: page weight).
export const metadata = pageMetadata({
  title: "Interview Prep Workbooks — Free",
  description: "Free interview prep workbooks: try-first questions, practice tasks, mock tests and progress ticks. No login needed.",
  path: "/prep",
});

export default function PrepIndexPage() {
  const meta: HubMeta[] = prepWorkbooks.map((w) => {
    const mock = w.mockTest ? getPracticeSet(w.mockTest.setSlug) : undefined;
    const hours = estimateHours(w, mock?.questions.length ?? 0);
    return {
      slug: w.slug, title: w.title, color: w.color, domains: w.domains, roles: w.roles, level: w.level,
      time: timeBucket(hours), items: workbookItemIds(w).length, tagline: w.tagline, hours,
      updated: lastUpdated(w), mock: mock ? { slug: mock.slug, questions: mock.questions.length } : null,
    };
  });

  return (
    <div style={{ maxWidth: "1040px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <Crumbs trail={[{ label: "Interview", href: "/interview" }, { label: "Prep workbooks" }]} />
      <PrepHeading>Interview prep workbooks</PrepHeading>
      <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.7, marginBottom: "20px", maxWidth: "720px" }}>
        Focused workbooks for a job interview. Try each question first, then open the answer and tick what you can do. Free, no login needed.
      </p>
      <PathStrip marginBottom="22px" />
      <PrepHub
        meta={meta}
        domainOptions={[...PREP_DOMAINS]}
        levelOptions={[...PREP_LEVELS]}
        timeOptions={TIME_BUCKETS.map((b) => ({ id: b.id, label: b.label }))}
      />
      <p className="ph-meta" style={{ marginTop: "18px" }}>
        Hours are estimated from the item types. Ticks and your last section are kept in this browser; signed in, ticks also sync to your account.
      </p>
    </div>
  );
}
