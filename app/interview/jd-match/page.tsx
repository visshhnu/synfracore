import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import JdMatchClient from "@/components/interview/JdMatchClient";

// Static Server Component, same as every other public catalog page — see
// CLAUDE.md's "Deploying to production" section. No auth()/headers()/
// cookies() here; the skills dictionary and the 500-question bank only
// load client-side, via dynamic import() inside JdMatchClient's own
// "Analyze" click handler, never as part of this page's own bundle.
export const metadata: Metadata = pageMetadata({
  title: "JD Match — Mock Interview From a Job Description",
  description:
    "Paste a real job description and get a 10-question mock interview matched to it — skills detected, level inferred, everything running in your browser. Nothing is uploaded or stored.",
  path: "/interview/jd-match",
});

export default function JdMatchPage() {
  return <JdMatchClient />;
}
