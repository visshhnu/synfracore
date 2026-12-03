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
  // Lines a paste-import couldn't confidently sort into any section above
  // — shown in the builder's "Unsorted" box so the candidate can move each
  // one into the right place by hand, rather than the parser guessing
  // wrong silently. Never included in export output as its own section;
  // it's a staging area, not a resume section.
  unsorted: string[];
}

export type TemplateId = "classic" | "modern";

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
    unsorted: [],
  };
}
