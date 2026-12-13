# Module 11 — Privilege Escalation Concepts

> An attacker who gets in as an ordinary user usually can't do much damage — yet. The next step is to become an administrator. Almost every route there is a configuration mistake a defender could have found first, using the same checks this module teaches.

## Goal

By the end of this module you can:

- explain privilege escalation, and the difference between vertical and horizontal escalation;
- explain why least privilege is the main defence;
- name the common causes of escalation on Linux and Windows, as concepts;
- audit your own Linux system for those causes: sudo rules, setuid programs, writable files run by root, and over-powerful groups;
- plant one misconfiguration on purpose, detect it, and fix it;
- name the logs and events that show privilege changes.

**Before you start:** Module 2 (users, groups, file permissions, `sudo`, and Windows accounts) and Module 8 (CVEs and patching). The [Penetration Testing — Advanced](/academies/security/pen-testing/advanced) page has a section on post-exploitation, with detection and fixes.

## What privilege escalation is

:::simple
**Privilege escalation** means gaining more rights than you were given. **Vertical** escalation goes *up*: an ordinary user becomes root or an administrator. **Horizontal** escalation goes *sideways*: one user gets into another user's account or data at the same level — the IDOR flaw from Module 9 is horizontal.
:::

**Analogy.** A hotel. Your key card opens your room. *Horizontal* escalation is your card opening the room next door. *Vertical* escalation is getting a master key — perhaps because a cleaner left one in an unlocked cupboard. The fix isn't a stronger lock on your door; it's not leaving master keys where guests can reach them.

**Least privilege** is the main defence: every user, program and service gets only the rights it needs, and nothing more. The fewer powerful rights exist, the fewer can be misused.

```flow
{
  "title": "Where escalation comes from — and where defenders stop it",
  "layout": "flow",
  "steps": [
    { "label": "Ordinary user", "sublabel": "A foothold", "detail": "A guessed password, a phishing click or a web flaw", "color": "blue" },
    { "label": "Looks for a weak point", "sublabel": "Misconfigurations", "detail": "Loose sudo rules, writable scripts, missing patches, stored passwords", "color": "amber" },
    { "label": "Administrator / root", "sublabel": "Full control", "detail": "Can read everything, change logs, stay hidden", "color": "red" },
    { "label": "Defender's audit", "sublabel": "Same checks, earlier", "detail": "Find and fix each weak point before anyone uses it", "color": "green" }
  ]
}
```

## Linux: how privilege works

A quick recap from Module 2:

- **root** (user ID 0) can do anything. Everyone else is limited by file permissions — read (`r`), write (`w`) and execute (`x`) for the owner, the group, and everyone else.
- **sudo** lets chosen users run chosen commands as root. The rules live in `/etc/sudoers` and files in `/etc/sudoers.d/`, and are edited safely with `visudo`.
- **setuid** (SUID) is a special permission bit. A setuid program runs with its *owner's* rights, not the rights of the person who started it. A few system programs need this: `passwd` must update `/etc/shadow`, which only root may write.
- **Linux capabilities** split root's powers into smaller pieces (for example, binding to a low network port) that can be given to one program.

### Common causes of escalation on Linux

| Cause | Why it's dangerous | Fix |
|---|---|---|
| **Over-broad sudo rules** | A rule that lets a user run a text editor, a scripting language or "ALL" as root effectively makes them root — many programs can start other programs | Give sudo only for specific, narrow commands; avoid wildcards; review `/etc/sudoers.d/` regularly |
| **Unneeded setuid programs** | A setuid-root program with a flaw, or one that can run other commands, hands out root | Keep only the setuid programs your distribution ships; remove the bit from anything else |
| **Writable files run by root** | If root runs a script on a schedule (cron) or at boot, and ordinary users can edit that script, they control what root runs | Scripts run by root must be owned by root and writable only by root |
| **Powerful groups** | Some groups are root in all but name — for example, membership of the `docker` group lets a user start containers with full access to the host's files | Treat these groups like sudo access; keep membership minimal |
| **Missing patches** | Local privilege-escalation CVEs in the kernel or system tools are common | Patch promptly; check KEV for actively exploited ones (Module 8) |
| **Stored passwords** | Passwords left in scripts, configuration files or shell history | Use a secrets manager; never put passwords on the command line |

