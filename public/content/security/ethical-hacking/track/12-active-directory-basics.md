# Module 12 — Active Directory Basics

> In most companies that run Windows, one system decides who can log in to every computer, open every file share and read every mailbox: Active Directory. Whoever controls it controls the company — which is why defenders protect it first.

## Goal

By the end of this module you can:

- explain what Active Directory (AD) is: domains, domain controllers, forests, organisational units, users, groups and Group Policy;
- explain how Kerberos sign-in works — tickets, and the domain controller's part in it — and why NTLM is legacy;
- name the most powerful groups and explain the tiered admin model;
- explain the common AD weaknesses as concepts, with how defenders detect and fix them;
- build a small lab domain of your own (or use an authorised platform), set a password policy and auditing, and read sign-in events.

**Before you start:** Module 1 (DNS), Module 9 (LDAP), Module 10 (passwords, hashing and MFA) and Module 11 (least privilege and admin groups). The [Ethical Hacking — Advanced](/academies/security/ethical-hacking/advanced) page links to the Active Directory attack concepts, with detection and fixes.

## What Active Directory is

:::simple
**Active Directory** is Microsoft's directory service: one central database of users, computers and groups for a whole organisation, plus the services that check sign-ins against it. Instead of a separate account on every computer, each person has one account that works everywhere they're allowed.
:::

**Analogy.** A company's security office. It issues every staff badge, keeps the list of which badges open which doors, and changes the rules for every building at once. If someone can forge badges in that office, every door in the company is open.

| Term | Meaning |
|---|---|
| **Domain** | A group of users, computers and groups managed together, named like a DNS name — in this lab, `ad.lab.example` |
| **Domain controller (DC)** | A server that holds the AD database and checks sign-ins. Most domains have two or more for resilience |
| **Forest** | One or more domains sharing a schema (the definition of what kinds of objects and fields the directory can hold) and trusting each other. The forest is the real security boundary |
| **Organisational unit (OU)** | A folder inside a domain for organising objects, for example *Staff*, *Admins*, *Servers* — and for applying policies to them |
| **Group** | A set of users (or computers) that are given permissions together |
| **Group Policy Object (GPO)** | A bundle of settings — password rules, audit settings, software restrictions — applied to every user or computer in an OU |
| **DNS** | AD depends on it. Computers find domain controllers by asking DNS for special service (SRV) records |
| **LDAP** | The protocol programs use to read and search the directory (Module 9) |

### The most powerful groups

| Group | What its members can do |
|---|---|
| **Domain Admins** | Administer every computer in the domain |
| **Enterprise Admins** | Administer every domain in the forest |
| **Administrators** (on the DC) | Full control of the domain controllers |
| **Schema Admins** | Change the structure of the directory itself |

Membership of these groups should be tiny, watched, and used only for directory administration.

## How Kerberos sign-in works

AD's main sign-in protocol is **Kerberos**. Each domain controller runs a **Key Distribution Center (KDC)**. Instead of sending your password to every server, you prove who you are once and receive **tickets**.

```flow
{
  "title": "Kerberos sign-in in an AD domain",
  "layout": "flow",
  "steps": [
    { "label": "1. User signs in", "sublabel": "Proves knowledge of the password", "detail": "The password itself is not sent over the network", "color": "blue" },
    { "label": "2. KDC on the DC", "sublabel": "Issues a TGT", "detail": "Ticket-granting ticket — a pass for asking for more tickets (event 4768)", "color": "purple" },
    { "label": "3. User asks for a service", "sublabel": "Shows the TGT", "detail": "For example, a file share", "color": "slate" },
    { "label": "4. KDC issues a service ticket", "sublabel": "For that one service", "detail": "Encrypted with a key from the service account's password (event 4769)", "color": "amber" },
    { "label": "5. Service accepts the ticket", "sublabel": "Access granted", "detail": "Then checks the user's permissions", "color": "green" }
  ]
}
```

- The **TGT (ticket-granting ticket)** is like a wristband at an event: shown at each stall, it gets you a specific pass without proving your identity again.
- Each **service ticket** is protected with a key derived from the **service account's password**. Remember this point — it explains one of the weaknesses below.
- Tickets expire (typically after hours), so a stolen ticket doesn't last for ever.

**NTLM** is the older Windows sign-in protocol, kept for compatibility. It relies on a hash of the user's password, which makes stolen hashes directly useful. Microsoft is phasing it out; most organisations restrict it and monitor where it is still used.

## Common AD weaknesses — concepts, detection and fixes

Practise these only in your own lab domain or in authorised training rooms (TryHackMe, Hack The Box).

