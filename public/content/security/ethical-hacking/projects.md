# Ethical Hacking — Portfolio Projects

Five portfolio projects that use **only your own lab**: the isolated, host-only lab from the [Cybersecurity & Ethical Hacking track](/roadmaps/cybersecurity-ethical-hacking) (Module 5). Your learner VM is at 10.10.10.10 and your target VM at 10.10.10.5, also called `lab.example`. Each project produces something an employer can read, and something you can explain step by step in an interview.

:::simple
A portfolio project proves you can do the work, not just that you passed a test. The best ones are small, honest and clearly written: what you set out to do, what you did, what you found, and what you would fix.
:::

**Rules for every project:**

- Work only on systems you own, inside your isolated lab. Never point a tool at your home router, your employer's network or any internet host.
- Publish write-ups, not attack recipes: explain what you checked, what you found and how to fix it.
- Never publish real passwords, personal data or anything from an employer or client — even from your own lab, write "a weak password was accepted" rather than the password.

---

## Project 1: Home Lab Build Write-up

**Level:** Beginner | **Builds on:** track Module 5

**Goal:** design, build and document an isolated security lab, and prove that it is isolated.

### Steps

1. Draw your lab network: host computer (10.10.10.1), learner VM (10.10.10.10), target VM (10.10.10.5) on a host-only network with no route to your home network or the internet.
2. Build it with your hypervisor's host-only network setting, and set the static addresses.
3. Add `lab.example` to the learner VM's hosts file, pointing at 10.10.10.5.
4. Run the isolation test from Module 5: the lab target answers; your home router and an internet address do not.
5. Take a clean snapshot of each VM, and write down how you restore one.
6. Write a short "lab rules" section: what you may do in the lab, and what never leaves it.

### What to show in your portfolio

- The network diagram, with the addresses.
- A table of the isolation test: each check, what you expected, what happened.
- Your snapshot and restore procedure, and your lab rules.

### Skills proven

Virtualisation and networking basics, safe-by-design thinking, and clear technical documentation.

---

## Project 2: Scan-and-Report of Your Lab VM

**Level:** Beginner–Intermediate | **Builds on:** Modules 4, 7, 8 and 13

**Goal:** run a scoped discovery and service scan of your own target VM, and turn the output into a short, professional report.

### Steps

1. Write a one-page scope: target 10.10.10.5 only, what is allowed (discovery and version detection), dates, and a stop rule if traffic leaves the lab.
2. From the learner VM, discover the lab hosts and list the target's services, saving the output:

```bash
nmap -sn 10.10.10.0/24 -oN hosts.txt
nmap -sV 10.10.10.5 -oN services.txt
```

3. For each open port, record the service, its version and whether it needs to be exposed at all.
4. Look up each version in the NVD and CISA's KEV catalog. Note any CVEs and whether a fix exists.
5. Write a two-page report using the track's Module 13 structure: summary, scope, findings table and recommendations.
6. Fix one finding on the target (for example, switch off an unneeded service), repeat the scan, and record the result.

### What to show in your portfolio

- Your scope page.
- The findings table: port, service, version, risk, recommendation.
- Before-and-after evidence for the finding you fixed.

### Skills proven

Scoping, network scanning in a lab, vulnerability research, and report writing.

---

## Project 3: Password Policy Review

**Level:** Intermediate | **Builds on:** Module 10

**Goal:** review the password and sign-in settings of your own lab systems against NIST SP 800-63B-4, and recommend changes.

### Steps

1. List where passwords are used in your lab: Linux sign-in on each VM, SSH, any web app you run (such as OWASP Juice Shop), and a Windows lab VM if you built one.
2. For each, record the current rules: minimum length, any composition rules, forced expiry, lockout or rate limiting, and whether multi-factor authentication is possible.
3. Compare each setting with NIST SP 800-63B-4's rules, as summarised in Module 10: a long minimum length, no composition rules, no forced periodic changes without evidence of compromise, and a blocklist of common passwords.
4. Check how passwords are stored on your Linux VM (Module 10 shows how to read the hash type) and compare with the OWASP Password Storage Cheat Sheet.
5. Write recommendations, each with the reason and the source.
6. Apply one change on a lab VM and record the before and after.

