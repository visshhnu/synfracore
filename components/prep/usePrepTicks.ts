"use client";
// "I can do this" ticks for prep items — the G0 pattern, unchanged:
// always kept in this browser's localStorage (the same key shape
// ProgressTracker writes, so ProgressSync uploads them on sign-in), and
// also saved to the account through useSaveProgress when signed in.
import { useCallback, useEffect, useState } from "react";
import { sectionStorageKey } from "@/lib/progress/local";
import { useSaveProgress } from "@/lib/progress/useSaveProgress";
import { PREP_ACADEMY } from "@/lib/progress/prepAcademy";

export function usePrepTicks(workbook: string, itemIds: string[]) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);
  const save = useSaveProgress();
  const idsKey = itemIds.join(",");

  useEffect(() => {
    const read = () => {
      const next = new Set<string>();
      try {
        for (const id of idsKey.split(",")) {
          if (id && window.localStorage.getItem(sectionStorageKey({ academy: PREP_ACADEMY, technology: workbook, section: id })) === "1") next.add(id);
        }
      } catch {
        // Private browsing / blocked storage: show nothing ticked.
      }
      setDone(next);
      setReady(true);
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [workbook, idsKey]);

  // Side effects stay outside the state updater (StrictMode runs updaters twice).
  const toggle = useCallback((id: string) => {
    const completed = !done.has(id);
    const key = sectionStorageKey({ academy: PREP_ACADEMY, technology: workbook, section: id });
    try {
      if (completed) window.localStorage.setItem(key, "1"); else window.localStorage.removeItem(key);
    } catch {
      // Storage blocked: the account copy (signed in) still saves.
    }
    save({ type: "section", academy: PREP_ACADEMY, technology: workbook, section: id, completed });
    const next = new Set(done);
    if (completed) next.add(id); else next.delete(id);
    setDone(next);
  }, [done, workbook, save]);

  return { done, ready, toggle };
}
