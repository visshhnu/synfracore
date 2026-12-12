# Ethical Hacking — Cheatsheet

```bash
# !! ONLY USE ON SYSTEMS YOU OWN OR HAVE WRITTEN PERMISSION !!

# ── RECONNAISSANCE ────────────────────────────────────────
# Passive (no contact with target)
whois lab.example  # your lab DNS only
dig lab.example A AAAA MX NS TXT  # your lab DNS only
nslookup -type=any lab.example  # your lab DNS only

# Active recon
nmap -sn 10.10.10.0/24              # your lab network only — Host discovery
nmap -sV -sC 10.10.10.5              # your lab VM only — Service/version detection
nmap -p- --min-rate 5000 10.10.10.5  # your lab VM only — All ports (fast)
nmap -A 10.10.10.5                    # your lab VM only — Aggressive
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt  # your lab VM only

# ── NETWORK ───────────────────────────────────────────────
# Packet capture
tcpdump -i eth0 -w capture.pcap
tcpdump -i any -n host 10.10.10.5  # your lab VM only

# ARP scan (local network)
arp-scan --localnet

# ── METASPLOIT BASICS ─────────────────────────────────────
# Concept only — practise on TryHackMe / Hack The Box rooms or your own lab VM.
# Exploit → payload → handler. A reverse shell makes the target connect OUT
#   to the tester, because outbound traffic is usually allowed.
# Detect: unusual outbound connections from servers; web or Office apps
#   starting shells; EDR alerts.
# Fix: egress filtering, least privilege, patching.
# Only test systems you own or have written permission to test.

# ── REPORT STRUCTURE ──────────────────────────────────────
# 1. Executive Summary (non-technical, business impact)
# 2. Scope and Methodology
# 3. Findings (Critical > High > Medium > Low > Info)
#    - Each finding: Description, Evidence, Risk, Remediation
# 4. Remediation Plan
# 5. Appendix (raw output, screenshots)

# ── CVSS SCORING ──────────────────────────────────────────
# CVSS v3.1: 0.0=None, 0.1-3.9=Low, 4.0-6.9=Medium, 7.0-8.9=High, 9.0-10.0=Critical
# Factors: Attack Vector, Complexity, Privileges, User Interaction, Scope, Impact
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Cross-site scripting (XSS).** Untrusted input is shown in a page without encoding, so the browser runs it as script in the victim's session. **Practise:** PortSwigger Web Security Academy XSS labs, or OWASP Juice Shop on your own lab VM. **Detect:** WAF logs and Content-Security-Policy violation reports. **Fix:** context-aware output encoding, a strict Content-Security-Policy, and input validation.
- **Web request tampering (path traversal, SSRF, command injection, parameter fuzzing).** The tester changes paths, parameters or URLs that the application trusts, to reach files, internal services or commands it should never expose. **Practise:** the matching PortSwigger Web Security Academy labs, or your own lab VM. **Detect:** web and WAF logs showing traversal sequences, internal addresses or unusual parameters, and outbound requests from the web server to internal or cloud-metadata addresses. **Fix:** strict allow-lists for paths and URLs, input validation, blocking the server's access to metadata and internal services, and least privilege for the web server account.
- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.
- **Offline password cracking.** Once password hashes are stolen, an attacker guesses passwords offline, where no lockout applies. **Practise:** TryHackMe / Hack The Box rooms, using only the hashes the room gives you. **Detect:** the cracking itself is invisible — detect the hash theft that comes first (unexpected access to credential stores or LSASS). **Fix:** slow, salted password hashing (for example bcrypt or Argon2), long passphrases, MFA, and banned-password lists.

Only test systems you own or have written permission to test.
