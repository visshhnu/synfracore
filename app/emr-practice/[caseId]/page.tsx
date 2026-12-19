import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { emrCases, getEmrCase } from "@/lib/data/emr";
import { pageMetadata } from "@/lib/seo/metadata";
import EmrCaseClient from "./EmrCaseClient";
import TrustLine from "@/components/trust/TrustLine";
import Link from "next/link";
import { practiceChartForEmrCase } from "@/lib/data/prep/entryPoints";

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
  // Phase 5: the Home Health workbook's practice chart for this case
  // (read from the chart data: c01–c10 each name their EMR case).
  const chart = practiceChartForEmrCase(caseId);
  return (
    <>
      <TrustLine path={`/emr-practice/${caseId}`} containerMaxWidth={1300} />
      {chart && (
        <p style={{ maxWidth: "1300px", margin: "0 auto", padding: "0 24px 12px", fontSize: "13px", color: "var(--text-3)" }}>
          {chart.related ? "A related practice chart" : "The same skill as a worked practice chart"} in the Home Health interview prep workbook:{" "}
          <Link href={chart.href} prefetch={false} style={{ color: "var(--text-1)", fontWeight: 600 }}>{chart.title} →</Link>
        </p>
      )}
      <EmrCaseClient emrCase={emrCase} />
    </>
  );
}
