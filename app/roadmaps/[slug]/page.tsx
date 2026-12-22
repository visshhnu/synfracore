import { roadmaps } from "@/lib/data/navigation";
import { roadmapDetails } from "@/lib/data/roadmapDetails";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Clock, BookOpen, Target, TrendingUp, Users, Briefcase } from "lucide-react";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import RoadmapTree from "@/components/roadmap/RoadmapTree";
import ExamCountdownCard from "@/components/daily/ExamCountdownCard";
import TrackProgressBar from "@/components/tracks/TrackProgressBar";
import { getTrack } from "@/lib/data/tracks/cybersecurity";
import { prepCardsForPath } from "@/lib/data/prep/entryPoints";
import { PrepCallout } from "@/components/prep/PrepCallout";
import { PathCallout } from "@/components/paths/PathLinks";
import { pathForRoadmap } from "@/lib/data/paths";

// Phase-D3 Part 4: only these 2 roadmaps have a matching exam-dates.json
// entry (or get the generic page — every other roadmap gets no card).
const COUNTDOWN_ROADMAPS = new Set(["upsc-ias", "railway-police-govt-jobs"]);

type Props = { params: Promise<{ slug: string }> };


// Prerendered at build time (2026-11-25) — keeps this page off the Worker's per-request CPU budget.
export function generateStaticParams() {
  return roadmaps.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const rm = roadmaps.find(r => r.slug === slug);
  if (!rm) return pageMetadata({ title: "Roadmap", description: "Career roadmap not found.", path: `/roadmaps/${slug}` });
  const detail = roadmapDetails[slug];
  // Phase-D1 Part 5: same exact-path override layer already wired into the
  // academies and /learn pages — see lib/data/seoOverrides.ts.
  const override = getSeoOverride(`/roadmaps/${slug}`);
  return pageMetadata({
    title: override?.title ?? `${rm.title} Roadmap`,
    description: override?.description ?? (detail?.description || `Complete learning roadmap for ${rm.title}`),
    path: `/roadmaps/${slug}`,
  });
}

