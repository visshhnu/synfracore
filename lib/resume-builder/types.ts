// Data model for the Standard Resume Builder (IP-7 Part F). Everything here
// is plain data — no DOM, no network, no AI — so it can be unit-tested from
// scripts/test-resume-parse.mjs the same way lib/interview/jdMatch.ts is
// tested from scripts/test-jd-match.mjs, and so it round-trips cleanly to
// JSON for the JSON export and localStorage autosave.

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  year: string;
  details: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  stack: string;
  bullets: string[];
}

// A recognized heading with no dedicated field of its own (Currently
// Upskilling, Training, Languages, or any future heading like them) —
// kept generic rather than adding a one-off field per heading, since the
// point is the same for all of them: recognize the heading so its content
// stops being swallowed into whatever section came before it, without
// requiring a new ResumeData field every time a resume template invents
// another section name.
export interface ResumeOtherSection {
  heading: string;
  items: string[];
}

export interface ResumeData {
  fullName: string;
  title: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  location: string;
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  projects: ResumeProject[];
  certifications: string[];
  otherSections: ResumeOtherSection[];
  // Lines a paste-import couldn't confidently sort into any section above
  // — shown in the builder's "Unsorted" box so the candidate can move each
  // one into the right place by hand, rather than the parser guessing
  // wrong silently. Never included in export output as its own section;
  // it's a staging area, not a resume section.
  unsorted: string[];
}

// Both templates share one visual style (fonts, sizes, spacing, rules) —
// see components/resume-builder/ResumeTemplate.tsx and
// lib/resume-builder/exportDocx.ts — and differ only in section order,
// defined in lib/resume-builder/templateConfig.ts.
export type TemplateId = "experienced" | "fresher";

export function emptyResumeData(): ResumeData {
  return {
    fullName: "",
    title: "",
    phone: "",
    email: "",
    linkedin: "",
    github: "",
    location: "",
    summary: "",
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    otherSections: [],
    unsorted: [],
  };
}
