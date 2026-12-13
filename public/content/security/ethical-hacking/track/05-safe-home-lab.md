# Module 5 — Setting Up a Safe Home Lab

> A lab is where you are allowed to break things. A *safe* lab is one where nothing you break, and nothing you run, can reach anyone else.

## Goal

By the end of this module you can:

- explain why practice must happen in an isolated lab or on an authorised platform;
- choose a hypervisor and the virtual machines for a beginner lab;
- build a host-only lab network with the addresses this course uses everywhere: **10.10.10.5** and **lab.example**;
- prove that your lab is isolated before you use it;
- keep the lab safe with snapshots and a few simple rules.

**Before you start:** Modules 1–4. You need the authorisation and rules of engagement you wrote for your own lab in Module 4.

## Why an isolated lab

:::simple
Practice targets are deliberately broken computers. If one of them is connected to your home Wi-Fi, anyone on that network — or the internet — might be able to break into it too. Keeping the lab on its own private network protects you and everyone around you.
:::

**Analogy.** A chemistry lab has a fume cupboard: the experiment happens inside a closed box with its own airflow, so nothing escapes into the room. A security lab is a fume cupboard for computers. The **host-only network** is the glass, and the rules in this module keep it closed.

An isolated lab protects against three real mistakes:

1. **Exposing a vulnerable machine.** Practice targets have known weaknesses on purpose. On your home network, they are a door into your home network.
2. **Touching someone else's system.** A typo in an address can point a tool at a real system. On an isolated network, there is nothing real to hit.
3. **Leaking lab activity into real accounts.** Separate machines, separate passwords, no real data.

## The course convention: 10.10.10.5 and lab.example

Every command in this track and in the security academy points at **your own lab**, using the same names:

| Name | What it is |
|---|---|
| **10.10.10.0/24** | Your private, host-only lab network |
| **10.10.10.1** | Your computer (the host) on that network |
| **10.10.10.5** | Your practice **target** VM |
| **10.10.10.10** | Your **learner** VM (the one you work from) |
| **lab.example** | A name for 10.10.10.5, set in your learner VM's hosts file |

`.example` is a top-level domain reserved for documentation and examples (RFC 2606), so `lab.example` can never be a real website on the internet. If you ever see a command in this course with any other target, treat it as a mistake and don't run it.

```flow
{
  "title": "Your safe home lab",
  "layout": "flow",
  "steps": [
    { "label": "Learner VM", "sublabel": "10.10.10.10", "detail": "Where you run tools", "color": "blue" },
    { "label": "Host-only network", "sublabel": "10.10.10.0/24", "detail": "No route to your home network or the internet", "color": "slate" },
    { "label": "Target VM", "sublabel": "10.10.10.5 = lab.example", "detail": "Deliberately vulnerable; never bridged", "color": "red" }
  ]
}
```

## What you need

A **hypervisor** is the program that runs virtual machines (VMs) — complete computers that exist as software inside your real one. Each VM has its own operating system, disk and network card.


| Item | Recommendation |
|---|---|
| Computer | 16 GB RAM is comfortable; 8 GB can run one small learner VM and one small target at a time |
| Disk | About 100 GB free |
| CPU | Hardware virtualisation (Intel VT-x or AMD-V) switched on in the BIOS/UEFI |
| Hypervisor | **VirtualBox** (free, Windows/Linux/macOS on Intel), **VMware Workstation** (check its current licence terms), **UTM** on Apple-silicon Macs, or **Hyper-V** on Windows Pro |

**Apple-silicon (M-series) Macs** run ARM virtual machines. Many practice targets are built for Intel/AMD (x86) only and won't run, or will run very slowly under emulation. If that's your situation, lean on the authorised online platforms listed below.

### The virtual machines

| VM | Role | Source |
|---|---|---|
| **Learner VM** | Where you study and run tools | Kali Linux (official images from kali.org) or any Linux you are comfortable with |
| **Target VM** | Deliberately vulnerable practice system | Metasploitable 2 (from Rapid7), or a VM running DVWA |
| **Web target** (optional) | A deliberately vulnerable web shop | OWASP Juice Shop, which runs in Docker on the learner VM |

Download images only from the official project sites, and check their SHA-256 checksums (Module 3).

## Network modes: pick host-only

Hypervisors offer several ways to connect a VM. Only one is right for a vulnerable target.

| Mode | What the VM can reach | Use for a vulnerable target? |
|---|---|---|
| **Bridged** | Your home network directly, as if it were another device on your Wi-Fi | **Never** |
| **NAT** | The internet, through your computer | **No** — it can still reach out |
| **Host-only** | Only your computer and other VMs on the same host-only network | **Yes** |
| **Internal network** | Only other VMs on the same internal network | Yes (even stricter) |

## Build it step by step (VirtualBox example)

Menu names differ slightly between hypervisors and versions; the ideas are the same everywhere.

### 1. Create the host-only network

In VirtualBox, open the **Network Manager** (File → Tools), choose **Host-only Networks**, and create one with:

