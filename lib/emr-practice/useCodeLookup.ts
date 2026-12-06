"use client";
import { useEffect, useState } from "react";

// Fetches the generated code-lookup JSON (scripts/generate-emr-codes.mjs)
// once per session, client-side — this is deliberately NOT bundled into
// the page's JS, so the 74,879-row full ICD-10-CM list never ships to the
// browser; only the few thousand codes relevant to these cases do.
export function useCodeLookup() {
  const [codes, setCodes] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/emr-codes.json")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        if (!cancelled) setCodes(data);
      })
      .catch(() => {
        if (!cancelled) setCodes({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return codes;
}
