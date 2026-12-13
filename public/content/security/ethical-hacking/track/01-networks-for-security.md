# Module 1 — How Computers and Networks Work, for Security

> Every attack and every defence you will ever study travels over a network. If you can read an IP address, a port and a DNS lookup, you can already see half of what a security analyst sees.

## Goal

By the end of this module you can:

- explain what an IP address, a port and a protocol are, in your own words;
- tell TCP from UDP and describe the TCP three-way handshake;
- follow a web request from typing a name to getting a page (DNS, TCP, TLS, HTTP);
- read a simple HTTP request and spot what matters for security;
- capture and read your **own** network traffic safely.

**Before you start:** no prior knowledge is needed. If you want more depth afterwards, the [Network Security fundamentals page](/academies/security/network-security/fundamentals) builds on this module.

## The big picture: a network is a postal system

:::simple
A network is a set of devices that pass small messages (packets) to each other. Every packet has an address on it, like a letter, so the network knows where to deliver it.
:::

**Analogy.** Think of a large apartment building with a post room:

- The **building's street address** is the **IP address** — it gets the letter to the right building (computer).
- The **flat number** is the **port** — it gets the letter to the right person (program) inside that building.
- The **language the letter is written in** is the **protocol** — both sides must agree on it, or the letter makes no sense.
- The **phone book in the lobby** is **DNS** — it turns a name you remember ("lab.example") into the street address the post room needs.

Security work is mostly asking: *who is sending letters to which flats, in which language, and should they be?*

## IP addresses

An **IP address** identifies a device on a network. The most common form today is **IPv4**: four numbers from 0 to 255 separated by dots, for example `10.10.10.5`.

Some ranges are **private** — they are used inside homes and companies and are never routed on the public internet. They are defined in RFC 1918 (an RFC is a published internet standard):

| Private range | Written in CIDR | Typical use |
|---|---|---|
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 | Company networks, labs |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 | Company networks, cloud |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 | Home routers |

**CIDR notation** such as `10.10.10.0/24` means "the first 24 bits are the network part". A /24 network holds 256 addresses (10.10.10.0 to 10.10.10.255). In this course, **10.10.10.5 is always your own lab VM** and **10.10.10.0/24 is your own lab network** — Module 5 shows you how to build it.

**IPv6** addresses are longer (for example `fe80::1`) because the world ran out of IPv4 addresses. The ideas — address, port, protocol — are the same.

Two other addresses you will meet:

- **127.0.0.1** (also called *localhost* or the *loopback address*) always means "this computer itself".
- A **MAC address** (for example `08:00:27:ab:cd:ef`) is the hardware address of a network card. It is used to deliver a packet on the *local* network segment; IP addresses are used to route it between networks.

## Ports: which program gets the message

A computer runs many programs that talk on the network at once — a web server, a remote-login service, a database. **Ports** keep their messages apart. A port is a number from 0 to 65535. Ports 0–1023 are the **well-known ports**, reserved for common services.

| Port | Protocol | Service | Why security people care |
|---|---|---|---|
| 22 | TCP | SSH (secure remote login) | Common target for password guessing; should use keys, not passwords |
| 25 | TCP | SMTP (sending email) | Misconfigured mail servers can be abused to send spam |
| 53 | UDP/TCP | DNS | DNS logs show which names a device looked up |
| 80 | TCP | HTTP (web, unencrypted) | Anything sent here can be read in transit |
| 443 | TCP | HTTPS (web over TLS, the encryption layer explained below) | The encrypted version of port 80 |
| 445 | TCP | SMB (Windows file sharing) | Should never be open to the internet |
| 3306 | TCP | MySQL database | A database should not be reachable from outside |
| 3389 | TCP | RDP (Windows remote desktop) | Should sit behind a VPN, never open to the internet |

A port is **open** when a program is listening on it and **closed** when nothing is. Every open port is a door. The set of all doors a system exposes is its **attack surface**, and the first job of a defender is to keep that surface as small as the business allows.

## TCP and UDP: two ways to send

Two transport protocols carry almost all traffic:

