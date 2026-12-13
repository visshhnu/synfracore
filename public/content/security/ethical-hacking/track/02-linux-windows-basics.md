# Module 2 — Linux and Windows Basics for Security

> Most security problems come down to one question: who is allowed to do what on this machine? Users, permissions, services and logs answer it — on Linux and on Windows.

## Goal

By the end of this module you can:

- move around a Linux system and read file permissions;
- explain users, groups, root/Administrator and the principle of least privilege;
- list running processes and services on Linux and Windows;
- find the logs that record logins on both systems;
- harden a fresh lab VM with five basic steps.

**Before you start:** finish Module 1. You need a Linux virtual machine to follow along — if you don't have one yet, read Module 5 first and come back, or use the free OverTheWire Bandit game mentioned in the lab. The [Ethical Hacking prerequisites page](/academies/security/ethical-hacking/prerequisites) lists other background reading.

## Why operating systems matter in security

:::simple
An operating system (OS) is the program that runs the computer: it decides who can log in, which files each person can open, and which programs can run. Security mistakes usually happen when someone has more access than they need.
:::

**Analogy.** An operating system is like an office building with a security desk:

- **Users** are employees with ID cards.
- **Groups** are departments — giving the whole "Finance" department a key is easier than giving it to each person.
- **Permissions** are the locks on each room and cabinet.
- **root** (Linux) or **Administrator / SYSTEM** (Windows) is the master key.
- **Logs** are the visitor book at the security desk.

An attacker who gets into the building as a junior employee tries to find a master key lying around. A defender makes sure master keys are rare, locked away, and that the visitor book is read.

## Linux in 15 minutes

### The file system

Linux has one tree of folders that starts at `/` (called *root* — not the same as the root user).

| Path | What lives there |
|---|---|
| `/home/<name>` | Each user's personal files |
| `/etc` | System configuration files |
| `/var/log` | Log files |
| `/tmp` | Temporary files — anyone can write here |
| `/usr/bin` | Installed programs |

Basic navigation commands (run on your own lab VM):

```bash
pwd               # print the folder you are in
ls -l             # list files with details
cd /etc           # change folder
cat /etc/os-release   # show which Linux distribution this is
whoami            # which user am I?
id                # my user ID and my groups
```

### Users and groups

Every user has a numeric **UID**. The **root** user always has UID 0 and can do anything. Normal users get UIDs from 1000 upwards on most distributions. Users belong to **groups**; a file can grant access to a whole group.

Ordinary users run administrative commands with **sudo** ("do as superuser"). The file `/etc/sudoers` controls who may use sudo and for which commands. Editing it carelessly is one of the most common ways a system ends up with a "master key lying around", so it is edited only with the `visudo` command, which checks the syntax before saving.

### Permissions: reading `ls -l`

**Annotated example**

```text
-rw-r----- 1 alice finance 2048 Dec 13 10:00 budget.xlsx
```

- `-` — the first character is the type: `-` is a file, `d` is a directory.
- `rw-` — what the **owner** (alice) can do: read and write, not execute.
- `r--` — what the **group** (finance) can do: read only.
- `---` — what **everyone else** can do: nothing.
- `alice finance` — the owner and the group.
- `2048` — size in bytes; then the last-modified date and the name.

Each permission set is also written as a number: read = 4, write = 2, execute = 1, added together. `rw-r-----` is 6, 4, 0, so the file's mode is **640**.

```flow
{
  "title": "Who can do what to budget.xlsx (mode 640)",
  "layout": "flow",
  "steps": [
    { "label": "Owner: alice", "sublabel": "rw- = 4+2 = 6", "detail": "Read and change it", "color": "green" },
    { "label": "Group: finance", "sublabel": "r-- = 4", "detail": "Read only", "color": "blue" },
    { "label": "Everyone else", "sublabel": "--- = 0", "detail": "No access", "color": "slate" }
  ]
}
```

You change permissions with `chmod` and ownership with `chown`:

```bash
chmod 640 budget.xlsx        # owner rw, group r, others nothing
sudo chown alice:finance budget.xlsx
```

**Special bits to know by name.** A program with the **SUID** bit set runs with its *owner's* permissions instead of the user's. A few system programs need this (for example `passwd`, which lets you change your own password in a file only root can write). A SUID program owned by root that doesn't need the bit is a serious misconfiguration, because it can hand out the master key. Level 2 of this track covers how defenders find and remove them.

### Processes and services

A **process** is a running program. A **service** (or *daemon*) is a process that runs in the background, usually started at boot — a web server, SSH, a database.

```bash
ps aux                        # every running process and its user
systemctl status ssh          # is the SSH service running?
systemctl list-units --type=service --state=running
sudo systemctl disable --now <service-name>   # stop and disable a service you don't need
```

A process runs with the permissions of the user that started it. A web server running as root is dangerous: if anyone ever tricks it, they get root. That is why services run as their own low-privilege users (for example `www-data`).

### Logs

Linux logs live in `/var/log` and in the **systemd journal**:

| Where | What |
|---|---|
| `/var/log/auth.log` (Debian, Ubuntu) or `/var/log/secure` (RHEL, Fedora) | Logins, sudo use, SSH attempts |
| `journalctl -u ssh` | Messages from the SSH service only |
| `last` | Recent successful logins |
| `lastb` (as root) | Recent failed logins |

## Windows in 15 minutes

Windows uses the same ideas with different names.

| Idea | Linux | Windows |
|---|---|---|
| Master account | root (UID 0) | Administrator, and the built-in **SYSTEM** account |
| Run as admin | `sudo` | "Run as administrator" / User Account Control (UAC) prompt |
| Groups | `/etc/group` | Local groups (Administrators, Users) and, in companies, Active Directory groups |
| Permissions | rwx bits | **ACLs** (access control lists) on each file and folder |
| Services | systemd units | Services (`services.msc`) |
| Logs | `/var/log`, journal | **Event Viewer** (Windows Logs → Security, System, Application) |

Useful commands in a normal Command Prompt on your own Windows machine:

```text
whoami /groups        :: which groups am I in? Look for "Administrators"
tasklist              :: running processes
sc query state= all   :: services and their state
```

### Windows security events every analyst knows

The **Security** log in Event Viewer records sign-ins and account changes as numbered events:

| Event ID | Meaning |
|---|---|
| 4624 | An account successfully logged on |
| 4625 | An account failed to log on |
| 4672 | Special (admin-level) privileges were assigned to a new logon |
| 4720 | A user account was created |

A burst of 4625 events followed by a 4624 for the same account is the textbook pattern of a guessed password. A 4720 that nobody in IT requested is a new account someone should explain.

:::simple
Windows and Linux both keep a diary of who logged in and what changed. Defenders spend a lot of their day reading those diaries, looking for entries that don't fit.
:::

## Least privilege: the rule behind all of this

**Least privilege** means every user and every program gets only the access it needs, and nothing more. It shows up everywhere:

- daily work in a normal account; admin rights only when needed (sudo, UAC);
- services running as dedicated low-privilege accounts;
- files readable only by the people who need them (mode 640, not 777);
- no shared admin passwords.

Almost every privilege-escalation technique you will study later works by finding a place where least privilege was not followed.

:::tip Try it (2 minutes) — on your own lab VM or computer
1. Run `id` (Linux) or `whoami /groups` (Windows). Are you an administrator in your daily account?
2. On Linux, run `ls -l /etc/passwd /etc/shadow`. Why is one readable by everyone and the other not? (Hint: `/etc/shadow` stores the password hashes.)
:::

## Lab: harden a fresh Linux VM (your own lab only)

**Where:** a Linux VM you own (Module 5 shows how to build one). Optional warm-up: the **OverTheWire Bandit** game (overthewire.org) is a free, authorised Linux practice game — follow the instructions on its Level 0 page.

1. Create a normal user for daily work and add it to the sudo group (on RHEL/Fedora the group is called `wheel`):

```bash
sudo adduser student
sudo usermod -aG sudo student
```

2. Install updates: `sudo apt update && sudo apt upgrade` (Debian/Ubuntu) or `sudo dnf upgrade` (Fedora/RHEL).
3. List running services with `systemctl list-units --type=service --state=running`. Write down one you don't need and disable it.
4. Create a private notes file and lock it down, then explain in one sentence what 600 means:

```bash
echo "lab notes" > ~/notes.txt
chmod 600 ~/notes.txt
ls -l ~/notes.txt
```

5. Log out, try to log in with a wrong password once, then log in correctly. Find both attempts in `/var/log/auth.log` (or `journalctl`).
6. Write a five-line "hardening record": what you changed and why.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| Many failed logins (Linux auth log, Windows 4625) then a success | A guessed password | MFA, account lockout policy, strong unique passwords; alert on the pattern |
| A new user account nobody requested (Windows 4720, new line in `/etc/passwd`) | Someone creating a way back in | Review account creation; require a ticket for every new account |
| Files or folders with mode 777, or writable by everyone | Anyone can change them | Set the narrowest permissions that work (for example 640 or 600) |
| A service running as root/SYSTEM that doesn't need to | One bug hands over the master key | Run services as dedicated low-privilege accounts |
| Daily work done in an admin account | Every mistake or malicious file runs with full rights | Separate admin and daily accounts; use sudo/UAC only when needed |
| Systems months behind on updates | Known, fixed bugs still present | Patch regularly; enable automatic security updates where possible |

## Checklist

- ☐ I can navigate the Linux file system and know what `/etc`, `/var/log` and `/tmp` hold.
- ☐ I can read `-rw-r-----` and convert it to 640.
- ☐ I can explain root/Administrator, sudo/UAC and least privilege.
- ☐ I can list processes and services on Linux and Windows.
- ☐ I know where login records live on both systems, and Event IDs 4624, 4625, 4672 and 4720.
- ☐ I hardened a lab VM and wrote down what I changed.

## Where to go next

- Background reading: [Ethical Hacking prerequisites](/academies/security/ethical-hacking/prerequisites).
- Next module: **Module 3 — Security fundamentals**.

Only test systems you own or have written permission to test.
