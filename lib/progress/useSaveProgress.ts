"use client";
// G0 — the one hook every write path uses. Signed out: does nothing (the
// localStorage behaviour each feature already has is unchanged). Signed in:
// fires POST /api/progress in the background and never blocks the UI. On a
// network/server failure the body is queued and retried ONCE on the next
// page load by <ProgressSync/> (components/progress/ProgressSync.tsx); the
// feature's own localStorage copy is never touched either way.
import { useCallback } from "react";
import { useAuth } from "@clerk/nextjs";
import { queuePending } from "./local";
import type { ProgressBody } from "./types";

/** true = saved; false = rejected (4xx, will never succeed, not queued);
 * null = transient failure (network, 429, 5xx) — worth one retry. */
export async function postProgress(body: ProgressBody): Promise<boolean | null> {
  try {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
    if (res.ok) return true;
    if (res.status === 429 || res.status >= 500) return null;
    return false;
  } catch {
    return null;
  }
}

export function useSaveProgress(): (body: ProgressBody) => void {
  const { isLoaded, isSignedIn } = useAuth();
  return useCallback((body: ProgressBody) => {
    if (!isLoaded || !isSignedIn) return;
    void postProgress(body).then((saved) => {
      if (saved === null) queuePending(body);
    });
  }, [isLoaded, isSignedIn]);
}