- **TCP (Transmission Control Protocol)** is reliable. It sets up a connection first, numbers every piece of data, and re-sends anything that gets lost. Web, email and SSH use TCP.
- **UDP (User Datagram Protocol)** is fire-and-forget. No connection, no guarantee of delivery, but very fast. DNS lookups, video calls and online games use UDP.

### The TCP three-way handshake

Before any data moves over TCP, the two sides agree to talk in three steps:

```flow
{
  "title": "TCP three-way handshake",
  "layout": "flow",
  "steps": [
    { "label": "SYN", "sublabel": "Client → server", "detail": "\"I'd like to talk. My starting number is X.\"", "color": "blue" },
    { "label": "SYN-ACK", "sublabel": "Server → client", "detail": "\"OK. I got X. My starting number is Y.\"", "color": "purple" },
    { "label": "ACK", "sublabel": "Client → server", "detail": "\"Got Y. Let's go.\" — data can now flow", "color": "green" }
  ]
}
```

Why this matters for security: a server that answers a SYN with a SYN-ACK is telling the world "something is listening on this port". That is exactly how port scanners find open ports, and it is also why a defender's firewall log full of SYN packets to many different ports from one address is a classic sign that someone is scanning.

## DNS: turning names into addresses

Computers route by IP address, but people remember names. **DNS (Domain Name System)** is the internet's phone book.

When you type a name into a browser:

1. Your computer checks its own cache. If the answer is there, it is used.
2. If not, it asks a **DNS resolver** — usually run by your router, your ISP or your company.
3. The resolver asks the DNS servers responsible for that name and gets back a **record**.
4. Your computer now has the IP address and can connect.

Common record types:

| Record | Holds | Example use |
|---|---|---|
| A | An IPv4 address | lab.example → 10.10.10.5 |
| AAAA | An IPv6 address | The IPv6 version of the above |
| CNAME | An alias to another name | www.lab.example → lab.example |
| MX | The mail server for a domain | Where email for the domain is delivered |
| TXT | Free text | Email-security records such as SPF |

**Security angle:** DNS is one of the richest log sources a defender has. Almost every connection starts with a lookup, so a device suddenly looking up hundreds of random-looking names, or a name nobody in the company has ever used, is worth a closer look.

## HTTP and HTTPS: how the web talks

**HTTP** is the protocol of the web. A browser sends a **request**; the server sends back a **response**. **HTTPS** is HTTP inside a **TLS** tunnel, which encrypts the traffic so others on the network cannot read or change it, and proves (with a certificate) that you reached the real server.

### Annotated example: one HTTP request

Below is a request a browser might send to the web app on your own lab VM. Each line is explained underneath.

```http
POST /login HTTP/1.1
Host: lab.example
User-Agent: Mozilla/5.0
Content-Type: application/x-www-form-urlencoded
Cookie: session=4f9a2c

username=student&password=Practice123
```

- `POST /login HTTP/1.1` — the **method** (POST sends data; GET asks for a page), the **path** on the server, and the protocol version.
- `Host: lab.example` — which website on that server you want. One server can host many sites.
- `User-Agent` — what the client says it is. It is just text the client chooses, so never trust it for security decisions.
- `Content-Type` — the format of the body below.
- `Cookie: session=4f9a2c` — a token the server gave earlier so it remembers you are logged in. Whoever holds this value can act as you, which is why session cookies must only travel over HTTPS.
- The **body** — here, a username and password. Over plain HTTP anyone on the same network path could read them. Over HTTPS they are encrypted in transit.

The server answers with a **status code**:

| Code | Meaning |
|---|---|
| 200 | OK — here is what you asked for |
| 301 / 302 | Moved — go to this other address |
| 401 / 403 | Not logged in / not allowed |
| 404 | Not found |
| 500 | The server hit an error |

Lots of 401 responses for one account in a short time is a login-guessing pattern a defender should alert on; a burst of 404s from one address often means someone is probing for hidden pages.

## Putting it together: what happens when you open a website

