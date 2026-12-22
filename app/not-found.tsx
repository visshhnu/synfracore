import Link from "next/link";
import NotFoundDiagnosticsBeacon from "@/components/NotFoundDiagnosticsBeacon";

// The server-side headers() logging that used to live here was removed
// (2026-11-25): the root not-found boundary is part of EVERY route's tree,
// so calling headers() here forced the entire site into per-request
// rendering (every route showed as ƒ Dynamic in `next build`), which is what
// pushed the Worker over the free plan's 10 ms CPU limit 1,000+ times/day.
// NotFoundDiagnosticsBeacon (client side: URL, referrer, navigation timing)
// still reports every real 404 occurrence.
export default function NotFound() {
  return (
    <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" }}>
      <NotFoundDiagnosticsBeacon />
      <div style={{ fontSize: "72px", marginBottom: "20px" }}>🔍</div>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "28px", fontWeight: 800, color: "var(--text-1)", marginBottom: "12px" }}>Page not found</h1>
      <p style={{ color: "var(--text-4)", fontSize: "16px", maxWidth: "420px", marginBottom: "22px", lineHeight: 1.65 }}>
        We couldn&apos;t find this page. Search the site, or start from one of the links below.
      </p>
      {/* TRUST2: a plain GET form, no client JS — /search reads ?q= on load. */}
      <form action="/search" method="get" role="search" style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", width: "100%", maxWidth: "440px", marginBottom: "22px" }}>
        <label htmlFor="nf-search" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Search SynfraCore</label>
        <input id="nf-search" name="q" type="search" placeholder="Search lessons, exams, workbooks…" style={{ flex: "1 1 220px", minWidth: 0, padding: "10px 14px", fontSize: "15px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--bg-1)", color: "var(--text-1)" }} />
        <button type="submit" style={{ padding: "10px 20px", background: "#2563EB", color: "#fff", border: "none", borderRadius: "8px", fontWeight: 600, fontSize: "14px", cursor: "pointer" }}>Search</button>
      </form>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/academies" style={{ padding: "10px 20px", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "14px" }}>Academies</Link>
        <Link href="/prep" style={{ padding: "10px 20px", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "14px" }}>Prep workbooks</Link>
        <Link href="/paths" style={{ padding: "10px 20px", background: "var(--bg-2)", color: "var(--text-2)", border: "1px solid var(--border)", borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "14px" }}>Learning paths</Link>
      </div>
    </div>
  );
}
