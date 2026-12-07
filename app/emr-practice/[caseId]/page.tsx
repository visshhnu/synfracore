import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { emrCases, getEmrCase } from "@/lib/data/emr";
import { pageMetadata } from "@/lib/seo/metadata";
import EmrCaseClient from "./EmrCaseClient";
import TrustLine from "@/components/trust/TrustLine";

type Props = { params: Promise<{ caseId: string }> };

export function generateStaticParams() {
  return emrCases.map((c) => ({ caseId: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { caseId } = await params;
  const emrCase = getEmrCase(caseId);
  if (!emrCase) return pageMetadata({ title: "Practice EMR", description: "Chart not found.", path: `/emr-practice/${caseId}` });
  return pageMetadata({
    title: `${emrCase.title} — Practice EMR`,
    description: `Fictional patient chart: ${emrCase.title}. Read the referral and discharge papers, choose ICD-10-CM codes, and get instant guideline-based feedback.`,
    path: `/emr-practice/${caseId}`,
  });
}

export default async function EmrCasePage({ params }: Props) {
  const { caseId } = await params;
  const emrCase = getEmrCase(caseId);
  if (!emrCase) notFound();
  return (
    <>
      <TrustLine path={`/emr-practice/${caseId}`} containerMaxWidth={1300} />
      <EmrCaseClient emrCase={emrCase} />
    </>
  );
}