| Weakness | Concept | Detect | Fix |
|---|---|---|---|
| **Password spraying against the domain** | Module 10's spraying, aimed at every account in the domain | Many 4771 or 4625 failures across many accounts from one source | Block common passwords; lockout and rate limits; MFA |
| **Weak service account passwords** (often called *Kerberoasting*) | Any domain user can request a service ticket; because it is protected by a key from the service account's password, a weak password can be guessed offline | Unusual 4769 patterns — one account requesting tickets for many services, or older encryption types | Long random service passwords, or **group Managed Service Accounts** (gMSA), where "the Windows operating system manages the password for the account"; AES-only encryption |
| **Stolen hashes and tickets** | An administrator's credentials cached on an ordinary computer can be copied by anyone who takes over that computer, and reused elsewhere | New admin sign-ins on machines admins don't use; unusual access to the memory of the sign-in process (LSASS) | **Tiered admin model**; **Protected Users** group; Credential Guard |
| **Too many admins** | Every Domain Admin account is a target; each extra one is extra risk | Member-added events for privileged groups: 4728 (global, e.g. Domain Admins), 4732 (local or domain-local, e.g. built-in Administrators), 4756 (universal, e.g. Enterprise Admins) | Minimal membership; separate admin accounts; review regularly |
| **Same local admin password everywhere** | One password opens every machine | Admin sign-ins spreading machine to machine | **Windows LAPS** (Module 11) |
| **Directory replication rights given out** | Accounts with replication rights can ask a DC for every password hash (sometimes called *DCSync*) | Event 4662 showing replication from an account that isn't a DC | Replication rights for DCs only; review who holds them |
| **Stale accounts** | Leavers' accounts that still work | Sign-ins by accounts of people who have left | Disable at leaving; regular account reviews |

### Two defences to know by name

- **Protected Users group.** Microsoft's documentation says members can't authenticate with NTLM, and can't use the old DES or RC4 encryption types in Kerberos pre-authentication (the first step, where the user proves they know the password). Their credentials also can't be delegated — passed on by a server to act as them elsewhere. Their plaintext credentials and NTLM hashes are no longer cached. Put privileged accounts here — after testing, because old applications that need NTLM will break for those users.
- **The tiered admin model.** Domain admin accounts sign in only to domain controllers and dedicated admin workstations — never to ordinary laptops or servers, where their tickets and hashes could be copied. Separate accounts for separate tiers.

:::tip Try it (2 minutes) — on paper
Draw your college or office as an AD domain: three OUs, two groups, and one GPO. Then answer: *which group would an attacker want most, and who in your drawing is in it?*
:::

## Annotated example: how a computer finds a domain controller

A computer joining or signing in to a domain asks DNS for SRV records. From your learner VM, ask your **own lab DC** (set up in the lab below) the same question:

```bash
dig @10.10.10.20 _ldap._tcp.dc._msdcs.ad.lab.example SRV +short
dig @10.10.10.20 _kerberos._tcp.ad.lab.example SRV +short
```

```text
0 100 389 dc01.ad.lab.example.
0 100 88 dc01.ad.lab.example.
```

- `@10.10.10.20` — ask your lab DC's own DNS service, nothing else.
- `_ldap._tcp.dc._msdcs.ad.lab.example` — "where is a domain controller's LDAP service for this domain?"
- `_kerberos._tcp.ad.lab.example` — "where is the Kerberos KDC?"
- In the answer: priority `0`, weight `100`, **port** (`389` LDAP, `88` Kerberos), and the DC's name `dc01.ad.lab.example`.
- This is why **DNS health is AD health**: if these records are wrong, sign-ins fail.

## Lab: a small domain of your own

**Option A — build it (needs about 4 GB of spare RAM for one more VM).**

