import type { CSSProperties } from "react";
import type { ResumeData, ResumeEducation, ResumeExperience, ResumeProject, TemplateId } from "@/lib/resume-builder/types";
import { SECTION_ORDER, type SectionKey } from "@/lib/resume-builder/templateConfig";
import { groupSkills, formatSkillGroupLines } from "@/lib/resume-builder/skillsGrouping";

// Two ATS-safe templates (resume builder round 3) sharing ONE visual
// style — fonts, sizes, headings, bullets, margins — and differing ONLY
// in section order (lib/resume-builder/templateConfig.ts). No tables, no
// text boxes, no icons/graphics in the printed output, and standard
// section headings exactly as the general resume-building guide's ATS
// rules recommend (public/content/education/career/resume/resume-
// building.md).
//
// Rendered both on-screen (inside the builder's live preview pane) and as
// the print target for the PDF export — the print stylesheet in
// ResumeBuilderClient.tsx hides everything else and shows only this —
// and lib/resume-builder/exportDocx.ts reproduces the same layout rules
// (fonts, sizes, bold/italic placement, tab-stopped dates) for the DOCX
// export, so all three outputs match.

const FONT_STACK = "Calibri, Arial, Helvetica, sans-serif";

function SectionHeading({ title }: { title: string }) {
  return (
    <div style={{ fontWeight: 700, fontSize: "11pt", color: "#000", textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "1px solid #000", paddingBottom: "2pt", marginBottom: "6pt" }}>
      {title}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "12pt" }}>
      <SectionHeading title={title} />
      {children}
    </div>
  );
}

const bulletListStyle: CSSProperties = { margin: "2pt 0 0", paddingLeft: "16pt" };
const bulletItemStyle: CSSProperties = { listStyleType: "disc" };

function BulletList({ items }: { items: string[] }) {
  return (
    <ul style={bulletListStyle}>
      {items.map((item, i) => <li key={i} style={bulletItemStyle}>{item}</li>)}
    </ul>
  );
}

// Job title bold on the left, dates right-aligned on the same line (a
// flex row on screen emulates the right tab stop exportDocx.ts uses in
// the real DOCX), company/location italic on the line directly below.
function JobEntryHeader({ title, dates, subline }: { title: string; dates: string; subline: string }) {
  return (
    <div style={{ marginTop: "6pt" }}>
      <div className="print-flex" style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
        <span>{title}</span>
        <span>{dates}</span>
      </div>
      {subline && <div style={{ fontStyle: "italic" }}>{subline}</div>}
    </div>
  );
}

function ExperienceEntry({ e }: { e: ResumeExperience }) {
  return (
    <div key={e.id}>
      <JobEntryHeader title={e.role} dates={e.duration} subline={e.company} />
      {e.bullets.length > 0 && <BulletList items={e.bullets} />}
    </div>
  );
}

function ProjectEntry({ p }: { p: ResumeProject }) {
  return (
    <div key={p.id}>
      <JobEntryHeader title={p.name} dates="" subline={p.stack} />
      {p.bullets.length > 0 && <BulletList items={p.bullets} />}
    </div>
  );
}

// Degree, institution, and any grade/location detail all stay on ONE
// line ("BBA, Krishna University, Andhra Pradesh | 67%"), year
// right-aligned — no separate italic institution line. An education
// entry is short enough, and its pieces interdependent enough (a bare
// "67%" means nothing without the degree it belongs to), that splitting
// it across lines the way an experience entry's role/company do just
// wastes space without adding clarity.
function EducationEntry({ e }: { e: ResumeEducation }) {
  const left = [e.degree, e.institution].filter(Boolean).join(", ") + (e.details ? ` | ${e.details}` : "");
  return (
    <div key={e.id} className="print-flex" style={{ marginTop: "4pt", display: "flex", justifyContent: "space-between" }}>
      <span>{left}</span>
      <span>{e.year}</span>
    </div>
  );
}

