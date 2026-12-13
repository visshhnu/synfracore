// SEC1 Stage 2: the Cybersecurity & Ethical Hacking career track
// (/roadmaps/cybersecurity-ethical-hacking). Each module is one lesson
// page at /roadmaps/<track>/<module>, rendered by
// app/roadmaps/[slug]/[module]/page.tsx from a markdown file under its
// home topic's content folder (public/content/<contentPath>.md). The
// module's 10 practice questions are the questions in the level's practice
// set whose `domain` equals the module's `practiceDomain`.
//
// Only Level 1 (modules 1–5) is written so far. Levels 2 and 3 are added
// here as they are approved (see the Part G module map in
// docs/OPERATIONAL-GUIDE.md, "Cybersecurity track").

export type TrackModule = {
  num: number;
  slug: string;
  title: string;
  /** ≤47 characters — " | SynfraCore" is appended by pageMetadata. */
  seoTitle: string;
  description: string;
  level: 1 | 2 | 3;
  /** Path under public/content, without ".md". */
  contentPath: string;
  /** The existing topic page this module builds on (the roadmap step's fallback link). */
  home: { name: string; academy: string; slug: string; section?: string };
  practiceDomain: string;
};

export type Track = {
  slug: string;
  title: string;
  practiceSetByLevel: Partial<Record<1 | 2 | 3, string>>;
  modules: TrackModule[];
};

const BASE = "security/ethical-hacking/track";

export const cybersecurityTrack: Track = {
  slug: "cybersecurity-ethical-hacking",
  title: "Cybersecurity & Ethical Hacking",
  practiceSetByLevel: { 1: "cybersecurity-level-1" },
  modules: [
    {
      num: 1,
      slug: "networks-for-security",
      title: "How Computers and Networks Work, for Security",
      seoTitle: "Networks for Security — Module 1",
      description: "IP addresses, ports, TCP and UDP, DNS and HTTP, explained for a security beginner, with a safe packet-capture lab and what defenders watch for.",
      level: 1,
      contentPath: `${BASE}/01-networks-for-security`,
      home: { name: "Network Security — Fundamentals", academy: "security", slug: "network-security", section: "fundamentals" },
      practiceDomain: "Module 1 — Networks for security",
    },
    {
      num: 2,
      slug: "linux-windows-basics",
      title: "Linux and Windows Basics for Security",
      seoTitle: "Linux & Windows for Security — Module 2",
      description: "Users, groups, permissions, processes, services and logs on Linux and Windows — the everyday knowledge every security role builds on.",
      level: 1,
      contentPath: `${BASE}/02-linux-windows-basics`,
      home: { name: "Ethical Hacking — Prerequisites", academy: "security", slug: "ethical-hacking", section: "prerequisites" },
      practiceDomain: "Module 2 — Linux and Windows basics",
    },
    {
      num: 3,
      slug: "security-fundamentals",
      title: "Security Fundamentals: CIA, Threats, Risk and Crypto Basics",
      seoTitle: "Security Fundamentals — Module 3",
      description: "The CIA triad, threats and vulnerabilities, risk, authentication, and the cryptography basics (hashing, encryption, signatures) every beginner needs.",
      level: 1,
      contentPath: `${BASE}/03-security-fundamentals`,
      home: { name: "Security Fundamentals", academy: "security", slug: "security-fundamentals", section: "fundamentals" },
      practiceDomain: "Module 3 — Security fundamentals",
    },
    {
      num: 4,
      slug: "law-ethics-scope",
      title: "Law, Ethics, Scope and Rules of Engagement",
      seoTitle: "Law, Ethics & Scope — Module 4",
      description: "India's IT Act 2000 Sections 43 and 66 from the official text, written authorisation, scope, rules of engagement and responsible disclosure.",
      level: 1,
      contentPath: `${BASE}/04-law-ethics-scope`,
      home: { name: "Penetration Testing — Overview", academy: "security", slug: "pen-testing", section: "overview" },
      practiceDomain: "Module 4 — Law, ethics and scope",
    },
    {
      num: 5,
      slug: "safe-home-lab",
      title: "Setting Up a Safe Home Lab",
      seoTitle: "Safe Home Lab Setup — Module 5",
      description: "Build an isolated practice lab with virtual machines on a host-only network, learn the 10.10.10.5 / lab.example convention, and keep it safe.",
      level: 1,
      contentPath: `${BASE}/05-safe-home-lab`,
      home: { name: "Ethical Hacking — Overview", academy: "security", slug: "ethical-hacking", section: "overview" },
      practiceDomain: "Module 5 — Safe home lab",
    },
  ],
};

export const tracks: Track[] = [cybersecurityTrack];

export function getTrack(slug: string): Track | undefined {
  return tracks.find((t) => t.slug === slug);
}

export function getTrackModule(trackSlug: string, moduleSlug: string): TrackModule | undefined {
  return getTrack(trackSlug)?.modules.find((m) => m.slug === moduleSlug);
}
