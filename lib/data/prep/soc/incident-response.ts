// SOC workbook: incident response.
import type { PrepSection } from "../types";
import { S, buildTask, checked, code, note, qa } from "./sources";

export const incidentResponse: PrepSection = {
  slug: "incident-response",
  title: "Incident response",
  intro: "From \"this is real\" to \"this is closed and we learned from it\". The timeline and evidence tasks run on the practice files on every build. Lessons: [incident response](/academies/security/incident-response), [incident management](/academies/devops/incident).",
  items: [
    qa("ir01", { level: "Basic", title: "NIST SP 800-61: which revision, and what does it say?", tags: ["nist", "frameworks"], sources: [S.nist61, S.nist61r2], volatile: true,
      answer: "The current guide is **NIST SP 800-61 Rev. 3** (April 2025), *Incident Response Recommendations and Considerations for Cybersecurity Risk Management: A CSF 2.0 Community Profile*. It superseded Rev. 2 (2012), which NIST withdrew on 3 April 2025. Rev. 3 frames incident response through the six CSF 2.0 Functions (Govern, Identify, Protect, Detect, Respond, Recover), treating it as part of overall risk management rather than a separate cycle. Many courses and teams still teach **Rev. 2's four phases**: preparation; detection and analysis; containment, eradication and recovery; post-incident activity. Know both, and say which one you are quoting.",
      v: checked("Publication date, title, the supersession and Rev. 2's withdrawal date read on the NIST CSRC pages for SP 800-61 Rev. 3 and Rev. 2 on 2026-12-25."),
      mistake: ["Calling the four-phase cycle \"the current NIST model\".", "Say \"Rev. 2's four phases\" or cite Rev. 3's CSF 2.0 framing."] }),
    qa("ir02", { level: "Basic", title: "Containment, eradication, recovery: what is the difference?", tags: ["lifecycle"],
      answer: "**Containment** stops the damage spreading while you keep evidence: isolate a host, disable an account, block an address. **Eradication** removes the cause: delete the attacker's account and persistence, patch the hole, rotate every credential they could have seen. **Recovery** returns systems to normal and watches them: restore from known-good backups, reconnect, monitor closely for return. Doing eradication before you know the full scope tips the attacker off and leaves the parts you missed." }),
    note("ir03", { level: "Intermediate", title: "Your first 30 minutes on a confirmed incident", tags: ["process"],
      body: [
        { table: { columns: ["Minutes", "Do", "Why"], rows: [
          ["0–5", "Open the incident ticket, note the time in UTC, name an incident lead", "One owner, one record"],
          ["5–10", "Write what you know and don't know; list affected hosts and accounts so far", "Stops guesswork spreading"],
          ["10–20", "Contain the obvious: disable the compromised account, isolate the host (with approval)", "Limit damage without destroying evidence"],
          ["20–25", "Preserve: export the relevant logs, start the evidence manifest", "Logs roll over; memory is lost on reboot"],
          ["25–30", "Notify per the plan: SOC manager, system owner; legal and privacy if personal data may be involved", "Regulatory clocks may already be running"],
        ] } },
        { md: "Do not reboot, wipe or \"clean up\" a compromised machine before evidence is collected, and do not contact the attacker. If personal data may have left, the compliance clocks in the [compliance section](/prep/soc/compliance) start from when you became aware." },
      ] }),
    qa("ir04", { level: "Intermediate", title: "Order of volatility: what do you collect first?", tags: ["forensics", "evidence"],
      answer: "Collect the most short-lived evidence first: (1) memory and running processes, network connections; (2) temporary state such as caches and logged-on sessions; (3) disk; (4) logs held centrally and backups, which last longest. In practice, for a SOC analyst: capture what the EDR shows **now** (process tree, connections), isolate rather than power off, and export logs before they rotate. Full memory and disk imaging is a job for the forensics team with their own tools; your job is not to destroy it first." }),
    buildTask("ir05", { level: "Advanced", title: "One UTC timeline from four logs", tags: ["timeline", "time"],
      task: "Build one timeline for the night from Entra ID sign-ins, Windows Security events, the proxy log and auth.log. auth.log is in IST with no year or zone; the others are UTC. Convert everything to UTC and print local time beside it.",
      why: "The timeline is the backbone of every incident report. Merged correctly, it shows two separate intrusions: anil.r's account (19:50–22:10 UTC) and the SSH break-in on the web server (21:51 UTC), which a naive sort by printed time would have interleaved wrongly." }),
    qa("ir06", { level: "Advanced", title: "Isolate now, or watch to learn more?", tags: ["containment", "decision"],
      answer: "Default to **containing** when damage is ongoing or likely: data leaving, encryption starting, a privileged account in use, or a critical asset involved. Watching quietly is a deliberate decision for the incident lead (sometimes with legal), used when early containment would alert the attacker before you know every foothold and they would simply come back another way. Either way, record who decided, when and why. On the practice night, the 2.96 GB upload and the cleared log on the file server mean contain now." }),
    buildTask("ir07", { level: "Intermediate", title: "Evidence manifest: hash every collected file", tags: ["evidence", "hashing"],
      task: "Write a manifest of the collected evidence: SHA-256, size and name of every practice file, sorted by name.",
      why: "A hash taken at collection lets anyone prove later that the evidence was not changed. Store the manifest separately from the evidence, and hash again before analysis: a mismatch means work from a fresh copy and record why." }),
    qa("ir08", { level: "Intermediate", title: "What is chain of custody, and why would a SOC care?", tags: ["evidence", "legal"],
      answer: "A written record of who collected each piece of evidence, when, how, where it was stored and everyone who handled it since, with hashes. It matters when an incident may lead to a police complaint, a regulator's inquiry, a dismissal or a court case: evidence without it can be challenged. For a SOC analyst: collect with a tool that logs what it did, hash at once ([ir07](/prep/soc/incident-response)), store read-only, and write down every hand-over. This is information, not legal advice: your legal team sets the actual requirements." }),
    note("ir09", { level: "Advanced", title: "Scoping the night's main incident", tags: ["scoping", "walkthrough"],
      body: [
        { table: { columns: ["Question", "Answer from the practice files"], rows: [
          ["Initial access", "anil.r's password used from Frankfurt, single factor, to the VPN (l16)"],
          ["Accounts", "anil.r (compromised), svc-backup2 (created by the attacker, local admin)"],
          ["Hosts", "SC07-DC01 (RDP logon, account created), SC07-FS01 (logon, log cleared, upload source)"],
          ["Data", "2.96 GB to files.example.net, 02:15–03:40 IST (l12)"],
          ["Anti-forensics", "Security log cleared on SC07-FS01 at 21:01 UTC (l10)"],
          ["Not related (so far)", "SSH break-in on sc07-web01, beacon from SC07-WS-015: no shared account, host or address"],
        ] } },
        { code: code("text", "Containment plan (for the incident lead to approve)", `1. Disable anil.r and svc-backup2; revoke anil.r's sessions and tokens
2. Block files.example.net and 203.0.113.60 at the proxy and firewall
3. Isolate SC07-FS01 from the network (keep it powered on for forensics)
4. Require MFA on the VPN application for every user (the gap that let this in)
5. Collect: DC and FS01 security logs, proxy logs, sign-in logs; hash them
6. Tell privacy/legal: personal data may be in the 2.96 GB`) },
        { md: "Note what you **can't** see: the cleared Security log on FS01 hides what svc-backup2 did there between 20:42 and 21:01 UTC. Say so in the report instead of guessing; the forwarded copy in the SIEM, if any, may still have it." },
      ] }),
    qa("ir10", { level: "Intermediate", title: "Who do you tell, and when?", tags: ["communication"],
      answer: "Follow the incident response plan's contact list, in this rough order: your **SOC lead / incident lead** at once; the **system and data owners**; **IT operations** for containment actions; **legal, privacy and compliance** as soon as personal data or a regulated system may be involved, because reporting deadlines may apply (in India, CERT-In's 6-hour rule; see [co02](/prep/soc/compliance)); **communications** before anything goes outside; leadership by the plan's severity rules. Use a separate channel if the attacker may be reading email or chat. Facts only, times in UTC, and say what is confirmed versus suspected." }),
    qa("ir11", { level: "Advanced", title: "Ransomware: the defender's first hour", tags: ["ransomware"],
      answer: "What it looks like: many files renamed or rewritten in minutes, a ransom note file in many folders, shadow copies or backups deleted (ATT&CK T1486 data encrypted for impact, T1490 inhibit system recovery), often after days of quieter activity. First hour: **isolate** affected hosts from the network (don't power off: memory evidence), **lock** the accounts the attacker used, **protect backups** (take them offline, check they are untouched), **scope** with EDR (which hosts show the same process or note), and **escalate** to the incident lead, legal and leadership: reporting obligations apply and the payment question is a business and legal decision, never the analyst's. Then find the way in; ransomware is the end of an intrusion, not the start." }),
    note("ir12", { level: "Basic", title: "Shift handover note", tags: ["handover", "communication"],
      body: [
        { code: code("text", "Template", `Shift:        <date> <start>-<end> UTC, <analyst>
Open incidents: <ID, one line each: status, owner, next action, deadline>
Escalated:    <what, to whom, when; any reply pending>
Watching:     <alerts left open on purpose, and what would change them>
Changes:      <rules tuned, exceptions added (with expiry), sources down>
Ask next shift: <the one thing they must do first>`) },
        { md: "The handover is where incidents get lost. Interviewers like candidates who mention it unprompted." },
      ] }),
    qa("ir13", { level: "Intermediate", title: "What happens in a post-incident review?", tags: ["lessons-learned"],
      answer: "Within a week or two, the people involved go through the timeline and ask: what happened, how did we detect it and how fast, what worked, what slowed us down, and what will we change (with owners and dates). It is **blameless**: the aim is better systems, not finding someone to punish, or people stop reporting mistakes. For the practice night the actions would be: MFA on the VPN application; an alert on any new admin account; an alert on 1102 and on StopLogging; key-only SSH on internet-facing servers; and a review of why a public bucket policy was allowed." }),
    qa("ir14", { level: "Intermediate", title: "How would you measure a SOC's incident response?", tags: ["metrics"],
      answer: "Time metrics: **mean time to detect** (attack start to alert), **to acknowledge** (alert to an analyst picking it up), **to contain** and **to recover**. Quality metrics: share of alerts that are true positives per rule (to tune), share of incidents found by detections versus by users or outsiders, escalations reopened, and ATT&CK technique coverage tested by exercises. Report trends, not single numbers, and never reward closing tickets fast: that teaches people to close real incidents." }),
  ],
};
