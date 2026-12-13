# Module 13 — Reporting: Turning Findings into Fixes

> The client never sees your scans. They see your report. A brilliant test with a confusing report changes nothing; a clear report gets flaws fixed. The report is the product.

## Goal

By the end of this module you can:

- explain who reads a security report and what each reader needs;
- lay out a professional report: executive summary, scope, methodology, findings and appendices;
- write a finding that a busy engineer can fix without asking you a single question;
- handle evidence safely: redact secrets, label screenshots, protect the report itself;
- explain retesting, and the difference between severity and priority in a report;
- write your own report from your Level 2 lab work.

**Before you start:** Module 4 (scope and rules of engagement), Module 8 (CVSS v4.0, KEV and prioritisation) and your lab notes from Modules 6–12. The [Penetration Testing — Notes](/academies/security/pen-testing/notes) page has a short report-structure summary.

## Who reads the report

:::simple
A report has several readers who need different things. Write each section for its reader: a business summary for leaders, exact detail for engineers, and evidence for anyone who has to check your work.
:::

**Analogy.** A doctor's report after a full health check. The patient gets a plain summary: "two things need attention, one is urgent." The specialist gets the test values and scan images. A good report serves both without making either read the other's section.

| Reader | What they need | Where they find it |
|---|---|---|
| Leadership | How exposed are we? What matters most? What should we decide? | Executive summary (one page) |
| Engineers and system owners | Exactly what is wrong, where, how to confirm it and how to fix it | Detailed findings |
| Security and audit teams | What was tested, how, and when — and what wasn't | Scope, methodology, limitations |
| Whoever retests | Steps to confirm each fix | Evidence and retest notes in each finding |

## The report's structure

| Section | Contents |
|---|---|
| **Document control** | Title, client, version, date, author, reviewer, distribution list, and a confidentiality marking |
| **Executive summary** | Overall picture in plain words, key risks, counts by severity, top recommendations. No jargon, no tool names |
| **Scope and rules of engagement** | Exactly which systems, addresses and dates were authorised (Module 4); what was out of scope; any limits |
| **Methodology** | Approach and phases (recon, scanning, vulnerability assessment, verification), and the standards followed |
| **Findings summary** | One table: ID, title, severity, CVSS, affected asset, status |
| **Detailed findings** | One section per finding — the template is below |
| **Positive observations** | What was done well. Honest credit builds trust and shows what to keep |
| **Appendices** | Tool list and versions, full scan outputs (with secrets removed), glossary |

NIST's **SP 800-115**, *Technical Guide to Information Security Testing and Assessment* (September 2008), is an older but still-published US government guide to planning, running and reporting security tests. It is a useful reference for methodology sections.

### One finding, every time the same way

| Field | What to write |
|---|---|
| **ID and title** | A short, specific title: "Default administrator password on web admin panel", not "Weak security" |
| **Severity and CVSS** | Severity rating, CVSS v4.0 score **and the full vector**, labelled CVSS-B (Module 8) |
| **Affected assets** | Exact hosts, addresses, URLs and ports |
| **Description** | What the problem is, in two or three sentences |
| **Evidence** | What you observed, when, with screenshots or output — **secrets redacted** |
| **Impact** | What could happen to *this* business, not in general |
| **Remediation** | Specific steps, the owner if known, and a short-term workaround if the full fix takes time |
| **References** | CVE, CWE, vendor advisory, OWASP category |
| **Retest** | How to confirm the fix; status (open, fixed, accepted risk) |

```flow
{
  "title": "From test to fix: the report lifecycle",
  "layout": "flow",
  "steps": [
    { "label": "Notes and evidence", "sublabel": "During testing", "detail": "Timestamped notes, screenshots, outputs", "color": "slate" },
    { "label": "Draft", "sublabel": "Findings written", "detail": "Severity, vector, evidence, fix", "color": "blue" },
    { "label": "Peer review", "sublabel": "Quality check", "detail": "Accuracy, clarity, nothing secret left in", "color": "purple" },
    { "label": "Secure delivery", "sublabel": "Encrypted", "detail": "Only to the agreed people", "color": "amber" },
    { "label": "Fix and retest", "sublabel": "Close the loop", "detail": "Retest proves each fix; report updated", "color": "green" }
  ]
}
```

## Annotated example: a weak finding and a strong one

**Weak:**

> *SMB issue. The SMB service is insecure and should be fixed. Severity: Medium.*

- What exactly is wrong? On which host? How do we know? Fixed how? Medium by what measure? The engineer has to come back with questions — or guesses.

**Strong:**

> **EXT-03 — File share list visible without signing in**
> **Severity:** Medium — CVSS-B 5.3, `CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N`
> **Affected:** 10.10.10.5 (lab.example), TCP 445
> **Description:** The file server lists its shares to anyone on the internal network without signing in. Share names reveal internal structure (for example, a share named *hr-archive*).
> **Evidence:** On 12 December 2026 at 14:32, a share listing requested without credentials returned five share names (screenshot E-03). No share contents were opened.
> **Impact:** Anyone on the office network, including a visitor on a wired port, learns where sensitive data is stored and which shares to target first.
> **Remediation:** Require authentication for share listing; remove guest access; rename or restrict the *hr-archive* share. Owner: IT operations.
> **References:** CWE-497 (Exposure of Sensitive System Information to an Unauthorized Control Sphere).
> **Retest:** Repeat the unauthenticated listing; expect an access-denied response.

