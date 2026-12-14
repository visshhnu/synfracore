# Module 15 — The Blue-Team View: Detection, SIEM and MITRE ATT&CK

> Every module so far ended with a "Detect and fix" table. This module joins those tables up. A security operations centre (SOC) doesn't watch one log at a time. It collects them all in one place, turns patterns into alerts, and names each pattern in a shared language so that teams everywhere mean the same thing.

## Goal

By the end of this module you can:

- explain what a SOC does and what a SIEM is for;
- describe the path from a raw log line to a handled alert;
- link the detection ideas from Modules 6–13 to the logs and Windows event IDs that show them;
- map a detection to a MITRE ATT&CK tactic and technique, and explain why that helps;
- write a simple detection rule, test it against events you generate on your own lab VM, and tune it.

**Before you start:** Module 2 (where logs live on Linux and Windows) and the "Detect and fix" sections of Modules 6–13. The [SOC — Fundamentals](/academies/security/soc/fundamentals) and [SIEM](/academies/security/siem/overview) pages go deeper into the tools.

## Red team, blue team

:::simple
The **red team** plays the attacker, with permission, to find weaknesses. The **blue team** defends: it watches, detects, responds and fixes. A **purple** exercise puts both in the same room so each attack step is checked against the defences straight away.
:::

**Analogy.** A football match. The red team is the opposing striker; the blue team is the defence and goalkeeper. A good defence doesn't just react to each shot. It studies the striker's habits, sets up so the usual moves are covered, and reviews the match film afterwards. In security, the match film is the logs.

Most security jobs are blue-team jobs. Even penetration testers are judged by how useful their findings are to defenders (Module 13), so seeing the blue side makes a better tester.

## What a SOC and a SIEM do

A **SOC** (security operations centre) is the team that monitors an organisation's systems, investigates alerts and starts the response to incidents. Analysts often work in tiers: **L1** triages incoming alerts, **L2** investigates the ones that look real, and **L3** or incident responders handle confirmed incidents and improve the detections. The names and split vary between organisations.

A **SIEM** (security information and event management) system is the SOC's main tool. It does four jobs:

