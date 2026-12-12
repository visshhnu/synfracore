# Penetration Testing — Cheatsheet

```bash
# !! ONLY USE ON SYSTEMS YOU OWN OR HAVE WRITTEN AUTHORIZATION !!

# ── RECONNAISSANCE ────────────────────────────────────────
whois lab.example  # your lab DNS only
dig lab.example ANY  # your lab DNS only
nmap -sn 10.10.10.0/24              # your lab network only — Ping sweep
nmap -sV -sC -p- 10.10.10.5          # your lab VM only — Full port scan + scripts
nmap -A 10.10.10.5                    # your lab VM only — Aggressive (OS + services)

# ── WEB RECON ─────────────────────────────────────────────
curl -I http://10.10.10.5            # your lab VM only — Headers fingerprinting
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt -x php,html,txt  # your lab VM only
ffuf -u http://10.10.10.5/FUZZ -w wordlist.txt  # your lab VM only

# ── XSS TEST PAYLOADS ─────────────────────────────────────
<script>alert(1)</script>
"><img src=x onerror=alert(1)>
<svg onload=alert(1)>

# ── METASPLOIT ────────────────────────────────────────────
# Concept only — practise on TryHackMe / Hack The Box rooms or your own lab VM.
# Exploit → payload → handler. A reverse shell makes the target connect OUT
#   to the tester, because outbound traffic is usually allowed.
# Detect: unusual outbound connections from servers; web or Office apps
#   starting shells; EDR alerts.
# Fix: egress filtering, least privilege, patching.
# Only test systems you own or have written permission to test.

# ── LINUX PRIVILEGE ESCALATION ────────────────────────────
sudo -l                                    # Sudo permissions
find / -perm /4000 2>/dev/null            # SUID files
find / -writable -type f 2>/dev/null      # World-writable files
cat /etc/crontab; ls /etc/cron.d/         # Cron jobs
ps aux | grep root                         # Root processes
# linpeas.sh → automated PE script (github.com/carlospolop/PEASS-ng)

# ── REPORT SEVERITY (CVSS v3.1) ──────────────────────────
# Critical: 9.0-10.0  → Remote code execution, no auth
# High:     7.0-8.9   → Significant impact, some conditions
# Medium:   4.0-6.9   → Requires auth or user interaction
# Low:      0.1-3.9   → Limited impact
# Info:     0.0       → Best practice issue, no direct risk

# ── CVSS CALCULATOR ───────────────────────────────────────
# https://nvd.nist.gov/vuln-metrics/cvss/v3-calculator
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Cross-site scripting (XSS).** Untrusted input is shown in a page without encoding, so the browser runs it as script in the victim's session. **Practise:** PortSwigger Web Security Academy XSS labs, or OWASP Juice Shop on your own lab VM. **Detect:** WAF logs and Content-Security-Policy violation reports. **Fix:** context-aware output encoding, a strict Content-Security-Policy, and input validation.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.
- **Offline password cracking.** Once password hashes are stolen, an attacker guesses passwords offline, where no lockout applies. **Practise:** TryHackMe / Hack The Box rooms, using only the hashes the room gives you. **Detect:** the cracking itself is invisible — detect the hash theft that comes first (unexpected access to credential stores or LSASS). **Fix:** slow, salted password hashing (for example bcrypt or Argon2), long passphrases, MFA, and banned-password lists.

Only test systems you own or have written permission to test.
