# Module 7 — Scanning and Enumeration

> A scan answers one plain question: what is actually listening on this machine? Every finding in an assessment — and every fix — starts from that list.

## Goal

By the end of this module you can:

- explain host discovery, port scanning, service detection and enumeration, and how they fit together;
- read port states (open, closed, filtered) and say what each one means;
- run a basic scan of your own lab target with Nmap and read the output line by line;
- collect banners and service details from the target, and write a **service inventory**;
- watch your own scan from the defender's side and say how it is detected and reduced.

**Before you start:** Module 1 (ports, TCP and UDP), Module 5 (your lab, with the target at **10.10.10.5**) and Module 6 (the attack-surface list). The [Network Security — Fundamentals](/academies/security/network-security/fundamentals) page covers scanning from the defender's side, and [Network Security — Intermediate](/academies/security/network-security/intermediate) shows how an intrusion-detection system spots it.

## From recon to scanning

:::simple
Recon (Module 6) told you what *might* exist. Scanning checks what is *really* there: which machines are on, which ports accept connections, and which programs answer on them. Enumeration then asks each of those programs for more detail.
:::

**Analogy.** A building inspector with the floor plans (recon) now walks the corridors. Scanning is noting which doors exist and whether each is open, locked or bricked up. Enumeration is reading the sign on each open door: "Accounts — Room 21, version 2 of the filing system". The inspector writes all of it down before judging anything.

Scanning is **active**: it sends traffic to the target, and the target's logs record it. That's why it needs written authorisation every time. In this course the only targets are your own lab: **10.10.10.5**, **lab.example** and the lab network **10.10.10.0/24**.

```flow
{
  "title": "From a network to a service inventory",
  "layout": "flow",
  "steps": [
    { "label": "1. Host discovery", "sublabel": "Which machines are up?", "detail": "10.10.10.0/24 → 10.10.10.5 is up", "color": "blue" },
    { "label": "2. Port scan", "sublabel": "Which ports are open?", "detail": "TCP 22, 80, 445 …", "color": "purple" },
    { "label": "3. Service detection", "sublabel": "What answers, which version?", "detail": "OpenSSH, Apache, Samba …", "color": "amber" },
    { "label": "4. Enumeration", "sublabel": "Ask each service for detail", "detail": "Banners, web headers, shared folders", "color": "red" },
    { "label": "5. Service inventory", "sublabel": "One table", "detail": "Input to vulnerability assessment (Module 8)", "color": "green" }
  ]
}
```

## Port states

When a scanner tries a TCP port, the target's reaction puts the port in one of three main states:

