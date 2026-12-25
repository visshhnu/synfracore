# CC TASK — PREP13: SOC Analyst & Blue Team Interview Prep workbook

Branch `feat/prep13-soc-analyst` from main (`5433551` or newer). Follow `docs/PREP-WORKBOOK-METHOD.md` and the PREP9–PREP12 pattern, including the run-record rule (no "Run by the SynfraCore team" label without a stored run record; definitions are never run-verified). The owner deploys; STOP for tech-lead review before merge.

Why (owner-approved market review): IT/information-security hiring +32% YoY (Naukri JobSpeak, Aug 2026), about 39,000 open security roles in India, DPDP Act enforcement in 2026, Gulf demand for security engineers.

## Hard safety rules (defensive only)
- Blue team only: detect, triage, investigate, contain, report. No attack tooling, exploit steps, payloads, phishing kits, credential-dumping commands or "how to bypass" content. When naming an attack, describe what it looks like in logs and how to respond, never how to perform it.
- `check:security-safety` must cover every new file and pass; extend it if needed.
- Synthetic data only: IPs from 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32; domains example.com / example.net; fictional users of the fictional SynfraCore company. No real malware samples or live IOCs; hashes only of harmless files the lab creates.
- Legal/regulatory items are information, not legal advice; say so.

## Source and facts
- Source = SynfraCore's own content: `public/content/security/**` (soc, siem, incident-response, cloud-security, network-security, security-fundamentals, ai-security, devsecops), `lib/data/tracks/cybersecurity.ts`, and `public/content/devops/{splunk,elk-stack,loki,incident}`. Link instead of repeating. Rewrite, never copy.
- Check every changeable fact against official sources with the date read: MITRE ATT&CK (IDs/names), NIST SP 800-61 (current revision), Microsoft Learn (Sentinel/Defender, KQL, SC-200), Splunk docs (SPL), Elastic docs (ES|QL/KQL), Sigma docs, cert pages (CompTIA Security+ and CySA+, ISC2 CC, Microsoft SC-200, Splunk certs: current codes and retirement dates), India: CERT-In directions (reporting time limit) and the DPDP Act and Rules (MeitY / e-Gazette); Gulf: UAE (TDRA / UAE IA standards), Saudi NCA (ECC), only what the official pages say. Unchecked = "needs verification". No salary or job-market numbers unless the source is named and dated.

## Sections (about 180 items + 40-Q mock, about 22 h, Beginner → Intermediate)
1. One-hour plan + doubts (SOC L1/L2/L3, certs vs real work, shifts, what interviews test): 1 + 8
2. Foundations (CIA, threat/vulnerability/risk, kill chain vs ATT&CK, alert vs incident, FP vs FN): 10
3. Logs you must read (Linux auth.log/journald, Windows 4624/4625/4688/4720/4732…, web/proxy, DNS, firewall, CloudTrail, Entra ID sign-ins): 16
4. SIEM and queries (SPL, KQL, ES|QL; same detection in each; Sigma): 16
5. Alert triage (checklist, enrichment, severity, escalation, ticket notes): 12
6. Incident response (NIST lifecycle, containment, evidence handling, timeline, post-incident review): 14
7. Endpoint and network (EDR concepts, process trees, persistence signs, beaconing, PCAP reading only): 12
8. Phishing and email (headers, SPF/DKIM/DMARC results, safe handling, reporting flow): 10
9. Cloud security monitoring (IAM anomalies, public storage, key misuse, Kubernetes audit logs): 12
10. Threat intel and ATT&CK mapping (IOCs vs TTPs, mapping an alert, pyramid of pain): 8
11. Compliance for analysts (DPDP basics, CERT-In reporting, ISO 27001 controls, UAE/NCA basics): 8
12. Troubleshooting scenarios ("500 failed logins", "impossible travel", "new admin at 2 AM", "data leaving at night", "EDR offline on 20 hosts"): 15
13. Interview Q&A, L1 → L2, answered the practical way ("in our SOC we…"): 35
14. HR / manager round: 8
15. Mock `/practice/prep-soc-mock`: 40 MCQ, balanced answer positions, premium label (free during launch)
16. 3-week study plan

## Verification (no Docker; it is unreliable on the owner's laptop)
- Log-analysis tasks (grep/awk/jq/Python on the synthetic logs that ship as practice downloads): run, store run records, re-check byte for byte on every predeploy.
- Sigma rules: validate and convert to Splunk and KQL with sigma-cli / pySigma (pip, offline). Label: "Validated and converted (sigma-cli <version>), not run in a SIEM".
- SPL/KQL/ES|QL queries: "Reviewed against <docs page, date>, not executed", unless an offline parser can check syntax.
- YARA (optional): compile, and test only against harmless strings the lab creates.
- No live SIEM, cloud account or attack simulation; anything needing one is labelled reviewed. `check:prep` blocks unrecorded claims.

## Also
- Register the workbook (domain Tech; roles SOC Analyst / Security Analyst / Blue Team; level Beginner → Intermediate).
- Entry points: `/roadmaps/cybersecurity-ethical-hacking`, the security academy pages, `/interview` (make all workbooks show there, not 4; AI-DevOps is missing from the strip today), `/prep`, and a new "SOC Analyst (Blue Team)" learning path at `/paths/soc-analyst`.
- Deprecation scan of the security lessons first (retired exam codes, Azure Sentinel → Microsoft Sentinel, Azure AD → Entra ID, outdated ATT&CK IDs, old CERT-In/DPDP wording): report the list first, fix in a separate `fix/lesson10-security` branch, add rules to `check:lesson-facts`.
- Add `test:prep-soc` to predeploy. Print in parts; pages under homepage weight; budgets for new pages only. Update OPS-GUIDE and `docs/PREP-WORKBOOK-METHOD.md`.
- Never read, export or change the question-bank tables. Stage new files before predeploy.

## Report, then STOP
Counts per section; verification counts (run / validated / reviewed / source-checked / needs verification); sources with dates read and cert codes with dates; safety-guard result; page sizes; the deprecation-scan list; screenshots (390/1280, dark/light). Predeploy, push, STOP before merge. No deploy.