// "Category: item, item, item" lines, one per group — never one comma-
// joined paragraph of every skill, and never the raw, possibly-still-
// mis-split array straight from parsePaste.ts (see skillsGrouping.ts's
// file header for why grouping happens here, at render time, rather than
// in the parser).
function SkillLines({ skills }: { skills: string[] }) {
  const lines = formatSkillGroupLines(groupSkills(skills));
  return (
    <div>
      {lines.map((line, i) => <div key={i} style={{ marginBottom: i < lines.length - 1 ? "2pt" : 0 }}>{line}</div>)}
    </div>
  );
}

function renderSection(key: SectionKey, data: ResumeData): React.ReactNode {
  const languages = data.otherSections.find((s) => s.heading.toLowerCase() === "languages");

  switch (key) {
    case "summary":
      return data.summary ? (
        <Section key={key} title="Summary">
          <p style={{ margin: 0 }}>{data.summary}</p>
        </Section>
      ) : null;
    case "skills":
      return data.skills.length > 0 ? (
        <Section key={key} title="Skills">
          <SkillLines skills={data.skills} />
        </Section>
      ) : null;
    case "experience":
      return data.experience.length > 0 ? (
        <Section key={key} title="Experience">
          {data.experience.map((e) => <ExperienceEntry key={e.id} e={e} />)}
        </Section>
      ) : null;
    case "projects":
      return data.projects.length > 0 ? (
        <Section key={key} title="Projects">
          {data.projects.map((p) => <ProjectEntry key={p.id} p={p} />)}
        </Section>
      ) : null;
    case "projectsAndInternships":
      return data.projects.length + data.experience.length > 0 ? (
        <Section key={key} title="Projects/Internships">
          {data.experience.map((e) => <ExperienceEntry key={e.id} e={e} />)}
          {data.projects.map((p) => <ProjectEntry key={p.id} p={p} />)}
        </Section>
      ) : null;
    case "certifications":
      return data.certifications.length > 0 ? (
        <Section key={key} title="Certifications">
          <BulletList items={data.certifications} />
        </Section>
      ) : null;
    case "education":
      return data.education.length > 0 ? (
        <Section key={key} title="Education">
          {data.education.map((e) => <EducationEntry key={e.id} e={e} />)}
        </Section>
      ) : null;
    case "languages":
      return languages && languages.items.length > 0 ? (
        <Section key={key} title="Languages">
          <p style={{ margin: 0 }}>{languages.items.join(", ")}</p>
        </Section>
      ) : null;
    default:
      return null;
  }
}

export default function ResumeTemplate({ data, template }: { data: ResumeData; template: TemplateId }) {
  const rootStyle: CSSProperties = {
    fontFamily: FONT_STACK,
    color: "#000",
    background: "#fff",
    fontSize: "11pt",
    lineHeight: 1.4,
    padding: "0.7in",
    width: "8.27in",
    minHeight: "11.69in",
    margin: "0 auto",
    boxSizing: "border-box",
  };

  const order = SECTION_ORDER[template];
  const extraOtherSections = data.otherSections.filter((s) => s.heading.toLowerCase() !== "languages");

  return (
    <div className="resume-print-area" style={rootStyle}>
      <div style={{ marginBottom: "10pt" }}>
        {data.fullName && <div style={{ fontSize: "16pt", fontWeight: 700 }}>{data.fullName}</div>}
        {data.title && <div style={{ fontSize: "11pt", marginTop: "2pt" }}>{data.title}</div>}
        <div style={{ fontSize: "10.5pt", marginTop: "2pt" }}>
          {[data.phone, data.email, data.location, data.linkedin, data.github].filter(Boolean).join(" | ")}
        </div>
      </div>

      {order.map((key) => renderSection(key, data))}

      {/* Headings this parser recognized but that have no fixed slot in
          either template's order (e.g. "Currently Upskilling") still
          render, after the ordered sections, so nothing is silently
          dropped from the preview/export. */}
      {extraOtherSections.map((other) =>
        other.items.length > 0 ? (
          <Section key={other.heading} title={other.heading}>
            <BulletList items={other.items} />
          </Section>
        ) : null
      )}
    </div>
  );
}
