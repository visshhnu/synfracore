# Module 6 — Reconnaissance and OSINT

> Most of what an attacker learns about an organisation, they learn without touching a single one of its servers. Defenders who look first find the same things — and fix them before anyone else notices.

## Goal

By the end of this module you can:

- explain what reconnaissance is and why every assessment starts with it;
- tell passive reconnaissance from active reconnaissance, and say which one needs written permission;
- name the main open sources (OSINT) and what each one can reveal;
- read DNS records for a domain and explain what each record tells you;
- check your own digital footprint and an organisation's exposure the way a defender would;
- turn findings into an **attack-surface list** that defenders can act on.

**Before you start:** Modules 1 (DNS), 4 (scope and authorisation) and 5 (your lab). The [Ethical Hacking — Fundamentals](/academies/security/ethical-hacking/fundamentals) page has a short reconnaissance section you can read alongside this one.

## What reconnaissance is

:::simple
Reconnaissance ("recon") means gathering information about a target before testing it. OSINT — open-source intelligence — is recon that uses only information anyone can find publicly.
:::

**Analogy.** Before a fire-safety inspector visits a building, they read the floor plans, the list of tenants and the last inspection report. They learn where the exits are and which floors are hardest to evacuate — all before they walk through the front door. Recon is that reading. Trying the doors comes later, and only with permission.

Recon answers three questions:

1. **What exists?** Domains, subdomains, IP address ranges, cloud services, apps, email systems.
2. **What is it built with?** Web servers, frameworks, content-management systems, third-party services.
3. **Who works there and how?** Roles, email-address formats, the technologies named in job adverts.

The output is an **attack surface**: every point where an outsider could interact with the organisation. A large attack surface isn't a vulnerability by itself, but every forgotten item on it is a place where patches and monitoring may be missing.

## Passive and active reconnaissance

| | Passive | Active |
|---|---|---|
| **What it is** | Reading information that is already public, without sending anything to the target's systems | Sending traffic to the target's systems: DNS queries to its servers, connections, scans |
| **Examples** | Search engines, the company website read normally, certificate logs, job adverts, public code repositories | Querying the target's own DNS servers, scanning ports (Module 7), requesting web pages in bulk |
| **Visible to the target?** | Usually not | Yes — it appears in their logs |
| **Permission** | Inside a real engagement, only within the written scope | **Always written authorisation.** In this course: only 10.10.10.5 and lab.example |

Two cautions apply even to passive work:

- **Scope still applies.** Researching a real company is part of an engagement only if the engagement's scope says so. Outside an engagement, keep to your own footprint and to fictional or lab targets.
- **Personal data is still personal data.** OSINT often turns up names, photos and contact details. Collect only what the engagement needs, store it securely, and delete it when the engagement ends. Never use found passwords or leaked data to log in anywhere — that is unauthorised access (Module 4), whatever the source.

```flow
{
  "title": "The reconnaissance cycle",
  "layout": "flow",
  "steps": [
    { "label": "1. Scope", "sublabel": "What may I look at?", "detail": "Written authorisation and rules of engagement (Module 4)", "color": "slate" },
    { "label": "2. Passive sources", "sublabel": "Public information", "detail": "DNS, certificate logs, website, job adverts, code repositories", "color": "blue" },
    { "label": "3. Organise", "sublabel": "One list", "detail": "Names, addresses, technologies, people roles — with the source of each", "color": "purple" },
    { "label": "4. Active checks", "sublabel": "Lab or in-scope only", "detail": "Confirm what is live (Module 7)", "color": "amber" },
    { "label": "5. Attack-surface list", "sublabel": "Hand to defenders", "detail": "What exists, what is exposed, what to fix first", "color": "green" }
  ]
}
```

## The main open sources

