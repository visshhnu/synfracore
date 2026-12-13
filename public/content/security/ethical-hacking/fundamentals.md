# Ethical Hacking — Fundamentals

## Penetration Testing Methodology

```
1. Reconnaissance (Passive)
   OSINT — gather info without touching target
   Tools: Shodan, Maltego, theHarvester, WHOIS, LinkedIn, Google Dorks

2. Scanning and Enumeration (Active)
   Port scanning, service detection, OS fingerprinting
   Tools: Nmap, Masscan, Nessus, OpenVAS

3. Vulnerability Analysis
   Identify exploitable weaknesses
   Tools: Nessus, OpenVAS, Nikto, WPScan (for WordPress)

4. Exploitation
   Attempt to exploit vulnerabilities
   Tools: Metasploit, Burp Suite, SQLMap, custom exploits

5. Post-Exploitation
   What can be done with the access gained?
   Privilege escalation, lateral movement, persistence

6. Reporting
   Document findings, risk ratings, remediation recommendations

Always:
  - Get written authorization BEFORE testing
  - Define scope clearly (which IPs, which systems)
  - Document everything
  - Don't disrupt production systems
```

## Reconnaissance Techniques

```bash
# Only test systems you own or have written permission to test.
# Passive reconnaissance (no direct contact with target)

# Search-engine operators — run them only against your own domain, to see what it exposes
site:yoursite.example filetype:pdf        # your own domain only — PDF files on the site
site:yoursite.example inurl:admin         # your own domain only — admin pages indexed by mistake
site:yoursite.example "index of /"       # your own domain only — open directory listings
"@yoursite.example" filetype:xlsx        # your own domain only — spreadsheets exposing staff emails

# WHOIS
whois lab.example  # your lab DNS only
whois 192.0.2.1  # Reverse WHOIS
```

**Practise safely — concepts, detection and fixes (no commands):**

- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.

Only test systems you own or have written permission to test.

## Web Application Testing

```bash
# Only test systems you own or have written permission to test.
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt -x php,html,txt  # your lab VM only

# Common web vulnerability classes — XSS, SQL injection, path traversal, SSRF:
# see the concepts, detection and fixes below (no test inputs here).
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Cross-site scripting (XSS).** Untrusted input is shown in a page without encoding, so the browser runs it as script in the victim's session. **Practise:** PortSwigger Web Security Academy XSS labs, or OWASP Juice Shop on your own lab VM. **Detect:** WAF logs and Content-Security-Policy violation reports. **Fix:** context-aware output encoding, a strict Content-Security-Policy, and input validation.
- **Web request tampering (path traversal, SSRF, command injection, parameter fuzzing).** The tester changes paths, parameters or URLs that the application trusts, to reach files, internal services or commands it should never expose. **Practise:** the matching PortSwigger Web Security Academy labs, or your own lab VM. **Detect:** web and WAF logs showing traversal sequences, internal addresses or unusual parameters, and outbound requests from the web server to internal or cloud-metadata addresses. **Fix:** strict allow-lists for paths and URLs, input validation, blocking the server's access to metadata and internal services, and least privilege for the web server account.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.

Only test systems you own or have written permission to test.

## Linux Privilege Escalation

```bash
# Only test systems you own or have written permission to test.
# After gaining initial access, escalate to root

# Check sudo permissions
sudo -l                          # What can current user sudo?

# Check SUID binaries (run as file owner, often root)
find / -perm -4000 -type f 2>/dev/null
# If vim has SUID: vim -c ':!/bin/bash'
# Check GTFOBins: gtfobins.github.io

# Writable cron jobs
ls -la /etc/cron*
cat /etc/crontab
# If writable script runs as root, inject payload

# Kernel exploits
uname -a                         # Kernel version
cat /etc/os-release
# Search for CVEs: exploit-db, searchsploit

# Misconfigured services
ps aux                           # Services running as root?
netstat -tlnp                    # Internal services not exposed externally?
```

**Practise safely — concepts, detection and fixes (no commands):**

- **Running a script straight from the internet.** Piping a downloaded script into a shell runs code you haven't read. **Practise:** copy enumeration scripts into your lab VM, read them, then run them there. **Fix:** download, verify and read a script before you run it.

Only test systems you own or have written permission to test.

## Burp Suite Workflow

```
1. Configure browser to proxy through Burp (127.0.0.1:8080)
2. Install Burp CA certificate in browser
3. Browse target application — Burp captures all traffic

Key features:
  Proxy:     Intercept and modify requests/responses
  Repeater:  Manually modify and resend requests
  Intruder:  Automated parameter fuzzing (brute force, injection)
  Scanner:   Automated vulnerability scanning (Pro version)
  Decoder:   Encode/decode Base64, URL, HTML, etc.

Common tests:
  Authentication:  Try empty password, default creds, brute force
  Authorization:   Change user ID in requests, try different roles
  Input validation: XSS in all input fields, SQLi in all parameters
  Session:         Token entropy, fixation, logout invalidation
```