| State | What happened | What it means |
|---|---|---|
| **open** | The target answered the connection attempt with SYN-ACK (Module 1's handshake) | A program is listening and accepting connections |
| **closed** | The target answered with a reset (RST) | The machine is reachable, but nothing listens on that port |
| **filtered** | No answer at all, or an "unreachable" error | A firewall is probably dropping the traffic — the scanner can't tell what's behind it |

Nmap also reports combinations such as `open|filtered`, mostly for UDP, when it can't tell the two apart.

**UDP is slower and less certain.** UDP has no handshake. An open UDP service often doesn't reply to an empty packet, so silence could mean "open" or "filtered". UDP scans take much longer and are less exact — but services such as DNS (53) and SNMP (161) live on UDP, so they still matter.

### Two ways to test a TCP port

- **Connect scan** — the scanner completes the full three-way handshake, then closes the connection. Any user can run it, and it's the most likely to be logged by the service itself.
- **SYN scan** (also called a half-open scan) — the scanner sends SYN, reads the reply, and never completes the handshake. It needs administrator rights (`sudo`) because it builds packets directly. It is faster, but firewalls and intrusion-detection systems (IDS — tools that watch network traffic for suspicious patterns) still see it.

Neither one is invisible. That point matters more to a defender than the difference between them.

## Annotated example: scanning your lab target

Run these from your **learner VM** (10.10.10.10). Every target below is your own lab.

```bash
nmap -sn 10.10.10.0/24                                    # 1. which lab machines are up?
nmap 10.10.10.5                                           # 2. the 1,000 most common TCP ports
sudo nmap -sS -sV -p- 10.10.10.5 -oN m7-full-scan.txt     # 3. every TCP port, with versions, saved to a file
```

- `-sn` — host discovery only ("ping scan"): find which addresses in the lab network answer, without scanning their ports.
- `10.10.10.0/24` — the whole lab network (Module 1: 256 addresses).
- With no options, Nmap scans the 1,000 most commonly used TCP ports.
- `-sS` — a SYN scan (needs `sudo`).
- `-sV` — service and version detection: Nmap talks to each open port and matches the replies against its database of known programs.
- `-p-` — all 65,535 TCP ports, not just the common ones. Services on unusual ports are easy to miss without this.
- `-oN m7-full-scan.txt` — save normal output to a file, so your notes have evidence.

Part of the output from a typical deliberately vulnerable target looks like this (your versions may differ):

```text
Nmap scan report for 10.10.10.5
Host is up (0.00051s latency).
Not shown: 65512 closed tcp ports (reset)
PORT     STATE SERVICE     VERSION
22/tcp   open  ssh         OpenSSH 4.7p1 Debian 8ubuntu1 (protocol 2.0)
23/tcp   open  telnet      Linux telnetd
80/tcp   open  http        Apache httpd 2.2.8 ((Ubuntu) DAV/2)
139/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)
445/tcp  open  netbios-ssn Samba smbd 3.X - 4.X (workgroup: WORKGROUP)
3306/tcp open  mysql       MySQL 5.0.51a-3ubuntu5
```

How to read it:

- `Host is up` — the target answered. `latency` is how long it took — tiny, because the VM is on the same machine.
- `Not shown: 65512 closed tcp ports (reset)` — Nmap hides the closed ports and lists only the interesting ones. "reset" tells you how it knew they were closed.
- Each line is **port/protocol**, **state**, the **service** Nmap believes it is, and the **version** it detected.
- `23/tcp telnet` — telnet sends everything, passwords included, as plain text (Module 1). Seeing it open at all is already a finding.
- `OpenSSH 4.7p1`, `Apache httpd 2.2.8`, `MySQL 5.0.51a` — very old versions. In Module 8 you will look each one up in vulnerability databases.
- `3306/tcp mysql` — a database reachable from the network. Databases normally should only accept connections from the application servers that need them.

Version detection is a **best guess** based on how the service replies. Treat it as a lead to confirm, not a fact.

:::tip Try it (2 minutes) — on your learner VM
Run `nmap 10.10.10.5` twice: once with the target running, once with it shut down. Compare the first three lines of the output. What told you the host was down?
:::

## Enumeration: asking services for detail

Enumeration means connecting to each open service and reading what it tells anyone who asks. Everything below targets your lab only.

**Banners.** Many services greet a new connection with a line that names their software:

```bash
nc -nv 10.10.10.5 22            # read the SSH greeting, then press Ctrl+C
```

- `nc` (netcat) opens a plain TCP connection. `-n` skips DNS lookups and `-v` prints connection details.
- The SSH service replies with a line beginning `SSH-2.0-` followed by its software and version.

**Web servers.** The response headers often say what software runs the site:

```bash
curl -I http://lab.example/
curl http://lab.example/robots.txt
```

- `-I` asks for the headers only. Look at `Server:` and any `X-Powered-By:` line.
- `robots.txt` is a public file that tells search engines which paths to skip. It is not a security control — it often lists exactly the paths someone wanted hidden.

**File shares.** Windows-style file sharing (SMB, ports 139 and 445) can list its shared folders:

```bash
smbclient -L //10.10.10.5 -N
```

- `-L` lists the shares on the server and `-N` means "no password". If the list appears, the server allows anonymous listing — a finding in itself.

You're **reading what the services offer**, not logging in or changing anything. Record each answer in your notes along with the command that produced it.

## Doing it responsibly in real engagements

- Scan only the addresses and times written in the rules of engagement (Module 4).
- Start gently. A full-speed scan can overload fragile devices such as old printers or industrial controllers. Real engagements agree on scan speed and windows in advance.
- Tell the client's operations team when you start and stop, if the RoE says so, so a real attack isn't mistaken for your test — or the other way round.
- Keep every output file. The report (Module 13) has to show evidence.

## Lab: write a service inventory — and watch yourself from the other side

**Where:** your learner VM (10.10.10.10) and your target VM (10.10.10.5) only.

1. On the **target**, start a packet capture that shows only traffic from your learner VM: `sudo tcpdump -n -i eth0 host 10.10.10.10` (use your interface name from Module 5).
2. On the **learner**, run `nmap 10.10.10.5`. Watch the capture on the target. Write down what a defender would see: one source address, many different destination ports, in a few seconds.
3. Run the full scan from the annotated example and keep the file.
4. Run the three enumeration examples (banner, web headers, share list). Note each answer.
5. Build a **service inventory** table with these columns: *port*, *protocol*, *service*, *version (as detected)*, *how confirmed* (Nmap, banner, headers), *notes*.
6. For each row, add one line: *Should this service be reachable from the network at all?*
7. Revert the target to its clean snapshot when you finish.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| One source touching many ports in seconds (firewall or IDS logs) | A port scan | Alert on it; block at the firewall if it's not an authorised test; check what was exposed |
| Services listening that nobody can explain | Unneeded software, or a leftover test install | Remove or disable it; keep a list of approved services per server |
| Telnet, FTP or other clear-text services open | Passwords and data travel unencrypted | Replace with SSH or SFTP; disable the old service |
| A database port reachable from the whole network | Anyone on the network can try to connect | Bind it to localhost or restrict it with a firewall to the app servers only |
| Detailed version banners in replies and headers | Outsiders learn exactly what to look up | Reduce banners (for example `ServerTokens Prod` in Apache); patching still matters more |
| Shares listed without a password | Anonymous access is allowed | Disable anonymous access and old SMB versions; require authentication |
| A firewall that only filters some ports | A default-allow rule set | Default deny inbound; allow only what's needed, per source |

## Checklist

- ☐ I can explain host discovery, port scanning, service detection and enumeration in order.
- ☐ I can tell open, closed and filtered ports apart, and explain why UDP is less certain.
- ☐ I know a SYN scan and a connect scan are both visible to defenders.
- ☐ I scanned only my own lab and saved the output to a file.
- ☐ I collected banners, web headers and a share list from my lab target.
- ☐ I watched my own scan in a packet capture on the target.
- ☐ I wrote a service inventory and marked which services shouldn't be exposed.

## Where to go next

- Deeper reading: [Network Security — Fundamentals](/academies/security/network-security/fundamentals) (defensive scanning) and [Network Security — Intermediate](/academies/security/network-security/intermediate) (intrusion detection).
- Next module: **Module 8 — Vulnerability assessment and CVSS**, where your service inventory becomes a prioritised list of weaknesses.

Only test systems you own or have written permission to test.
