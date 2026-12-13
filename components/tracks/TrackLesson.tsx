"use client";
import { renderMarkdown } from "@/components/tech/SectionContent";

// SEC1 Stage 2: renders a track module's lesson with the same markdown
// renderer the academy section pages use (flow diagrams, :::simple boxes,
// callouts, tables). The text arrives as a prop at build time, so it is in
// the prerendered HTML before any JavaScript runs.
export default function TrackLesson({ content }: { content: string }) {
  return <article style={{ maxWidth: "800px" }}>{renderMarkdown(content)}</article>;
}
