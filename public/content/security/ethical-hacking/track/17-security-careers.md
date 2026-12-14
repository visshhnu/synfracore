# Module 17 — Security Careers: Roles, Skills and Your First Job

> You've now covered what an entry-level security professional is expected to understand. This module turns it into a plan: which role fits you, what each one does all day, how to show your skills, and how to prepare for interviews — without shortcuts that can end a career before it starts.

## Goal

By the end of this module you can:

- describe four common entry routes — SOC analyst (L1), VAPT analyst, penetration tester and cloud security engineer — and what each does day to day;
- match each role to the modules in this track that prepare you for it;
- choose certifications by what a role asks for, using official sources for facts;
- build a portfolio from your own lab work;
- prepare for technical and scenario interviews;
- keep your career safe: the legal and ethical lines that employers check.

**Before you start:** Modules 1–16, especially your Module 16 capstone report, which is the centrepiece of your portfolio.

## The map of security work

:::simple
Security jobs split roughly into **defend** (watch, detect, respond), **test** (find weaknesses with permission), **build** (design and engineer secure systems) and **govern** (policies, risk, compliance). Most people start in one and move between them over a career.
:::

**Analogy.** A hospital. Some staff work in A&E, responding to whatever comes through the door (the SOC). Some run screening programmes to find problems before they become emergencies (testers). Some design safer wards and equipment (security engineers). Some write the rules everyone follows and check they're met (governance and compliance). All of them need the same basic medical knowledge — that's what Levels 1 and 2 of this track gave you.

```flow
{
  "title": "Common entry routes and where they lead",
  "layout": "flow",
  "steps": [
    { "label": "SOC Analyst (L1)", "sublabel": "Defend", "detail": "Triage alerts, escalate, document — leads to L2/L3, incident response, threat hunting", "color": "blue" },
    { "label": "VAPT Analyst", "sublabel": "Test (structured)", "detail": "Vulnerability assessments and guided tests, often for audits — leads to pen testing", "color": "amber" },
    { "label": "Penetration Tester", "sublabel": "Test (in depth)", "detail": "Scoped tests of networks, web apps, AD — leads to red teaming, consulting", "color": "red" },
    { "label": "Cloud Security Engineer", "sublabel": "Build", "detail": "Secure cloud accounts, IAM, logging — leads to security architecture", "color": "green" }
  ]
}
```

## Four roles, up close

Job titles vary between employers: the same work may be called "security analyst", "information security associate" or "cyber defence analyst". Read the duties in the job advert, not just the title.

### SOC Analyst (L1)

- **What you do:** watch the SIEM's alert queue, decide which alerts are real, collect evidence, escalate to L2, and write clear tickets. Often shift work, because attacks don't keep office hours.
- **Track modules that prepare you:** 1–3 (networks, operating systems, fundamentals), 10–12 (the logs behind authentication, privilege and AD), 14 (cloud audit logs) and especially 15 (SIEM, triage, ATT&CK).
- **Skills employers test:** reading Windows event IDs and Linux logs, explaining a true vs false positive, basic network traffic reading, calm and clear written communication.

### VAPT Analyst

**VAPT** means vulnerability assessment and penetration testing. In India the term is common in job adverts, especially at audit firms and IT services companies that test clients' systems for compliance.

- **What you do:** run vulnerability scans in scope, verify results by hand to remove false positives, score them, and write reports. Often follow a checklist or methodology set by a senior tester.
- **Track modules:** 4 (law and scope — essential here), 6–9 (recon, scanning, CVSS, OWASP Top 10) and 13 (reporting).
- **Skills employers test:** explaining a scan result and whether it's real, CVSS scoring, OWASP Top 10 categories, report writing.

### Penetration Tester

- **What you do:** plan and run scoped tests of networks, web applications, Active Directory or cloud environments; think like an attacker within the rules; explain risk to both engineers and managers.
- **Track modules:** all of Levels 1–2, plus 14 and 16. Your capstone is direct evidence.
- **Skills employers test:** methodology (can you explain the phases?), depth in at least one area such as web or AD, and reporting. Many employers ask for a practical certification or a sample report.

### Cloud Security Engineer

- **What you do:** design and review cloud accounts' identity and access, logging, network rules and data protection; automate security checks; work with developers and DevOps teams.
- **Track modules:** 3, 10, 11 and 14, plus 15 for logging. Most employers also expect hands-on knowledge of at least one cloud provider and some scripting.
- **Skills employers test:** the shared responsibility model, reading and fixing IAM policies, logging and alerting design, infrastructure as code basics.

## Choosing certifications

Certifications help you get past CV filters and give a study structure, but they're not the job. Choose by the role:

| Role | Certifications often named in adverts |
|---|---|
| SOC Analyst | CompTIA Security+, CompTIA CySA+ |
| VAPT Analyst | CEH, eJPT, CompTIA PenTest+ |
| Penetration Tester | OSCP / OSCP+, PNPT, HTB CPTS, CompTIA PenTest+ |
| Cloud Security Engineer | A cloud provider's own security certification, plus Security+ |

**Facts change — always check the official site.** Exam formats, versions and prices change often. The [Ethical Hacking — Certification](/academies/security/ethical-hacking/certification) page lists formats and prices taken only from each provider's own site, with the date they were checked. Never trust a price or format from a forum post or an old blog.

**Advert patterns vary by city and by year.** Before choosing, read 20 current job adverts for the role you want, in the cities you'd work in, and count which certifications they actually name.

