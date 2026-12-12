# Penetration Testing — Advanced

## Red Team Operations

```
Red Team ≠ Pen Test

Pen Test:   Point-in-time, specific scope, finds as many vulns as possible
Red Team:   Long campaign, specific objective (e.g., "exfiltrate customer data"),
            tests detection and response capability (not just vulnerabilities)

Red Team phases:
  Initial Access → Persistence → Privilege Escalation →
  Lateral Movement → Collection → Exfiltration

TTPs (Tactics, Techniques, Procedures) mapped to MITRE ATT&CK framework
Goal: behave like a real APT group to test if blue team detects you
```

## Active Directory Attacks

```bash
# Kerberoasting: request TGS for service accounts, crack offline
# GetUserSPNs.py domain/user:password -dc-ip DC-IP -request
# hashcat -m 13100 hashes.txt wordlist.txt

# Pass-the-Ticket
# mimikatz: sekurlsa::tickets /export
# Rubeus.exe ptt /ticket:BASE64_TICKET

# DCSync: dump all domain hashes (needs Domain Admin or equivalent)
# mimikatz: lsadump::dcsync /domain:corp.local /all

# BloodHound: visualize AD attack paths
# SharpHound.exe -c All  → collect data
# BloodHound (Neo4j) → visualize shortest path to Domain Admin
```

## Post-Exploitation and Pivoting

```bash
# Establish persistence
# Linux: crontab, systemd service, .bashrc
# Windows: registry run keys, scheduled tasks, WMI subscriptions

# Port forwarding / pivoting
# SSH local forward: access internal service through compromised host
ssh -L 3306:internal-db:3306 compromised-host

# SOCKS proxy through compromised host
ssh -D 1080 compromised-host
# Then: proxychains nmap -sT -p 80,443 internal-network/24

# Metasploit pivoting
# use post/multi/manage/shell_to_meterpreter
# route add 10.0.0.0/24 SESSION_ID
```

## How Defenders Catch Evasion

Attackers try to hide from security tools. Defenders do not need to know how to hide; they need to know which signals still show up when someone tries. These are the main ones on Windows:

- **AMSI and EDR telemetry.** The Antimalware Scan Interface (AMSI) lets Windows hand scripts and in-memory content to the installed antimalware product before they run. An EDR (endpoint detection and response) agent records process, file, network and memory activity. A script that tries to switch AMSI off is itself a strong alert.
- **PowerShell Script Block Logging (Event ID 4104).** Once enabled, PowerShell logs the text of each script block it runs to the Microsoft-Windows-PowerShell/Operational log, including code that arrived encoded or obfuscated. That makes hidden commands readable to the defender.
- **Sysmon process-access and image-load events.** Sysmon Event ID 10 (ProcessAccess) records when one process opens another — the signal behind most credential-theft and injection alerts. Event ID 7 (Image loaded) records which DLLs a process loads; it is off by default and has to be turned on in the Sysmon configuration.
- **Application allow-listing.** Windows Defender Application Control or AppLocker lets only approved programs and scripts run, so an unknown tool fails to start no matter how it is disguised.
- **Constrained Language Mode.** PowerShell's ConstrainedLanguage mode blocks the language features (such as calling arbitrary .NET types) that most in-memory attack scripts depend on, while ordinary admin commands still work. Allow-listing enforces it.
- **Tamper protection.** Attackers often try to switch protection off before acting. Microsoft Defender tamper protection keeps real-time protection and other security settings from being changed, even by an administrator account, so that step fails and is logged.

Evasion techniques are taught only inside authorised, instructor-led programs.

## Bug Bounty Programs

```
Top platforms:
  HackerOne (hackerone.com)
  Bugcrowd (bugcrowd.com)
  Synack (invite-only, paid)
  Intigriti (European focus)

Scope types:
  In-scope:  Specific domains/IPs you can test
  Out-scope: Production databases, third-party services, DoS attacks

Best targets for beginners:
  - Web applications (SQLi, XSS, IDOR, SSRF)
  - API endpoints
  - Authentication flows

Tips:
  - Read the program policy carefully
  - Test on staging if available
  - Always document with screenshots and HTTP traffic
  - Responsible disclosure: report immediately, don't exploit further
```