| Source | What it can reveal | Defender's question |
|---|---|---|
| **The organisation's own website** | Products, office locations, staff names, technologies in page footers | Do pages reveal internal names or software versions they don't need to? |
| **DNS records** | Mail providers, subdomains, verification records for cloud services | Do old records still point at systems nobody maintains? |
| **Certificate Transparency logs** | Every publicly trusted TLS certificate issued for a domain, including subdomain names | Do certificate names reveal internal projects or test systems? |
| **Search engines** | Indexed pages, documents, login portals | Are internal documents or admin pages indexed by mistake? |
| **Job adverts** | Exact products and versions in use ("experience with *product X version Y* required") | Are adverts giving away more detail than needed? |
| **Public code repositories** | Source code, configuration files — sometimes passwords or API keys committed by mistake | Is secret scanning turned on, and are leaked keys rotated? |
| **Social and professional networks** | Staff names, roles, email formats, office photos with badges or screens | Is staff awareness training covering what not to post? |
| **Registration data (WHOIS / RDAP)** | Who registered a domain, when, and which name servers it uses | Is registration contact data generic (a role mailbox, not a person)? |
| **Breach-notification services** | Whether an email address appeared in a known data breach | Are affected staff told and made to change reused passwords? |
| **Document metadata** | Author names, usernames, software versions, sometimes file paths, hidden inside published files | Is metadata removed before documents are published? |

**Certificate Transparency** (CT) needs a word of explanation. Browsers only trust a certificate if it has been recorded in public, append-only CT logs. That keeps certificate authorities honest — but it also means every subdomain that ever got a public certificate is listed for anyone to read. Defenders use the same logs to spot certificates issued for their domains that they didn't request.

## DNS records: what each one tells you

You met A records and CNAMEs in Module 1. In recon, these records matter most:

| Record | Holds | Why recon cares |
|---|---|---|
| **A / AAAA** | IPv4 / IPv6 address of a name | Where a service actually lives |
| **CNAME** | An alias pointing to another name | Often reveals a cloud or SaaS provider behind a friendly name |
| **MX** | The mail servers for a domain | Which email provider the organisation uses |
| **TXT** | Free text — often SPF, DMARC and service-verification strings | Shows email security settings and which cloud services the domain has verified |
| **NS** | The domain's authoritative name servers | Who runs DNS for the domain |

**SPF** (a TXT record listing which servers may send mail for a domain), **DKIM** (a digital signature added to each outgoing email, checked with a public key published in DNS) and **DMARC** (a TXT record at `_dmarc.<domain>` saying what receivers should do with mail that fails those checks) are important defensive records. A domain with no DMARC policy is easier to impersonate in phishing emails.

**Zone transfers.** DNS servers can copy an entire zone — every record — to a secondary server. That copy is called a **zone transfer (AXFR)**. It should be allowed only to the organisation's own secondary servers. A server that hands the whole zone to anyone who asks gives away a complete map of the domain. Defenders check this on their own servers and restrict it.

## Annotated example: reading DNS records in your lab

Your lab has no real DNS server, so you will run a tiny one on your **learner VM**, listening only on `127.0.0.1`. It serves a made-up zone for `lab.example` that you control.

Create a file `lab-dns.conf` on the learner VM:

```text
# A private DNS server for the lab only — listens on this VM's loopback address
listen-address=127.0.0.1
bind-interfaces
port=5300
no-resolv
no-hosts
host-record=lab.example,10.10.10.5
host-record=www.lab.example,10.10.10.5
host-record=app.lab.example,10.10.10.5
host-record=dev-old.lab.example,10.10.10.5
mx-host=lab.example,mail.lab.example,10
host-record=mail.lab.example,10.10.10.5
txt-record=lab.example,"v=spf1 mx -all"
```

Install `dnsmasq` (while the learner VM still has its temporary NAT adapter from Module 5), start it with this file, and query it:

```bash
sudo dnsmasq --no-daemon --conf-file=lab-dns.conf     # leave this running in one terminal
dig @127.0.0.1 -p 5300 lab.example A +short           # in a second terminal
dig @127.0.0.1 -p 5300 lab.example MX +short
dig @127.0.0.1 -p 5300 lab.example TXT +short
dig @127.0.0.1 -p 5300 dev-old.lab.example A +short
```

What each part means:

- `dnsmasq --no-daemon` runs the small DNS server in the foreground, so you can stop it with Ctrl+C.
- `listen-address=127.0.0.1` and `bind-interfaces` keep it on the learner VM itself — nothing else on any network can query it.
- `dig` is the standard DNS lookup tool. `@127.0.0.1 -p 5300` says *which* server to ask (your lab server, on port 5300) instead of the system's normal resolver.
- `A`, `MX`, `TXT` choose the record type. `+short` prints only the answer.
- The MX answer `10 mail.lab.example.` means mail for the domain goes to `mail.lab.example`, with priority 10 (lower numbers are tried first).
- The TXT answer `"v=spf1 mx -all"` is an SPF record: only the domain's MX servers may send its mail, and `-all` tells receivers to reject everything else.
- `dev-old.lab.example` answering at all is the interesting finding. A name like that often marks a forgotten test system — exactly what a defender wants on the attack-surface list.

