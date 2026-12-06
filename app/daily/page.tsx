import type { Metadata } from "next";
import { getSeoOverride } from "@/lib/data/seoOverrides";
import { pageMetadata } from "@/lib/seo/metadata";
import DailyClient from "./DailyClient";

export function generateMetadata(): Metadata {
  const override = getSeoOverride("/daily");
  return pageMetadata({
    title: override?.title ?? "Daily 5 Quiz",
    description: override?.description ?? "5 free questions a day, a streak to keep, and a countdown to your exam.",
    path: "/daily",
  });
}

// Fully static, client-only — no auth, no backend, no AI calls. Everything
// (today's 5, the streak, the track preference) lives in the browser's own
// localStorage. See PUBLIC_STATIC_PREFIXES in middleware.ts.
export default function DailyPage() {
  return <DailyClient />;
}
