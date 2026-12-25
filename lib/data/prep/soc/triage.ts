// SOC workbook: alert triage.
import type { PrepSection } from "../types";
import { buildTask, code, note, qa } from "./sources";

export const triage: PrepSection = {
  slug: "triage",
  title: "Alert triage",
  intro: "What Tier 1 does all day: take an alert, add context, decide, and write it down so the next person doesn't have to start again. The two tasks run on the practice files on every build.",
  items: [
    note("tr01", { level: "Basic", title: "The triage routine: six questions for every alert", tags: ["process"],
      body: [
        { table: { columns: ["#", "Question", "Where the answer comes from"], rows: [
          ["1", "What exactly fired, and on which events?", "The rule's description and the raw events behind the alert"],
          ["2", "Who and what is involved?", "Asset list (owner, criticality), user directory (role, manager)"],
          ["3", "Is it known bad or known good?", "Threat intel for the address, domain or hash; the change log for approved work"],
          ["4", "Did it work?", "A success after failures, a process that ran, data that left: outcome, not just attempt"],
          ["5", "How far does it go?", "Same address, user or hash elsewhere in the last 7–30 days"],
          ["6", "Close, monitor, or escalate?", "Your playbook's criteria; when unsure, escalate with what you found"],
        ] } },
        { md: "Say these six out loud in the interview with one real example and you have answered most triage questions. Questions 3 and 4 separate a noisy alert from an incident." },
      ] }),
    qa("tr02", { level: "Basic", title: "What evidence lets you close an alert as a false positive?", tags: ["false-positive"],
      answer: "Evidence that a specific, approved activity explains **every** event in the alert: a change ticket covering the time and host, the asset owner's confirmation, or a known tool doing its job (the vulnerability scanner 192.0.2.90 trying non-existent users, which assets.csv lists). \"It looks normal\" is not evidence. Write the reason in the ticket, and if the same false positive repeats, propose a narrow rule exception ([sq14](/prep/soc/siem)) rather than closing it by hand every day.",
      mistake: ["Closing an alert because the user is senior or the server is important.", "Importance raises the priority; only evidence closes an alert."] }),
    note("tr03", { level: "Basic", title: "The ticket note: write it for the next analyst", tags: ["documentation"],
      body: [
        { code: code("text", "Template", `Alert:      <rule name>, <time in UTC>, <host / user>
What fired: <one sentence, with the key numbers>
Checked:    <asset owner and criticality>; <intel result>; <change log>; <did it succeed?>
Scope:      <other hosts/users with the same indicator, time range searched>
Decision:   <closed false positive | benign true positive | escalated to <who> as P<n>>
Why:        <the evidence that decided it>
Next:       <what you would do or watch next>`) },
        { md: "A good note lets someone who never saw the alert repeat your reasoning in two minutes. Times in UTC, numbers instead of \"many\", and the searches you ran (so nobody repeats them)." },
      ] }),
    buildTask("tr04", { level: "Intermediate", title: "Enrich the night's alerts with asset and intel context", tags: ["enrichment", "context"],
      task: "For each of the night's alerts, look up the source and target in the asset list (owner, role, criticality) and in the indicator feed (confidence, first seen). Print one block per alert.",
      why: "Enrichment is half of triage. The same \"repeated failures\" alert means one thing against a test laptop and another against the domain controller; an unknown address with a medium-confidence intel hit is worth more attention than one with none." }),
    qa("tr05", { level: "Basic", title: "Why does asset criticality change the priority?", tags: ["priority"],
      answer: "Because impact depends on what is hit. A compromised kiosk is a small problem; a compromised domain controller means every account in the company may be affected. Most SOCs score priority as roughly **impact × likelihood**: criticality of the asset (from the asset list or CMDB) times how far the attack has got and how sure you are. That is why keeping the asset list accurate is a security task, not just IT paperwork." }),
    qa("tr06", { level: "Intermediate", title: "Twelve alerts, one incident: how do you group them?", tags: ["grouping"],
      answer: "Group by what links them: the **same entity** (user, host, address), **within a time window**, along a **plausible attack path**. On the practice night, the impossible-travel sign-in, the RDP logon, the new account, the group change, the cleared log and the night upload all involve anil.r's session or the account it created, within two hours: one incident with six alerts. The SSH brute force on the web server and the beacon from a workstation share no entity with it: separate incidents until evidence connects them. Track them as separate tickets linked to each other, not one giant ticket." }),
    note("tr07", { level: "Intermediate", title: "A simple, explainable priority scheme", tags: ["priority"],
      body: [
        { table: { columns: ["Score", "Criticality (1–4)", "Attack stage (1–4)"], rows: [
          ["1", "Test or lab system", "Recon or noise: scans, a single failure"],
          ["2", "Ordinary workstation", "Attempt or foothold: phishing opened, beacon seen"],
          ["3", "Important server", "Access gained: successful login, malware ran"],
          ["4", "Crown jewels: domain controller, payment data", "Impact: privilege change, data leaving, logs cleared"],
        ] } },
        { md: "Priority = criticality × stage: 12–16 is P1 (act now, wake people), 6–11 P2 (today), 3–5 P3, 1–2 P4. Real SOCs use richer schemes, but an interviewer mostly wants to hear that you rank by impact and progress, not by which alert arrived first. [tr08](#tr08) applies it." },
      ] }),
    buildTask("tr08", { level: "Intermediate", title: "Rank the night's alerts", tags: ["priority"],
      task: "Score each of the night's alerts as criticality × attack stage and sort them. Which two are P1?",
      why: "The port scan was the loudest alert and is P3; the new admin account on the domain controller was quiet and is P1. Ranking by volume would have sent the analyst the wrong way." }),
    qa("tr09", { level: "Basic", title: "When do you escalate?", tags: ["escalation"],
      answer: "Escalate when any of these is true: an attack **succeeded** (login, execution, data out); a **critical asset** or privileged account is involved; you **cannot explain** it with evidence in the playbook's time (often 15–30 minutes for Tier 1); it **matches a P1/P2 criterion** in your playbook; or it is spreading. Escalate with your note ([tr03](#tr03)), not just a forward. Escalating something that turns out benign is fine; sitting on a real incident is not." }),
    note("tr10", { level: "Intermediate", title: "Worked example: \"SSH success after failures\" on sc07-web01", tags: ["walkthrough", "ssh"],
      body: [
        { table: { columns: ["Step", "What you find (practice files)"], rows: [
          ["What fired", "500 failed passwords from 203.0.113.45, then `Accepted password for deploy` at 03:21:40 IST ([l04](/prep/soc/logs))"],
          ["Who / what", "sc07-web01: internet-facing web server, criticality high, owner web-team (assets.csv)"],
          ["Known?", "203.0.113.45 is in the intel feed at medium confidence; no change ticket for that night"],
          ["Did it work?", "Yes: login succeeded, then `sudo useradd ... backup2` at 03:23 ([l06](/prep/soc/logs))"],
          ["Scope", "Same address in firewall.csv (25 lines); no other host accepted a login from it"],
          ["Decision", "Escalate P2 (or P1 by your scheme because a new account was made): compromised server"],
        ] } },
        { md: "Recommended next steps for the responder: isolate or firewall the server, allow only key-based login for the deploy account and rotate its credentials, remove backup2 after evidence is collected, review what deploy can reach. The fix for the root cause is key-only SSH and no password logins from the internet." },
      ] }),
    qa("tr11", { level: "Intermediate", title: "You start a shift with 300 open alerts. What do you do?", tags: ["queue", "alert-fatigue"],
      answer: "Don't start at the top. (1) Sort by priority and look at every P1/P2 first. (2) Group duplicates: 300 alerts are often 20 conditions; one decision closes a whole group. (3) Check for anything on critical assets or privileged accounts, whatever its score. (4) Tell the shift lead the numbers and what you'll get through, so nothing is silently dropped. (5) After the shift, list the three noisiest rules for tuning. Interviewers want to hear prioritisation and communication, not \"I'd work faster\"." }),
    qa("tr12", { level: "Intermediate", title: "What should SOAR automate in triage, and what shouldn't it?", tags: ["soar", "automation"],
      answer: "Automate the **lookups**: asset owner, intel reputation, user's manager and recent sign-ins, related alerts; and the **paperwork**: opening the ticket, attaching events. Automate **containment only with guardrails**: isolating a workstation after a high-confidence EDR detection is common; locking an executive's account or blocking a payment server's address should need a human approval. The rule: automate what is reversible and well understood, keep a human on anything that could stop the business or destroy evidence." }),
  ],
};
