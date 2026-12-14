# Module 16 — Capstone: A Full Assessment of Your Own Lab

> This is where the track comes together. You plan, run and report a complete security assessment, from the permission letter to the retest, against a lab you built yourself. The result is a real piece of work you can show an employer.

## Goal

By the end of this module you will have:

- written a scope and rules-of-engagement document for your own lab (Module 4);
- run a structured assessment in phases: recon, scanning, vulnerability assessment, web review and configuration review (Modules 6–12);
- checked which of your own test activity your logs could see (Module 15);
- written a full report using the Module 13 template, with CVSS scores and fixes;
- applied fixes and retested, so the report ends with evidence, not promises.

**Before you start:** your lab from Module 5 (learner VM at **10.10.10.10**, target VM at **10.10.10.5** = **lab.example**, host-only network), and Modules 6–15. The [Penetration Testing — Overview](/academies/security/pen-testing/overview) page describes the phases of a professional test.

## What a capstone proves

:::simple
A capstone is one complete job done properly, not a collection of tricks. Employers rarely ask "can you run a scanner?" They ask "can you plan the work, stay in scope, find what matters, explain it clearly and check the fix?"
:::

**Analogy.** A driving test. You've practised steering, braking and parking separately. The test is one complete drive on real roads, with an examiner watching how you plan, check your mirrors and follow the rules — not only whether you arrive. Here you are both the driver and, through your report, the person explaining the drive afterwards.

```flow
{
  "title": "The capstone, phase by phase",
  "layout": "flow",
  "steps": [
    { "label": "1. Scope and rules", "sublabel": "Module 4", "detail": "Targets, dates, what's allowed, who to call, when to stop", "color": "blue" },
    { "label": "2. Recon and scanning", "sublabel": "Modules 6–7", "detail": "Hosts, ports, services and versions — lab network only", "color": "blue" },
    { "label": "3. Assess", "sublabel": "Modules 8–12", "detail": "Match versions to CVEs, score with CVSS, review web app and configuration", "color": "amber" },
    { "label": "4. Detection check", "sublabel": "Module 15", "detail": "Which of your steps did the logs record?", "color": "amber" },
    { "label": "5. Report", "sublabel": "Module 13", "detail": "Findings engineers can fix, ranked by risk", "color": "green" },
    { "label": "6. Fix and retest", "sublabel": "Close the loop", "detail": "Evidence that each fix works", "color": "green" }
  ]
}
```

## Choosing your target

You have two legal options. Pick one, and write it into your scope.

| Option | What it is | Rules |
|---|---|---|
| **A. Your own lab (recommended)** | The target VM (10.10.10.5) and, optionally, OWASP Juice Shop on your learner VM at 127.0.0.1:3000, from Module 5 | Host-only network; snapshots before you start; nothing bridged to your home network |
| **B. An authorised training platform** | A retired Hack The Box machine or a TryHackMe room, on the platform's own network | Only the target the platform assigns you; follow the platform's terms, including its rules on publishing write-ups |

**About option B:** this module gives no walkthroughs, hints or answers for any platform machine or room. Doing the work yourself is the point, and publishing answers can break a platform's terms. Your report describes *your* process and findings; it should not be a step-by-step answer key.

## Phase 1 — Scope and rules of engagement

Write a one-page document before you touch anything. Even though you own the lab, this is the habit that matters most in real work (Module 4).

```text
Assessment:     Capstone — internal assessment of my home lab
Client/owner:   Me (I own all systems listed)
In scope:       10.10.10.5 (lab.example); Juice Shop at 127.0.0.1:3000 on 10.10.10.10
Out of scope:   Everything else — my home network, my router, any internet host
Allowed:        Discovery, port and service scanning, version checks, manual web
                review in a browser, configuration review with my own admin access
Not allowed:    Denial of service, anything that leaves the lab network
Window:         <dates and times>
Stop rule:      If any traffic reaches an address outside 10.10.10.0/24, stop,
                check the VM network settings, and note it in the report
Evidence:       Kept only in ~/capstone on the learner VM; no real personal data
```

- **In scope / out of scope** — the most important lines. Name addresses, not vague descriptions.
- **Stop rule** — what you'll do if something goes wrong. Professionals agree this with the client in advance.
- **Evidence** — where findings and screenshots live, and how they're protected (Module 13).

## Phase 2 — Recon and scanning

Take a snapshot of both VMs first. Then, from the learner VM, confirm what is on the lab network and what the target exposes:

```bash
mkdir -p ~/capstone && cd ~/capstone
nmap -sn 10.10.10.0/24 -oN 01-hosts.txt
nmap -sV -p- 10.10.10.5 -oN 02-services.txt
```

