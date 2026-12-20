// Phase 8: links into the learning paths from /prep, /interview and the
// matching roadmap pages. Server components, no client JS.
import Link from "next/link";
import { learningPaths, type LearningPath } from "@/lib/data/paths";

/** "Learning paths: MIS Executive · Home Health Coder · All paths →" */
export function PathStrip({ marginBottom = "28px" }: { marginBottom?: string }) {
  return (
    <p className="pp-strip" style={{ marginBottom }} data-testid="path-strip">
      <strong style={{ color: "var(--text-1)" }}>Learning paths by job role:</strong>
      {learningPaths.map((p) => (
        <Link key={p.slug} href={`/paths/${p.slug}`} prefetch={false} style={{ ["--pc" as string]: p.color }} className="pp-strip-link">{`${p.role} →`}</Link>
      ))}
      <Link href="/paths" prefetch={false} style={{ color: "var(--text-3)" }}>All paths</Link>
    </p>
  );
}

/** On a roadmap page: the one path for this role, if there is one. */
export function PathCallout({ path }: { path: LearningPath | undefined }) {
  if (!path) return null;
  return (
    <p className="pp-strip" style={{ ["--pc" as string]: path.color, marginBottom: "24px" }} data-testid="path-callout">
      <strong style={{ color: "var(--text-1)" }}>Guided learning path:</strong>
      <span>{path.summary}</span>
      <Link href={`/paths/${path.slug}`} prefetch={false}>Follow the {path.role} path →</Link>
    </p>
  );
}