- IPv4 address of the host: **10.10.10.1**
- Network mask: **255.255.255.0** (that's /24)
- DHCP server: **off** (you will set addresses by hand, so they never change)

### 2. Attach the VMs

- **Target VM:** Settings → Network → Adapter 1 → **Host-only Adapter**, the network you just made. No other adapters.
- **Learner VM:** Adapter 1 → the same **Host-only Adapter**.

If the learner VM needs updates, add a temporary **NAT** adapter, install updates, then remove the NAT adapter before you start practising. The target never gets a NAT or bridged adapter.

### 3. Give each VM its address

Set a static address inside each VM: **10.10.10.5/24** on the target and **10.10.10.10/24** on the learner. (How you do this depends on the distribution — `nmcli` or the network settings screen on most modern Linux systems.)

**Annotated example: checking the address on the target**

```text
$ ip addr show eth0
2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP
    link/ether 08:00:27:3a:51:c2
    inet 10.10.10.5/24 brd 10.10.10.255 scope global eth0
```

- `eth0` — the network interface's name (yours may differ, for example `enp0s3`).
- `state UP` — the interface is connected.
- `link/ether 08:00:27:…` — its MAC address (`08:00:27` is the prefix VirtualBox uses).
- `inet 10.10.10.5/24` — the IP address and network size: this is the lab target.
- No other `inet` line with a home or internet address — good: this VM only lives on the lab network.

### 4. Add lab.example to the learner VM's hosts file

On the **learner VM** (Linux), add one line to `/etc/hosts`:

```text
10.10.10.5   lab.example
```

(On Windows the hosts file is `C:\Windows\System32\drivers\etc\hosts`, edited as Administrator.) The hosts file is checked before DNS, so `lab.example` now always means your target.

### 5. Take snapshots

Shut down both VMs and take a **snapshot** of each, named "clean". After every practice session, revert the target to "clean". A snapshot is your undo button: whatever you change or break, you can return to a known state in seconds.

### 6. Prove the isolation

Run these from the learner VM. Every line points only at your own lab:

```bash
ping -c 3 10.10.10.5        # your lab target — should reply
ping -c 3 lab.example       # same target by name — should reply
nmap -sn 10.10.10.0/24      # your lab network only — should list just your lab hosts
```

Then, on the **target VM**, check that it cannot reach anything outside the lab:

```bash
ping -c 3 1.1.1.1           # should fail: no route to the internet
```

If the target can reach the internet, or your home router appears in the lab scan, **stop** and fix the network mode before going further.

| Check | Expected result |
|---|---|
| Learner → 10.10.10.5 | Replies |
| Learner → lab.example | Replies (resolves to 10.10.10.5) |
| Lab network scan | Only 10.10.10.1, .5 and .10 |
| Target → internet | Fails |
| Target reachable from another device on your home Wi-Fi | Fails |

### Optional: OWASP Juice Shop on the learner VM

Juice Shop is a deliberately insecure web shop for practising web testing (Level 2). Docker is a tool that runs an application in an isolated container. With Docker installed on the learner VM, run it bound to that VM only:

```bash
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

`127.0.0.1:3000` means it listens only on the learner VM itself, so nothing else on any network can reach it. Open `http://127.0.0.1:3000` in the learner VM's browser.

:::tip Try it (2 minutes)
Open the network settings of any VM you already have. Which mode is Adapter 1 using — bridged, NAT, host-only or internal? Would that be safe for a deliberately vulnerable target?
:::

## Authorised online platforms

If your computer can't run a lab, or you want guided exercises, use platforms that give you written permission to practise on their machines, under their rules:

- **TryHackMe** (tryhackme.com) — guided rooms, beginner-friendly.
- **Hack The Box** (hackthebox.com) — machines and the HTB Academy.
- **PortSwigger Web Security Academy** (portswigger.net/web-security) — free web-security labs.
- **OverTheWire** (overthewire.org) — free wargames such as Bandit for Linux skills.

Their permission covers only their own lab machines, reached through their own VPN or browser, and only while you follow their rules.

## Lab safety rules

1. **Vulnerable targets are never bridged and never get NAT.** Host-only or internal only.
2. **No real data and no real passwords** in the lab. Never reuse a lab password anywhere real.
3. **No shared folders, shared clipboard or drag-and-drop** between the host and the target VM.
4. **Keep the host patched**, with its own firewall on.
5. **Revert the target to its clean snapshot** after each session; shut the lab down when you're done.
6. **Malware samples are out of scope for this track.** Analysing real malware needs a different, stricter setup.
7. **Keep your lab authorisation and RoE** (Module 4) with your lab notes.

## Detect and fix

| What you notice | What it might mean | How to fix it |
|---|---|---|
| The target VM has an address from your home router (for example 192.168.x.x) | It's bridged to your home network | Switch it to host-only and set 10.10.10.5 |
| The target can reach the internet | It has a NAT or bridged adapter | Remove every adapter except host-only |
| Your phone on the home Wi-Fi can reach the target | The lab isn't isolated | Fix the network mode; re-run the isolation checks |
| Shared folders or clipboard enabled on the target | A path from the target back to your host | Disable them in the VM settings |
| The target "drifts" after many sessions | Leftover changes from earlier practice | Revert to the clean snapshot every time |

## Checklist

- ☐ I can explain why vulnerable targets must never be bridged.
- ☐ I know the course convention: 10.10.10.0/24, target 10.10.10.5, learner 10.10.10.10, lab.example.
- ☐ I built a host-only network with DHCP off and attached both VMs to it.
- ☐ I added lab.example to the learner VM's hosts file.
- ☐ I proved isolation: learner reaches the target, the target can't reach the internet.
- ☐ I took clean snapshots and know how to revert.
- ☐ I filed my Module 4 authorisation and RoE with my lab notes.

## Where to go next

- Course background: [Ethical Hacking overview](/academies/security/ethical-hacking/overview).
- Level 1 is complete. Test yourself with the **Level 1 practice set**, then continue to Level 2 when it is published.

Only test systems you own or have written permission to test.