1. **Collect** logs from many sources: servers, laptops, firewalls, cloud audit logs (Module 14), identity systems, applications.
2. **Normalise** them into common fields — time, user, source address, action, result — so a Windows event and a Linux log line can be compared.
3. **Correlate and alert:** run rules over the stream. "Twenty failed logons for one account in five minutes" is a rule.
4. **Keep** the logs for searching later, often for longer than the source system would (Module 14's 90-day defaults are one reason).

```flow
{
  "title": "From log line to handled alert",
  "layout": "flow",
  "steps": [
    { "label": "Event happens", "sublabel": "On a server, laptop or cloud", "detail": "A failed logon, a new admin, a stopped log", "color": "blue" },
    { "label": "Log collected", "sublabel": "Sent to the SIEM", "detail": "Normalised into time, user, host, action, result", "color": "blue" },
    { "label": "Rule matches", "sublabel": "Alert raised", "detail": "Named with an ATT&CK technique and a severity", "color": "amber" },
    { "label": "L1 triage", "sublabel": "Real or false positive?", "detail": "Check context: is there a change ticket? Is the user travelling?", "color": "amber" },
    { "label": "Respond and improve", "sublabel": "Contain, fix, tune", "detail": "Disable the account, fix the cause, adjust the rule", "color": "green" }
  ]
}
```

**True and false positives.** A **true positive** is an alert about real malicious activity. A **false positive** fires on harmless activity: an admin doing planned work, a user who forgot their password. A **false negative** is the worst kind: something real that raised no alert. Good rules keep false positives low enough that analysts still read every alert, without missing the real thing.

## MITRE ATT&CK: a shared language

**MITRE ATT&CK** is a free, public knowledge base of how real attackers behave, maintained by MITRE at attack.mitre.org. It is organised as:

- **Tactics** — the attacker's goal at a step: for example, *Reconnaissance*, *Initial Access*, *Credential Access*, *Privilege Escalation*, *Persistence*, *Discovery*, *Collection*.
- **Techniques** — *how* they reach that goal, each with an ID such as **T1110** (Brute Force). Some have **sub-techniques**, written with a dot: **T1110.003** is Password Spraying.

Each technique page lists detection ideas and mitigations, which is why defenders use it. Tagging an alert "T1110.003" tells any analyst, anywhere, what kind of behaviour it is, and lets a team see which techniques it can and can't detect yet. That map of coverage is often more useful than any single rule.

*Technique names below are as shown on attack.mitre.org (ATT&CK content v20.1) on 14 December 2026. ATT&CK is updated regularly, so check the page before you rely on an ID.*

## Joining up Modules 6–13

Each row takes the "Detect and fix" idea from an earlier module and says where the evidence lives, which Windows event IDs (if any) show it, and the ATT&CK technique it maps to.

| Module | Behaviour | Where the evidence is | Windows event IDs | ATT&CK technique |
|---|---|---|---|---|
| 6 — Recon & OSINT | Gathering public information | Mostly invisible to the target; watch for leaked data instead | — | T1593 Search Open Websites/Domains (Reconnaissance) |
| 7 — Scanning | Many connections to many ports from one source | Firewall and IDS logs, web server logs | — | T1595 Active Scanning (Reconnaissance); T1046 Network Service Discovery (Discovery) |
| 8 — Vulnerabilities | Exploit attempts against a known CVE | Web and application logs, IDS alerts, KEV-listed software inventory | — | T1190 Exploit Public-Facing Application (Initial Access) |
| 9 — Web / OWASP | Injection or access-control probing | Web server and WAF logs: odd characters in parameters, many 403/500 responses | — | T1190 Exploit Public-Facing Application |
| 10 — Passwords | Many failed logons, then a success | Windows Security log; Linux `sshd` journal | 4625 failed, 4624 success, 4740 lockout; 4771 Kerberos pre-authentication failed | T1110 Brute Force; T1110.003 Password Spraying (Credential Access) |
| 10 — Passwords | A real password used by the wrong person | Logons at odd times or from new places | 4624 | T1078 Valid Accounts |
| 11 — Privilege escalation | New or refused `sudo` use; new admins | `journalctl _COMM=sudo`; Windows Security log | 4672 special privileges, 4720 account created, 4732 added to a local group | T1548.003 Sudo and Sudo Caching; T1068 Exploitation for Privilege Escalation; T1136 Create Account (Persistence) |
| 12 — Active Directory | Changes to privileged domain groups | Domain controller Security log | 4728 global group, 4732 local / domain-local group, 4756 universal group | T1098.007 Additional Local or Domain Groups (Persistence, Privilege Escalation) |
| 12 — Active Directory | Unusual Kerberos ticket requests | Domain controller Security log | 4768 TGT requested, 4769 service ticket requested | T1558.003 (Steal or Forge Kerberos Tickets — weak service-account passwords, Module 12) |
| 14 — Cloud | Root use, new keys, logging stopped, public storage | CloudTrail, Azure Activity log, Google Cloud Audit Logs | — | T1078.004 Cloud Accounts; T1530 Data from Cloud Storage (Collection) |
| 13 — Reporting | — | Every finding's "detect" line should name its log source | — | Tag findings with technique IDs |

Two lessons hide in this table:

- **Some steps leave almost no trace.** Passive recon (Module 6) happens on other people's websites. Defence there means reducing what leaks, not detecting the reading.
- **The richest evidence is identity.** Logons, group changes and ticket requests appear in many rows. That's why identity logs are usually the first thing a SOC collects.

## Annotated example: a detection rule

SIEM products each have their own query language, so here is a rule written as a plain "rule card" — the format many teams use to agree a rule before anyone writes it in a specific product.

```text
Rule:        Possible password spraying against domain accounts
ATT&CK:      T1110.003 (Credential Access)
Source:      Domain controller Security log
Logic:       Event 4625 (failed logon) OR 4771 (Kerberos pre-authentication failed)
             from ONE source address
             for 10 or more DIFFERENT accounts
             within 15 minutes
Severity:    Medium; High if a 4624 success for any of those accounts follows
Triage:      Is the source a known scanner, VPN gateway or shared kiosk?
Response:    Block or isolate the source; reset any account that then succeeded; check MFA
Tuning:      Exclude approved vulnerability scanners by address, with a review date
```

- **One source, many accounts** is what separates spraying (Module 10) from one user forgetting a password — that's one account, many failures.
- **The threshold (10 accounts, 15 minutes)** is a starting point. Too low and it fires all day; too high and slow, careful spraying slips under it. Tune it against your own normal traffic.
- **The severity upgrade** follows the attacker's goal: a success after many failures matters most.
- **Exclusions need a review date**, or old exceptions quietly become blind spots.

## Lab: build and test a detection on your own VM

**Where:** your **learner VM** (Linux) and, optionally, the Windows lab machine from Module 12. Nothing leaves your isolated lab network.

1. **Baseline.** On the learner VM, see the last hour of SSH service logs, which shows what "normal" looks like before you test:

```bash
sudo journalctl -u ssh --since "1 hour ago" --no-pager | tail -n 20
```

(On some distributions the unit is called `sshd`.)

2. **Generate events on purpose.** Create a test account, then make three deliberately wrong password attempts against your own machine:

```bash
sudo adduser m15user
ssh m15user@127.0.0.1
```

Type a wrong password three times, then the right one once, then `exit`.

3. **Find the evidence.** Count the failures and find the success:

```bash
sudo journalctl -u ssh --since "15 minutes ago" --no-pager | grep -c "Failed password"
sudo journalctl -u ssh --since "15 minutes ago" --no-pager | grep "Accepted password"
```

4. **Write your rule card** in the format above: "3 or more failures for one account from one source within 5 minutes, followed by a success". Name the ATT&CK technique (T1110).
5. **Test it.** Does your rule match what you just did? Would it also fire when you mistype your own password twice on a Monday morning? Adjust the threshold and write down why.
6. **Optional — Windows.** On your Windows lab VM, sign in with a wrong password for a test user three times, then open **Event Viewer → Windows Logs → Security** and filter for 4625. Then add the test user to a local group and find 4732 (enable *Audit Security Group Management* first, as in Module 12).
7. **Clean up.** Delete the test account:

```bash
sudo deluser --remove-home m15user
```

8. **Optional, authorised platforms:** TryHackMe and similar platforms have SOC and SIEM rooms with prepared log data. Use those datasets inside the platform.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| A log source that stopped sending | A broken agent — or someone turning logging off | Alert on silent sources; restrict who can stop logging |
| Hundreds of alerts a day that are all closed as harmless | A noisy rule that hides real alerts | Tune thresholds; add reviewed exclusions; retire rules nobody acts on |
| An ATT&CK technique your team can't detect at all | A blind spot | Add the log source or rule; test it with a purple exercise in your lab |
| An alert closed with no notes | Lost knowledge, repeated work | Require a short triage note and the outcome on every alert |
| Logs kept only on the machine that made them | An attacker on that machine can delete them | Forward logs to the SIEM promptly; keep them in a separate, locked-down store |
| Clocks that disagree between systems | Events can't be put in order during an investigation | Sync all systems to the same time source (NTP) |

## Checklist

- ☐ I can explain what a SOC does and the jobs of L1, L2 and L3 analysts.
- ☐ I can explain the four jobs of a SIEM: collect, normalise, correlate and alert, keep.
- ☐ I can explain true positives, false positives and false negatives.
- ☐ I can explain ATT&CK tactics, techniques and sub-techniques, and read an ID such as T1110.003.
- ☐ I can link at least five earlier "detect" ideas to their log sources and techniques.
- ☐ I wrote a rule card, generated matching events on my own VM, found them and tuned the rule.

## Sources

- MITRE ATT&CK (content v20.1): https://attack.mitre.org/ — technique pages T1593, T1595, T1046, T1190, T1110, T1110.003, T1078, T1078.004, T1548.003, T1068, T1136, T1098.007, T1558.003 and T1530, each at https://attack.mitre.org/techniques/ followed by the ID (a sub-technique uses a slash, for example T1110/003).
- Microsoft Learn — Audit Security Group Management (events 4728, 4732, 4756): https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-security-group-management
- Microsoft Learn — security audit events 4624, 4625, 4740, 4768, 4769, 4771, 4672 and 4720 (event titles as used in Modules 10–12): https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
- Linux manual pages: `journalctl(1)`, `sshd(8)`.
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [SOC — Fundamentals](/academies/security/soc/fundamentals), [SOC — Intermediate](/academies/security/soc/intermediate) and [SIEM](/academies/security/siem/overview).
- Next module: **Module 16 — Capstone: A Full Lab Assessment**.

Only test systems you own or have written permission to test.
