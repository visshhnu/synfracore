# Ethical Hacking — Advanced

## Active Directory Attacks

**Practise safely — concepts, detection and fixes (no commands):**

- **Offline password cracking.** Once password hashes are stolen, an attacker guesses passwords offline, where no lockout applies. **Practise:** TryHackMe / Hack The Box rooms, using only the hashes the room gives you. **Detect:** the cracking itself is invisible — detect the hash theft that comes first (unexpected access to credential stores or LSASS). **Fix:** slow, salted password hashing (for example bcrypt or Argon2), long passphrases, MFA, and banned-password lists.
- **Active Directory attacks (Kerberoasting, pass-the-hash, DCSync).** See **Penetration Testing › Advanced › Active Directory Attacks** for the concepts. **Practise:** TryHackMe / Hack The Box Active Directory rooms, or your own lab domain. **Detect:** Event ID 4662 showing directory replication by an account that is not a domain controller, unusual Event ID 4769 service-ticket requests, and Sysmon Event ID 10 on LSASS. **Fix:** restrict replication rights, the Protected Users group, Credential Guard, Windows LAPS, and a tiered admin model.

Only test systems you own or have written permission to test.

## Ethical Hacking Cheatsheet

```bash
# Only test systems you own or have written permission to test.
# ── RECON ─────────────────────────────────────────────────
whois lab.example                    # your lab DNS only — Domain registration info

# ── SCANNING ──────────────────────────────────────────────
nmap -sV -sC -p- --min-rate=1000 10.10.10.5 > scan.txt  # your lab VM only

# ── WEB TESTING ───────────────────────────────────────────
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt  # your lab VM only
ffuf -u http://10.10.10.5/FUZZ -w wordlist.txt  # your lab VM only

# ── POST-EXPLOITATION ─────────────────────────────────────
find / -perm -4000 2>/dev/null      # SUID binaries
sudo -l                             # Sudo privileges
cat /etc/crontab                    # Cron jobs
env                                  # Environment variables (check for secrets)

# ── REPORTING TEMPLATE ────────────────────────────────────
# Executive Summary (business risk, not technical)
# Technical Findings (per vulnerability):
#   - Title, CVSS Score, Evidence/PoC, Impact, Remediation
# Appendix: Tools used, scope, methodology
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.
- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.
- **Exploitation frameworks and exploit code.** See **Ethical Hacking › Intermediate › Metasploit Framework** for the concepts. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** unusual outbound connections and odd child processes. **Fix:** patching, egress filtering, and least privilege.
- **Running a script straight from the internet.** Piping a downloaded script into a shell runs code you haven't read. **Practise:** copy enumeration scripts into your lab VM, read them, then run them there. **Fix:** download, verify and read a script before you run it.

Only test systems you own or have written permission to test.
