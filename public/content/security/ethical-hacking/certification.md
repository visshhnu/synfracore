# Ethical Hacking Certification Guide

## Top Certifications

| Cert | Provider | Level | Cost | Format |
|------|----------|-------|------|--------|
| **CEH v13 (CEH AI)** — exam 312-50, exam blueprint v5 | EC-Council | Intermediate | Check the official site | 125 MCQ, 4 hrs |
| **OSCP / OSCP+** | OffSec | Advanced | $1,749 course + cert bundle; $1,699 exam only | 23 h 45 min hands-on exam + 24 h for the report |
| **PNPT (Practical Network Penetration Tester)** | TCM Security | Intermediate | $499 (includes one free retake) | 5-day practical + 2 days for the report |
| **eJPT (eLearnSecurity Junior PT)** | INE Security | Beginner | Check the official site | Practical |
| **CompTIA PenTest+** (PT0-003) | CompTIA | Intermediate | Check the official site | Max 90 questions, 165 min |

Prices are as shown on each provider's official page on 12 December 2026; providers change prices and run offers often, so check before you buy. CEH: EC-Council releases a new exam on blueprint v6 on 1 February 2027 (cert.eccouncil.org).

**Industry ranking:** OSCP > CEH for serious red team roles. OSCP is hands-on (real boxes); CEH is theory-heavy MCQ.

---

## CEH Exam Domains (Exam Blueprint v5)

| Domain | Weight |
|--------|--------|
| Information Security and Ethical Hacking Overview | 6% |
| Reconnaissance Techniques | 17% |
| System Hacking Phases and Attack Techniques | 15% |
| Network and Perimeter Hacking | 24% |
| Web Application Hacking | 14% |
| Wireless Network Hacking | 5% |
| Mobile Platform, IoT, and OT Hacking | 10% |
| Cloud Computing | 5% |
| Cryptography | 5% |

Source: EC-Council, CEH Exam Blueprint v5 (https://cert.eccouncil.org/wp-content/uploads/2024/04/CEH-Exam-Blueprint-v5.pdf). The weights are as printed there; they add up to 101% because of rounding. The blueprint v6 exam starts 1 February 2027 — check cert.eccouncil.org for its weights.

---

## Core Tools to Know

```bash
# Only test systems you own or have written permission to test.
# Reconnaissance
whois lab.example  # your lab DNS only
nslookup lab.example  # your lab DNS only
dig lab.example ANY  # your lab DNS only
maltego                                 # Visual intelligence gathering

# Scanning
nmap -sV -sC -O 10.10.10.0/24        # your lab network only — Service + OS detection
nmap -p- -T4 10.10.10.5                    # your lab VM only — All ports fast scan

gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt  # your lab VM only
ffuf -w wordlist.txt -u http://10.10.10.5/FUZZ   # your lab VM only — Fuzzing

# Post-exploitation
whoami /all                            # Windows privilege check
sudo -l                                # Linux sudo permissions
linpeas.sh                             # Linux privilege escalation
winpeas.exe                            # Windows privilege escalation
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.
- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.
- **Online password guessing and spraying.** Brute force tries many passwords against one account; spraying tries one common password against many accounts to stay under lockout limits. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** bursts of failed logons (Windows Event ID 4625), Kerberos pre-authentication failures (Event ID 4771), and account lockouts. **Fix:** MFA, an account lockout policy, and banned-password lists.
- **Exploitation frameworks and exploit code.** See **Ethical Hacking › Intermediate › Metasploit Framework** for the concepts. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** unusual outbound connections and odd child processes. **Fix:** patching, egress filtering, and least privilege.

Only test systems you own or have written permission to test.

---

## OSCP Preparation Path

```
OSCP is entirely hands-on — no MCQ. 23 h 45 min exam on a private lab
network: 3 stand-alone machines (60 points) + 1 Active Directory set of
3 machines (40 points). Then 24 hours to upload the report.
Pass mark: 70 raw points for exams before 1 Dec 2026; from 1 Dec 2026,
a scaled score of 400 on a 100–500 scale (OffSec scaled-scoring FAQ).

Recommended path (4-6 months):
  Week 1-4:   TryHackMe — learning paths (Jr Penetration Tester)
  Week 5-8:   HackTheBox — easy/medium machines
  Week 9-12:  TCM Security courses (Practical Ethical Hacking)
  Week 13-20: OffSec PEN-200 course + labs (in the course + cert bundle)
  Week 21-24: Proving Grounds Practice boxes

Key skills:
  Buffer overflows (x86) | Active Directory attacks | Web app testing
  Privilege escalation (Linux + Windows) | Port forwarding / tunneling

Report writing: documenting every step is as important as the exploit
```

---

## Study Resources

- **TryHackMe** (tryhackme.com) — beginner-friendly, browser-based labs
- **HackTheBox** (hackthebox.com) — intermediate/advanced, real machines
- **TCM Security** (academy.tcm-sec.com) — best value paid courses
- **PortSwigger Web Academy** (portswigger.net/web-security) — free, best for web app
- **VulnHub** — free downloadable vulnerable VMs

## Revision Notes
```
CEH: theory-heavy MCQ. Know attack phases, tools, countermeasures.
OSCP: pure hands-on. No MCQ. Most respected by employers.
PNPT: practical, cheaper alternative to OSCP.

ATTACK PHASES (CEH framework):
  Reconnaissance → Scanning → Enumeration → Vulnerability Analysis
  → Exploitation → Post-Exploitation → Reporting

KEY TOOLS:
  Recon: theHarvester, Maltego, whois, dig
  Scan: nmap (know all flags!), masscan, Nessus
  Web: Burp Suite, nikto, gobuster, sqlmap
  Exploit: Metasploit, exploit-db, searchsploit
  PrivEsc: linPEAS, winPEAS, GTFObins, LOLBAS
```
