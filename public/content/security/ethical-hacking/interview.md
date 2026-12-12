# Ethical Hacking Interview Questions

## Core Concepts

**Q: What is ethical hacking? Legal and ethical considerations?**

Ethical hacking = authorised attempt to penetrate systems to identify vulnerabilities. Also called "white hat" hacking.

Legal requirements:
- Written permission from system owner (Rules of Engagement)
- Defined scope — what systems can be tested
- Time window — when testing is permitted
- Emergency contact — who to call if critical finding
- Data handling — what to do with discovered data

**Code of ethics**: Do no harm beyond what's needed to demonstrate vulnerability. Maintain confidentiality. Report all findings honestly.

---

**Q: Reconnaissance techniques.**

Passive recon (no direct contact with target):
```bash
# Only test systems you own or have written permission to test.
whois lab.example                    # your lab DNS only — Domain registration info
dig lab.example any                  # your lab DNS only — DNS records
```

**Practise safely — concepts, detection and fixes (no commands):**

- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.

Only test systems you own or have written permission to test.

Active recon (direct contact):
```bash
# Only test systems you own or have written permission to test.
nmap -sn 10.10.10.0/24     # your lab network only — Ping sweep (live hosts)
nmap -sV 10.10.10.5          # your lab VM only — Service version detection
```

---

**Q: Common exploitation techniques.**

**SQL Injection:**
```sql
-- Input: ' OR 1=1--
SELECT * FROM users WHERE username = '' OR 1=1--' AND password = '...'
-- Always true → bypass auth
-- Fix: parameterised queries / prepared statements
```

**Cross-Site Scripting (XSS):**
```html
<!-- Input: <script>document.cookie</script> stored in DB -->
<!-- Victim visits page → script executes in their browser -->
<!-- Fix: output encoding, Content-Security-Policy header -->
```

**Command Injection:**

**Practise safely — concepts, detection and fixes (no commands):**

- **Web request tampering (path traversal, SSRF, command injection, parameter fuzzing).** The tester changes paths, parameters or URLs that the application trusts, to reach files, internal services or commands it should never expose. **Practise:** the matching PortSwigger Web Security Academy labs, or your own lab VM. **Detect:** web and WAF logs showing traversal sequences, internal addresses or unusual parameters, and outbound requests from the web server to internal or cloud-metadata addresses. **Fix:** strict allow-lists for paths and URLs, input validation, blocking the server's access to metadata and internal services, and least privilege for the web server account.

Only test systems you own or have written permission to test.

---

**Q: Post-exploitation — privilege escalation.**

Linux privilege escalation:
```bash
sudo -l                          # What can current user sudo?
find / -perm -4000 2>/dev/null  # SUID binaries (run as owner)
cat /etc/crontab                 # Writable cron jobs running as root?
ls -la /etc/passwd /etc/shadow  # Readable shadow file?
linpeas.sh                       # Automated privesc enumeration
```

Windows privilege escalation:
```powershell
whoami /priv                    # Current privileges
Get-LocalGroupMember Administrators  # Who is admin?
winpeas.exe                     # Automated enumeration
```

---

**Q: Covering tracks and reporting.**

Ethical hackers: document everything (screenshots, commands, timestamps). Do NOT cover tracks — you need evidence for the report.

Post-engagement cleanup: remove any tools uploaded, shells created, users added. Restore system to original state.

## Revision Notes
```
ETHICAL HACKING: authorised, documented, do no harm
LEGAL: written permission + scope + time window + emergency contact

RECON:
Passive: whois, dig, shodan, theHarvester, Google dorks
Active: nmap, service detection (only after authorisation)

EXPLOITATION:
SQLi: OR 1=1-- | Fix: parameterised queries
XSS: <script> in input | Fix: output encoding + CSP
Command injection: ; cat /etc/passwd | Fix: no shell with user input

POST-EXPLOITATION:
Linux: sudo -l, SUID binaries, writable crontabs, linpeas.sh
Windows: whoami /priv, winpeas.exe

REPORT: Document everything. Screenshots + commands + timestamps.
Cleanup: remove tools/shells/accounts. Restore to original state.
```
