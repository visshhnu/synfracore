// Phase-D1 Part 3: /careers/[role] is now a permanent redirect to its
// /roadmaps/<same slug> equivalent — the roadmap is the single career
// track going forward (see CC-TASK-PHASE-D1-career-tracks.md). The real
// content that was unique to this page (interview questions for the 5
// roles that had one) moved into lib/data/roadmapDetails.ts's
// `interviewQuestions` field; the unsourced salaries, company lists, and
// invented resume-bullet percentages were deliberately dropped, not moved.
import { permanentRedirect } from "next/navigation";
import { roadmaps } from "@/lib/data/navigation";

type Props = { params: Promise<{ role: string }> };

// These are the only 5 roles this page ever served — each one has a
// same-slug /roadmaps entry (confirmed below, not assumed).
const KNOWN_ROLES = ["platform-engineer", "devops-engineer", "sre-engineer", "cloud-architect", "ai-engineer"];

export function generateStaticParams() {
  return KNOWN_ROLES.map((role) => ({ role }));
}

export default async function CareersRoleRedirect({ params }: Props) {
  const { role } = await params;
  const hasRoadmap = roadmaps.some((r) => r.slug === role);
  permanentRedirect(hasRoadmap ? `/roadmaps/${role}` : "/roadmaps");
}
