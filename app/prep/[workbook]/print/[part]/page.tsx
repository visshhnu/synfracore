import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWorkbook, prepWorkbooks } from "@/lib/data/prep";
import { pageMetadata } from "@/lib/seo/metadata";
import PrepPrintView from "@/components/prep/PrepPrintView";

type Props = { params: Promise<{ workbook: string; part: string }> };

// Static, prerendered: one print part of a workbook with `printParts`.
export const dynamicParams = false;
export function generateStaticParams() {
  return prepWorkbooks.flatMap((w) => (w.printParts ?? []).map((p) => ({ workbook: w.slug, part: p.slug })));
}

function find(workbook: string, partSlug: string) {
  const w = getWorkbook(workbook);
  const part = w?.printParts?.find((p) => p.slug === partSlug);
  return w && part ? { w, part } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { workbook, part } = await params;
  const f = find(workbook, part);
  return {
    ...pageMetadata({ title: `${f?.w.title ?? "Prep workbook"} — ${f?.part.title ?? "printable"}`, description: f?.w.summary ?? "", path: `/prep/${workbook}/print/${part}` }),
    robots: { index: false, follow: true },
  };
}

export default async function PrintPartPage({ params }: Props) {
  const { workbook, part } = await params;
  const f = find(workbook, part);
  if (!f) notFound();
  const sections = f.part.sections.map((slug) => f.w.sections.find((s) => s.slug === slug)).filter((s) => s !== undefined);
  return <PrepPrintView w={f.w} sections={sections} part={f.part} />;
}
