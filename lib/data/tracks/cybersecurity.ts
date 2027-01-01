// SEC1 Stage 2: the Cybersecurity & Ethical Hacking career track
// (/roadmaps/cybersecurity-ethical-hacking). Each module is one lesson
// page at /roadmaps/<track>/<module>, rendered by
// app/roadmaps/[slug]/[module]/page.tsx from a markdown file under its
// home topic's content folder (public/content/<contentPath>.md). The
// module's practice questions are the questions in the level's practice
// set whose `domain` equals the module's `practiceDomain` (12 per module in
// Level 1, 10 in Level 2, 15 in Level 3, since PRAC1 C5).
//
// Level 1 (modules 1–5), Level 2 (modules 6–13) and Level 3 (modules
// 14–17) are written (see docs/OPERATIONAL-GUIDE.md, "Cybersecurity track").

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
  /** SEC1 Stage 3: the timed mock exam (its questions are a set in
   * lib/data/practice/sets, listed in mockExamSets) and the completion
   * certificate's pass mark. */
  mockExam?: { setSlug: string; minutes: number; passPct: number; certificateCode: string };
  modules: TrackModule[];
};

const BASE = "security/ethical-hacking/track";

export const cybersecurityTrack: Track = {
  slug: "cybersecurity-ethical-hacking",
  title: "Cybersecurity & Ethical Hacking",
  practiceSetByLevel: { 1: "cybersecurity-level-1", 2: "cybersecurity-level-2", 3: "cybersecurity-level-3" },
  mockExam: { setSlug: "cybersecurity-mock-exam", minutes: 90, passPct: 70, certificateCode: "SEC" },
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
    {
      num: 6,
      slug: "recon-osint",
      title: "Reconnaissance and OSINT",
      seoTitle: "Recon & OSINT — Module 6",
      description: "Passive and active reconnaissance, open sources, DNS records, SPF and DMARC, and building an attack-surface list — practised on your own lab zone only.",
      level: 2,
      contentPath: `${BASE}/06-recon-osint`,
      home: { name: "Ethical Hacking — Fundamentals", academy: "security", slug: "ethical-hacking", section: "fundamentals" },
      practiceDomain: "Module 6 — Recon and OSINT",
    },
    {
      num: 7,
      slug: "scanning-enumeration",
      title: "Scanning and Enumeration",
      seoTitle: "Scanning & Enumeration — Module 7",
      description: "Host discovery, port states, service detection and enumeration of your own lab target, a service inventory, and how defenders see and reduce scans.",
      level: 2,
      contentPath: `${BASE}/07-scanning-enumeration`,
      home: { name: "Network Security — Intermediate", academy: "security", slug: "network-security", section: "intermediate" },
      practiceDomain: "Module 7 — Scanning and enumeration",
    },
    {
      num: 8,
      slug: "vulnerability-assessment-cvss",
      title: "Vulnerability Assessment and CVSS",
      seoTitle: "Vulnerability Assessment & CVSS — Module 8",
      description: "CVE, CWE and the assessment cycle, CVSS v4.0 from FIRST, CISA's Known Exploited Vulnerabilities catalog, and a prioritised findings table for your lab.",
      level: 2,
      contentPath: `${BASE}/08-vulnerability-assessment-cvss`,
      home: { name: "Penetration Testing — Fundamentals", academy: "security", slug: "pen-testing", section: "fundamentals" },
      practiceDomain: "Module 8 — Vulnerability assessment and CVSS",
    },
    {
      num: 9,
      slug: "web-owasp-top10",
      title: "Web Security and the OWASP Top 10:2025",
      seoTitle: "Web Security & OWASP Top 10 — Module 9",
      description: "How web apps handle requests, sessions and cookies, all ten OWASP Top 10:2025 categories with fixes, and a safe lab on OWASP Juice Shop.",
      level: 2,
      contentPath: `${BASE}/09-web-owasp-top10`,
      home: { name: "Penetration Testing — Intermediate", academy: "security", slug: "pen-testing", section: "intermediate" },
      practiceDomain: "Module 9 — Web security and OWASP Top 10",
    },
    {
      num: 10,
      slug: "passwords-authentication",
      title: "Passwords and Authentication",
      seoTitle: "Passwords & Authentication — Module 10",
      description: "Authentication factors, salted slow password hashing, password attacks as concepts with detection and fixes, NIST SP 800-63B-4 rules and phishing-resistant MFA.",
      level: 2,
      contentPath: `${BASE}/10-passwords-authentication`,
      home: { name: "Ethical Hacking — Intermediate", academy: "security", slug: "ethical-hacking", section: "intermediate" },
      practiceDomain: "Module 10 — Passwords and authentication",
    },
    {
      num: 11,
      slug: "privilege-escalation-concepts",
      title: "Privilege Escalation Concepts",
      seoTitle: "Privilege Escalation Concepts — Module 11",
      description: "Vertical and horizontal escalation, least privilege, common Linux and Windows causes as concepts, and a hands-on audit of your own lab VM with detection and fixes.",
      level: 2,
      contentPath: `${BASE}/11-privilege-escalation-concepts`,
      home: { name: "Penetration Testing — Advanced", academy: "security", slug: "pen-testing", section: "advanced" },
      practiceDomain: "Module 11 — Privilege escalation concepts",
    },
    {
      num: 12,
      slug: "active-directory-basics",
      title: "Active Directory Basics",
      seoTitle: "Active Directory Basics — Module 12",
      description: "Domains, domain controllers, OUs, groups and Group Policy; how Kerberos sign-in works; common AD weaknesses with detection and fixes; and a lab domain of your own.",
      level: 2,
      contentPath: `${BASE}/12-active-directory-basics`,
      home: { name: "Ethical Hacking — Advanced", academy: "security", slug: "ethical-hacking", section: "advanced" },
      practiceDomain: "Module 12 — Active Directory basics",
    },
    {
      num: 13,
      slug: "reporting",
      title: "Reporting: Turning Findings into Fixes",
      seoTitle: "Security Test Reporting — Module 13",
      description: "Who reads a security report, how to structure it, how to write a finding engineers can fix, safe evidence handling, and a sample report for a fictional company.",
      level: 2,
      contentPath: `${BASE}/13-reporting`,
      home: { name: "Penetration Testing — Notes", academy: "security", slug: "pen-testing", section: "notes" },
      practiceDomain: "Module 13 — Reporting",
    },
    {
      num: 14,
      slug: "cloud-testing-concepts",
      title: "Cloud Security Testing Concepts",
      seoTitle: "Cloud Security Testing — Module 14",
      description: "The shared responsibility model, what AWS, Azure and Google Cloud allow you to test, IAM mistakes as concepts, and cloud audit logs — with a review of your own account.",
      level: 3,
      contentPath: `${BASE}/14-cloud-testing-concepts`,
      home: { name: "Cloud Security — Fundamentals", academy: "security", slug: "cloud-security", section: "fundamentals" },
      practiceDomain: "Module 14 — Cloud security testing concepts",
    },
    {
      num: 15,
      slug: "blue-team-view",
      title: "The Blue-Team View: Detection, SIEM and MITRE ATT&CK",
      seoTitle: "Blue Team, SIEM & ATT&CK — Module 15",
      description: "What a SOC and a SIEM do, how alerts are triaged, how Modules 6–13's detections map to logs, Windows event IDs and MITRE ATT&CK, and a detection rule you test yourself.",
      level: 3,
      contentPath: `${BASE}/15-blue-team-view`,
      home: { name: "SOC — Fundamentals", academy: "security", slug: "soc", section: "fundamentals" },
      practiceDomain: "Module 15 — The blue-team view",
    },
    {
      num: 16,
      slug: "capstone-lab-assessment",
      title: "Capstone: A Full Assessment of Your Own Lab",
      seoTitle: "Capstone Lab Assessment — Module 16",
      description: "Plan, run and report a complete security assessment of your own lab — scope, scanning, CVSS, web and configuration review, detection check, report and retest.",
      level: 3,
      contentPath: `${BASE}/16-capstone-lab-assessment`,
      home: { name: "Penetration Testing — Real-World Scenarios", academy: "security", slug: "pen-testing", section: "real-world-scenarios" },
      practiceDomain: "Module 16 — Capstone assessment",
    },
    {
      num: 17,
      slug: "security-careers",
      title: "Security Careers: Roles, Skills and Your First Job",
      seoTitle: "Security Careers — Module 17",
      description: "SOC analyst, VAPT analyst, penetration tester and cloud security engineer roles; choosing certifications; building a portfolio from your own lab; and interview practice.",
      level: 3,
      contentPath: `${BASE}/17-security-careers`,
      home: { name: "Ethical Hacking — Certification", academy: "security", slug: "ethical-hacking", section: "certification" },
      practiceDomain: "Module 17 — Security careers",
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

/** The track whose mock exam uses this practice-set id, if any. */
export function getTrackByMockSet(setSlug: string): Track | undefined {
  return tracks.find((x) => x.mockExam?.setSlug === setSlug);
}
