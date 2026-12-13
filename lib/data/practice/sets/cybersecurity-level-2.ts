// SEC1 Stage 2: original practice questions for Level 2 (Methodology) of
// the Cybersecurity & Ethical Hacking track (/roadmaps/cybersecurity-
// ethical-hacking). Written by SynfraCore — not from any vendor course,
// exam dump or the lesson text (validate:practice checks for 10-word
// overlaps with every lesson). Ten questions per module; each module page
// shows the questions whose `domain` matches its practiceDomain in
// lib/data/tracks/cybersecurity.ts. No question is a real exam question.
// Modules 6–9 are written; modules 10–13 are added in the next batch
// (80 questions in total).
// CVSS facts: FIRST CVSS v4.0 specification. KEV facts: CISA's catalog and
// criteria pages. OWASP facts: top10.owasp.org/2025 — see `sources`.
import type { PracticeSet } from "../types";

const M6 = "Module 6 — Recon and OSINT";
const M7 = "Module 7 — Scanning and enumeration";
const M8 = "Module 8 — Vulnerability assessment and CVSS";
const M9 = "Module 9 — Web security and OWASP Top 10";

export const cybersecurityLevel2Practice: PracticeSet = {
  slug: "cybersecurity-level-2",
  title: "Cybersecurity Level 2 Practice Questions",
  academy: "security",
  technology: "ethical-hacking",
  level: "Intermediate",
  lastVerified: "2026-12-14",
  sources: [
    { label: "FIRST — CVSS v4.0 Specification Document", url: "https://www.first.org/cvss/v4-0/specification-document" },
    { label: "CISA — Known Exploited Vulnerabilities Catalog", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" },
    { label: "CISA — Reducing the Significant Risk of Known Exploited Vulnerabilities (KEV criteria)", url: "https://www.cisa.gov/known-exploited-vulnerabilities" },
    { label: "OWASP Top 10:2025", url: "https://top10.owasp.org/2025/" },
    { label: "RFC 2606 — Reserved Top Level DNS Names", url: "https://www.rfc-editor.org/rfc/rfc2606" },
  ],
  questions: [
    // ── Module 6 ──────────────────────────────────────────────────────
    {
      id: "cyb2-01", domain: M6,
      question: "Which activity is passive reconnaissance?",
      options: [
        "Sending a port scan to the organisation's mail server",
        "Reading the organisation's job adverts for the products it uses",
        "Querying the organisation's own name servers thousands of times",
        "Requesting every page of its website with an automated crawler",
      ],
      correct: 1,
      explanation: "Job adverts are already public and reading them sends nothing to the target's systems. The other three all generate traffic the target can log, so they are active.",
    },
    {
      id: "cyb2-02", domain: M6,
      question: "During an authorised engagement you find a staff member's password in an old public data leak. What should you do?",
      options: [
        "Try it on the company's VPN to prove the risk",
        "Try it only on the staff member's personal email",
        "Post it in the report appendix in full",
        "Report that a leaked credential exists, without using it, and recommend a reset",
      ],
      correct: 3,
      explanation: "Logging in with found credentials is unauthorised access unless the scope explicitly allows it. Record the finding, protect the data, and recommend a password reset and MFA.",
    },
    {
      id: "cyb2-03", domain: M6,
      question: "Which DNS record type tells you where a domain's email should be delivered?",
      options: ["MX", "CNAME", "NS", "AAAA"],
      correct: 0,
      explanation: "MX (mail exchanger) records list the mail servers for a domain, each with a priority. CNAME is an alias, NS names the authoritative DNS servers and AAAA holds an IPv6 address.",
    },
    {
      id: "cyb2-04", domain: M6,
      question: "Why can Certificate Transparency logs reveal subdomain names?",
      options: [
        "They store every DNS query made on the internet",
        "Certificate authorities publish them only to paying customers",
        "Publicly trusted certificates are recorded in public logs that list the names they cover",
        "Browsers upload each visited address to the logs",
      ],
      correct: 2,
      explanation: "Browsers expect publicly trusted certificates to appear in public, append-only logs. Each logged certificate lists the host names it covers, so test or internal names on a public certificate become visible.",
    },
    {
      id: "cyb2-05", domain: M6,
      question: "A domain has no DMARC record. What is the main risk?",
      options: [
        "Its website will not load over HTTPS",
        "Attackers can more easily send emails that pretend to come from it",
        "Its DNS zone can be copied by anyone",
        "Its mail server will reject all incoming mail",
      ],
      correct: 1,
      explanation: "DMARC tells receiving mail servers what to do with messages that fail SPF and DKIM checks. Without it, spoofed mail claiming to be from the domain is more likely to be delivered.",
    },
    {
      id: "cyb2-06", domain: M6,
      question: "A name server answers zone-transfer requests from any address. Why is that a finding?",
      options: [
        "Outsiders can download the complete list of records in the zone",
        "It slows down every DNS lookup for users",
        "It lets outsiders change the zone's records",
        "It stops the domain receiving email",
      ],
      correct: 0,
      explanation: "A zone transfer copies every record in a zone. Restrict transfers to your own secondary DNS servers; open transfers hand outsiders a full map of the domain.",
    },
    {
      id: "cyb2-07", domain: M6,
      question: "A DNS entry for an old marketing site still points to a cloud service the company stopped paying for. What can go wrong?",
      options: [
        "Nothing, because unused records are ignored",
        "The company's email will stop working",
        "Search engines will remove the main website",
        "Someone else may claim that cloud resource and serve content under the company's name",
      ],
      correct: 3,
      explanation: "This is a subdomain takeover risk. If another customer can register the abandoned cloud resource, the stale alias sends visitors to them. Remove DNS records when a service is retired.",
    },
    {
      id: "cyb2-08", domain: M6,
      question: "Why does the course use names like lab.example for practice?",
      options: [
        "It is the fastest top-level domain",
        "Names ending in .example are free to buy",
        "The .example domain is reserved for documentation, so it can never be a real site",
        "Browsers block every other domain inside virtual machines",
      ],
      correct: 2,
      explanation: "RFC 2606 reserves .example for documentation and examples. Practice commands that use it cannot accidentally reach a real organisation on the internet.",
    },
    {
      id: "cyb2-09", domain: M6,
      question: "What hidden information do published office documents often carry?",
      options: [
        "Author names, usernames and software versions in their metadata",
        "The publisher's Wi-Fi password",
        "A copy of the web server's private key",
        "The full browser history of the author",
      ],
      correct: 0,
      explanation: "Document metadata can include the author, the last person to save it, the software used and sometimes internal paths. Strip it before publishing.",
    },
    {
      id: "cyb2-10", domain: M6,
      question: "Which column is most useful to add to every row of an attack-surface list?",
      options: [
        "The tester's opinion of the company",
        "Where each item was found",
        "The price of fixing it",
        "The attacker's likely nationality",
      ],
      correct: 1,
      explanation: "Recording the source of every item lets defenders verify it, re-check it later and see which public sources leak the most. Evidence makes the list trustworthy.",
    },
    // ── Module 7 ──────────────────────────────────────────────────────
    {
      id: "cyb2-11", domain: M7,
      question: "A scanner sends SYN to a TCP port and the host replies with RST. What state is the port in?",
      options: ["Open", "Filtered", "Closed", "Open|filtered"],
      correct: 2,
      explanation: "A reset means the host is reachable but nothing listens on that port. An open port answers SYN-ACK; a filtered port usually gives no answer at all.",
    },
    {
      id: "cyb2-12", domain: M7,
      question: "A port shows as filtered. What is the most likely explanation?",
      options: [
        "A firewall is dropping the probes, so the scanner cannot tell what is behind it",
        "The service is running an old version",
        "The port is open but requires a password",
        "The target machine is switched off",
      ],
      correct: 0,
      explanation: "Filtered means no useful reply came back, typically because a firewall silently drops traffic. A switched-off host would make every port look unresponsive and fail host discovery.",
    },
    {
      id: "cyb2-13", domain: M7,
      question: "Why are UDP scans slower and less certain than TCP scans?",
      options: [
        "UDP ports cannot be scanned at all",
        "UDP traffic is always encrypted",
        "UDP uses only port 53",
        "UDP has no handshake, and open services often stay silent",
      ],
      correct: 3,
      explanation: "Without a handshake, silence can mean open or filtered, so scanners wait and retry. That makes UDP scans long and their results less exact.",
    },
    {
      id: "cyb2-14", domain: M7,
      question: "On your lab learner VM, which command finds which machines on the lab network are up without scanning their ports?",
      options: [
        "nmap -p- 10.10.10.5",
        "nmap -sn 10.10.10.0/24",
        "nmap -sV 10.10.10.5",
        "nmap -oN out.txt 10.10.10.5",
      ],
      correct: 1,
      explanation: "The -sn option performs host discovery only. -p- scans every TCP port, -sV detects service versions and -oN saves output to a file.",
    },
    {
      id: "cyb2-15", domain: M7,
      question: "Why does a SYN scan need administrator rights on Linux?",
      options: [
        "It changes the target's firewall",
        "It installs a driver on the target",
        "It crafts raw packets instead of using a normal connection",
        "It reads the target's password file",
      ],
      correct: 2,
      explanation: "A SYN scan builds packets directly and never completes the handshake, which needs raw-socket access. A connect scan uses the normal operating-system call any user may make.",
    },
    {
      id: "cyb2-16", domain: M7,
      question: "Your scan of the lab target reports a database service on TCP 3306 reachable from the whole lab network. What fix is usually right in a real environment?",
      options: [
        "Restrict it to the application servers that need it, or bind it to localhost",
        "Change it to port 3307",
        "Leave it, because databases always need to be public",
        "Delete the database",
      ],
      correct: 0,
      explanation: "Databases should accept connections only from the systems that use them. Moving the port hides nothing from a full port scan.",
    },
    {
      id: "cyb2-17", domain: M7,
      question: "What does the -p- option add to an Nmap scan?",
      options: [
        "It scans only privileged ports below 1024",
        "It skips host discovery",
        "It prints the payload of every packet",
        "It scans all 65,535 TCP ports instead of the common ones",
      ],
      correct: 3,
      explanation: "Without it, Nmap tries roughly the thousand most-used ports. Services on unusual ports are missed unless the full range is scanned.",
    },
    {
      id: "cyb2-18", domain: M7,
      question: "Nmap's version detection says a service is a specific old release. How should you treat that?",
      options: [
        "As proof the system is vulnerable",
        "As a lead to confirm by other means",
        "As irrelevant, since versions never matter",
        "As a reason to stop the assessment",
      ],
      correct: 1,
      explanation: "Version detection matches replies against known fingerprints, so it can be wrong. Confirm with banners, package versions or the owner before reporting it as fact.",
    },
    {
      id: "cyb2-19", domain: M7,
      question: "In a firewall log, one address touches hundreds of different ports on a server within seconds. What does this most likely show?",
      options: [
        "A backup job",
        "Normal web browsing",
        "A port scan",
        "A DNS zone transfer",
      ],
      correct: 2,
      explanation: "Many destination ports from a single source in a short time is the classic scan signature. Alert on it, and check whether it was an authorised test.",
    },
    {
      id: "cyb2-20", domain: M7,
      question: "Why is robots.txt not a security control?",
      options: [
        "It is only read by browsers on mobile phones",
        "It is encrypted, so nobody can read it",
        "It blocks only scanners, not people",
        "It is a public request to search engines, and it often lists paths someone wanted hidden",
      ],
      correct: 3,
      explanation: "Anyone can read robots.txt, and well-behaved crawlers follow it voluntarily. Sensitive paths need real access control, not a polite request.",
    },
    // ── Module 8 ──────────────────────────────────────────────────────
    {
      id: "cyb2-21", domain: M8,
      question: "What is the difference between a CVE and a CWE?",
      options: [
        "A CVE identifies one specific known flaw; a CWE names a type of weakness",
        "A CVE is a severity score; a CWE is a patch",
        "They are two names for the same thing",
        "A CWE is a newer version of the CVE list",
      ],
      correct: 0,
      explanation: "A CVE ID points to one publicly known vulnerability in particular products. A CWE describes a category of weakness, such as improper input validation, shared by many CVEs.",
    },
    {
      id: "cyb2-22", domain: M8,
      question: "According to FIRST, which version of CVSS is current?",
      options: ["3.0", "3.1", "4.0", "5.0"],
      correct: 2,
      explanation: "Version 4.0 is the current CVSS release from FIRST, published in November 2023. Many older advisories still carry 3.1 scores, so record which version produced a number.",
    },
    {
      id: "cyb2-23", domain: M8,
      question: "Which list names the four CVSS v4.0 metric groups?",
      options: [
        "Exploitability, Impact, Scope, Temporal",
        "Base, Threat, Environmental, Supplemental",
        "Network, Adjacent, Local, Physical",
        "Low, Medium, High, Critical",
      ],
      correct: 1,
      explanation: "Version 4.0 uses Base, Threat, Environmental and Supplemental groups. Network/Adjacent/Local/Physical are Attack Vector values, and Low to Critical are severity ratings.",
    },
    {
      id: "cyb2-24", domain: M8,
      question: "A score is labelled CVSS-BT. What went into it?",
      options: [
        "Base metrics only",
        "Base and Environmental metrics",
        "Every metric group including Supplemental",
        "Base and Threat metrics",
      ],
      correct: 3,
      explanation: "FIRST's naming shows the groups used: B for Base, T for Threat and E for Environmental. CVSS-BT combines Base with Threat.",
    },
    {
      id: "cyb2-25", domain: M8,
      question: "Under the CVSS v4.0 rating scale, what is a score of 7.5?",
      options: ["Medium", "High", "Critical", "Low"],
      correct: 1,
      explanation: "High covers 7.0 to 8.9. Medium is 4.0 to 6.9 and Critical is 9.0 to 10.0.",
    },
    {
      id: "cyb2-26", domain: M8,
      question: "In a v4.0 base vector, what does PR:N mean?",
      options: [
        "No account or privileges are needed to exploit the flaw",
        "No patch is available",
        "No user has to take any action",
        "No impact on other systems",
      ],
      correct: 0,
      explanation: "PR is Privileges Required, and N means None. User interaction is the separate UI metric, and impact on other systems uses SC, SI and SA.",
    },
    {
      id: "cyb2-27", domain: M8,
      question: "Which three conditions must all be met before CISA adds a vulnerability to the KEV catalog?",
      options: [
        "A CVSS score above 9.0, a news article and a vendor statement",
        "A public exploit, a ransomware link and a US federal victim",
        "A CVE ID, reliable evidence of active exploitation and a clear remediation action",
        "A vendor patch, a CWE entry and a proof-of-concept",
      ],
      correct: 2,
      explanation: "CISA's criteria are an assigned CVE ID, reliable evidence of exploitation in the wild, and clear remediation guidance such as a vendor update. A public proof-of-concept is not required.",
    },
    {
      id: "cyb2-28", domain: M8,
      question: "A Critical-rated flaw sits on an isolated lab VM holding no data. A High-rated KEV-listed flaw sits on an internet-facing payment server. Which do you fix first?",
      options: [
        "The Critical one, because its score is higher",
        "Neither, until both are rescanned",
        "Whichever was found first",
        "The KEV-listed flaw on the payment server",
      ],
      correct: 3,
      explanation: "CVSS measures severity, not your risk. Active exploitation, internet exposure and the value of the payment system make the second flaw far more urgent.",
    },
    {
      id: "cyb2-29", domain: M8,
      question: "Why does an authenticated scan usually give better results than an unauthenticated one?",
      options: [
        "It runs faster because it skips most checks",
        "It reads installed versions directly instead of guessing from banners",
        "It does not need the owner's permission",
        "It automatically patches what it finds",
      ],
      correct: 1,
      explanation: "With an owner-provided account, the scanner can inspect packages and settings from the inside. It still needs written authorisation, and it never patches anything by itself.",
    },
    {
      id: "cyb2-30", domain: M8,
      question: "A scanner flags a vulnerable version, but the vendor back-ported the fix into the installed package. What is this?",
      options: ["A false positive", "A false negative", "A zero-day", "A KEV entry"],
      correct: 0,
      explanation: "The scanner reported a weakness that is not actually present. Confirming the real package and patch level is part of validation.",
    },
    // ── Module 9 ──────────────────────────────────────────────────────
    {
      id: "cyb2-31", domain: M9,
      question: "Which category is A01 in the OWASP Top 10:2025?",
      options: ["Injection", "Cryptographic Failures", "Security Misconfiguration", "Broken Access Control"],
      correct: 3,
      explanation: "Broken Access Control stays at number one in 2025. Security Misconfiguration is A02, Cryptographic Failures A04 and Injection A05.",
    },
    {
      id: "cyb2-32", domain: M9,
      question: "In the 2025 list, where did Server-Side Request Forgery (SSRF) go?",
      options: [
        "It was removed as no longer relevant",
        "It became part of Broken Access Control",
        "It became part of Injection",
        "It moved to number ten",
      ],
      correct: 1,
      explanation: "SSRF had its own entry at A10 in 2021. OWASP's 2025 introduction says it has been rolled into A01 Broken Access Control.",
    },
    {
      id: "cyb2-33", domain: M9,
      question: "Which 2025 category expands the older Vulnerable and Outdated Components entry?",
      options: [
        "Software Supply Chain Failures",
        "Insecure Design",
        "Mishandling of Exceptional Conditions",
        "Security Logging and Alerting Failures",
      ],
      correct: 0,
      explanation: "A03:2025 Software Supply Chain Failures takes that idea further, covering dependencies, the systems that build software and the channels that deliver it.",
    },
    {
      id: "cyb2-34", domain: M9,
      question: "Logged in to a shop, you change the order number in the address bar and see another customer's order. What is this?",
      options: [
        "A cryptographic failure",
        "A logging failure",
        "An insecure direct object reference, a form of broken access control",
        "A supply chain failure",
      ],
      correct: 2,
      explanation: "The application returned an object without checking that it belongs to the requesting user. The fix is a server-side ownership check on every request.",
    },
    {
      id: "cyb2-35", domain: M9,
      question: "What is the standard fix for SQL injection?",
      options: [
        "Hiding error messages from users",
        "Parameterised queries that keep user data separate from the SQL text",
        "Blocking the letters most often used in attacks",
        "Moving the database to another port",
      ],
      correct: 1,
      explanation: "With placeholders, the driver sends the query and the values separately, so input is always treated as data. Validation and generic errors help, but they do not replace this.",
    },
    {
      id: "cyb2-36", domain: M9,
      question: "What does the HttpOnly flag on a session cookie do?",
      options: [
        "Sends the cookie only over HTTP, never HTTPS",
        "Makes the cookie expire when the browser closes",
        "Shares the cookie with every subdomain",
        "Stops page scripts from reading the cookie",
      ],
      correct: 3,
      explanation: "HttpOnly keeps the cookie out of reach of JavaScript, which limits what some script-injection flaws can steal. The Secure flag is the one that restricts it to HTTPS.",
    },
    {
      id: "cyb2-37", domain: M9,
      question: "A web form checks input with JavaScript before submitting it. Why is that not enough?",
      options: [
        "The user controls the browser and can change or skip any client-side check",
        "JavaScript cannot check numbers",
        "Browsers disable JavaScript on forms",
        "Client-side checks slow the server down",
      ],
      correct: 0,
      explanation: "Client-side validation helps honest users, but requests can be altered before they reach the server. Every security check must be repeated on the server.",
    },
    {
      id: "cyb2-38", domain: M9,
      question: "An error during a payment causes the application to skip its authorisation check and continue. Which 2025 category fits best?",
      options: [
        "Cryptographic Failures",
        "Software Supply Chain Failures",
        "Mishandling of Exceptional Conditions",
        "Authentication Failures",
      ],
      correct: 2,
      explanation: "A10:2025 covers unsafe handling of errors and unusual situations, including failing open. Systems should fail closed and roll back unfinished transactions.",
    },
    {
      id: "cyb2-39", domain: M9,
      question: "Which response header tells the browser to use only HTTPS for a site in future?",
      options: [
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Content-Security-Policy",
        "Strict-Transport-Security",
      ],
      correct: 3,
      explanation: "Strict-Transport-Security (HSTS) makes the browser upgrade future visits to HTTPS. The others control type sniffing, referrer data and allowed content sources.",
    },
    {
      id: "cyb2-40", domain: M9,
      question: "How does the lab run OWASP Juice Shop so that nothing outside the learner VM can reach it?",
      options: [
        "By giving the container a bridged network adapter",
        "By publishing its port on the loopback address 127.0.0.1 only",
        "By running it on the target VM with NAT enabled",
        "By disabling the VM's firewall",
      ],
      correct: 1,
      explanation: "Publishing the port on 127.0.0.1 means only programs on the same VM can connect. Bridged or NAT networking would expose a deliberately vulnerable app.",
    },
  ],
};