- `-sn` — host discovery only: which addresses answer, no port scan. You should see only your lab hosts (Module 5's isolation check).
- `-sV` — probe each open port to identify the service and its version.
- `-p-` — all 65,535 TCP ports, not just the common ones. Slower, but complete.
- `-oN 02-services.txt` — save normal output to a file, which becomes evidence.

Write down each open port, the service, the version, and whether it *should* be exposed. "Why is this running at all?" is often the most valuable question in the whole assessment.

## Phase 3 — Assess

Work through each area using what earlier modules taught. Record every observation, even "checked, nothing found" — a reader needs to know what was covered.

| Area | What to do | Module |
|---|---|---|
| **Known vulnerabilities** | For each service version, search the NVD and CISA's KEV catalog for CVEs. Note whether a fix exists and whether the CVE is listed as known exploited | 8 |
| **Risk scoring** | Score each confirmed issue with CVSS v4.0, using the FIRST calculator, and record the full vector | 8 |
| **Web application** | In a browser on the learner VM, review Juice Shop or the target's web app against the OWASP Top 10:2025 categories — access control, misconfiguration, authentication, and so on. Note symptoms; don't chain exploits | 9 |
| **Authentication** | Default or weak credentials on services *you* configured; whether lockout or rate limits exist; whether MFA is possible | 10 |
| **Configuration** | With your own admin access on the target, run Module 11's audit: sudo rules, setuid files not owned by any package, world-writable files run by root, powerful groups | 11 |
| **Directory (if built)** | If you built Module 12's lab domain, review privileged group membership and service accounts | 12 |

**Severity is not the same as priority.** A high CVSS score on a service you can simply switch off may be a five-minute fix; a medium on the main web app may matter more. Explain your priority order in the report (Module 13).

## Phase 4 — Detection check

Now switch to the blue-team view (Module 15). Your scans and sign-in attempts happened at known times — did anything record them?

1. On the target, check the authentication log for your test sign-ins:

```bash
sudo journalctl --since "today" --no-pager | grep -i "ssh" | tail -n 20
```

2. Check the web server's access log (for Juice Shop, the container's output) for your browsing during the web review.
3. For each phase, record: **seen** (a log shows it), **partly seen**, or **not seen**. Add the ATT&CK technique (for example, T1046 Network Service Discovery for your port scan).

A "not seen" entry is a finding in its own right: *the organisation could not detect this activity*. Real reports increasingly include this section, because it tells the blue team where to improve.

## Phase 5 — The report

Use Module 13's structure exactly:

1. **Executive summary** — half a page, no jargon: what you tested, the overall risk, the three most important actions.
2. **Scope and method** — from your Phase 1 document; dates, targets, phases, tools, and what was *not* tested.
3. **Findings summary table** — ID, title, severity (with CVSS v4.0 score), status.
4. **Detailed findings** — each with the same fields: description, affected system, evidence, impact, CVSS vector and score, recommendation, references.
5. **Detection results** — your Phase 4 table.
6. **Appendices** — scan files, tool versions.

**Evidence rules (Module 13):** screenshots crop to what proves the point; no real passwords in the report — write "a weak password was accepted" instead; keep the report only where your scope says.

## Phase 6 — Fix and retest

Pick at least three findings and fix them on the target — for example, disable an unneeded service, remove a world-writable permission, and change a default password. Then repeat the exact check that found each one, save the output (for example `03-retest.txt`), and change the finding's status to **Fixed — retested on <date>** with the evidence. A finding is closed by proof, not by a promise.

## Assessing your own capstone

Use this rubric before you call it finished, or ask a mentor to use it.

| Criterion | Weak | Strong |
|---|---|---|
| Scope | Missing or vague | Named addresses, stop rule, evidence handling |
| Coverage | One tool's output pasted in | Every phase done, including "checked, nothing found" |
| Findings | Tool names and severities only | Evidence, impact in business terms, specific fix |
| Scoring | Severity words only | CVSS v4.0 vector and score for each finding, plus a priority order |
| Detection | Not mentioned | Seen / not seen for each phase, with ATT&CK IDs |
| Retest | Not done | Three fixes retested, with evidence |
| Writing | Jargon, no summary | A manager can read page one; an engineer can act on page three |

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| A full port scan from one internal address | An authorised assessment — or an attacker exploring after getting in | Keep a calendar of approved tests; alert on scans from unexpected sources |
| Services running that nobody can explain | Forgotten software, a growing attack surface | Asset inventory; switch off what isn't needed |
| Old service versions with known CVEs | Easy routes in | Patch management, prioritising KEV entries |
| An assessment's activity that no log recorded | A detection gap | Add the log source or rule; re-run the check to prove it's now seen |
| Findings that return in the next assessment | Fixes that weren't applied everywhere, or were undone | Retest before closing; fix the process, not just the host |

## Checklist

- ☐ I wrote a scope and rules-of-engagement document before starting, with a stop rule.
- ☐ All my scans stayed inside 10.10.10.0/24 (or the platform's assigned target).
- ☐ I recorded what I checked, including the areas where I found nothing.
- ☐ Every finding has evidence, impact, a CVSS v4.0 vector and score, and a specific fix.
- ☐ I recorded which of my activities the logs saw, with ATT&CK technique IDs.
- ☐ I fixed and retested at least three findings, with evidence.
- ☐ My report follows the Module 13 structure and contains no real passwords or personal data.

## Sources

- NIST SP 800-115, *Technical Guide to Information Security Testing and Assessment* (planning, execution and post-testing activities): https://csrc.nist.gov/pubs/sp/800/115/final
- FIRST — CVSS v4.0 Specification Document and calculator: https://www.first.org/cvss/v4-0/
- CISA — Known Exploited Vulnerabilities Catalog: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- NIST — National Vulnerability Database: https://nvd.nist.gov/
- OWASP Top 10:2025: https://top10.owasp.org/2025/
- MITRE ATT&CK — T1046 Network Service Discovery: https://attack.mitre.org/techniques/T1046/
- Nmap reference guide (options used above): https://nmap.org/book/man.html
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Penetration Testing — Overview](/academies/security/pen-testing/overview) and [Penetration Testing — Real-World Scenarios](/academies/security/pen-testing/real-world-scenarios).
- Next module: **Module 17 — Security Careers**.

Only test systems you own or have written permission to test.
