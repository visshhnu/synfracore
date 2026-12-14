"use client";
// Track page progress: "x of N modules complete", read from this browser's
// module ticks (the same localStorage keys ProgressTracker writes; signed-in
// users' ticks from other devices arrive there through G0's ProgressSync).
// Client-only, so the roadmap page stays static. Works for any module count.
import { useEffect, useState } from "react";
import { sectionStorageKey } from "@/lib/progress/local";
import { TRACK_ACADEMY, trackProgress, trackProgressLabel, type TrackProgress } from "@/lib/progress/trackProgress";

type Props = { trackSlug: string; moduleSlugs: string[]; color: string };

export default function TrackProgressBar({ trackSlug, moduleSlugs, color }: Props) {
  const [p, setP] = useState<TrackProgress | null>(null);

  useEffect(() => {
    const read = () => {
      const done: string[] = [];
      try {
        for (const slug of moduleSlugs) {
          if (window.localStorage.getItem(sectionStorageKey({ academy: TRACK_ACADEMY, technology: trackSlug, section: slug })) === "1") done.push(slug);
        }
      } catch {
        // Private browsing / blocked storage: show 0 rather than nothing.
      }
      setP(trackProgress({ modules: moduleSlugs.map((slug) => ({ slug })) }, done));
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [trackSlug, moduleSlugs]);

  if (!p) return null;
  return (
    <div style={{ background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "14px", padding: "16px 20px", marginBottom: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: 600, color: "var(--text-2)", marginBottom: "8px" }}>
        <span>Your progress: {trackProgressLabel(p)}</span>
        <span style={{ color }}>{p.pct}%</span>
      </div>
      <div style={{ height: "6px", borderRadius: "3px", background: "var(--bg-1)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${p.pct}%`, background: color, borderRadius: "3px" }} />
      </div>
      <div style={{ fontSize: "11px", color: "var(--text-4)", marginTop: "6px" }}>
        Tick &quot;Mark Complete&quot; on each module page. Saved in this browser, and to your account when you&apos;re signed in.
      </div>
    </div>
  );
}
