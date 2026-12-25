// SOC Analyst & Blue Team Interview Prep workbook (PREP13, 2026-12-25):
// written from this site's security and observability lessons and official
// sources. Blue team only. Log tasks re-run on every predeploy against the
// synthetic practice files (scripts/test-prep-soc.mjs); Sigma rules are
// validated and converted with sigma-cli from stored records; SIEM queries
// are reviewed against the vendor docs, not executed.
// Section and item ids are stored in lesson_progress: never rename them.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { foundations } from "./foundations";
import { logs } from "./logs";
import { siem } from "./siem";
import { triage } from "./triage";
import { incidentResponse } from "./incident-response";
import { endpointNetwork } from "./endpoint-network";
import { phishing } from "./phishing";
import { cloudMonitoring } from "./cloud-monitoring";
import { threatIntel } from "./threat-intel";
import { compliance } from "./compliance";
import { troubleshooting } from "./troubleshooting";
import { interviewQuestions } from "./interview-questions";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const soc: PrepWorkbook = {
  slug: "soc",
  title: "SOC Analyst & Blue Team Interview Prep",
  tagline: "Read logs, triage alerts and investigate one synthetic night, re-checked on every build.",
  summary: "Beginner to intermediate security operations: log reading on Linux, Windows, network, cloud and email data, SIEM queries in SPL, KQL and ES|QL, Sigma rules, alert triage, incident response, endpoint and network investigation, phishing, cloud monitoring, threat intel and ATT&CK, and Indian and Gulf compliance basics, as tasks on one synthetic night of logs, then 15 troubleshooting scenarios, 35 interview questions, an HR round, a 3-week plan and a 40-question mock test.",
  banner: "Blue team only: detect, triage, investigate, contain, report. The company, people, addresses (documentation ranges) and domains (example.com, example.net) are fictional, and no real malware or live indicators are used. Log tasks re-run on every build; SIEM queries are reviewed against the vendor docs, not executed; Sigma rules are validated and converted, not run in a SIEM. Compliance items are information, not legal advice. Practise only on these files or systems you are allowed to monitor.",
  color: "#EF4444",
  domains: ["Tech"],
  roles: ["SOC Analyst", "Security Analyst", "Blue Team"],
  level: "Beginner", // the level to START at (hub filter); runs to Intermediate
  links: [
    { label: "SOC lessons", href: "/academies/security/soc" },
    { label: "SIEM lessons", href: "/academies/security/siem" },
    { label: "Incident response lessons", href: "/academies/security/incident-response" },
    { label: "Cybersecurity roadmap", href: "/roadmaps/cybersecurity-ethical-hacking" },
    { label: "SOC Analyst path", href: "/paths/soc-analyst" },
  ],
  mockTest: { setSlug: "prep-soc-mock", title: "Mock test: 40 questions across SOC operations" },
  downloads: [
    { file: "auth.log", bytes: 67543, use: "A Linux web server's SSH, sudo and account log, local time IST (Logs l03–l06)" },
    { file: "windows_security.csv", bytes: 22982, use: "Windows Security events 4624, 4625, 4688, 4720, 4732, 4740, 1102 (l08–l10, en03)" },
    { file: "proxy.csv", bytes: 100502, use: "Web proxy log with bytes in and out (l12, en06)" },
    { file: "dns.csv", bytes: 61896, use: "DNS queries and answers (l13)" },
    { file: "firewall.csv", bytes: 36461, use: "Firewall allow and deny log (l14)" },
    { file: "cloudtrail.json", bytes: 12882, use: "AWS CloudTrail records for one account (l15, cm03, cm06)" },
    { file: "signins.json", bytes: 25651, use: "Microsoft Entra ID sign-ins (l16)" },
    { file: "email_headers.txt", bytes: 1699, use: "Headers of three emails (pe03)" },
    { file: "k8s_audit.jsonl", bytes: 13310, use: "Kubernetes API audit events (cm09)" },
    { file: "edr_heartbeat.csv", bytes: 7261, use: "EDR agent heartbeats for 120 hosts (t05)" },
    { file: "beacon.pcap", bytes: 1367, use: "A tiny packet capture of DNS and HTTP (en09)" },
    { file: "assets.csv", bytes: 920, use: "Asset list: owners and criticality (tr04, tr08)" },
    { file: "changes.csv", bytes: 282, use: "Change log for the night (t05)" },
    { file: "iocs.csv", bytes: 374, use: "Indicator feed: addresses, domains and one harmless hash (ti02, ti04)" },
    { file: "README.md", bytes: 1435, use: "What each file is and which task uses it" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "foundations", title: "Part 1: Plan, doubts and foundations", sections: ["one-hour-plan", "doubts", "foundations"] },
    { slug: "logs", title: "Part 2: Reading logs", sections: ["logs"] },
    { slug: "siem-triage", title: "Part 3: SIEM, queries and triage", sections: ["siem", "triage"] },
    { slug: "respond", title: "Part 4: Incident response, endpoint, network and phishing", sections: ["incident-response", "endpoint-network", "phishing"] },
    { slug: "cloud-intel", title: "Part 5: Cloud monitoring, threat intel and compliance", sections: ["cloud-monitoring", "threat-intel", "compliance"] },
    { slug: "interview", title: "Part 6: Troubleshooting, interview questions, HR round and study plan", sections: ["troubleshooting", "interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, foundations, logs, siem, triage, incidentResponse, endpointNetwork, phishing,
    cloudMonitoring, threatIntel, compliance, troubleshooting, interviewQuestions, hrRound, studyPlan,
  ],
};
