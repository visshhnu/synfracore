// Plain-text and JSON export for the Standard Resume Builder (IP-7 Part F).
// Pure string-building — no DOM, no network — so the TXT/JSON branch of
// scripts/test-resume-parse.mjs can assert exact output, and so the
// download helpers in ResumeBuilderClient.tsx (which do touch the DOM via
// Blob/URL.createObjectURL) stay thin wrappers around logic tested here.

import type { ResumeData } from "./types";
import { groupSkills, formatSkillGroupLines } from "./skillsGrouping";

function section(title: string, body: string): string {
  return body.trim() ? `${title.toUpperCase()}\n${"-".repeat(title.length)}\n${body.trim()}\n` : "";
}

export function resumeToText(data: ResumeData): string {
  const lines: string[] = [];

  const header = [data.fullName, data.title].filter(Boolean).join(" — ");
  if (header) lines.push(header);
  const contact = [data.phone, data.email, data.linkedin, data.github, data.location].filter(Boolean).join(" | ");
  if (contact) lines.push(contact);
  if (header || contact) lines.push("");

  const parts: string[] = [];

  // Skills, Upskilling/Training/Languages, and Certifications are each a
  // list of discrete items, not prose — one per line, never comma-joined
  // into a single paragraph (that's what flattened "Technical: Excel,
  // SQL" and "Soft Skills: Communication" into one undifferentiated blob
  // on the real resume that prompted this).
  function listSection(title: string, items: string[]): void {
    if (items.length) parts.push(section(title, items.join("\n")));
  }

  if (data.summary) parts.push(section("Summary", data.summary));
  // "Category: item, item, item" lines, one per group — see
  // skillsGrouping.ts for why this is re-grouped here at export time.
  listSection("Skills", formatSkillGroupLines(groupSkills(data.skills)));
  if (data.experience.length) {
    const body = data.experience
      .map((e) => {
        const head = [e.role, e.company, e.duration].filter(Boolean).join(" | ");
        const bullets = e.bullets.map((b) => `  - ${b}`).join("\n");
        return [head, bullets].filter(Boolean).join("\n");
      })
      .join("\n\n");
    parts.push(section("Experience", body));
  }
  if (data.projects.length) {
    const body = data.projects
      .map((p) => {
        const head = [p.name, p.stack].filter(Boolean).join(" | ");
        const bullets = p.bullets.map((b) => `  - ${b}`).join("\n");
        return [head, bullets].filter(Boolean).join("\n");
      })
      .join("\n\n");
    parts.push(section("Projects", body));
  }
  if (data.education.length) {
    const body = data.education
      .map((e) => [e.degree, e.institution, e.year, e.details].filter(Boolean).join(" | "))
      .join("\n");
    parts.push(section("Education", body));
  }
  listSection("Certifications", data.certifications);
  for (const other of data.otherSections) listSection(other.heading, other.items);

  return [...lines, ...parts].join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export function resumeToJson(data: ResumeData): string {
  // Export omits `unsorted` — it's a staging area for the paste-import UI,
  // never a real resume section, so a downloaded JSON file shouldn't carry
  // leftover unsorted lines as if they were part of the resume data model.
  const exportable = {
    fullName: data.fullName,
    title: data.title,
    phone: data.phone,
    email: data.email,
    linkedin: data.linkedin,
    github: data.github,
    location: data.location,
    summary: data.summary,
    skills: data.skills,
    experience: data.experience,
    education: data.education,
    projects: data.projects,
    certifications: data.certifications,
    otherSections: data.otherSections,
  };
  return JSON.stringify(exportable, null, 2);
}