1. Download the **Windows Server evaluation** from Microsoft's Evaluation Center. The Windows Server 2025 evaluation expires after 180 days and, according to Microsoft, must be activated over the internet in its first 10 days to avoid automatic shutdown. Check the current terms on that page.
2. Create a VM named `dc01` with a temporary NAT adapter. Install Windows Server, activate it and install updates. Then **remove the NAT adapter** and connect it to the host-only lab network only (Module 5). Set a static address of **10.10.10.20/24**.
3. In **Server Manager → Add roles and features**, add **Active Directory Domain Services**. Then choose **Promote this server to a domain controller** → *Add a new forest* → root domain name **`ad.lab.example`**. The DNS server role is installed with it.
4. In **Active Directory Users and Computers**, create OUs **Staff**, **Admins** and **Service**. Create two staff users, one separate admin account for yourself, and a group **HelpDesk**.
5. In **Group Policy Management**, edit the **Default Domain Policy** → Account Policies. Set a minimum password length of 15 and an account lockout policy — matching your Module 10 policy.
6. Under **Advanced Audit Policy Configuration**, turn on success and failure auditing for *Account Logon → Kerberos Authentication Service*, *Logon/Logoff → Logon* and *Account Management → Audit Security Group Management* (needed for the group-membership events in steps 8 and 9).
7. At the DC's sign-in screen, enter a **wrong password** for one staff user twice, then the right one. Open **Event Viewer → Windows Logs → Security** and filter on **4768, 4771, 4624, 4625**. Match each event to what you did.
8. Add one staff user to the built-in **Administrators** group (a domain-local group), find the **4732** event, then remove them again.
9. Create a test group **LabGlobalTest** with group scope **Global** and type **Security** (the default for a new group). Add one staff user to it and find the **4728** event. Compare the two events: same layout, different event ID, because the group scope differs. Then delete the test group.
10. From the learner VM, run the two `dig` commands from the annotated example.
11. Take a snapshot named "clean domain".

**Option B — authorised platforms.** TryHackMe and Hack The Box have Active Directory rooms with their own lab domains. Use only those targets.

## Detect and fix

Event titles from Microsoft Learn (Windows Security log, on domain controllers unless noted):

| Event ID | Title |
|---|---|
| 4768 | A Kerberos authentication ticket (TGT) was requested |
| 4769 | A Kerberos service ticket was requested |
| 4771 | Kerberos pre-authentication failed |
| 4625 | An account failed to log on |
| 4740 | A user account was locked out |
| 4728 | A member was added to a security-enabled global group |
| 4732 | A member was added to a security-enabled local group |
| 4756 | A member was added to a security-enabled universal group |

Which event you see depends on the group's **scope**. Microsoft's *Audit Security Group Management* page lists three "member added" events: 4728 for **global** groups (Domain Admins is one), 4732 for **local and domain-local** groups (the built-in Administrators group is one), and 4756 for **universal** groups (Enterprise Admins is one). An alert that watches only one of the three will miss changes to the others.

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| 4771 failures across many accounts from one source | Password spraying | Block common passwords; MFA; alert on the pattern |
| One account requesting 4769 service tickets for many services quickly | Service tickets being collected for offline guessing | gMSA or long random service passwords; AES only; alert on the pattern |
| A Domain Admin signing in to an ordinary laptop | Its credentials can be copied from that laptop | Tiered admin model; Protected Users |
| A new member of a privileged group: 4728 (Domain Admins, global), 4732 (Administrators, domain-local) or 4756 (Enterprise Admins, universal) | Escalation or persistence | Alert on every change to privileged groups; check it against a change ticket |
| 4662 replication activity from an account that isn't a DC | Someone requesting every password hash | Replication rights for DCs only |
| Accounts of people who have left still signing in | Stale accounts in use | Disable accounts the day someone leaves; quarterly reviews |
| NTLM still widely used | Older, weaker sign-in | Audit NTLM use, then restrict it |

## Checklist

- ☐ I can explain domain, DC, forest, OU, group and GPO.
- ☐ I can explain the Kerberos flow: TGT, then service ticket, and the events each one creates.
- ☐ I can explain why a weak service-account password is a risk, and how gMSA fixes it.
- ☐ I can name four highly privileged groups and explain the tiered admin model.
- ☐ I can explain what the Protected Users group changes.
- ☐ I set a domain password policy and auditing, and found my own 4768, 4771, 4732 and 4728 events (or completed an authorised AD room).
- ☐ I found my DC's SRV records with `dig`.

## Sources

- Microsoft Learn — security audit events (4768, 4769, 4771, 4625, 4740): https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769
- Microsoft Learn — Audit Security Group Management (events 4728, 4732 and 4756): https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-security-group-management
- Microsoft Learn — Protected Users security group: https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/protected-users-security-group
- Microsoft Learn — Group Managed Service Accounts overview: https://learn.microsoft.com/en-us/windows-server/security/group-managed-service-accounts/group-managed-service-accounts-overview
- Microsoft Learn — Windows LAPS overview: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
- Microsoft Evaluation Center — Windows Server 2025: https://www.microsoft.com/en-us/evalcenter/evaluate-windows-server-2025
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Ethical Hacking — Advanced](/academies/security/ethical-hacking/advanced) and [Penetration Testing — Advanced](/academies/security/pen-testing/advanced) (Active Directory concepts, detection and fixes).
- Next module: **Module 13 — Reporting**.

Only test systems you own or have written permission to test.
