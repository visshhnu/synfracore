import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { nonTechAcademyIds, getWrittenSectionsForTechnology } from "@/lib/data/navigation";

interface Props {
  academy: string;
  technology: string;
  currentSection: string;
  techName: string;
  accentColor?: string;
  // "guide" suppresses Roadmap/Projects/Certification from the flow — see
  // the Technology.contentScope doc comment in lib/data/academies.ts.
  // Absent = "full", nothing suppressed.
  contentScope?: "full" | "guide";
}

// Was a hardcoded, static 10-item list completely decoupled from the real
// section source (lib/data/navigation.ts's techSections/nonTechSections) —
// the same source the sidebar and the tech overview module grid already use
// (app/academies/[academy]/[technology]/[section]/page.tsx and
// app/academies/[academy]/[technology]/page.tsx). That drift meant "Up Next"
// silently skipped Prerequisites/Installation/Roadmap/Notes/PYQ/Real World/
// FAQ, misordered Advanced→Labs (real order has Roadmap between them), and
// treated Cheatsheet as the end of the flow even though the sidebar lists
// four more sections after it. It also never branched on academy type, so
// non-tech academies got a "Troubleshooting" suggestion that isn't even a
// nonTechSections entry. Reading from the same live source as the sidebar
// fixes all of that and stays correct automatically as sections are added.
export default function WhatNext({ academy, technology, currentSection, techName, accentColor = "#6366F1", contentScope }: Props) {
  const isNonTech = nonTechAcademyIds.includes(academy);
  // TRUST2: written sections only — "Up Next" and "Also Worth Exploring"
  // never point at an unwritten section.
  const sectionFlow = getWrittenSectionsForTechnology({ contentScope }, isNonTech, academy, technology).map(s => ({
    slug: s.slug, label: s.label, icon: s.icon, desc: s.description,
  }));

  const idx = sectionFlow.findIndex(s => s.slug === currentSection);
  // "Up Next" is the next written section (the list above has no others).
  const next = idx >= 0 ? sectionFlow[idx + 1] ?? null : null;
  const prev = idx > 0 ? sectionFlow[idx - 1] : null;

  // Suggest 2-3 related written sections to explore.
  const suggestions = sectionFlow
    .filter(s => s.slug !== currentSection && !["overview"].includes(s.slug))
    .slice(0, 3);

  return (
    <div style={{ marginTop: "48px", paddingTop: "32px", borderTop: "1px solid var(--border)" }}>
      {/* Primary next action */}
      {next && (
        <div style={{ marginBottom: "24px" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: "12px" }}>
            Up Next
          </div>
          <Link href={`/academies/${academy}/${technology}/${next.slug}`} style={{ textDecoration: "none" }}>
            <div className="card-hover" style={{
              padding: "20px 24px", borderRadius: "12px",
              border: `1px solid ${accentColor}30`,
              background: accentColor + "06",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              cursor: "pointer"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <span style={{ fontSize: "28px" }}>{next.icon}</span>
                <div>
                  <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "16px", color: "var(--text-1)", marginBottom: "4px" }}>
                    {techName} — {next.label}
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text-4)" }}>{next.desc}</div>
                </div>
              </div>
              <ArrowRight size={20} color={accentColor} style={{ flexShrink: 0 }} />
            </div>
          </Link>
        </div>
      )}

      {/* Also explore */}
      <div>
        <div style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: "12px" }}>
          Also Worth Exploring
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "10px" }}>
          {suggestions.map(s => (
            <Link key={s.slug} href={`/academies/${academy}/${technology}/${s.slug}`} style={{ textDecoration: "none" }}>
              <div className="card-hover" style={{ padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-1)", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <span style={{ fontSize: "16px" }}>{s.icon}</span>
                  <span style={{ fontWeight: 600, fontSize: "13px", color: "var(--text-1)" }}>{s.label}</span>
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-4)" }}>{s.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Back to topic overview */}
      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <Link href={`/academies/${academy}/${technology}`} style={{ color: "var(--text-4)", fontSize: "13px", textDecoration: "none" }}>
          ← Back to all {techName} modules
        </Link>
      </div>
    </div>
  );
}