## Windows: how privilege works

- Ordinary **standard users** can't change system settings. **Administrators** can, after a **User Account Control (UAC)** prompt. **SYSTEM** is the built-in account the operating system itself runs as — more powerful than an administrator.
- **Services** are background programs, and many run as SYSTEM. So anything that lets a user change what a SYSTEM service runs becomes an escalation route.

### Common causes of escalation on Windows

| Cause | Why it's dangerous | Fix |
|---|---|---|
| **Weak service permissions** | If ordinary users can change a service's settings or replace its program file, their code runs as SYSTEM | Only administrators may change services or write to their folders |
| **Unquoted service paths** | A service path with spaces and no quotes, such as `C:\Program Files\App Folder\svc.exe`, can make Windows try shorter paths first — a problem only if users can write to those folders | Quote service paths; keep `C:\` and `C:\Program Files` writable only by administrators |
| **Missing patches** | As on Linux | Patch promptly |
| **Daily work as an administrator** | Every program the user runs, including malware from a phishing email, gets admin rights | Separate admin accounts used only for admin work |
| **The same local admin password everywhere** | One stolen password opens every machine | **Windows LAPS**, which "automatically manages and backs up the password of a local administrator account" — a unique password per machine |
| **Stored credentials** | Passwords in scripts, unattended-install files or saved in plain text | Secrets manager; remove install files after setup |

## Annotated example: reading the evidence

These three checks are standard parts of Linux hardening audits. Run them on a system you own.

**1. Your own sudo rights:**

```bash
sudo -l
```

```text
User m11user may run the following commands on learner:
    (root) /usr/bin/systemctl restart nginx
