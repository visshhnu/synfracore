import Link from "next/link";
import type { CSSProperties } from "react";
import { getPageTrust, formatTrustDate } from "@/lib/trust/pageTrust";

// CC-TASK-T1 Part 3 — the trust line at the top of flagship pages:
//   Sources · Last checked · [Prepared by] · Expert review · Report a mistake
// ("Prepared by" shows only when preparedBy is set — CC-TASK-T1b Fix 1.
// It is null on every page until the owner supplies names, with consent.)
//
// Data comes from data/page-trust.json (via lib/trust/pageTrust.ts). A page
// with no entry renders nothing, so this is safe to drop into a dynamic
// route that serves both flagship and ordinary pages.
//
// Server Component: no state, no browser APIs, no network call.
//
// `reviewer` is null on every page today, so every page says "pending".
// That is deliberate — see lib/trust/pageTrust.ts. Do not soften the word.
//
// Always lang="en": the labels are English even on the /hi pages, and a
// screen reader inside <article lang="hi"> would otherwise read them with
// Hindi pronunciation rules.

type Props = {
  /** The page's own path, exactly as keyed in data/page-trust.json. */
  path: string;
  /** Set on pages whose own content brings its own centred container
   * (the /emr-practice client screens): TrustLine then centres itself to
   * the same width instead of sitting inside the page's column. */
  containerMaxWidth?: number;
};

const linkStyle: CSSProperties = { color: "var(--text-1)", textDecoration: "underline", textUnderlineOffset: "2px" };
const labelStyle: CSSProperties = { fontWeight: 700, color: "var(--text-1)" };

export default function TrustLine({ path, containerMaxWidth }: Props) {
  const trust = getPageTrust(path);
  if (!trust) return null;

  const box = (
    <aside
      lang="en"
      aria-label="How this page was checked"
      style={{
        background: "var(--bg-1)", border: "1px solid var(--border)", borderRadius: "10px",
        padding: "10px 14px", marginBottom: "16px",
        fontFamily: "'Inter', 'Inter Fallback', sans-serif",
        fontSize: "13px", lineHeight: 1.7, color: "var(--text-2)",
      }}
    >
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: "18px", rowGap: "2px" }}>
        <li>
          <span style={labelStyle}>Sources: </span>
          {trust.sources.length === 0 ? (
            <span>none listed</span>
          ) : (
            trust.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && ", "}
                <a href={s.url} target="_blank" rel="noopener noreferrer" style={linkStyle}>{s.name}</a>
              </span>
            ))
          )}
        </li>
        <li>
          <span style={labelStyle}>Last checked: </span>
          <time dateTime={trust.lastChecked}>{formatTrustDate(trust.lastChecked)}</time>
        </li>
        {trust.preparedBy && (
          <li>
            <span style={labelStyle}>Prepared by: </span>
            {trust.preparedBy}
          </li>
        )}
        <li>
          <span style={labelStyle}>Expert review: </span>
          {trust.reviewer ? `${trust.reviewer.name}, ${trust.reviewer.credential}` : "pending"}
        </li>
        <li>
          <Link href="/contact" prefetch={false} style={linkStyle}>Report a mistake</Link>
        </li>
      </ul>
      {trust.note && <p style={{ margin: "4px 0 0", color: "var(--text-2)" }}>{trust.note}</p>}
    </aside>
  );

  if (containerMaxWidth) {
    return <div style={{ maxWidth: `${containerMaxWidth}px`, margin: "0 auto", padding: "20px 24px 0" }}>{box}</div>;
  }
  return box;
}