### What to show in your portfolio

- A comparison table: system, current setting, recommended setting, source.
- A one-paragraph summary a manager could act on.

### Skills proven

Reading standards, configuration review, authentication knowledge, and explaining trade-offs.

---

## Project 4: Log-Detection Exercise

**Level:** Intermediate | **Builds on:** Modules 10, 11 and 15

**Goal:** generate known events on your own VM, find them in the logs, write a detection rule, and tune it.

### Steps

1. On your learner VM, create a test user and make several deliberately wrong sign-in attempts against your own machine (127.0.0.1), followed by one correct one — as in Module 15's lab.
2. Find each failure and the success in the SSH service journal, and note the time, the account and the source address.
3. Add the test user to a group with `sudo`, run one command, and find that change and the `sudo` use in the journal.
4. Write two rule cards in Module 15's format — one for repeated failures followed by a success, one for a new member of an admin group — each with an ATT&CK technique ID, a threshold, triage questions and a response.
5. Test each rule against your events. Then consider ordinary activity, such as mistyping your own password, and tune the thresholds.
6. Remove the test user.

### What to show in your portfolio

- Your two rule cards.
- Sanitised log excerpts showing the events each rule matches.
- A short note on how and why you tuned each threshold.

### Skills proven

Log analysis, detection engineering, MITRE ATT&CK mapping, and SOC thinking.

---

## Project 5: CVSS-Prioritised Findings Table

**Level:** Intermediate–Advanced | **Builds on:** Modules 8, 13 and 16

**Goal:** turn a set of lab findings into a prioritised remediation plan, with CVSS v4.0 scores and a justified order.

### Steps

1. Collect at least five findings from your own lab work — for example from Projects 2 and 3, or Module 11's configuration audit.
2. Score each with the CVSS v4.0 calculator on FIRST's website. Record the full vector string, not just the number, and write one line explaining each metric you chose.
3. Check each related CVE against CISA's KEV catalog.
4. Decide a fix order. Explain where your priority differs from the CVSS order — for example, a quick fix on an exposed service before a harder fix with a higher score.
5. Retest at least two findings after fixing them, and update their status with the evidence.

### What to show in your portfolio

- The findings table: ID, title, CVSS v4.0 vector and score, KEV status, priority, fix, status.
- A half-page explanation of your prioritisation.

### Skills proven

Risk scoring, prioritisation, remediation planning, and verification.

---

## Tips for strong projects

- **Small and honest beats big and vague.** One well-documented lab project is worth more than a list of tool names.
- **Show your reasoning.** Interviewers ask "why did you do it that way?" Write your reasons down as you go.
- **Keep it reproducible.** Someone else should be able to follow your write-up in their own lab.
- **Link the track.** Each project maps to modules of the [Cybersecurity & Ethical Hacking track](/roadmaps/cybersecurity-ethical-hacking), so an interviewer can see where each skill came from.

## Portfolio checklist

- [ ] Every project used only my own isolated lab.
- [ ] Each write-up has a goal, scope, steps, results and fixes.
- [ ] No real passwords, personal data or employer or client information anywhere.
- [ ] At least one before-and-after retest is included.
- [ ] Each project lists the skills it proves.

## Sources

- NIST SP 800-63B-4: https://csrc.nist.gov/pubs/sp/800/63/b/4/final
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- FIRST — CVSS v4.0: https://www.first.org/cvss/v4-0/
- CISA — Known Exploited Vulnerabilities Catalog: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- NIST — National Vulnerability Database: https://nvd.nist.gov/
- MITRE ATT&CK: https://attack.mitre.org/

Only test systems you own or have written permission to test.