```

- `(root)` — the command runs as root.
- `/usr/bin/systemctl restart nginx` — *only* this exact command is allowed. That's a narrow, well-written rule.
- A line such as `(ALL : ALL) ALL` means the user may run anything as root — normal for the main admin, a serious finding for anyone else. A rule naming a text editor or a scripting language is nearly as broad, because those programs can start other programs.
- The word `NOPASSWD:` before a command means it runs without asking for the user's password. That removes a check if the account is ever taken over.

**2. Setuid programs:**

```bash
find / -xdev -perm -4000 -type f 2>/dev/null
ls -l /usr/bin/passwd
```

```text
-rwsr-xr-x 1 root root 68248 Mar 14 2025 /usr/bin/passwd
```

- `find / -xdev -perm -4000 -type f` — list every file with the setuid bit, staying on this disk (`-xdev`). `2>/dev/null` hides "permission denied" noise.
- `rws` — the `s` where the owner's `x` would be is the setuid bit. Owner `root`, so it runs as root.
- `passwd` is expected. A setuid copy of a shell, an editor or an unfamiliar program in a home folder is not.

**3. Is it from the distribution?**

```bash
dpkg -S /usr/bin/passwd
```

```text
passwd: /usr/bin/passwd
```

`dpkg -S` names the package that installed a file. A setuid file that **no package owns** was added by someone — investigate it.

## Lab: audit your learner VM, then plant and fix a weakness

**Where:** your **learner VM** only. Take a snapshot first (Module 5).

1. **Who am I?** Run `id`. Note your user ID, your groups, and whether `sudo` is one of them.
2. **Sudo rules.** Run `sudo -l` and write down every rule. For each, answer: *is this broader than it needs to be?*
3. **Setuid baseline.** Save the list, then check who installed each file:

```bash
find / -xdev -perm -4000 -type f 2>/dev/null | sort > m11-suid-baseline.txt
wc -l m11-suid-baseline.txt
```

Run `dpkg -S` on three of them. Mark any file no package owns.

4. **Powerful groups.** Run `getent group sudo docker` and note who is in each.
5. **Plant a weakness on purpose.** Create a root-owned "backup" script and make it writable by everyone — a classic misconfiguration:

```bash
printf '#!/bin/sh\necho backup done\n' | sudo tee /usr/local/bin/m11-backup.sh
sudo chmod 777 /usr/local/bin/m11-backup.sh
```

6. **Detect it.** Look for files under system folders that anyone can write to:

```bash
find /usr/local/bin /etc -xdev -type f -perm -0002 2>/dev/null
```

Your script appears. Write a finding: *what it is, why it matters if root ran it on a schedule, and the fix.*

7. **Fix it and prove the fix.** Restore safe permissions, run the same `find` again (now empty), then delete the script:

```bash
sudo chmod 755 /usr/local/bin/m11-backup.sh
find /usr/local/bin /etc -xdev -type f -perm -0002 2>/dev/null
sudo rm /usr/local/bin/m11-backup.sh
```

8. **See the audit trail.** Every `sudo` command you ran was logged:

```bash
sudo journalctl _COMM=sudo --since "1 hour ago"
```

Each line shows who ran what, as whom, and from which folder.

9. **Optional, authorised platforms:** TryHackMe and Hack The Box have Linux and Windows privilege-escalation rooms, with their own target machines. Use only those targets.

## Detect and fix

On Windows, these Security log events show privilege changes (titles from Microsoft):

| Event ID | Title |
|---|---|
| 4672 | Special privileges assigned to new logon |
| 4720 | A user account was created |
| 4728 | A member was added to a security-enabled global group |
| 4732 | A member was added to a security-enabled local group |
| 4756 | A member was added to a security-enabled universal group |

The three member-added events differ by the group's scope: 4732 for local groups such as a computer's Administrators group, and — in an Active Directory domain (Module 12) — 4728 for global groups and 4756 for universal groups.

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| A `sudo` log line for a user who doesn't normally use it, or a refused `sudo` attempt | Someone testing what an account can do | Alert on new or refused sudo use; review the account |
| A new setuid file not owned by any package | A backdoor or a mistake | Compare against your baseline; remove the bit; investigate how it got there |
| A script run by root that ordinary users can write to | An easy route to root | Owner root, permissions 755 or stricter |
| 4732 — a user added to Administrators (or 4728 / 4756 for domain global or universal admin groups) | Possible escalation or persistence | Alert on changes to admin groups; confirm each one against a change ticket |
| 4672 for an account that shouldn't be privileged | An account gained admin rights | Review group membership; least privilege |
| The same local admin password on many machines | One stolen password opens them all | Windows LAPS |
| Staff working daily as administrators | Every mistake runs with full rights | Separate admin accounts; standard accounts for daily work |
| Unpatched local privilege-escalation CVEs | Known, documented routes to root | Patch, prioritising KEV entries (Module 8) |

## Checklist

- ☐ I can explain vertical vs horizontal escalation, with an example of each.
- ☐ I can explain least privilege and why it is the main defence.
- ☐ I can read `sudo -l` output and say whether a rule is too broad.
- ☐ I can explain the setuid bit and check whether a setuid file came from a package.
- ☐ I can name four common causes of escalation on Linux and four on Windows, with a fix for each.
- ☐ I planted a world-writable root script, detected it, fixed it and proved the fix.
- ☐ I found my own `sudo` commands in the journal.

## Sources

- Microsoft Learn — Windows LAPS overview: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
- Microsoft Learn — security audit events 4672 and 4720: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4672
- Microsoft Learn — Audit Security Group Management (events 4728, 4732 and 4756): https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-security-group-management
- Linux manual pages: `sudo(8)`, `sudoers(5)`, `find(1)`, `dpkg(1)` — read them on your VM with `man sudoers`.
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Penetration Testing — Advanced](/academies/security/pen-testing/advanced) (post-exploitation: detection and fixes).
- Next module: **Module 12 — Active Directory basics**.

Only test systems you own or have written permission to test.
