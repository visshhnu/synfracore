# Ethical Hacking — Intermediate

## Web Application Testing

```bash
# Only test systems you own or have written permission to test.
# OWASP ZAP — automated web scanner (free)
# Start proxy mode: java -jar zap.jar

# Passive scan (just browse, ZAP observes)
# Active scan (ZAP actively probes for vulnerabilities)

# Common manual tests:

# 2. Directory bruteforcing
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt -x php,txt,html,bak  # your lab VM only

# 4. Parameter fuzzing (find hidden params)
ffuf -u "http://10.10.10.5/api/FUZZ" -w /usr/share/seclists/Discovery/Web-Content/api/api-endpoints.txt  # your lab VM only

# 5. SSRF testing
# Try: /api/fetch?url=http://169.254.169.254/latest/meta-data/
# Try: /api/fetch?url=http://localhost/admin
# Try: /api/fetch?url=file:///etc/passwd
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Web request tampering (path traversal, SSRF, command injection, parameter fuzzing).** The tester changes paths, parameters or URLs that the application trusts, to reach files, internal services or commands it should never expose. **Practise:** the matching PortSwigger Web Security Academy labs, or your own lab VM. **Detect:** web and WAF logs showing traversal sequences, internal addresses or unusual parameters, and outbound requests from the web server to internal or cloud-metadata addresses. **Fix:** strict allow-lists for paths and URLs, input validation, blocking the server's access to metadata and internal services, and least privilege for the web server account.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.
- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.

Only test systems you own or have written permission to test.

## Metasploit Framework — Concepts, Detection and Fixes

Metasploit is an open-source framework that bundles known exploits, scanners and post-exploitation tools, so testers don't rebuild them for every engagement. This page explains what it does and how defenders catch it; the hands-on steps belong in a lab.

- **Exploit, payload, handler.** An exploit uses a known vulnerability to run code on a target. The payload is the code that runs afterwards. A common payload is a **reverse shell**: the target connects *out* to the tester's machine and hands over a command shell. Testers use it because firewalls usually block incoming connections but allow outgoing ones — which is exactly why real attackers like it too. The tester's listener that waits for that connection is called the handler.
- **Post-exploitation.** After access, a tester checks which account they are running as, tries to raise privileges and collects evidence for the report — always inside the written scope.
- **Where to practise.** Practise on the TryHackMe or Hack The Box rooms that teach Metasploit, or against your own isolated lab VM (for example Metasploitable on a host-only network). Only test systems you own or have written permission to test.

**How defenders detect it**

- **Unusual outbound connections** from servers — a web or database server opening a connection to an unknown internet address or an odd port.
- **Odd child processes** — a web server or an Office app starting a command shell or PowerShell.
- **EDR alerts** for known framework payloads and for code injected into memory.

**How to fix it**

- **Egress filtering:** servers may connect out only to the addresses and ports they actually need, so a reverse shell has nowhere to call.
- **Least privilege:** services run as low-privilege accounts, so a foothold gives the attacker very little.
- **Patching:** framework exploits target known vulnerabilities that already have a vendor fix; patching on time removes them.

## Password Attacks

**Practise safely — concepts, detection and fixes (no commands):**

- **Online password guessing and spraying.** Brute force tries many passwords against one account; spraying tries one common password against many accounts to stay under lockout limits. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** bursts of failed logons (Windows Event ID 4625), Kerberos pre-authentication failures (Event ID 4771), and account lockouts. **Fix:** MFA, an account lockout policy, and banned-password lists.
- **Offline password cracking.** Once password hashes are stolen, an attacker guesses passwords offline, where no lockout applies. **Practise:** TryHackMe / Hack The Box rooms, using only the hashes the room gives you. **Detect:** the cracking itself is invisible — detect the hash theft that comes first (unexpected access to credential stores or LSASS). **Fix:** slow, salted password hashing (for example bcrypt or Argon2), long passphrases, MFA, and banned-password lists.

Only test systems you own or have written permission to test.
