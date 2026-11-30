import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { interviewRoles } from "@/lib/data/interview-bank";
import { pageMetadata } from "@/lib/seo/metadata";
import PracticeClient from "@/components/interview/PracticeClient";

type Props = { params: Promise<{ role: string }> };

// Prerendered at build time — see app/interview/[role]/page.tsx's own
// comment and CLAUDE.md's "Deploying to production" section. No auth()/
// headers()/cookies() here either; the role's question bank is static data
// handed to PracticeClient as a prop, and everything interactive (shuffle,
// scoring, localStorage) happens client-side from there.
export function generateStaticParams() {
  return Object.keys(interviewRoles).map((role) => ({ role }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r) return pageMetadata({ title: "Mock Interview", description: "Role not found.", path: `/interview/${role}/practice` });
  return pageMetadata({
    title: `${r.title} Mock Interview Practice`,
    description: `Practice 10 random ${r.title} interview questions at a time, self-rate your answers, and see which topics to focus on next.`,
    path: `/interview/${role}/practice`,
  });
}

export default async function InterviewPracticePage({ params }: Props) {
  const { role } = await params;
  const r = interviewRoles[role];
  if (!r) notFound();

  return <PracticeClient role={role} title={r.title} questions={r.questions} levelLabels={r.levelLabels} />;
}