- The **title** says what, not just where.
- **Severity, score and vector** together — anyone can check the scoring in FIRST's calculator.
- **Evidence** has a date and time, and says what was *not* done ("no share contents were opened") — that shows you stayed in scope.
- **Impact** is about this business. **Remediation** is specific and has an owner.

## Sample report — Example Traders Ltd (fictional)

*Example Traders Ltd is a fictional company. Every host, name and result below is invented for training; `lab.example` is a reserved name that can never belong to a real organisation (RFC 2606). CVSS v4.0 scores were calculated with FIRST's official open-source calculator code.*

**Document control.** *Internal Network Security Assessment — Example Traders Ltd.* Version 1.0, 14 December 2026. Author: (your name). Reviewer: (a peer). Distribution: Example Traders IT Manager and Finance Director only. **Confidential.**

**Executive summary.** Between 8 and 12 December 2026, we assessed one internal server (10.10.10.5, `lab.example`) under written authorisation. We found **one critical** and **one high-severity** weakness that together would let an attacker on the office network take full control of the server. The most urgent fix is to change a default administrator password, which takes minutes. We also found two medium-severity issues and two lower-risk observations. The server's firewall rules and up-to-date anti-malware definitions were good practice. **Top recommendations:** change all default passwords this week; review administrator rights on the server; turn on alerting for failed logins.

**Scope.** In scope: 10.10.10.5 only, all TCP and UDP ports, 8–12 December 2026, 09:00–18:00. Out of scope: all other systems, denial-of-service testing, social engineering, and any use of discovered credentials beyond confirming they work on the in-scope web panel. Authorisation: signed letter from the IT Manager, dated 1 December 2026.

**Methodology.** Passive recon of public information; network scanning and service enumeration of the in-scope host; vulnerability assessment against vendor advisories, the NVD and CISA's KEV catalog; manual verification of each finding. Scored with CVSS v4.0 (base metrics). Approach informed by NIST SP 800-115.

**Findings summary.**

| ID | Title | Severity | CVSS-B 4.0 | Affected | Status |
|---|---|---|---|---|---|
| EXT-01 | Default administrator password on web admin panel | Critical | 9.3 | http://lab.example/admin | Open |
| EXT-02 | Local user can run a text editor as root through sudo | High | 8.5 | 10.10.10.5 | Open |
| EXT-04 | No limit on failed logins at the web login page | Medium | 6.3 | http://lab.example/login | Open |
| EXT-03 | File share list visible without signing in | Medium | 5.3 | 10.10.10.5, TCP 445 | Open |
| EXT-05 | Missing HSTS and Content-Security-Policy headers | Informational | Not scored | http://lab.example | Open |
| EXT-06 | Failed logins logged but never alerted on | Informational | Not scored | 10.10.10.5 | Open |

**EXT-01 — Default administrator password on web admin panel.**
**Severity:** Critical — CVSS-B 9.3, `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`.
**Affected:** http://lab.example/admin.
**Description:** The admin panel accepts the vendor's published default username and password.
**Evidence:** On 10 December 2026 at 11:05, a single sign-in with the vendor's documented default credentials succeeded (screenshot E-01, password redacted). We signed out immediately and made no changes, as agreed in the rules of engagement.
**Impact:** Anyone who can reach the panel can change the application's settings and data, and create new administrator accounts.
**Remediation:** Change the password now to a long, unique one stored in the company password manager; restrict the panel to the IT subnet; add MFA if the product supports it. Check every other device and application for default passwords.
**References:** CWE-1392 (Use of Default Credentials); OWASP Top 10:2025 A07 Authentication Failures.
**Retest:** A sign-in with the default credentials must fail.

**EXT-02 — Local user can run a text editor as root through sudo.**
**Severity:** High — CVSS-B 8.5, `CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N`.
**Affected:** 10.10.10.5, sudo rule for the account *webops*.
**Description:** A sudo rule allows the *webops* account to run a text editor as root. Text editors can open and change any file and start other programs, so this rule gives the account full root rights.
**Evidence:** The output of `sudo -l` for *webops* on 10 December 2026 at 15:20 (screenshot E-02). The rule was observed only; it was not used.
**Impact:** Anyone who takes over the *webops* account — for example, through EXT-01 or a guessed password — becomes root on the server.
**Remediation:** Replace the rule with the narrow commands *webops* actually needs (for example, restarting the web service). Review all sudo rules on the server (Module 11).
**References:** CWE-266 (Incorrect Privilege Assignment).
**Retest:** `sudo -l` for *webops* lists only narrow, specific commands.

*(EXT-03 is the strong example above. EXT-04 to EXT-06 would follow the same template.)*

**Positive observations.** The host firewall blocked every port not needed for the server's role. Anti-malware definitions were current. System logs were kept for 90 days.

