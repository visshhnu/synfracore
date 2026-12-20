import Link from "next/link";
import { learningPaths } from "@/lib/data/paths";
import type { PathStepKind } from "@/lib/data/paths/types";
import { resolvePath } from "@/lib/paths/resolve";
import { unitKeys } from "@/lib/paths/progress";
import { pageMetadata } from "@/lib/seo/metadata";
import { Crumbs, PrepHeading } from "@/components/prep/PrepChrome";

// Static, prerendered — /paths is in PUBLIC_STATIC_PREFIXES (proxy.ts).
// Phase 8 (2026-12-20): the learning paths, one card per job role. Server
// only, no client JS here: progress is shown on each path's own page.
export const metadata = pageMetadata({
  title: "Learning Paths by Job Role — Free",
  description: "Free learning paths by job role: lessons, interview prep workbooks, practice cases and mock tests in order, with one progress bar. No login needed.",
  path: "/paths",
});

const NOUN: Record<PathStepKind, [string, string]> = { lessons: ["lesson", "lessons"], prep: ["workbook item", "workbook items"], emr: ["Practice EMR case", "Practice EMR cases"], mock: ["mock test", "mock tests"] };

export default function PathsIndexPage() {
  return (
    <div className="pp-page">
      <Crumbs trail={[{ label: "Interview", href: "/interview" }, { label: "Learning paths" }]} />
      <PrepHeading>Learning paths</PrepHeading>
      <p className="pp-lead">
        One job role, one ordered path through the lessons, prep workbooks, practice cases and mock tests already on SynfraCore. One progress bar, and a Resume button that takes you to your next unfinished step. Free, no login needed.
      </p>
      <div className="ph-grid">
        {learningPaths.map((path) => {
          const steps = resolvePath(path);
          const counts = (["lessons", "prep", "emr", "mock"] as const)
            .map((k) => [k, steps.filter((s) => s.kind === k).reduce((n, s) => n + unitKeys(s).length, 0)] as const)
            .filter(([, n]) => n > 0)
            .map(([k, n]) => `${n} ${NOUN[k][n === 1 ? 0 : 1]}`);
          return (
            <div key={path.slug} className="ph-card" style={{ ["--wb" as string]: path.color, borderTop: `3px solid ${path.color}` }} data-testid="path-card" data-slug={path.slug}>
              <Link href={`/paths/${path.slug}`} prefetch={false} className="ph-name">{path.role}</Link>
              <p className="ph-line">{path.summary}</p>
              <p className="ph-meta">{steps.length} steps · {counts.join(" · ")}</p>
              <div className="ph-links">
                <Link href={`/paths/${path.slug}`} prefetch={false}>Open path →</Link>
                <Link href={`/roadmaps/${path.roadmap}`} prefetch={false}>Roadmap</Link>
              </div>
            </div>
          );
        })}
      </div>
      <p className="ph-meta" style={{ marginTop: "18px" }}>
        Each path links to pages that already exist on SynfraCore; following one needs no account. Progress is kept in your browser.
      </p>
    </div>
  );
}
