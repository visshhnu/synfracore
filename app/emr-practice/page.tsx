import type { Metadata } from "next";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { pageMetadata } from "@/lib/seo/metadata";
import EmrQueueClient from "./EmrQueueClient";
import TrustLine from "@/components/trust/TrustLine";

export function generateMetadata(): Metadata {
  const override = getSeoOverride("/emr-practice");
  return pageMetadata({
    title: override?.title ?? "Practice EMR for Home Health Coders",
    description: override?.description ?? "Free, browser-only practice EMR: read fictional patient charts and choose ICD-10-CM codes, with instant guideline-based feedback.",
    path: "/emr-practice",
  });
}

// Fully static, client-only — no auth, no backend, no login. Progress is
// saved in the browser's own localStorage. See PUBLIC_STATIC_PREFIXES in
// proxy.ts.
export default function EmrPracticePage() {
  return (
    <>
      <TrustLine path="/emr-practice" containerMaxWidth={1100} />
      <EmrQueueClient />
    </>
  );
}
