"use client";

import { useEffect, useState } from "react";

// Reads ?page= on /contact (set by components/prep/SuggestCorrection.tsx)
// and offers a prefilled correction email. Read in an effect, not
// useSearchParams, so /contact stays fully static. Only a plain site path
// is accepted; anything else is ignored. Rendered as text, never as HTML.
const SAFE_PATH = /^\/[A-Za-z0-9\-\/]{0,200}$/;

export function correctionPath(search: string): string | null {
  const page = new URLSearchParams(search).get("page");
  return page && SAFE_PATH.test(page) && !page.includes("//") ? page : null;
}

export default function CorrectionRequest() {
  const [path, setPath] = useState<string | null>(null);
  useEffect(() => { setPath(correctionPath(window.location.search)); }, []);
  if (!path) return null;
  const url = `https://synfracore.com${path}`;
  const subject = `Correction: ${path}`;
  const body = `Page: ${url}\n\nWhat is wrong:\n\nWhat it should say (and a source, if you have one):\n`;
  const href = `mailto:hello@synfracore.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return (
    <div style={{ marginBottom: "32px", border: "1px solid var(--border)", borderRadius: "14px", background: "var(--bg-1)", padding: "18px 22px" }}>
      <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: "15px", marginBottom: "6px" }}>Suggest a correction</h2>
      <p style={{ fontSize: "14px", color: "var(--text-4)", lineHeight: 1.6, marginBottom: "10px" }}>
        For the page <strong style={{ color: "var(--text-2)", wordBreak: "break-all" }}>{url}</strong>. Tell us what is wrong and what it should say.
      </p>
      <a href={href} style={{ fontSize: "14px", fontWeight: 600, color: "var(--accent)" }}>Email the correction →</a>
    </div>
  );
}