## Pay

Salaries vary; check current job listings. Pay depends on the role, the city, the employer, the size of the company and your experience, and published surveys quickly go out of date. This track doesn't quote figures that can't be checked against a current, dated source. Look at several recent job listings and at least one salary survey that states its date and method before you decide what to expect.

## Your portfolio

A portfolio shows what you can do; a certificate only says you passed an exam. Build it from your own lab work in this track.

| Portfolio item | From module | What it proves |
|---|---|---|
| Your lab build write-up, with the network diagram and isolation test | 5 | You can build a safe environment |
| Your capstone report (sanitised) | 16 | The whole job: scope, testing, scoring, reporting, retest |
| A detection rule card with test evidence | 15 | You think like a defender too |
| A cloud account review with CloudTrail evidence | 14 | Cloud IAM and logging |
| A short blog post explaining one concept in plain English | Any | Communication — often the deciding factor |

**Rules for publishing:** only your own lab or authorised-platform work; no walkthroughs or answers for a platform's machines unless the platform's rules allow it; no client or employer data, ever; no real passwords, even from your lab.

The [Ethical Hacking — Projects](/academies/security/ethical-hacking/projects) page has more ideas.

## Annotated example: answering a scenario question

Interviewers often ask scenario questions. Here is one, with a strong answer broken down.

**Question:** *"An alert says one account had 40 failed logons in two minutes, then a successful one. What do you do?"*

> "First I'd check whether it's expected — is there a change ticket, or a known scanner or a service with a stale password? Then I'd look at the source address and the time: is it a normal location for that user? The success after failures is the key point, so I'd treat it as a possible compromised account: check what the account did after logging on, and follow the playbook, which usually means disabling the account or forcing a password reset and confirming MFA. I'd document each step in the ticket and escalate to L2 with the evidence. Afterwards I'd ask whether the account should have been locked out sooner."

- **Checks for false positives first** — shows judgement, not panic.
- **Spots the important part** (success after failures) — Modules 10 and 15.
- **Investigates before acting, then contains** — the SOC process.
- **Follows the playbook and escalates** — L1 doesn't act alone on big decisions.
- **Documents and improves** — what separates a good analyst from an alert-closer.

Practise with the [Security Engineer interview questions](/interview/security-engineer), and say your answers aloud.

## Lab: your career plan

**Where:** a document on your own computer. No systems involved.

1. **Pick a target role** from the four above. Write one sentence on why.
2. **Read 20 current job adverts** for that role in your chosen cities. Make a table: required skills, named certifications, years of experience asked for.
3. **Gap analysis.** For each skill that appears in at least five adverts, mark it: *have it (with evidence)*, *partly*, or *missing*. Link each "have it" to a portfolio item.
4. **Plan 90 days.** Pick the three biggest gaps and plan how to close each one, with a module, a lab or a certification step.
5. **Mock interview.** Answer five questions from the interview bank aloud, recording yourself. Listen back: did you explain the *why*, not just the *what*?
6. **Publish safely.** Put your capstone report (sanitised) and one write-up into a portfolio — a personal site or a code-hosting profile — following the publishing rules above.

## Detect and fix — career risks

The same "spot it early, fix it" thinking applies to your own career.

| Warning sign | What it might mean | How to fix it |
|---|---|---|
| A course or "internship" that asks you to test a real website without written permission | You'd be breaking the law (Module 4), not learning | Walk away; practise only in your lab or on authorised platforms |
| Someone offering exam "dumps" or leaked questions | Cheating; can lead to certification revocation, and you learn nothing | Study from official objectives and your own lab work |
| A portfolio full of copied write-ups | Interviewers ask follow-up questions and spot it fast | Publish only your own work, explained in your own words |
| Applying for every security job with the same CV | Few interviews | Tailor your CV to the role; the [Resume Builder](/resume-builder) can check it against a job description |
| Only theory, no hands-on evidence | "Can you show me?" has no answer | Lab work and the capstone report |
| Only tools, no fundamentals | You can run a scanner but can't explain the result | Revisit Levels 1–2; explain concepts aloud |

## Checklist

- ☐ I can describe what a SOC L1 analyst, a VAPT analyst, a penetration tester and a cloud security engineer do day to day.
- ☐ I know which track modules prepare me for my chosen role.
- ☐ I check certification facts only on official sites, or on the certification page that cites them.
- ☐ I read at least 20 current job adverts and wrote a gap analysis.
- ☐ My portfolio contains my own lab work only, with no client data and no real passwords.
- ☐ I practised scenario answers aloud and can explain the *why*.
- ☐ I know the legal and ethical lines, and I'll walk away from anything that crosses them.

## Sources

- Track modules 1–16 (role preparation map).
- Certification facts: the [Ethical Hacking — Certification](/academies/security/ethical-hacking/certification) page, which cites each provider's official site with the date checked.
- Security Engineer roadmap: [/roadmaps/security-engineer](/roadmaps/security-engineer).
- Interview practice: [/interview/security-engineer](/interview/security-engineer).
- No salary figures are given: none could be checked against a current, dated official source on 14 December 2026.

## Where to go next

- The [Security Engineer roadmap](/roadmaps/security-engineer) for the wider path after your first role.
- The [Cloud Security](/academies/security/cloud-security/overview) and [SOC](/academies/security/soc/overview) topics for depth in your chosen direction.
- Practice: the Cybersecurity Level 3 practice set.

Only test systems you own or have written permission to test.
