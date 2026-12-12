# Ethical Hacking — Intermediate

## Web Application Testing

```bash
# OWASP ZAP — automated web scanner (free)
# Start proxy mode: java -jar zap.jar

# Passive scan (just browse, ZAP observes)
# Active scan (ZAP actively probes for vulnerabilities)

# Common manual tests:

# 1. SQL Injection detection
sqlmap -u "https://target.com/users?id=1" --dbs --batch
sqlmap -u "https://target.com/login" --data="user=admin&pass=test" --level=5 --risk=3

# 2. Directory bruteforcing
gobuster dir -u https://target.com -w /usr/share/wordlists/dirb/common.txt -x php,txt,html,bak
feroxbuster -u https://target.com -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt

# 3. Subdomain enumeration
subfinder -d target.com -silent
amass enum -d target.com -passive
# Find subdomains via certificate transparency:
curl "https://crt.sh/?q=%.target.com&output=json" | jq '.[].name_value' | sort -u

# 4. Parameter fuzzing (find hidden params)
ffuf -u "https://target.com/api/FUZZ" -w /usr/share/seclists/Discovery/Web-Content/api/api-endpoints.txt
ffuf -u "https://target.com/user?FUZZ=1" -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt

# 5. SSRF testing
# Try: /api/fetch?url=http://169.254.169.254/latest/meta-data/
# Try: /api/fetch?url=http://localhost/admin
# Try: /api/fetch?url=file:///etc/passwd
```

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

```bash
# Hashcat — GPU password cracking
# Dictionary attack
hashcat -m 1000 hashes.txt /usr/share/wordlists/rockyou.txt

# Rules-based (mutate wordlist)
hashcat -m 1000 hashes.txt /usr/share/wordlists/rockyou.txt -r rules/best64.rule

# Brute force (short passwords only)
hashcat -m 1000 hashes.txt -a 3 '?u?l?l?l?d?d'

# Hash types: 0=MD5, 1000=NTLM, 1800=SHA-512, 3200=bcrypt, 13400=KeePass

# John the Ripper
john --format=bcrypt --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt
john --show hashes.txt

# Hydra — online brute force (VERY carefully, can lock accounts)
hydra -l admin -P /usr/share/wordlists/rockyou.txt ssh://target.com
hydra -L users.txt -P /usr/share/wordlists/rockyou.txt target.com http-post-form \
    "/login:username=^USER^&password=^PASS^:Invalid credentials"
```