export default async function RoadmapDetailPage({ params }: Props) {
  const { slug } = await params;
  const rm = roadmaps.find(r => r.slug === slug);
  if (!rm) notFound();
  const detail = roadmapDetails[slug];
  if (!detail) notFound();
  const color = detail.color;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "48px 24px" }}>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://synfracore.com" },
          { name: "Roadmaps", url: "https://synfracore.com/roadmaps" },
          { name: rm.title, url: `https://synfracore.com/roadmaps/${slug}` },
        ]}
      />
      <nav style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "28px", display: "flex", gap: "6px", alignItems: "center" }}>
        <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>
        <span>›</span>
        <Link href="/roadmaps" style={{ color: "var(--text-4)", textDecoration: "none" }}>Roadmaps</Link>
        <span>›</span>
        <span style={{ color: "var(--text-2)" }}>{rm.title}</span>
      </nav>

      {/* Hero */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "20px", padding: "40px", marginBottom: "32px", borderTop: `4px solid ${color}` }}>
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start", flexWrap: "wrap" }}>
          <span style={{ fontSize: "52px" }}>{rm.icon}</span>
          <div style={{ flex: 1, minWidth: "260px" }}>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(22px,4vw,34px)", fontWeight: 800, marginBottom: "10px" }}>{rm.title}</h1>
            <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.6, marginBottom: "16px" }}>{detail.description}</p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <span style={{ background: color + "18", color, padding: "5px 14px", borderRadius: "10px", fontSize: "13px", fontWeight: 700 }}>
                {rm.duration}
              </span>
              <span style={{ background: "#10B98118", color: "#10B981", padding: "5px 14px", borderRadius: "10px", fontSize: "13px", fontWeight: 700 }}>
                {detail.salaryRange}
              </span>
            </div>
          </div>
        </div>
      </div>

      {COUNTDOWN_ROADMAPS.has(slug) && <ExamCountdownCard path={`/roadmaps/${slug}`} />}

      {/* Phase 5: the matching interview prep workbook (lib/data/prep/entryPoints.ts). */}
      <PrepCallout cards={prepCardsForPath(`/roadmaps/${slug}`)} />

      {/* Phase 8: the guided learning path for this role, where one exists. */}
      <PathCallout path={pathForRoadmap(slug)} />

      {/* Career tracks only: module ticks from this browser (client-side). */}
      {getTrack(slug) && <TrackProgressBar trackSlug={slug} moduleSlugs={getTrack(slug)!.modules.map((m) => m.slug)} color={color} />}

      {/* SEC1 Stage 3: the track's timed mock exam and completion certificate. */}
      {getTrack(slug)?.mockExam && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          <Link href={`/roadmaps/${slug}/mock-exam`} style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px", textDecoration: "none" }}>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-1)", marginBottom: "4px" }}>Mock exam →</div>
            <div style={{ fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6 }}>
              60 new questions across all three levels, {getTrack(slug)!.mockExam!.minutes} minutes, scored by level and module.
            </div>
          </Link>
          <Link href={`/roadmaps/${slug}/certificate`} style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px 20px", textDecoration: "none" }}>
            <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-1)", marginBottom: "4px" }}>Completion certificate →</div>
            <div style={{ fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6 }}>
              Tick all {getTrack(slug)!.modules.length} modules and score {getTrack(slug)!.mockExam!.passPct}% or more on the mock exam. A course completion record, not an industry certification.
            </div>
          </Link>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px", color }}>Why this path</div>
          <p style={{ color: "var(--text-3)", fontSize: "13px", lineHeight: 1.6, margin: 0 }}>{detail.whyChoose}</p>
        </div>
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px", color }}>Job titles</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {detail.jobTitles.slice(0, 4).map(t => (
              <div key={t} style={{ fontSize: "13px", color: "var(--text-3)", display: "flex", alignItems: "center", gap: "7px" }}>
                <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: color, flexShrink: 0 }} />
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step-by-step roadmap — each step IS the link into its content page
          (via s.techLink), rather than a separate static list duplicated by
          a second "Start learning" card grid immediately below it (that
          redundant section existed only because these rows used to be
          plain, non-interactive text — fixed 2026-09-01). Deliberately
          keeps the shorter step `label` as the display text rather than
          switching to techLink.name — roughly 15% of steps across all 26
          roadmaps have a label that reads better as a sequential narrative
          step than the fuller content-page title it links to (e.g. step
          "Monitoring" links to the page titled "Monitoring — Prometheus"),
          confirmed by diffing every step's label against its techLink.name
          before this change. */}
      <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "28px", marginBottom: "24px" }}>
        <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "24px", color }}>Step-by-step roadmap</div>
        <RoadmapTree steps={detail.steps} color={color} trackGroups={detail.trackGroups} />
      </div>

      {/* Employers + Timeline */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "10px", color }}>Top employers</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {detail.topEmployers.map(e => (
              <span key={e} style={{ fontSize: "11px", padding: "3px 9px", borderRadius: "12px", background: "var(--bg-1)", border: "1px solid var(--border)", color: "var(--text-3)" }}>{e}</span>
            ))}
          </div>
        </div>
        <div style={{ background: color + "08", border: `1px solid ${color}30`, borderRadius: "14px", padding: "20px" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "8px", color }}>Timeline reality check</div>
          <p style={{ fontSize: "12px", color: "var(--text-3)", lineHeight: 1.6, margin: 0 }}>{detail.timelineNote}</p>
        </div>
      </div>

      {/* Key interview questions — Phase-D1 Part 3: moved over from the
          now-redirected /careers/[role] pages. Renders only when present. */}
      {detail.interviewQuestions && detail.interviewQuestions.length > 0 && (
        <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "16px", padding: "28px", marginBottom: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "16px", color }}>Key interview questions</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {detail.interviewQuestions.map((q, i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-1)", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: color + "20", color, fontWeight: 700, fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>{i + 1}</span>
                <span style={{ fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6 }}>{q}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Your next steps — Phase-D1 Part 1: joins this roadmap to the
          academies/practice/interview/resume-builder content this platform
          has actually built. Renders only when nextSteps is set; a roadmap
          without it renders exactly as before this field existed. */}
      {detail.nextSteps && (
        <div style={{ marginTop: "24px" }}>
          <div style={{ fontWeight: 700, fontSize: "16px", marginBottom: "16px", color }}>Your next steps</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
            {detail.nextSteps.learn && detail.nextSteps.learn.length > 0 && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>1. Learn</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {detail.nextSteps.learn.map((l) => (
                    <Link key={l.href} href={l.href} style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>{l.label} →</Link>
                  ))}
                </div>
              </div>
            )}
            {detail.nextSteps.practice && detail.nextSteps.practice.length > 0 && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>2. Practice</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {detail.nextSteps.practice.map((p) => (
                    <Link key={p.href} href={p.href} style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>{p.label} →</Link>
                  ))}
                </div>
              </div>
            )}
            {detail.nextSteps.interview && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>3. Interview Prep</div>
                <Link href={detail.nextSteps.interview.href} style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>{detail.nextSteps.interview.label} →</Link>
              </div>
            )}
            {detail.nextSteps.resume && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>4. Build Your Resume</div>
                <Link href="/resume-builder" style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>Free Resume Builder →</Link>
              </div>
            )}
            {detail.nextSteps.labs && detail.nextSteps.labs.length > 0 && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>Hands-On Practice</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {detail.nextSteps.labs.map((l) => (
                    <Link key={l.href} href={l.href} style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>{l.label} →</Link>
                  ))}
                </div>
              </div>
            )}
            {detail.nextSteps.exams && detail.nextSteps.exams.length > 0 && (
              <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "18px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>Exam Patterns</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {detail.nextSteps.exams.map((e) => (
                    <Link key={e.href} href={e.href} style={{ fontSize: "13px", color: "var(--text-3)", textDecoration: "none" }}>{e.label} →</Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginTop: "24px", textAlign: "center" }}>
        <Link href="/roadmaps" style={{ color: "var(--text-4)", fontSize: "13px", textDecoration: "none" }}>
          ← All roadmaps
        </Link>
      </div>
    </div>
  );
}
