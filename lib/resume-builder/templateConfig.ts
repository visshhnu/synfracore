// Shared section-order config for the two v2 templates (resume builder
// round 3) — the ONE thing that differs between "Experienced" and
// "Fresher"; every visual detail (fonts, sizes, headings, bullets,
// margins) is identical between them, defined once in
// components/resume-builder/ResumeTemplate.tsx and
// lib/resume-builder/exportDocx.ts.
//
// "projectsAndInternships" is Fresher-only: it renders `projects` and
// `experience` together under one "Projects/Internships" heading, since
// a fresher candidate's internships are commonly logged as short
// experience entries, not full jobs, and Fresher has no separate
// "Experience" section of its own. Experienced keeps them as two
// separate sections in its own order.
export type SectionKey =
  | "summary"
  | "skills"
  | "experience"
  | "projects"
  | "projectsAndInternships"
  | "certifications"
  | "education"
  | "languages";

export const TEMPLATE_LABELS: Record<TemplateIdLocal, string> = {
  experienced: "Experienced",
  fresher: "Fresher",
};

// Deliberately not importing TemplateId from ./types here to avoid a
// circular import loop (types.ts documents this file but doesn't need to
// import from it) — this local alias is the exact same string union.
type TemplateIdLocal = "experienced" | "fresher";

export const SECTION_ORDER: Record<TemplateIdLocal, SectionKey[]> = {
  experienced: ["summary", "skills", "experience", "projects", "certifications", "education", "languages"],
  fresher: ["summary", "education", "projectsAndInternships", "skills", "certifications", "languages"],
};
