// Shared breadcrumb + heading + safety banner for /prep pages. Server component.
import Link from "next/link";

const H1 = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(24px,3.2vw,34px)", fontWeight: 800, letterSpacing: "-0.02em", margin: "0 0 10px", color: "var(--text-1)" } as const;

export function Crumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="prep-no-print" style={{ fontSize: "12px", color: "var(--text-4)", marginBottom: "16px", display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
      <Link href="/" style={{ color: "var(--text-4)", textDecoration: "none" }}>Home</Link>
      {trail.map((t) => (
        <span key={t.label} style={{ display: "contents" }}>
          <span>›</span>
          {t.href ? <Link href={t.href} style={{ color: "var(--text-4)", textDecoration: "none" }}>{t.label}</Link> : <span style={{ color: "var(--text-2)" }}>{t.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PrepHeading({ children }: { children: React.ReactNode }) {
  return <h1 style={H1}>{children}</h1>;
}

export function Banner({ text, color }: { text: string; color: string }) {
  return (
    <div role="note" style={{ fontSize: "12px", lineHeight: 1.6, color: "var(--text-3)", background: `${color}0D`, border: `1px solid ${color}33`, borderRadius: "10px", padding: "10px 14px", marginBottom: "22px" }}>
      {text}
    </div>
  );
}
