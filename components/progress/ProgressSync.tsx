"use client";
// G0 — mounted once in the root layout. Renders nothing. For a signed-in
// user only:
//   1. First page load after sign-in in this browser (no
//      synfra_progress_synced_<userId> flag): send this browser's
//      localStorage progress to /api/progress/sync (union only), then write
//      the account's completed sections back into localStorage so ticks
//      made on another device show here too.
//   2. Every page load: retry, once, any write that failed last time.
// Signed out it does nothing at all — anonymous use is unchanged. It runs
// client-side, so the static pages it sits on stay static.
import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { applyCompletedSections, collectLocalProgress, readPending, syncedFlagKey, writePending } from "@/lib/progress/local";
import { postProgress } from "@/lib/progress/useSaveProgress";
import { SYNC_ROW_CAP, type SectionRef } from "@/lib/progress/types";

async function runSync(userId: string): Promise<void> {
  try {
    if (window.localStorage.getItem(syncedFlagKey(userId))) return;
  } catch {
    return; // no storage, nothing to sync
  }
  const { sections, results } = collectLocalProgress();
  // Chunks of at most SYNC_ROW_CAP rows; the server enforces the same cap.
  const rows: ({ s: SectionRef } | { r: (typeof results)[number] })[] = [
    ...sections.map((s) => ({ s })), ...results.map((r) => ({ r })),
  ];
  let completed: SectionRef[] = [];
  for (let i = 0; i === 0 || i < rows.length; i += SYNC_ROW_CAP) {
    const chunk = rows.slice(i, i + SYNC_ROW_CAP);
    const res = await fetch("/api/progress/sync", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sections: chunk.flatMap((c) => ("s" in c ? [c.s] : [])),
        results: chunk.flatMap((c) => ("r" in c ? [c.r] : [])),
      }),
    });
    if (!res.ok) return; // flag stays unset: try again on the next page load
    const json = await res.json();
    completed = Array.isArray(json.completed) ? json.completed : completed;
  }
  applyCompletedSections(completed);
  try {
    window.localStorage.setItem(syncedFlagKey(userId), new Date().toISOString());
  } catch {
    // ignore
  }
}

async function flushPending(): Promise<void> {
  const pending = readPending();
  if (pending.length === 0) return;
  writePending([]);
  // Each item gets exactly one retry (tries was 1 when queued). A second
  // failure drops it from the queue; the feature's own localStorage copy
  // is still there.
  for (const item of pending) {
    if (item.tries >= 2) continue;
    await postProgress(item.body);
  }
}

export default function ProgressSync() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const ran = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId || ran.current === userId) return;
    ran.current = userId;
    void runSync(userId).catch(() => {}).finally(() => { void flushPending().catch(() => {}); });
  }, [isLoaded, isSignedIn, userId]);

  return null;
}