```flow
{
  "title": "Opening https://lab.example — step by step",
  "layout": "stack",
  "steps": [
    { "label": "1. DNS lookup", "sublabel": "lab.example → 10.10.10.5", "color": "blue" },
    { "label": "2. TCP handshake", "sublabel": "SYN, SYN-ACK, ACK to port 443", "color": "purple" },
    { "label": "3. TLS handshake", "sublabel": "Certificate checked, encryption keys agreed", "color": "cyan" },
    { "label": "4. HTTP request and response", "sublabel": "GET / → 200 OK and the page", "color": "green" },
    { "label": "5. Logs written everywhere", "sublabel": "DNS resolver, firewall, web server", "color": "amber" }
  ]
}
```

Step 5 is the one beginners forget. Every step above leaves a trace somewhere. Attackers try to leave as few as possible; defenders collect and read them. Both sides need to understand steps 1–4 to make sense of step 5.

## Layers: a map, not a theory exam

You will hear about the **OSI model** (7 layers) and the **TCP/IP model** (4 layers). They are just maps of who does what:

| TCP/IP layer | What lives here | Examples from this module |
|---|---|---|
| Application | What the user's program speaks | HTTP, DNS, SSH |
| Transport | Which program, reliable or not | TCP, UDP, ports |
| Internet | Which computer, across networks | IP addresses, routing |
| Link | Which device on this local network | MAC addresses, Wi-Fi, Ethernet |

When something breaks — or something suspicious happens — the layers tell you where to look. "Can't resolve the name" is an application-layer (DNS) problem; "connection refused" means the IP was reached but no program is listening on that port.

:::tip Try it (2 minutes) — on your own computer only
1. Find your own IP address. On Windows run `ipconfig`; on Linux run `ip addr`; on macOS run `ifconfig`. Is it a private address from the table above?
2. List the ports your own computer is listening on. On Windows run `netstat -ano`; on Linux run `ss -tuln`. Pick one port and find out which program owns it.
:::

## Lab: watch your own traffic with Wireshark

**Where:** your own computer, capturing only your own traffic. Do not capture on a shared or work network without written permission — other people's traffic may be in the capture.

1. Install **Wireshark** from its official site (wireshark.org).
2. Start a capture on your active network interface.
3. In a browser, open any HTTPS website you normally use, then stop the capture after a few seconds.
4. Type `dns` in the display filter bar. Find the query for the site you opened and the answer with its IP address.
5. Change the filter to `tcp.flags.syn == 1`. Find the SYN, SYN-ACK and ACK for a connection to port 443.
6. Change the filter to `tls.handshake`. You can usually see the server name in the handshake (the SNI field), but not the page content — that part is encrypted.
7. Write down, in one line each: the DNS answer, the server's IP and port, and one thing you could **not** see because of TLS.

**Optional:** the TryHackMe "Pre Security" learning path covers the same ground with guided exercises (tryhackme.com). It is an authorised training platform.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| A port open that nobody can explain | An unneeded or forgotten service — extra attack surface | Stop and disable the service; block the port with a default-deny firewall |
| Many SYN packets from one address to many ports | Someone mapping open ports | Alert on it; keep only required ports reachable; rate-limit at the firewall |
| A device looking up hundreds of random-looking names | Possible malware or misconfiguration | Investigate the device; use DNS filtering and keep DNS logs |
| Logins over plain HTTP (port 80) | Passwords readable in transit | Serve only HTTPS; redirect 80 to 443; set cookies as Secure |
| SMB (445) or RDP (3389) reachable from the internet | High-risk services exposed | Close them to the internet; put remote access behind a VPN with MFA |

## Checklist

- ☐ I can explain IP address, port and protocol using the post-room analogy.
- ☐ I know the three private IPv4 ranges and what /24 means.
- ☐ I can name the service on ports 22, 53, 80, 443, 445 and 3389.
- ☐ I can describe TCP vs UDP and draw the three-way handshake.
- ☐ I can list the steps from typing a name to seeing a page.
- ☐ I captured my own traffic and found a DNS answer and a TCP handshake.
- ☐ I can name two network signs a defender alerts on, and the fix for each.

## Where to go next

- Deeper reading: [Network Security fundamentals](/academies/security/network-security/fundamentals).
- Next module: **Module 2 — Linux and Windows basics for security**.

Only test systems you own or have written permission to test.
