// SEC1 Stage 2: original practice questions for Level 3 (Job-ready) of the
// Cybersecurity & Ethical Hacking track (/roadmaps/cybersecurity-ethical-
// hacking). Written by SynfraCore — not from any vendor course, exam dump or
// the lesson text (validate:practice checks for 10-word overlaps with every
// lesson). Ten questions per module (14–17, 40 in total); each module page
// shows the questions whose `domain` matches its practiceDomain in
// lib/data/tracks/cybersecurity.ts. No question is a real exam question.
// Cloud facts: AWS, Microsoft and Google Cloud official pages. ATT&CK facts:
// attack.mitre.org (content v20.1). Windows event IDs: Microsoft Learn, as
// verified for Levels 1–2. No salary figures anywhere — see Module 17.
import type { PracticeSet } from "../types";

const M14 = "Module 14 — Cloud security testing concepts";
const M15 = "Module 15 — The blue-team view";
const M16 = "Module 16 — Capstone assessment";
const M17 = "Module 17 — Security careers";

export const cybersecurityLevel3Practice: PracticeSet = {
  slug: "cybersecurity-level-3",
  title: "Cybersecurity Level 3 Practice Questions",
  academy: "security",
  technology: "ethical-hacking",
  level: "Advanced",
  lastVerified: "2026-12-14",
  sources: [
    { label: "AWS — Shared Responsibility Model", url: "https://aws.amazon.com/compliance/shared-responsibility-model/" },
    { label: "AWS — Penetration Testing policy", url: "https://aws.amazon.com/security/penetration-testing/" },
    { label: "AWS — CloudTrail User Guide", url: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" },
    { label: "Microsoft Learn — Shared responsibility in the cloud", url: "https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility" },
    { label: "Microsoft Learn — Penetration testing (Azure)", url: "https://learn.microsoft.com/en-us/azure/security/fundamentals/pen-testing" },
    { label: "Microsoft Learn — Azure Monitor activity log", url: "https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log" },
    { label: "Google Cloud — Cloud Security FAQ", url: "https://support.google.com/cloud/answer/6262505" },
    { label: "Google Cloud — Cloud Audit Logs overview", url: "https://docs.cloud.google.com/logging/docs/audit" },
    { label: "MITRE ATT&CK", url: "https://attack.mitre.org/" },
    { label: "Microsoft Learn — Audit Security Group Management", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-security-group-management" },
    { label: "NIST SP 800-115 — Technical Guide to Information Security Testing and Assessment", url: "https://csrc.nist.gov/pubs/sp/800/115/final" },
    { label: "FIRST — CVSS v4.0", url: "https://www.first.org/cvss/v4-0/" },
  ],
  questions: [
    // ── Module 14 ─────────────────────────────────────────────────────
    {
      id: "cyb3-01", domain: M14,
      question: "Under the shared responsibility model, which task stays with an AWS customer who runs a website on EC2 virtual machines?",
      options: [
        "Patching the guest operating system on those instances",
        "Guarding the physical data centre doors",
        "Replacing failed disks in the host servers",
        "Maintaining the hypervisor that runs every instance",
      ],
      correct: 0,
      explanation: "EC2 is infrastructure as a service, so the customer configures and manages everything from the guest operating system upwards. Physical security, hardware and the virtualisation layer belong to AWS.",
    },
    {
      id: "cyb3-02", domain: M14,
      question: "According to Microsoft, which responsibility does an Azure customer keep for every deployment type, including SaaS?",
      options: [
        "The physical network",
        "Accounts and access management",
        "The host operating system",
        "Data centre power and cooling",
      ],
      correct: 1,
      explanation: "Microsoft lists data, endpoints, accounts and access management as always retained by the customer. Physical infrastructure is always Microsoft's, whatever the service type.",
    },
    {
      id: "cyb3-03", domain: M14,
      question: "A client asks you to test their EC2-hosted application. AWS needs no pre-approval for EC2. What do you still need before starting?",
      options: [
        "Nothing else — AWS's policy is enough",
        "A support ticket opened with AWS",
        "The client's written authorisation and agreed scope",
        "A request to every other AWS customer in that Region",
      ],
      correct: 2,
      explanation: "The provider's policy only covers what the provider allows on its platform. The legal permission to test still comes from the owner of the resources, in writing, with a clear scope.",
    },
    {
      id: "cyb3-04", domain: M14,
      question: "Which activity do AWS, Azure and Google Cloud all forbid or restrict in customer security testing?",
      options: [
        "Reviewing your own IAM policies",
        "Port scanning your own virtual machines",
        "Reading your own audit logs",
        "Denial-of-service testing",
      ],
      correct: 3,
      explanation: "All three providers treat denial of service as off-limits for ordinary testing because it can affect shared infrastructure and other customers. Stress or DDoS simulations, where offered, follow separate rules.",
    },
    {
      id: "cyb3-05", domain: M14,
      question: "An IAM policy grants \"s3:*\" on resource \"*\" to an app that only reads one bucket. What is the best recommendation?",
      options: [
        "Allow only the read actions it needs, on that one bucket",
        "Keep the policy but add MFA for the app",
        "Move the app's data to a different Region",
        "Replace the policy with the account's root keys",
      ],
      correct: 0,
      explanation: "Least privilege means naming the specific actions and the specific resource. A wildcard on both turns one compromised application into full control of every bucket in the account.",
    },
    {
      id: "cyb3-06", domain: M14,
      question: "For how long does CloudTrail's Event history keep management events by default?",
      options: ["7 days", "90 days", "1 year", "Forever"],
      correct: 1,
      explanation: "Event history covers 90 days of management events per Region and is available from account creation. Keeping events longer needs a trail or another store the organisation controls.",
    },
    {
      id: "cyb3-07", domain: M14,
      question: "What does Google Cloud say about its Admin Activity audit logs?",
      options: [
        "They are off until a project owner enables them",
        "They are deleted after 24 hours",
        "They are always written and cannot be disabled",
        "They record only billing changes",
      ],
      correct: 2,
      explanation: "Google says these logs are always written and can't be configured, excluded or disabled. They are produced even when the Cloud Logging API is off.",
    },
    {
      id: "cyb3-08", domain: M14,
      question: "A CloudTrail trail is stopped at 02:00 by an account that never changes logging. What is the most likely concern?",
      options: [
        "A routine cost saving by the finance team",
        "A normal daily rotation of the trail's log files",
        "A failing disk on the logging server",
        "Someone trying to hide their activity",
      ],
      correct: 3,
      explanation: "Turning off logging is a classic step to avoid detection. It deserves an immediate alert, especially from an unexpected identity at an unusual time.",
    },
    {
      id: "cyb3-09", domain: M14,
      question: "Why are long-lived access keys a common cloud weakness?",
      options: [
        "They get copied into code, tickets and backups, and stay valid until revoked",
        "They expire too quickly for automation, so teams keep creating new ones by hand",
        "They can only be used from the web console, so scripts must store passwords instead",
        "They block multi-factor authentication for every user in the same account",
      ],
      correct: 0,
      explanation: "A static key works for whoever holds it, wherever it ends up. Short-lived credentials, rotation and secret scanning reduce how long a leaked key stays useful.",
    },
    {
      id: "cyb3-10", domain: M14,
      question: "Which is a safe place to practise reviewing cloud IAM settings?",
      options: [
        "Your employer's production account, after hours",
        "A personal account you own, with a spending alert set",
        "A friend's company account, with verbal permission",
        "Any account whose keys appear in a public repository",
      ],
      correct: 1,
      explanation: "Practise only on resources you own or are authorised in writing to test. A personal account with a spending alert keeps both the legal risk and the cost under control.",
    },
    // ── Module 15 ─────────────────────────────────────────────────────
    {
      id: "cyb3-11", domain: M15,
      question: "What is the main job of an L1 SOC analyst?",
      options: [
        "Writing the organisation's security policy and getting the board to sign it",
        "Running red-team exercises against the organisation's own staff",
        "Triaging incoming alerts and escalating real ones with evidence",
        "Approving firewall purchases and other security budget requests",
      ],
      correct: 2,
      explanation: "L1 analysts decide which alerts are worth investigating, gather the first evidence and pass genuine cases to L2 with clear notes. Deeper investigation and response sit at higher tiers.",
    },
    {
      id: "cyb3-12", domain: M15,
      question: "In a SIEM, what does normalisation mean?",
      options: [
        "Deleting logs older than a week so that searches across the rest stay fast",
        "Encrypting logs in transit between each source and the SIEM's collectors",
        "Lowering the severity of every alert until analysts can handle the daily volume",
        "Mapping different log formats into common fields such as user, host and result",
      ],
      correct: 3,
      explanation: "Each source writes logs its own way. Putting them into shared fields lets one rule compare a Windows event with a Linux journal line or a cloud audit record.",
    },
    {
      id: "cyb3-13", domain: M15,
      question: "An alert fires every time an approved vulnerability scanner runs. What kind of alert is that?",
      options: ["False positive", "True positive", "False negative", "True negative"],
      correct: 0,
      explanation: "The rule matched, but the activity was authorised and harmless. Too many false positives bury real alerts, so the rule needs a reviewed exclusion or a better threshold.",
    },
    {
      id: "cyb3-14", domain: M15,
      question: "Why is a false negative the most dangerous outcome for a SOC?",
      options: [
        "It wastes analyst time on harmless activity",
        "Real malicious activity happened and no alert was raised",
        "It fills the SIEM's storage",
        "It always triggers an automatic account lockout",
      ],
      correct: 1,
      explanation: "A false negative means the attack went unnoticed. Nobody investigates what nobody sees, which is why coverage gaps matter as much as noisy rules.",
    },
    {
      id: "cyb3-15", domain: M15,
      question: "In MITRE ATT&CK, what does an ID such as T1110.003 represent?",
      options: [
        "A CVE number for a software flaw",
        "A Windows event ID",
        "A sub-technique of a technique",
        "A CVSS v4.0 vector",
      ],
      correct: 2,
      explanation: "T1110 is the Brute Force technique, and the part after the dot names a sub-technique — here, Password Spraying. CVEs, event IDs and CVSS vectors are separate schemes.",
    },
    {
      id: "cyb3-16", domain: M15,
      question: "Which pattern best separates password spraying from one user who forgot their password?",
      options: [
        "Failures that happen only at night, outside office hours",
        "One account, many failures within a few minutes",
        "A failure followed by a password reset",
        "One source, failures across many different accounts",
      ],
      correct: 3,
      explanation: "Spraying tries a few common passwords against lots of accounts. A forgetful user produces several failures for a single account, usually from their own device.",
    },
    {
      id: "cyb3-17", domain: M15,
      question: "On a domain controller, which event ID shows a member added to a security-enabled universal group, such as Enterprise Admins?",
      options: ["4756", "4728", "4732", "4720"],
      correct: 0,
      explanation: "Microsoft's group-management audit events depend on the group's scope: 4728 for global, 4732 for local or domain-local and 4756 for universal groups. 4720 records a new account.",
    },
    {
      id: "cyb3-18", domain: M15,
      question: "Which detection is hardest for the target organisation to achieve?",
      options: [
        "A full port scan of an internal server",
        "An attacker reading the company's public job adverts",
        "Twenty failed logons on one account",
        "A user added to Domain Admins",
      ],
      correct: 1,
      explanation: "Passive reconnaissance happens on public sites and never touches the target's systems. Defence there means limiting what is published, not detecting the reading.",
    },
    {
      id: "cyb3-19", domain: M15,
      question: "Why should a detection rule's exclusions carry a review date?",
      options: [
        "SIEMs reject exclusions without dates",
        "Dates make the rule run faster",
        "Forgotten exclusions slowly become blind spots",
        "ATT&CK requires every rule to expire",
      ],
      correct: 2,
      explanation: "An exception that made sense once — a scanner, a test server — may no longer apply. Reviewing it keeps attackers from hiding inside an old, unexamined gap.",
    },
    {
      id: "cyb3-20", domain: M15,
      question: "Logs are kept only on the server that produced them. What is the main risk?",
      options: [
        "The server runs out of memory as the logs grow",
        "The SIEM licence costs more for each server",
        "Alerts arrive too quickly for analysts to read them all",
        "An attacker on that server can delete the evidence",
      ],
      correct: 3,
      explanation: "Forwarding logs promptly to a separate, protected store means the record survives even if the source machine is compromised and cleaned up.",
    },
    // ── Module 16 ─────────────────────────────────────────────────────
    {
      id: "cyb3-21", domain: M16,
      question: "What should you write before sending the first packet in a capstone assessment of your own lab?",
      options: [
        "A scope and rules-of-engagement document with a stop rule",
        "The executive summary, so the findings can be fitted to it later",
        "The retest results, written in advance from what you expect to find",
        "A public blog post announcing the test",
      ],
      correct: 0,
      explanation: "Planning comes first even when you own the systems. Naming targets, limits and what to do if something goes wrong builds the habit real engagements depend on.",
    },
    {
      id: "cyb3-22", domain: M16,
      question: "During the capstone, a scan shows replies from 192.168.1.20. Your scope lists only 10.10.10.0/24. What do you do?",
      options: [
        "Add it to scope, since anything that answers is part of the lab network",
        "Stop, check the lab network settings and record the event",
        "Scan it more slowly to stay unnoticed",
        "Ignore it and carry on",
      ],
      correct: 1,
      explanation: "Traffic reaching an out-of-scope address means the lab isn't isolated. The stop rule exists for exactly this: halt, fix the network, and note it honestly in the report.",
    },
    {
      id: "cyb3-23", domain: M16,
      question: "Why record \"checked, nothing found\" for areas with no findings?",
      options: [
        "It makes the report longer and so more convincing to the reader",
        "It is required by CVSS for every area of the scope",
        "Readers need to know what was covered, not only what failed",
        "It replaces the need for evidence on the areas that did fail",
      ],
      correct: 2,
      explanation: "A report that lists only problems leaves readers guessing whether other areas were tested at all. Recording coverage shows the assessment's real scope and limits.",
    },
    {
      id: "cyb3-24", domain: M16,
      question: "Your scan finds a service whose purpose nobody can explain. What is often the most valuable recommendation?",
      options: [
        "Raise its CVSS score until somebody takes notice of it",
        "Move it to a higher port number so that fewer scanners find it",
        "Add a banner warning visitors that the service is monitored",
        "Find out why it runs and switch it off if it isn't needed",
      ],
      correct: 3,
      explanation: "Every unneeded service adds attack surface. Removing it fixes every present and future flaw in that software at once, often faster than patching.",
    },
    {
      id: "cyb3-25", domain: M16,
      question: "In the capstone's detection check, your port scan appears in no log. How should the report treat this?",
      options: [
        "As a finding: the activity could not be detected",
        "As proof that the scan failed",
        "As irrelevant, because scans are legal in the lab",
        "As a reason to delete the scan results",
      ],
      correct: 0,
      explanation: "A detection gap is useful information for defenders. Reporting it, with the ATT&CK technique, tells the blue team exactly what to start logging or alerting on.",
    },
    {
      id: "cyb3-26", domain: M16,
      question: "Which ATT&CK technique fits a port and service scan of the lab target from inside the network?",
      options: [
        "T1110 Brute Force",
        "T1046 Network Service Discovery",
        "T1530 Data from Cloud Storage",
        "T1136 Create Account",
      ],
      correct: 1,
      explanation: "Enumerating which services listen on which hosts is Network Service Discovery, under the Discovery tactic. The other techniques describe password guessing, cloud data collection and persistence.",
    },
    {
      id: "cyb3-27", domain: M16,
      question: "A high-CVSS finding is on a test service you can simply turn off; a medium one is on the main web app. Which statement is right?",
      options: [
        "Always fix strictly in CVSS order, highest score first, whatever the context",
        "Medium findings never need fixing while any high finding remains open",
        "Priority can differ from severity; explain the order you recommend",
        "Severity and priority are the same thing",
      ],
      correct: 2,
      explanation: "CVSS measures technical severity. Priority also weighs exposure, business importance and effort, so a report should justify its recommended order rather than copy the scores.",
    },
    {
      id: "cyb3-28", domain: M16,
      question: "If you choose a retired training-platform machine for the capstone, what should your published report avoid?",
      options: [
        "Mentioning the platform's name or the machine's name anywhere in it",
        "Using CVSS scores, since retired machines no longer have real ones",
        "Including an executive summary, because nobody important will read it",
        "Acting as a step-by-step answer key that breaks the platform's rules",
      ],
      correct: 3,
      explanation: "Platforms set their own rules on write-ups. The portfolio value is in your method and reasoning, and publishing answers against those rules can harm your reputation.",
    },
    {
      id: "cyb3-29", domain: M16,
      question: "When may a capstone finding be marked as fixed?",
      options: [
        "After the same check that found it is repeated and shows the fix works",
        "As soon as you decide how to fix it and write the change into your notes",
        "When the report is delivered to the reader, whatever the retest shows",
        "After a week has passed without the problem being noticed again",
      ],
      correct: 0,
      explanation: "Closure needs proof. Re-running the original check and saving its output turns a promised fix into evidence that the risk is really gone.",
    },
    {
      id: "cyb3-30", domain: M16,
      question: "A capstone report includes a real password you set on the lab target. What is the problem?",
      options: [
        "Nothing — it is your own lab, so the password protects nothing that matters to anyone",
        "Reports should describe that a weak password was accepted, not reproduce the password",
        "Passwords in a report must always be written in bold so the reader cannot miss them",
        "The CVSS score becomes invalid once any credential appears in the report text",
      ],
      correct: 1,
      explanation: "Reports travel further than expected. Good evidence handling proves the issue without copying secrets, and the habit protects clients' data in real work.",
    },
    // ── Module 17 ─────────────────────────────────────────────────────
    {
      id: "cyb3-31", domain: M17,
      question: "Which role usually spends most of its day triaging SIEM alerts?",
      options: [
        "Penetration tester",
        "Cloud security architect",
        "SOC analyst (L1)",
        "Compliance auditor",
      ],
      correct: 2,
      explanation: "Working the alert queue — deciding what is real, collecting evidence and escalating — is the core of L1 SOC work. Testers and architects mostly work on planned projects.",
    },
    {
      id: "cyb3-32", domain: M17,
      question: "In Indian job adverts, what does VAPT stand for?",
      options: [
        "Virtual application patch testing",
        "Verified access and privilege tracking",
        "Vendor audit and policy training",
        "Vulnerability assessment and penetration testing",
      ],
      correct: 3,
      explanation: "VAPT roles combine scanning and verification with structured testing, often for compliance audits. Scoping, CVSS scoring and report writing are central to the job.",
    },
    {
      id: "cyb3-33", domain: M17,
      question: "Where should you check a certification's current exam format and price?",
      options: [
        "The provider's official site, or a page that cites it with a date",
        "A forum thread from a few years ago with many replies and upvotes",
        "A video comment section where recent candidates share their scores",
        "Any blog that ranks well in search",
      ],
      correct: 0,
      explanation: "Exam versions, formats and prices change often. Only the provider's own page, or a source that cites it with the date checked, can be trusted for current facts.",
    },
    {
      id: "cyb3-34", domain: M17,
      question: "A course offers an \"internship\" testing a real company's website, but has no written permission from that company. What should you do?",
      options: [
        "Join, because the course takes legal responsibility for everything students test",
        "Decline — testing without the owner's written permission is illegal",
        "Join but connect through a VPN, so the traffic cannot be traced back to you",
        "Test only at night to avoid disruption to the company's real customers",
      ],
      correct: 1,
      explanation: "Authorisation must come from the system's owner. A third party's promise does not make unauthorised access legal, and a criminal record can end a security career.",
    },
    {
      id: "cyb3-35", domain: M17,
      question: "Why does this track give no salary figures?",
      options: [
        "Security jobs are unpaid at entry level",
        "Salaries are the same everywhere in the country, so none are needed",
        "No figure could be checked against a current, dated source",
        "Employers are not allowed to publish pay",
      ],
      correct: 2,
      explanation: "Pay varies by role, city, employer and experience, and surveys date quickly. The track points to current job listings and dated surveys rather than quoting unverifiable numbers.",
    },
    {
      id: "cyb3-36", domain: M17,
      question: "Which portfolio item best shows an employer you can do a complete security job?",
      options: [
        "A list of every security tool you have installed and tried at home",
        "Screenshots of certificates only, arranged by date of passing",
        "Copied write-ups from other people's blogs",
        "Your sanitised capstone report, with scope, findings and retests",
      ],
      correct: 3,
      explanation: "A full report demonstrates planning, testing, scoring, communication and verification together. Tool lists and certificates show far less, and copied work is quickly exposed in interviews.",
    },
    {
      id: "cyb3-37", domain: M17,
      question: "In a scenario interview about many failed logons followed by a success, what should a strong answer check first?",
      options: [
        "Whether there is an innocent explanation, such as a change ticket or a known scanner",
        "Whether the user's manager is available to approve closing the alert straight away",
        "Which antivirus brand is installed on the machine, and whether its licence is current",
        "Whether the alert can be closed quickly to keep the queue within its target time",
      ],
      correct: 0,
      explanation: "Good analysts rule out false positives before acting. Then the success after failures is treated as a possible compromise, investigated, contained under the playbook and documented.",
    },
    {
      id: "cyb3-38", domain: M17,
      question: "Which track modules most directly prepare you for a cloud security engineer role?",
      options: [
        "Modules 6 and 7 only, on recon and scanning",
        "Modules 10, 11 and 14, with 15 for logging",
        "Module 4 only, since cloud is mostly networking",
        "Modules 12 and 13 only, on directory and reports",
      ],
      correct: 1,
      explanation: "Cloud security work centres on identity, least privilege and audit logging. Those are the subjects of the authentication, privilege, cloud and blue-team modules.",
    },
    {
      id: "cyb3-39", domain: M17,
      question: "Someone offers you leaked questions for a security certification exam. What is the right response?",
      options: [
        "Use them only for revision, as long as you do not copy the answers in the exam",
        "Share them with your study group so that everyone has the same fair chance",
        "Refuse — it is cheating and can lead to the certification being revoked",
        "Buy them but don't tell anyone, then decide later whether to look at them",
      ],
      correct: 2,
      explanation: "Using leaked exam content breaks certification rules and teaches nothing an interviewer can't see through. Study from official objectives and your own lab work instead.",
    },
    {
      id: "cyb3-40", domain: M17,
      question: "What is the best first step in planning your move into a security role?",
      options: [
        "Buy every certification at once so your CV shows them all together",
        "Apply to every security job with one CV and see which of them answer you",
        "Wait until you know every tool before you apply anywhere at all",
        "Read current job adverts for one target role and write a gap analysis",
      ],
      correct: 3,
      explanation: "Real adverts show which skills and certifications employers in your area actually ask for. A gap analysis turns that into a focused plan instead of scattered effort.",
    },
  ],
};
