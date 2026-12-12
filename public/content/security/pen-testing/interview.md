# Penetration Testing Interview Questions

## Core Concepts

**Q: What is penetration testing? Types?**

Authorised, simulated attack to find exploitable vulnerabilities before real attackers.

Types: Black box (no info), White box (full info), Grey box (partial). Scope: network, web app, mobile, social engineering, red team (full adversary simulation).

**ALWAYS get written authorisation first** — never test without explicit permission.

---

**Q: Pen testing phases (PTES methodology).**

```
1. Pre-engagement: written auth, scope, rules of engagement, emergency contact
2. Reconnaissance: OSINT — whois, DNS, shodan, theHarvester
3. Scanning: nmap -sV -sC | nikto | gobuster
4. Vulnerability ID: Nessus, nuclei, manual analysis
5. Exploitation: Metasploit, manual exploits (SQLi, SSRF, etc.)
6. Post-exploitation: privilege escalation, lateral movement, demonstrate impact
7. Reporting: exec summary + technical findings + remediation
```

---

**Q: Key tools.**

```bash
# Only test systems you own or have written permission to test.
nmap -sV -sC -O -p- 10.10.10.5    # your lab VM only — Port scan + version + OS detection
gobuster dir -u http://10.10.10.5 -w wordlist.txt  # your lab VM only — Directory enumeration
burpsuite                          # Web proxy: intercept, modify, replay
```

**Practise safely — concepts, detection and fixes (no commands):**

- **SQL injection.** The attacker puts SQL syntax into an input that the application pastes into a database query, so the database runs the attacker's logic. Testing tools automate this. **Practise:** PortSwigger Web Security Academy SQL injection labs, or DVWA / OWASP Juice Shop on your own lab VM. **Detect:** spikes in database errors, and WAF logs showing injection patterns. **Fix:** parameterised queries, input validation, least-privilege database accounts, and a WAF.
- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.
- **Exploitation frameworks and exploit code.** See **Ethical Hacking › Intermediate › Metasploit Framework** for the concepts. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** unusual outbound connections and odd child processes. **Fix:** patching, egress filtering, and least privilege.

Only test systems you own or have written permission to test.

---

**Q: OWASP Top 10 (2021) — must know.**

1. Broken Access Control (IDOR, privilege escalation)
2. Cryptographic Failures (weak crypto, plaintext sensitive data)
3. Injection (SQLi, command injection, XSS)
4. Insecure Design (missing threat modelling)
5. Security Misconfiguration (default creds, exposed admin)
6. Vulnerable Components (known CVEs in dependencies)
7. Auth Failures (weak passwords, no MFA)
8. Software Integrity Failures (unsigned updates)
9. Logging/Monitoring Failures (no audit logs)
10. SSRF (server-side request forgery)

---

**Q: Report structure.**

1. Executive summary (business risk, not technical)
2. Finding title + CVSS score
3. Affected system(s)
4. Evidence (screenshot showing exploitation)
5. Business impact
6. Remediation recommendation (specific, actionable)

Immediately notify client for: active exploitation evidence, critical data exposure, safety-impacting systems.

## Revision Notes
```
PEN TEST: authorised attack simulation. WRITTEN PERMISSION first.
TYPES: Black(no info) | White(full info) | Grey(partial)

PHASES: Pre-engagement → Recon → Scan → Vuln ID → Exploit → Post-exploit → Report

TOOLS:
nmap(ports) | nikto(web vulns) | gobuster(directories)
Burp Suite(web proxy) | SQLMap(SQLi) | Metasploit(exploitation)

OWASP TOP 10: Access Control | Crypto | Injection | Design | Misconfiguration
Old Components | Auth | Integrity | Logging | SSRF

REPORT: Exec summary + CVSS score + evidence + impact + remediation
Immediate escalation for: active attack evidence, critical data exposure
```
