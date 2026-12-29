import Link from "next/link";
import { notFound } from "next/navigation";
import { allLearningPaths, getPath } from "@/lib/data/paths";
import { REVIEW_ROBOTS } from "@/lib/data/prep/visibility";
import { resolvePath } from "@/lib/paths/resolve";
import { roadmaps } from "@/lib/data/navigation";
import { getTrack } from "@/lib/data/tracks/cybersecurity";
import { pageMetadata } from "@/lib/seo/metadata";
import { Crumbs, PrepHeading } from "@/components/prep/PrepChrome";
import PathView from "@/components/paths/PathView";

// Static, prerendered — /paths is in PUBLIC_STATIC_PREFIXES (proxy.ts) and
// must never call auth()/headers()/cookies() (npm run check:static-no-auth).
// Phase 8 (2026-12-20): one job role's path through existing content. The
// steps are resolved here at build time; PathView prerenders them and, in
// the browser, adds this learner's progress and the Resume button.
type Props = { params: Promise<{ role: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allLearningPaths.map((p) => ({ role: p.slug })); // review paths too (noindex)
}

export async function generateMetadata({ params }: Props) {
  const { role } = await params;
  const path = getPath(role);
  const meta = pageMetadata({
    title: path ? `${path.role} Learning Path — Free` : "Learning path",
    description: path ? `${path.summary} Free, no login needed.` : "Learning path not found.",
    path: `/paths/${role}`,
  });
  return path?.status ? { ...meta, robots: REVIEW_ROBOTS } : meta;
}

export default async function PathPage({ params }: Props) {
  const { role } = await params;
  const path = getPath(role);
  if (!path) notFound();
  const steps = resolvePath(path);
  const roadmap = roadmaps.find((r) => r.slug === path.roadmap);
  const track = path.certificateTrack ? getTrack(path.certificateTrack) : undefined;

  return (
    <div className="pp-page" style={{ ["--pc" as string]: path.color }}>
      <Crumbs trail={[{ label: "Learning paths", href: "/paths" }, { label: path.role }]} />
      <PrepHeading>{path.role} learning path</PrepHeading>
      <p className="pp-lead">{path.summary} Free, no login needed.</p>
      <PathView steps={steps} />
      <div className="pp-foot">
        <p>
          <strong>Certificate:</strong>{" "}
          {track?.mockExam ? (
            <Link href={`/roadmaps/${track.slug}/certificate`} prefetch={false}>{track.title} completion certificate →</Link>
          ) : (
            "none for this path yet. The steps above are the complete path."
          )}
        </p>
        {roadmap && (
          <p>
            <Link href={`/roadmaps/${roadmap.slug}`} prefetch={false}>See the full {roadmap.title} roadmap →</Link>
          </p>
        )}
        <p className="ph-meta">
          Progress is read from this browser: lesson and workbook ticks, Practice EMR attempts and mock tests finished here. Signed in, your lesson and workbook ticks from other devices show too.
        </p>
      </div>
    </div>
  );
}
