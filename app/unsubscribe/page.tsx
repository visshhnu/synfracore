// CC-TASK-T1b Fix 4: the Weekly Digest email (app/api/digest/route.ts)
// links here. Until now that link was dead.
//
// This is a plain static page: no form, no network call, no auth. It only
// opens the visitor's own email app. A real one-click unsubscribe is
// planned for Phase E (email automation) — replace this page then.
//
// Listed in PUBLIC_STATIC_PREFIXES in proxy.ts (fully static, never calls
// auth()/headers()/cookies()). Deliberately not in app/sitemap.ts and
// marked noindex: it is a utility page, not content.
import Link from "next/link";

export const metadata = {
  title: "Unsubscribe from the Weekly Digest",
  description: "How to stop the SynfraCore Weekly Digest emails.",
  robots: { index: false, follow: true },
};

const MAILTO = "mailto:hello@synfracore.com?subject=Unsubscribe%20from%20Weekly%20Digest";

export default function UnsubscribePage() {
  return (
    <div style={{ maxWidth: "640px", margin: "0 auto", padding: "56px 24px" }}>
      <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(26px,4vw,36px)", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "16px" }}>
        Unsubscribe from the Weekly Digest
      </h1>
      <p style={{ color: "var(--text-2)", fontSize: "16px", lineHeight: 1.7, marginBottom: "12px" }}>
        To stop the Weekly Digest, email us and we&apos;ll remove you within 7 days.
      </p>
      <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, marginBottom: "28px" }}>
        Please send the email from the address that gets the digest, so we know which one to remove.
      </p>
      <a
        href={MAILTO}
        style={{ display: "inline-block", background: "#1D4ED8", color: "#fff", padding: "13px 28px", borderRadius: "10px", fontSize: "15px", fontWeight: 600, textDecoration: "none" }}
      >
        Email us to unsubscribe
      </a>
      <p style={{ color: "var(--text-3)", fontSize: "14px", lineHeight: 1.7, marginTop: "28px" }}>
        If the button does not open your email app, write to hello@synfracore.com with the subject &quot;Unsubscribe from Weekly Digest&quot;.
        See our <Link href="/privacy" prefetch={false} style={{ color: "var(--text-1)", textDecoration: "underline" }}>Privacy Policy</Link> for how we handle your email address.
      </p>
    </div>
  );
}
