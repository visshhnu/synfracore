# Network Security Certification Guide

## Top Certifications

| Cert | Provider | Level | Cost | Format |
|------|----------|-------|------|--------|
| **CompTIA Security+** | CompTIA | Entry | Check the official site | Max 90 questions (multiple-choice + performance-based), 90 min |
| **CCNA Security / CyberOps** | Cisco | Intermediate | Check the official site | MCQ |
| **CCNP Security** | Cisco | Advanced | Check the official site | Multiple exams |
| **CEH** | EC-Council | Intermediate | Check the official site | 125 MCQ, 4 hrs |
| **CISSP** | ISC² | Advanced | Check the official site | Check the official site |
| **CompTIA Network+** | CompTIA | Entry | Check the official site | MCQ + performance |

Prices and formats change often and vary by country, so check each provider's own page before you book.

---

## CompTIA Security+ (SY0-801, V8) — Exam Domains

| Domain | Weight |
|--------|--------|
| General Security Concepts | 16% |
| Threats, Vulnerabilities, and Attacks | 24% |
| Security Architecture | 19% |
| Security Operations | 27% |
| Security Program Management and Oversight | 14% |

**Format:** Max 90 questions, 90 minutes, 750 on a scale of 100 to 900. V8 launched November 17, 2026; V7 (SY0-701) retires June 11, 2027 for the English exam. Source: comptia.org (Security+ V8 page).

---

## Must-Know Concepts

```
NETWORK ATTACK TYPES:
  MITM (Man-in-the-Middle): intercept communications
    Defenses: TLS/HTTPS, certificate pinning, MFA
  
  DDoS: volumetric (UDP flood), protocol (SYN flood), application (HTTP flood)
    Defenses: CDN, rate limiting, scrubbing centers (Cloudflare, Akamai)
  
  ARP Poisoning: associate attacker MAC with victim IP
    Defenses: Dynamic ARP Inspection (DAI), static ARP entries
  
  DNS Spoofing: corrupt DNS cache with false records
    Defenses: DNSSEC, DNS over HTTPS (DoH), DNS over TLS (DoT)
  
  VLAN Hopping: switch spoofing or double tagging
    Defenses: disable trunking on access ports, native VLAN != data VLAN

NETWORK SECURITY CONTROLS:
  Firewall types:
    Packet filtering: layer 3/4, stateless, based on IP/port rules
    Stateful: tracks connections, allows established sessions
    NGFW (Next-Gen): application-aware, IPS, URL filtering, SSL inspection
  
  IDS vs IPS:
    IDS: Intrusion Detection (alerts only, passive — out of band)
    IPS: Intrusion Prevention (blocks inline, active — in path)
  
  Network segmentation:
    VLANs: logical isolation at layer 2
    DMZ: semi-trusted zone between internet and internal (web servers)
    Zero trust: never trust, always verify (no implicit trust by network location)
  
  VPN types:
    Site-to-site: connect two networks (IPSec)
    Client-to-site: remote workers (OpenVPN, WireGuard, SSL VPN)
    Split tunneling: only corporate traffic over VPN
```

---

## Firewall & Network Commands

```bash
# Only test systems you own or have written permission to test.
# Linux iptables
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
iptables -A INPUT -s 10.0.0.0/8 -j DROP
iptables -L -n -v --line-numbers
iptables-save > /etc/iptables/rules.v4

# nftables (modern replacement)
nft add rule inet filter input tcp dport 443 accept
nft list ruleset

# Firewall analysis
nmap -sA 10.10.10.5    # your lab VM only — ACK scan — detect firewall rules
tcpdump -i eth0 'port 80 or port 443'   # Capture traffic
wireshark          # GUI traffic analysis

# Network security checks
ss -tlnp           # Open TCP listening ports
netstat -an        # All connections
arp -a             # ARP table (spot poisoning)
```

**Practise safely — concepts, detection and fixes (no commands):**

- **Automated vulnerability and service scanners.** These tools send many requests to find known weaknesses or misconfigurations. **Practise:** against your own lab VM only. **Detect:** bursts of requests and errors, scanner signatures in web logs, and IDS alerts. **Fix:** patch known issues, remove default content and unused services, and rate-limit and monitor.

Only test systems you own or have written permission to test.

---

## Study Path

```
Entry → Security+:
  Professor Messer free videos (professormesser.com) → Jason Dion Udemy course
  Practice: CompTIA CertMaster, ExamCompass

Intermediate → CCNA CyberOps:
  Cisco NetAcad free learning path
  Focus: SOC operations, security monitoring, incident response

Advanced → CISSP:
  Minimum 5 years experience required
  Domains: Security & Risk, Asset Security, Security Arch, Network Security,
           IAM, Security Assessment, Security Ops, SDLC
  Study: (ISC)² official guide + Sunflower summary + 1000s of practice questions
```

## Revision Notes
```
Security+ SY0-801 (V8): entry level, broad coverage, good first cert
  Passing score, length and format: CompTIA's V8 exam page (checked 2026-12-12 for this site's certification facts)

ATTACK TYPES TO MEMORISE:
  MITM → certificate pinning + TLS
  DDoS → CDN + rate limiting + scrubbing
  ARP → DAI (Dynamic ARP Inspection)
  DNS → DNSSEC + DoH/DoT
  VLAN hopping → disable auto-trunking, set native VLAN

FIREWALLS: packet filter (stateless) < stateful < NGFW (app-aware)
IDS (detect, passive) vs IPS (prevent, inline)
DMZ: web servers between two firewalls (internet → DMZ → internal)
Zero Trust: verify every request regardless of network location
```
