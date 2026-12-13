# Ethical Hacking & Penetration Testing

**Before you start:** basic networking and Linux command-line familiarity is assumed. No prior offensive-security experience is required — every tool and technique below is explained as it comes up.

Penetration testing (pen testing) is the authorized simulation of cyberattacks to identify vulnerabilities before malicious actors do. Ethical hackers use the same tools and techniques as attackers — but with permission and for defensive purposes.

## Why This Exists (The Hook)

An organization can read every security best-practices document available and still have no real idea whether their actual systems are exploitable — documentation describes what *should* be secure, not what a determined attacker can actually break. Ethical hacking exists to close that gap: instead of guessing, a skilled, authorized tester actually attempts the same attacks a real adversary would, so vulnerabilities are found and fixed by someone on your side, under controlled conditions, before someone outside that authorization finds them first.

**Analogy** — Think of a penetration test like a fire drill run by professional fire inspectors, not a fire. The inspectors deliberately try to find every way a real fire could start and spread — faulty wiring, blocked exits, missing extinguishers — precisely so the building's actual weaknesses are found and fixed under controlled, authorized conditions, before a real fire tests them for you. The methodology (recon, exploitation, reporting) is the inspection checklist; the written authorization is what makes it a drill and not arson.

**Try it (2 minutes)** — Reason through why "get it in writing" is treated as non-negotiable, without looking anything up: the exact same technical actions — port scanning a server, attempting to log in with guessed credentials — are either a paid professional service or a federal crime (under the US Computer Fraud and Abuse Act or India's IT Act) depending entirely on one fact: did the target's owner authorize it in writing beforehand? What does that tell you about why "I was just testing their security" is not a legal defense on its own?

## Legal and Ethical Foundation

**CRITICAL: Never test systems without explicit written authorization.**

Before any pen test:
- **Signed scope document** — defines exactly what systems can be tested
- **Rules of engagement** — time windows, allowed techniques, emergency contacts
- **Get it in writing** — verbal permission is not enough legally

```conceptgrid
{
  "boxes": [
    { "title": "White Box", "description": "Full knowledge -- architecture, credentials, source code", "color": "blue" },
    { "title": "Grey Box", "description": "Partial knowledge -- user-level access, some architecture info", "color": "purple" },
    { "title": "Black Box", "description": "No knowledge -- simulates an external attacker", "color": "slate" }
  ]
}
```

Types of authorization:
- **White box** — full knowledge of architecture, credentials, source code
- **Grey box** — partial knowledge (user-level access, some architecture info)
- **Black box** — no knowledge, simulates external attacker

## Penetration Testing Methodology

```flow
{
  "layout": "flow",
  "steps": [
    { "label": "1. Reconnaissance", "sublabel": "OSINT, DNS, port scanning, service enumeration", "color": "blue" },
    { "label": "2. Scanning", "sublabel": "Network + vulnerability scans (Nmap, Nessus)", "color": "purple" },
    { "label": "3. Exploitation", "sublabel": "Known CVEs, password attacks, web app attacks", "color": "red" },
    { "label": "4. Post-Exploitation", "sublabel": "Privilege escalation, lateral movement, persistence", "color": "amber" },
    { "label": "5. Reporting", "sublabel": "Executive summary, technical findings, remediation", "color": "green" }
  ]
}
```

```
Phase 1: Reconnaissance (Information Gathering)
  │
  ├── Passive: OSINT, public records, DNS, social media
  └── Active: Port scanning, service enumeration

Phase 2: Scanning & Enumeration
  │
  ├── Network scan (Nmap)
  ├── Vulnerability scan (Nessus, OpenVAS)
  └── Service enumeration (banner grabbing, version detection)

Phase 3: Exploitation
  │
  ├── Exploit known vulnerabilities (CVEs)
  ├── Password attacks (brute force, credential stuffing)
  └── Web application attacks (SQLi, XSS, SSRF)

Phase 4: Post-Exploitation
  │
  ├── Privilege escalation
  ├── Lateral movement
  └── Persistence (demonstrate attacker capability)

Phase 5: Reporting
  │
  ├── Executive summary (business risk)
  ├── Technical findings (detailed with evidence)
  └── Remediation recommendations
```

## Reconnaissance — OSINT

```bash
# Only test systems you own or have written permission to test.
# DNS enumeration
nslookup -type=MX lab.example  # your lab DNS only
nslookup -type=TXT lab.example        # your lab DNS only — SPF, DKIM records
dig lab.example ANY                    # your lab DNS only — All DNS records

# Find subdomains
# yoursite.example → api.yoursite.example, admin.yoursite.example (your own domain only)

# WHOIS
whois lab.example                      # your lab DNS only — Registration info, nameservers

# Certificate transparency (reveals subdomains)
# https://crt.sh/?q=%.yoursite.example   (your own domain only)

# Google dorking
# site:yoursite.example filetype:pdf   (your own domain only)
# site:yoursite.example inurl:admin    (your own domain only)
# site:yoursite.example "index of"     (your own domain only)
```

**Practise safely — concepts, detection and fixes (no commands):**

- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.

Only test systems you own or have written permission to test.

## Network Scanning with Nmap

```bash
# Only test systems you own or have written permission to test.
# Basic scans
nmap 10.10.10.5                       # your lab VM only — Basic scan (top 1000 ports)
nmap -sV 10.10.10.5                   # your lab VM only — Version detection
nmap -sV -sC 10.10.10.5              # your lab VM only — Scripts + version (default scripts)
nmap -A 10.10.10.5                    # your lab VM only — Aggressive (OS, version, script, traceroute)
nmap -p- 10.10.10.5                   # your lab VM only — All 65535 ports
nmap -p 80,443,8080,8443 10.10.10.5  # your lab VM only — Specific ports

# Scan types
nmap -sS 10.10.10.5                   # your lab VM only — SYN scan (stealth, default root)
nmap -sT 10.10.10.5                   # your lab VM only — TCP connect scan
nmap -sU 10.10.10.5                   # your lab VM only — UDP scan (slow)
nmap -sn 10.10.10.0/24              # your lab network only — Ping sweep (host discovery)

# Output
nmap -oA results 10.10.10.5           # your lab VM only — All formats (XML, text, grepable)
nmap -oX results.xml 10.10.10.5      # your lab VM only — XML only

# Timing (T1=slow/stealthy, T4=fast, T5=insane)
nmap -T4 10.10.10.5                   # your lab VM only — Fast scan

# Useful NSE scripts
nmap --script=http-title 10.10.10.5  # your lab VM only
nmap --script=ssl-cert 10.10.10.5  # your lab VM only
```

**Practise safely — concepts, detection and fixes (no commands):**

- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.

Only test systems you own or have written permission to test.

## Web Application Testing

```bash
# Only test systems you own or have written permission to test.
# Directory/file enumeration
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt  # your lab VM only
ffuf -u http://10.10.10.5/FUZZ -w wordlist.txt  # your lab VM only

# Cross-site scripting: see the concept, detection and fixes below.

# Burp Suite for intercepting and modifying requests
# Community edition is free — use for manual web testing
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Cross-site scripting (XSS).** Untrusted input is shown in a page without encoding, so the browser runs it as script in the victim's session. **Practise:** PortSwigger Web Security Academy XSS labs, or OWASP Juice Shop on your own lab VM. **Detect:** WAF logs and Content-Security-Policy violation reports. **Fix:** context-aware output encoding, a strict Content-Security-Policy, and input validation.
- **Web request tampering (path traversal, SSRF, command injection, parameter fuzzing).** The tester changes paths, parameters or URLs that the application trusts, to reach files, internal services or commands it should never expose. **Practise:** the matching PortSwigger Web Security Academy labs, or your own lab VM. **Detect:** web and WAF logs showing traversal sequences, internal addresses or unusual parameters, and outbound requests from the web server to internal or cloud-metadata addresses. **Fix:** strict allow-lists for paths and URLs, input validation, blocking the server's access to metadata and internal services, and least privilege for the web server account.

Only test systems you own or have written permission to test.

## Password Attacks

**Practise safely — concepts, detection and fixes (no commands):**

- **Online password guessing and spraying.** Brute force tries many passwords against one account; spraying tries one common password against many accounts to stay under lockout limits. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** bursts of failed logons (Windows Event ID 4625), Kerberos pre-authentication failures (Event ID 4771), and account lockouts. **Fix:** MFA, an account lockout policy, and banned-password lists.
- **Offline password cracking.** Once password hashes are stolen, an attacker guesses passwords offline, where no lockout applies. **Practise:** TryHackMe / Hack The Box rooms, using only the hashes the room gives you. **Detect:** the cracking itself is invisible — detect the hash theft that comes first (unexpected access to credential stores or LSASS). **Fix:** slow, salted password hashing (for example bcrypt or Argon2), long passphrases, MFA, and banned-password lists.

Only test systems you own or have written permission to test.

## Privilege Escalation — Linux

```bash
# System information
whoami && id
uname -a
cat /etc/os-release

# Find SUID binaries (run as owner)
find / -perm -4000 -type f 2>/dev/null
# Check GTFOBins: https://gtfobins.github.io

# Writable files/directories
find / -writable -type f 2>/dev/null | grep -v proc
find /etc -writable 2>/dev/null

# Sudo permissions
sudo -l                               # What can this user sudo?
# Look for rules that run editors, pagers or interpreters as root — see the note below

# Cron jobs
cat /etc/crontab
ls -la /etc/cron.*
crontab -l

# Kernel exploits
uname -r                              # Kernel version
# Search for CVEs against this version
# DirtyCow (CVE-2016-5195), PwnKit (CVE-2021-4034)

# PATH hijacking
echo $PATH
# If writable dir in PATH before system dirs: place malicious binary

```

- **Sudo rules that allow an editor or interpreter.** If sudo lets a user run, as root, a program that can itself start other programs — a text editor, a pager or a scripting language — that user effectively has full root access. **Run checks only on your lab VM.** **Detect:** review `sudo -l` output and `/etc/sudoers` (plus `/etc/sudoers.d/`) for NOPASSWD rules on editors, pagers and interpreters, and alert when a sudo-launched program starts a shell (auditd records the process chain). **Fix:** grant sudo only for specific commands that cannot start other programs, use `sudoedit` to edit protected files instead of running an editor as root, and remove NOPASSWD wherever it is not essential.

- **Automated enumeration scripts.** Scripts such as linPEAS (part of PEASS-ng) run all of the checks above in one pass and highlight the likely misconfigurations. **Run them only on your lab VM**, or inside a TryHackMe / Hack The Box room, never on a system you don't own or have written permission to test. **Detect:** one low-privileged account suddenly running many `find` processes and reading `/etc/crontab`, the sudo configuration and SUID files in quick succession; new executable files appearing in `/tmp` or `/dev/shm`; and auditd/EDR alerts on known enumeration-script hashes. **Fix:** remove SUID bits that aren't needed, never grant passwordless sudo to editors or interpreters, keep the kernel patched, keep writable directories out of `PATH`, and mount `/tmp` with `noexec`.

Only test systems you own or have written permission to test.

## Penetration Test Report Structure

```
EXECUTIVE SUMMARY (1-2 pages for management)
├── Engagement overview and scope
├── Overall risk rating (Critical/High/Medium/Low)
├── Key findings summary (business impact language)
└── Top 3-5 recommendations

TECHNICAL FINDINGS (for security team)
├── Finding #1: [Name] — CRITICAL
│   ├── Description
│   ├── Evidence (screenshots, tool output)
│   ├── Business impact
│   ├── CVSS Score (if applicable)
│   ├── Affected systems
│   ├── Remediation steps (specific)
│   └── References (CVE, OWASP)
├── Finding #2: [Name] — HIGH
└── ... (sorted by severity)

METHODOLOGY
└── Tools used, phases followed, dates/times

APPENDICES
├── Full scan outputs
├── Tool configurations
└── Raw evidence
```

## Common Certifications

| Certification | Provider | Level | Focus |
|--------------|---------|-------|-------|
| CEH | EC-Council | Intermediate | Methodology, concepts |
| OSCP | Offensive Security | Advanced | Hands-on exploitation |
| eJPT | eLearnSecurity | Beginner | Entry-level practical |
| CompTIA PenTest+ | CompTIA | Intermediate | Broad pen testing |
| GPEN | GIAC | Advanced | Pen testing techniques |

## Interview Questions

**What is the difference between vulnerability scanning and penetration testing?**
Vulnerability scanning is automated — tools like Nessus or OpenVAS scan systems and report known vulnerabilities based on version numbers and signatures. It's wide but shallow. Penetration testing is manual and contextual — a human tester actively tries to exploit vulnerabilities, chain multiple weaknesses together, bypass controls, and demonstrate real impact. Vuln scanning tells you what MIGHT be exploitable; pen testing shows what IS exploitable in your specific environment.

**What is privilege escalation and how do you test for it?**
Privilege escalation is gaining higher permissions than initially granted — typically from regular user to administrator/root. Horizontal: moving to another user's account. Vertical: gaining admin/root. Testing approach: start with low-privilege access, enumerate SUID binaries (GTFOBins), check sudo permissions (`sudo -l`), look for writable cron jobs, check for stored credentials, test for kernel CVEs, check for PATH hijacking opportunities, and use automated tools like LinPEAS/WinPEAS for comprehensive enumeration.
