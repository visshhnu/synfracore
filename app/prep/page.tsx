import Link from "next/link";
import { prepWorkbooks } from "@/lib/data/prep";
import { workbookItemIds } from "@/lib/data/prep";
import { pageMetadata } from "@/lib/seo/metadata";
import { Crumbs, PrepHeading } from "@/components/prep/PrepChrome";

// Static, prerendered — /prep is in PUBLIC_STATIC_PREFIXES (proxy.ts) and
// must never call auth()/headers()/cookies() (npm run check:static-no-auth).
export const metadata = pageMetadata({
  title: "Interview Prep Workbooks — Free",
  description: "Free interview prep workbooks: try-first questions, a glossary and progress ticks. No login needed; sign in to keep your ticks on every device.",
  path: "/prep",
});

export default function PrepIndexPage() {
  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px 80px" }}>
      <Crumbs trail={[{ label: "Prep workbooks" }]} />
      <PrepHeading>Interview prep workbooks</PrepHeading>
      <p style={{ color: "var(--text-3)", fontSize: "15px", lineHeight: 1.7, marginBottom: "24px" }}>
        Focused workbooks for a job interview. Try each question first, then open the answer and tick what you can do. Free, no login needed.
      </p>
      <div style={{ display: "grid", gap: "14px" }}>
        {prepWorkbooks.map((w) => (
          <Link key={w.slug} href={`/prep/${w.slug}`} style={{ display: "block", padding: "18px 20px", borderRadius: "14px", border: `1px solid ${w.color}33`, background: "var(--bg-2)", textDecoration: "none" }}>
            <span style={{ display: "block", fontSize: "17px", fontWeight: 700, color: "var(--text-1)", marginBottom: "4px" }}>{w.title}</span>
            <span style={{ display: "block", fontSize: "13px", color: "var(--text-3)", lineHeight: 1.6 }}>{w.summary}</span>
            <span style={{ display: "block", fontSize: "12px", color: w.color, fontWeight: 600, marginTop: "8px" }}>{w.sections.length} sections · {workbookItemIds(w).length} items</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
