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

## Active Directory Attacks — Concepts, Detection and Fixes

Practise these only in your own lab domain or in the Active Directory rooms on TryHackMe or Hack The Box. Only test systems you own or have written permission to test.

**Concepts**

- **Kerberos tickets.** Active Directory proves identity with Kerberos tickets: a ticket-granting ticket (TGT) when a user signs in, then a service ticket for each service they open. Tickets are held in the memory of the signed-in machine (the LSASS process on Windows). Someone with administrator rights on that machine can copy tickets out of memory and reuse them elsewhere ("pass-the-ticket"). An ordinary domain user can also request service tickets for service accounts and try to crack weak service-account passwords offline ("Kerberoasting").
- **DCSync.** Domain controllers keep each other up to date through directory replication. Any account that holds the directory-replication rights can ask a domain controller for that data — including password hashes — as if it were another domain controller. DCSync is the abuse of those rights by an account that is not a domain controller.
- **Attack-path mapping.** Graph tools show which users, groups and machines lead to Domain Admin. Defenders use the same idea to find and close the shortest paths first.

**How defenders detect it**

- **DCSync:** Windows Security Event ID 4662 ("An operation was performed on an object") on a domain controller, where the properties accessed are the directory-replication rights (shown as GUIDs in the event) and the account is not a domain controller's computer account. Directory Service Access auditing must be on for this event to be written.
- **Kerberoasting and ticket abuse:** unusual Event ID 4769 ("A Kerberos service ticket was requested") patterns — one account requesting tickets for many services in a short time, or tickets using older, weaker encryption types the domain no longer needs.
- **Ticket theft from memory:** Sysmon Event ID 10 (ProcessAccess) where an unexpected process opens LSASS.

**How to fix it**

- **Restrict replication rights** to domain controllers only, and review who holds them on a schedule.
- **Protected Users group** for privileged accounts: Windows stops caching their credentials on the devices they sign in to.
- **Credential Guard:** virtualization-based security protects NTLM hashes and Kerberos tickets, so administrator access to the machine is no longer enough to read them.
- **Windows LAPS:** every machine's local administrator password is unique, managed and backed up automatically, so one stolen password doesn't open every machine.
- **Tiered admin model:** domain admin accounts sign in only to domain controllers and dedicated admin workstations — never to ordinary servers or laptops, where their tickets could be copied.
- Give service accounts long random passwords, or use group Managed Service Accounts.

## Post-Exploitation and Pivoting

**Practise safely — concepts, detection and fixes (no commands):**

- **Exploitation frameworks and exploit code.** See **Ethical Hacking › Intermediate › Metasploit Framework** for the concepts. **Practise:** TryHackMe / Hack The Box rooms, or your own lab VM. **Detect:** unusual outbound connections and odd child processes. **Fix:** patching, egress filtering, and least privilege.
- **Pivoting and lateral movement.** After a first foothold, an attacker uses that machine to reach internal systems it can see. **Practise:** TryHackMe / Hack The Box pivoting rooms. **Detect:** new tunnels or proxies on servers, internal connections from hosts that never made them before, and logons from unusual sources. **Fix:** network segmentation, least privilege, restricted admin protocols, and monitoring of internal (east-west) traffic.

Only test systems you own or have written permission to test.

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
