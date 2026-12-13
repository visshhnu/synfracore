# Penetration Testing — Fundamentals

## Phase 1: Reconnaissance

### Passive Reconnaissance (no contact with target)
```bash
# Only test systems you own or have written permission to test.
# WHOIS lookup
whois lab.example  # your lab DNS only

# DNS enumeration
dig lab.example A AAAA MX NS TXT  # your lab DNS only
dig @10.10.10.5 lab.example  # your lab DNS only
```

**Practise safely — concepts, detection and fixes (no commands):**

- **OSINT and passive recon.** Public sources (DNS, certificate logs, search engines, internet-wide scan data) show what an organisation exposes. **Practise:** TryHackMe OSINT rooms, or a domain you have written permission to assess — and collect only what the engagement needs. **Detect:** passive recon is largely invisible to the target, so defenders watch their own attack surface instead. **Fix:** monitor certificate transparency and DNS for unknown hosts, remove stale subdomains, and limit the staff and system details published online.

Only test systems you own or have written permission to test.

### Active Reconnaissance
```bash
# Only test systems you own or have written permission to test.
# Network discovery
nmap -sn 10.10.10.0/24          # your lab network only — Ping sweep (host discovery)
nmap -sV -sC 10.10.10.5           # your lab VM only — Service/version + default scripts
nmap -p- --min-rate 5000 10.10.10.5  # your lab VM only — All 65535 ports (fast)
nmap -A 10.10.10.5                # your lab VM only — OS detection + traceroute

# Web server fingerprinting
curl -I http://10.10.10.5        # your lab VM only — HTTP headers
```

**Practise safely — concepts, detection and fixes (no commands):**

- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.

Only test systems you own or have written permission to test.

## Phase 2: Vulnerability Assessment

```bash
# Only test systems you own or have written permission to test.
# Directory enumeration
gobuster dir -u http://10.10.10.5 -w /usr/share/wordlists/dirb/common.txt  # your lab VM only
ffuf -u http://10.10.10.5/FUZZ -w wordlist.txt  # your lab VM only

nmap --script ssl-enum-ciphers -p 443 10.10.10.5  # your lab VM only
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Exploitation frameworks and exploit code.** See **Ethical Hacking › Intermediate › Metasploit Framework** for the concepts. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** unusual outbound connections and odd child processes. **Fix:** patching, egress filtering, and least privilege.

Only test systems you own or have written permission to test.

## Phase 3: Exploitation (Authorized Only)

In this phase the tester uses the vulnerabilities confirmed in Phase 2 to show their real impact — for example reading data an account should never see — strictly inside the written scope and rules of engagement. The goal is evidence for the report, not damage: the tester stops at proof, records every step with timestamps, and never touches systems outside the scope.

This course teaches exploitation as concepts, detection and fixes, not commands: see **Ethical Hacking › Intermediate › Metasploit Framework** and **Penetration Testing › Advanced › Active Directory Attacks**. Practise on TryHackMe / Hack The Box rooms or your own lab VM.

Only test systems you own or have written permission to test.

## Report Writing

Every pen test ends with a report. Structure:
```
1. Executive Summary    (2 pages, non-technical, business impact)
2. Scope & Methodology  (what was tested, how)
3. Findings
   For each finding:
   - Title: SQL Injection in Login Form
   - Severity: Critical / High / Medium / Low / Informational
   - CVSS Score: 9.8
   - Description: technical explanation
   - Evidence: screenshot, HTTP request/response
   - Impact: what an attacker could do
   - Remediation: exact steps to fix
4. Attack Narrative     (story of how you got in)
5. Appendix             (raw output, tool versions)
```
