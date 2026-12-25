// SOC workbook: threat intelligence and MITRE ATT&CK, from the defender's side.
import type { PrepSection } from "../types";
import { ATTACK, S, buildTask, checked, note, qa } from "./sources";

export const threatIntel: PrepSection = {
  slug: "threat-intel",
  title: "Threat intel and ATT&CK",
  intro: "Using what is known about attackers to find them faster: indicators, the ATT&CK catalogue of behaviours, sharing rules, and hunting. Lessons: [SOC](/academies/security/soc), [SIEM](/academies/security/siem).",
  items: [
    qa("ti01", { level: "Basic", title: "Indicators, behaviours and the pyramid of pain", tags: ["intel"],
      answer: "Threat intelligence ranges from **strategic** (who targets companies like ours and why, for leadership), through **operational** (an active campaign and how it works) to **tactical** (indicators: addresses, domains, file hashes). The \"pyramid of pain\" ranks indicators by how much it hurts an attacker when you detect them: hashes and addresses are trivial to change (bottom), domains a little harder, tools harder, and **behaviours** (TTPs) hardest (top). So: use indicators for quick sweeps, but invest in detections for behaviours, like an Office program starting a shell ([sq09](/prep/soc/siem)), which keep working when the hash changes." }),
    buildTask("ti02", { level: "Basic", title: "Hash a file and look it up", tags: ["hash", "ioc"],
      task: "Recreate the lab's harmless sample file (its exact text is in the script), compute its SHA-256 and look it up in `iocs.csv`.",
      why: "Hash lookups are the most basic intel check: exact, fast, and useless the moment one byte changes. Use SHA-256; MD5 and SHA-1 still appear in feeds but can be forced to collide. The file here is plain text the lab creates: never download real malware samples to practise." }),
    note("ti03", { level: "Intermediate", title: "MITRE ATT&CK: tactics, techniques and recent changes", tags: ["attack"], sources: [S.attack, S.attackStix], volatile: true,
      v: checked("Tactic IDs and names, and the revoked techniques and their replacements, read in the MITRE ATT&CK enterprise STIX data (v18.1, v19.0, v20.2) on 2026-12-25."),
      body: [
        { md: `**Tactics** are the attacker's goals, in rough order (TA0043 Reconnaissance … TA0040 Impact). **Techniques** are how (T1110 Brute Force), often with **sub-techniques** (T1110.003 Password Spraying). Each technique page lists data sources and detection ideas: that is the defender's use. ATT&CK changes twice a year, and the big recent change is that **Defense Evasion** was split into **Stealth (TA0005)** and **Defense Impairment (TA0112)** ${ATTACK}.` },
        { table: { columns: ["Old ID (revoked)", "Now", "Seen in this workbook"], rows: [
          ["T1070.001 Clear Windows Event Logs", "T1685.005 Clear Windows Event Logs", "1102 on SC07-FS01 (l10, sq11)"],
          ["T1562.008 Disable or Modify Cloud Logs", "T1685.002 Disable or Modify Cloud Log", "StopLogging (l15, sq12)"],
          ["T1562.001 Disable or Modify Tools", "T1685 Disable or Modify Tools", "(check EDR tampering alerts)"],
        ] } },
        { table: { columns: ["Tactic", "ID", "Example from the practice night"], rows: [
          ["Initial Access", "TA0001", "Valid account from Frankfurt (T1078.004); phishing attachment (T1566.001)"],
          ["Execution", "TA0002", "Office → cmd → PowerShell (T1204.002, T1059.003, T1059.001)"],
          ["Persistence", "TA0003", "Local account backup2 (T1136.001)"],
          ["Credential Access", "TA0006", "SSH brute force, Entra password spray (T1110.001, T1110.003)"],
          ["Lateral Movement", "TA0008", "RDP to the domain controller (T1021.001)"],
          ["Command and Control", "TA0011", "Web beacon every 60 s (T1071.001); DNS channel (T1071.004)"],
          ["Exfiltration", "TA0010", "Upload to a web service (T1567)"],
          ["Defense Impairment", "TA0112", "Log cleared, CloudTrail stopped (T1685.005, T1685.002)"],
        ] } },
        { md: "In interviews and reports, use the current IDs, and if you meet an old one in a rule or a lesson, say it was revoked and name its replacement." },
      ] }),
    buildTask("ti04", { level: "Intermediate", title: "Sweep every log for every indicator", tags: ["ioc", "sweep"],
      task: "For each indicator in `iocs.csv` (addresses and domains), count where it appears across all the log files. Which indicators were seen, and where?",
      why: "A sweep answers \"were we hit by this?\" in minutes. Two results matter: where an indicator appears (203.0.113.99 only in CloudTrail; cdn-check only from one host), and where it doesn't (203.0.113.200, not seen: record that too, so nobody searches again)." }),
    qa("ti05", { level: "Intermediate", title: "How do you keep an indicator feed useful?", tags: ["intel", "quality"],
      answer: "Give every indicator a **source**, a **confidence**, a **first-seen date** and an **expiry**: addresses move to new owners within weeks, so an old address block can hit an innocent cloud customer. Prefer indicators with **context** (which campaign, which behaviour). Measure each feed: how many of its matches turned into real incidents. Remove indicators that only produce false positives, and never block shared infrastructure (a big CDN's address, a popular cloud service domain) on one feed's word." }),
    note("ti06", { level: "Basic", title: "Sharing rules: the Traffic Light Protocol (TLP 2.0)", tags: ["sharing", "tlp"], sources: [S.tlp], volatile: true,
      v: checked("Label names, their meanings, the AMBER+STRICT variant and TLP 2.0's August 2022 start read on the FIRST TLP page on 2026-12-25."),
      body: [
        { table: { columns: ["Label", "FIRST's meaning (paraphrased)"], rows: [
          ["TLP:RED", "For the individual recipients only; no further disclosure"],
          ["TLP:AMBER", "Need-to-know within the recipient's organisation and its clients"],
          ["TLP:AMBER+STRICT", "A variant of AMBER: within the recipient's organisation only"],
          ["TLP:GREEN", "Within the recipient's community, not published openly"],
          ["TLP:CLEAR", "No limit: may be shared with the world"],
        ] } },
        { md: "TLP 2.0 has four labels (RED, AMBER, GREEN, CLEAR), with AMBER+STRICT as a stricter form of AMBER; it has been FIRST's current version since August 2022, and version 1.0 is deprecated. Older reports may still carry 1.0 labels. A SOC analyst must respect the label on every report received, especially before pasting indicators into a public tool or ticket." },
      ] }),
    qa("ti07", { level: "Advanced", title: "What is threat hunting, and how would you start one?", tags: ["hunting"],
      answer: "Hunting is looking for attacks **no alert caught**, starting from a **hypothesis** rather than an alert. Example: \"An attacker who got a foothold would run programs from user-writable folders like C:\\Users\\Public.\" Then: pick the data (process creation events, 30 days), search (processes whose path is in a user-writable folder, grouped by name and count of hosts), review the rare ones, and record the result either way. A hunt that finds nothing still produces something: a new detection rule, a list of data gaps, or confidence. On the practice files this hunt finds svchelper.exe on one host ([en03](/prep/soc/endpoint-network))." }),
    qa("ti08", { level: "Intermediate", title: "CVSS: what the score means and how a SOC uses it", tags: ["vulnerabilities", "cvss"], sources: [S.cvss], volatile: true,
      answer: "CVSS (the Common Vulnerability Scoring System, maintained by FIRST) gives a vulnerability a 0–10 severity from its characteristics: how it is reached, how complex it is, what privileges and user action it needs, and the impact. The current version is **CVSS v4.0**, first released on 1 November 2023 (the specification document is now at version 1.2). A **base** score is about the vulnerability in general; your risk also depends on whether it is being exploited in the wild, whether the system is exposed and how critical it is. A SOC uses this to prioritise watching: an internet-facing server with a critical, actively exploited flaw (ATT&CK T1190, exploit public-facing application) needs patching and close monitoring first.",
      v: checked("Version and release history read on the FIRST CVSS v4.0 specification document on 2026-12-25.") }),
  ],
};