## Handling evidence and the report safely

- **Redact secrets.** Never put a working password, session token or private key in a report or screenshot. Show enough to prove the point (`P@********`), and say it was redacted.
- **Timestamp everything.** Notes and screenshots with times and dates show what happened when, and that it was inside the agreed testing window.
- **Collect the minimum.** If you could read customer data, prove it with one record's field names, not a download of the table.
- **Protect the report.** It is a map of the client's weaknesses. Encrypt it (Module 3), share the password through a different channel, deliver it only to the distribution list, and follow the agreed retention period for your copy.
- **Escalate urgent findings at once.** If you find something critical that is easy to use, or signs that someone else has already broken in, tell the client's named contact immediately, as the rules of engagement say — don't wait for the final report.

## Severity, priority and retesting

- **Severity** comes from CVSS and describes the flaw. **Priority** is the client's decision about fix order, using severity plus KEV status, exposure and the value of the asset (Module 8). Your report gives severity and a recommended order; the client decides.
- **Informational** findings aren't scored: they're good practice, not vulnerabilities.
- **Retesting** checks each fix and updates the report's status column. A finding is closed only with evidence.

:::tip Try it (2 minutes)
Rewrite this weak title so a busy engineer knows exactly what's wrong: *"Web server problem."* (One answer: "Web server shows full error messages with file paths to visitors.")
:::

## Lab: write your own report

**Where:** your own notes and outputs from the Level 2 labs (Modules 6–12). Nothing new is tested.

1. Copy the section headings and the finding template above into a document.
2. Pick **four findings** from your own lab work — for example, Telnet enabled (Module 8), a missing security header in Juice Shop (Module 9), your planted writable script (Module 11) and a password-policy gap (Module 10).
3. For each, write every field. Score each one in FIRST's CVSS v4.0 calculator and record the vector beside the score.
4. Write a one-page executive summary *last*, for a reader who knows nothing about security.
5. Add scope (your lab addresses and dates), methodology and one positive observation.
6. **Redaction check:** search your report for passwords, tokens and keys, and remove them.
7. **Peer review:** swap reports with a study partner (or read yours a day later) using this test: *could an engineer fix every finding without asking me a question?*
8. Export to PDF and encrypt it. This report is your first portfolio piece — interviewers for VAPT roles often ask to see a sample report.

## Detect and fix (in reports themselves)

| What a reviewer sees | What it might mean | How to fix it |
|---|---|---|
| Vague titles such as "Weak security" | The reader can't tell what's wrong | Name the flaw and the place |
| Scores without a version or vector | Nobody can check or compare them | Always "CVSS-B 4.0" plus the full vector |
| Pages of raw scanner output as "findings" | Unverified results, false positives included | Verify each finding by hand; raw output goes in the appendix |
| A password or token visible in a screenshot | The report itself is now a security risk | Redact, re-issue the report, and have the client change that secret |
| "Patch the system" as the only remediation | The engineer doesn't know what to do | Exact version, setting or step, plus an owner |
| An executive summary full of jargon | Leaders can't decide anything | Plain language, business impact, top three actions |
| No evidence of when testing happened | Out-of-scope activity can't be ruled out | Timestamps on all notes and evidence |
| The report sent by ordinary email, unencrypted | Weakness map exposed | Encrypt; password by a different channel; agreed recipients only |

## Checklist

- ☐ I can name the report's readers and what each needs.
- ☐ I can list the report sections in order and what goes in each.
- ☐ I can write a finding with every field, including the CVSS v4.0 vector.
- ☐ I can explain severity vs priority, and why informational findings aren't scored.
- ☐ I can explain redaction, timestamps, minimum collection and secure delivery.
- ☐ I know when to escalate a finding immediately instead of waiting for the report.
- ☐ I wrote, redacted, reviewed and encrypted my own four-finding report.

## Sources

- NIST SP 800-115, Technical Guide to Information Security Testing and Assessment (September 2008): https://csrc.nist.gov/pubs/sp/800/115/final
- FIRST — CVSS v4.0 specification and calculator: https://www.first.org/cvss/v4-0/specification-document
- FIRST — official CVSS v4.0 calculator source code (used for the sample report's scores, commit c5b0d40): https://github.com/FIRSTdotorg/cvss-v4-calculator
- MITRE CWE — CWE-497, Exposure of Sensitive System Information to an Unauthorized Control Sphere: https://cwe.mitre.org/data/definitions/497.html
- MITRE CWE — CWE-266, Incorrect Privilege Assignment: https://cwe.mitre.org/data/definitions/266.html
- MITRE CWE — CWE-1392, Use of Default Credentials: https://cwe.mitre.org/data/definitions/1392.html
- (All three are marked "Allowed" for vulnerability mapping by MITRE.)
- RFC 2606 — Reserved Top Level DNS Names: https://www.rfc-editor.org/rfc/rfc2606
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Penetration Testing — Notes](/academies/security/pen-testing/notes) (report structure).
- You've finished Level 2. **Level 3 (job-ready skills)** follows.

Only test systems you own or have written permission to test.