:::tip Try it (2 minutes) — your own footprint
Search for your own full name in a search engine, in quotes. Then check your own email address on a breach-notification service such as Have I Been Pwned. Write down one thing you found that you'd rather wasn't public, and one setting you'll change.
:::

## Lab: build an attack-surface list

**Where:** your learner VM, your own accounts, and the fictional zone above. Do not research any real organisation or person other than yourself.

1. Run the DNS server and queries from the annotated example. Add two more `host-record` lines of your own (for example `vpn.lab.example` and `staging.lab.example`), restart the server and query them.
2. Query a name that does **not** exist, such as `nothere.lab.example`. Note what `dig` prints without `+short` — look for `status: NXDOMAIN`, which means "no such name".
3. Create a document in a word processor on your own computer and save it. Inspect its metadata: on Linux, install `exiftool` and run `exiftool yourfile.docx`; on Windows, right-click the file → Properties → Details. Note every personal detail it holds. Then remove it (on Windows: "Remove Properties and Personal Information") and check again.
4. Do the self-OSINT from the try-it box properly: your name, your usernames, your email addresses, and your photos. Tighten the privacy settings you find.
5. Write an **attack-surface list** for `lab.example`, as a table with these columns: *item*, *type* (domain, mail, service, document), *source* (where you found it), *why it matters*, *suggested owner*. Include `dev-old.lab.example`, the mail setup and the SPF record.
6. Add one line at the top: "Scope: lab.example and 10.10.10.0/24, my own lab, authorised by me." Keep it with your Module 4 authorisation.

Stop the DNS server with Ctrl+C when you finish.

## Detect and fix

| What a defender finds | What it might mean | How to fix or reduce it |
|---|---|---|
| Subdomains in certificate logs or DNS that nobody recognises | Forgotten test or old systems, often unpatched and unmonitored | Keep an asset inventory; decommission or patch and monitor; remove stale DNS records |
| A CNAME pointing at a cloud service the organisation no longer uses | Someone else could claim that cloud resource and serve content on your name ("subdomain takeover") | Remove the CNAME when the service is retired; review DNS regularly |
| The DNS server answers zone-transfer requests from anywhere | The whole zone is readable by outsiders | Allow transfers only to your own secondary servers |
| No DMARC record, or SPF missing | The domain is easy to spoof in phishing emails | Publish SPF, DKIM and a DMARC policy; move DMARC towards `p=reject` once reports are clean |
| Passwords or API keys in a public repository | Anyone can use them | Revoke and rotate the secret first, then remove it from history; enable secret scanning |
| Published documents with author names and internal paths in their metadata | Staff names and internal structure leak | Strip metadata before publishing; make it part of the release checklist |
| Job adverts listing exact product versions | Tells outsiders precisely what to look up | Describe skills, not exact versions |
| Staff posting photos of screens, badges or whiteboards | Credentials, internal names or badge designs leak | Awareness training; clear-desk and photo rules |
| Unusual bursts of DNS lookups or web requests mapping your site | Someone is doing active recon on you | Log and alert on it; make sure only intended services are exposed |

## Checklist

- ☐ I can explain recon, OSINT and the attack surface in my own words.
- ☐ I can tell passive from active recon, and I know active recon needs written authorisation.
- ☐ I know that found passwords and leaked data must never be used to log in.
- ☐ I can name five open sources and what each reveals.
- ☐ I can read A, CNAME, MX, TXT and NS records, and explain SPF, DMARC and zone transfers.
- ☐ I ran my own lab DNS server and queried it with `dig`.
- ☐ I checked and removed the metadata from one of my own documents.
- ☐ I wrote an attack-surface list for lab.example with a source for every item.

## Where to go next

- Deeper reading: [Ethical Hacking — Fundamentals](/academies/security/ethical-hacking/fundamentals) and [DNS Security](/academies/security/network-security/fundamentals).
- Next module: **Module 7 — Scanning and enumeration**, where you confirm which services are actually live on your lab target.

Only test systems you own or have written permission to test.
