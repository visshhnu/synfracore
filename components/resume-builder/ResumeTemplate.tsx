import type { CSSProperties } from "react";
import type { ResumeData, TemplateId } from "@/lib/resume-builder/types";

// Two ATS-safe templates (IP-7 Part F) — both single-column, no tables, no
// text boxes, no icons/graphics in the printed output, and both use
// standard section headings ("Experience", "Education", "Skills") exactly
// as the general resume-building guide's ATS rules recommend
// (public/content/education/career/resume/resume-building.md). The only
// difference between them is typography/spacing, never structure, since
// structure is what an ATS parser actually depends on.
//
// Rendered both on-screen (inside the builder's live preview pane) and as
// the print target for the PDF export — the print stylesheet in
// ResumeBuilderClient.tsx hides everything else and shows only this.

const FONT_STACKS: Record<TemplateId, string> = {
  classic: "'Times New Roman', Times, serif",
  modern: "Calibri, Arial, Helvetica, sans-serif",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ fontWeight: 700, fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "1px solid #000", paddingBottom: "2px", marginBottom: "6px" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

// Skills, Certifications, and the other-sections list below are each
// discrete items, not prose — rendered one per line, never joined with
// commas into a single paragraph (that's what flattened "Technical:
// Excel, SQL" and "Soft Skills: Communication" into one undifferentiated
// blob on the real resume that prompted this).
function ItemList({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, paddingLeft: "18px" }}>
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export default function ResumeTemplate({ data, template }: { data: ResumeData; template: TemplateId }) {
  const rootStyle: CSSProperties = {
    fontFamily: FONT_STACKS[template],
    color: "#000",
    background: "#fff",
    fontSize: "12.5px",
    lineHeight: 1.5,
    padding: "28px 32px",
    maxWidth: "720px",
    margin: "0 auto",
  };

  const headerAlign: CSSProperties = template === "classic" ? { textAlign: "center" } : { textAlign: "left" };

  return (
    <div className="resume-print-area" style={rootStyle}>
      <div style={{ ...headerAlign, marginBottom: "12px" }}>
        {data.fullName && <div style={{ fontSize: "20px", fontWeight: 700 }}>{data.fullName}</div>}
        {data.title && <div style={{ fontSize: "14px", marginTop: "2px" }}>{data.title}</div>}
        <div style={{ fontSize: "11.5px", marginTop: "4px", color: "#333" }}>
          {[data.phone, data.email, data.linkedin, data.github, data.location].filter(Boolean).join("  |  ")}
        </div>
      </div>

      {data.summary && (
        <Section title="Summary">
          <p style={{ margin: 0 }}>{data.summary}</p>
        </Section>
      )}

      {data.skills.length > 0 && (
        <Section title="Skills">
          <ItemList items={data.skills} />
        </Section>
      )}

      {data.experience.length > 0 && (
        <Section title="Experience">
          {data.experience.map((e) => (
            <div key={e.id} style={{ marginBottom: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                <span>{[e.role, e.company].filter(Boolean).join(" — ")}</span>
                <span>{e.duration}</span>
              </div>
              <ul style={{ margin: "2px 0 0", paddingLeft: "18px" }}>
                {e.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {data.projects.length > 0 && (
        <Section title="Projects">
          {data.projects.map((p) => (
            <div key={p.id} style={{ marginBottom: "8px" }}>
              <div style={{ fontWeight: 700 }}>{[p.name, p.stack].filter(Boolean).join(" — ")}</div>
              <ul style={{ margin: "2px 0 0", paddingLeft: "18px" }}>
                {p.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {data.education.length > 0 && (
        <Section title="Education">
          {data.education.map((e) => (
            <div key={e.id} style={{ marginBottom: "4px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700 }}>{e.degree}</span>
                <span>{e.year}</span>
              </div>
              {e.institution && <div>{e.institution}</div>}
              {e.details && <div style={{ color: "#333" }}>{e.details}</div>}
            </div>
          ))}
        </Section>
      )}

      {data.certifications.length > 0 && (
        <Section title="Certifications">
          <ItemList items={data.certifications} />
        </Section>
      )}

      {data.otherSections.map((other) => (
        other.items.length > 0 && (
          <Section key={other.heading} title={other.heading}>
            <ItemList items={other.items} />
          </Section>
        )
      ))}
    </div>
  );
}
