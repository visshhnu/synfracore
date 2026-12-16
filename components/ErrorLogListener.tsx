"use client";

import { useLayoutEffect } from "react";
import { logClientError } from "@/lib/errorLog";

// Catches truly uncaught exceptions/rejections outside React's render tree
// entirely (a setTimeout callback, an event handler, a promise with no
// .catch) — the 4 error.tsx boundaries + global-error.tsx only ever see
// exceptions React itself catches while rendering. Mounted once in the
// root layout, same pattern as AuthStateSync.tsx.
//
// useLayoutEffect, not useEffect (PERF2, 2026-12-16): React reports
// recoverable errors — including hydration mismatches (#418) — through
// window.reportError at the end of the commit, before passive effects run.
// A useEffect listener was attached too late to see them; a layout effect
// is attached within that commit, so they reach error_logs with route,
// user agent and signed-in state.
export default function ErrorLogListener() {
  useLayoutEffect(() => {
    function onError(event: ErrorEvent) {
      logClientError({
        message: event.message || "Unhandled error",
        stack: event.error?.stack ?? null,
        source: "unhandled",
      });
    }
    function onRejection(event: PromiseRejectionEvent) {
      const reason = event.reason;
      logClientError({
        message: reason instanceof Error ? reason.message : String(reason ?? "Unhandled promise rejection"),
        stack: reason instanceof Error ? reason.stack : null,
        source: "unhandled",
      });
    }
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
