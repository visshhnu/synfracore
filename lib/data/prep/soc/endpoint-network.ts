// SOC workbook: endpoint and network investigation.
import type { PrepSection } from "../types";
import { S, buildTask, checked, note, qa } from "./sources";

export const endpointNetwork: PrepSection = {
  slug: "endpoint-network",
  title: "Endpoint and network",
  intro: "What ran on a machine and who it talked to. Tasks build a process tree, find a beacon by its timing and read a tiny packet capture with nothing but Python's standard library. Lessons: [network security](/academies/security/network-security), [SOC](/academies/security/soc).",
  items: [
    qa("en01", { level: "Basic", title: "What does an EDR give a SOC analyst?", tags: ["edr"],
      answer: "A recording of what happened on each endpoint: **process starts** with parent and command line, **file** writes, **registry** changes on Windows, **network connections** per process, and logons. On top of that, detections, and **response actions**: isolate the host from the network (it keeps talking to the EDR console only), kill a process, quarantine a file, collect a package of evidence. The key difference from logs alone is the link between a network connection and the exact process that made it." }),
    note("en02", { level: "Intermediate", title: "Sysmon and 4688: process and network events on Windows", tags: ["sysmon", "windows"], sources: [S.sysmon, S.e4688], volatile: true,
      v: checked("Sysmon event names read on the Microsoft Learn Sysmon page (published 15 December 2026) and the 4688 page on 2026-12-25."),
      body: [
        { table: { columns: ["Source", "Event", "Gives you"], rows: [
          ["Windows Security", "4688 A new process has been created", "Process, creator process, command line (only if the policy is on)"],
          ["Sysmon", "Event ID 1: Process creation", "Process, parent, command line, hashes"],
          ["Sysmon", "Event ID 3: Network connection", "Which process connected to which address and port"],
          ["Sysmon", "Event ID 22: DNSEvent (DNS query)", "Which process looked up which name"],
        ] } },
        { md: "Sysmon is a free Microsoft Sysinternals tool that writes these events to its own event log, driven by a configuration file you choose. Its configuration schema has its own version, independent from the Sysmon binary's version. Many SOCs without a full EDR use Sysmon plus a SIEM to get process and network visibility." },
      ] }),
    buildTask("en03", { level: "Intermediate", title: "Process tree on one workstation", tags: ["process", "windows"],
      task: "From the 4688 events of SC07-WS-015, rebuild the process tree under `explorer.exe`, linking children to parents by process ID, with the time and the command line for anything unusual.",
      why: "A tree shows in one look what a list of 76 process starts hides: Word → cmd → PowerShell → an executable in C:\\Users\\Public. Linking by ID (not name) is what makes the tree trustworthy." }),
    qa("en04", { level: "Intermediate", title: "Which parent-child process pairs deserve a look?", tags: ["process", "detection"],
      answer: "Pairs where the parent has no business starting the child: **Office programs** (Word, Excel, Outlook) starting a shell or script host; a **web server or database process** starting a shell (a sign of a compromised web application); **a script host** starting an executable from a user-writable folder such as C:\\Users\\Public or a temp folder; **services** starting interactive tools. Also look at **where** the child runs from and **what** its command line contains: a known program from an unusual folder is as suspicious as an unknown one. These pairs map to ATT&CK Execution techniques (T1204.002, T1059) and are good first Sigma rules ([sq09](/prep/soc/siem))." }),
    qa("en05", { level: "Intermediate", title: "Where do you look for persistence on a Windows host?", tags: ["persistence", "windows"], sources: [S.attack],
      answer: "The common places an attacker makes a program start again after reboot: **Run and RunOnce registry keys** and the Startup folder (ATT&CK T1547.001), **new services** (T1543.003), **scheduled tasks** (T1053.005), and **new or changed accounts** (T1136, T1098). Use the EDR's persistence view or Microsoft's free Autoruns tool to list them, compare against a known-good machine, and check the creation time against the incident timeline. Anything created during the incident window is suspect until explained.",
      v: checked("Technique IDs read in the MITRE ATT&CK v20.2 enterprise data on 2026-12-25.") }),
    buildTask("en06", { level: "Advanced", title: "Find beacons by their timing", tags: ["beacon", "c2", "proxy"],
      task: "For each source and destination pair in the proxy log with at least 20 requests, compute the mean gap between requests and the jitter (standard deviation divided by mean). Flag pairs with a regular gap (jitter under 0.1).",
      why: "Malware that phones home (command and control, ATT&CK T1071.001 over web protocols) often does so on a timer: every 60 s with a little randomness. Note the result: the nightly backup to backup.example.com is perfectly regular too. Timing finds candidates; context (the change log, the destination, the process) decides." }),
    qa("en07", { level: "Intermediate", title: "You found a beacon. Now what?", tags: ["beacon", "response"],
      answer: "Confirm and scope before acting: (1) which **process** makes the connections (EDR or Sysmon event 3), and how it got there (the process tree); (2) is the **destination** known (intel, domain age, who else talks to it: [ti04](/prep/soc/threat-intel) finds only one host); (3) is anything **coming back** (downloads, new processes after each request). Then contain: isolate the host, block the domain and address at the proxy and DNS, collect the binary's hash and the evidence, and look for the same hash or domain on every other endpoint. Reimage the host after evidence is collected; don't try to \"clean\" it." }),
    qa("en08", { level: "Basic", title: "What does 'isolate the host' actually do?", tags: ["edr", "containment"],
      answer: "The EDR agent blocks all network traffic on the machine except to the EDR's own console, so the attacker loses their connection and the malware can't spread, but the analyst can still collect evidence and run response actions remotely. The machine stays powered on, so memory evidence survives. Tell the user and their manager: their laptop is now offline. Release it only after the incident lead agrees it is clean or it has been reimaged." }),
    buildTask("en09", { level: "Advanced", title: "Read a packet capture with the standard library", tags: ["pcap", "network", "python"],
      task: "Read `beacon.pcap` with Python's `struct` module only (no Scapy, no Wireshark): print each packet's time, protocol, addresses and ports, the DNS query name, and for HTTP the request line, Host and User-Agent.",
      why: "You rarely parse pcaps by hand at work, but doing it once teaches what is in a packet. Here the capture shows the same thing as the proxy log from the network's side: a DNS lookup of cdn-check.example.net, then a GET /c every 60 seconds with the User-Agent svchelper/1.0, the name of the program in the process tree." }),
    qa("en10", { level: "Intermediate", title: "Most traffic is encrypted. What can you still see?", tags: ["tls", "network"],
      answer: "Without decrypting: **who talks to whom** (addresses, ports), **when and how often** (timing, as in [en06](/prep/soc/endpoint-network)), **how much** (bytes each way), the **DNS** lookup before the connection, the **server name** the client asked for in the TLS handshake (SNI, unless the client uses encrypted client hello) and the server's **certificate** (issuer, age, names). Plus the **process** that made it, from the endpoint. That is usually enough to find beacons and large uploads. Decryption at a proxy is possible on company devices, under policy, and has privacy and legal limits." }),
    note("en11", { level: "Advanced", title: "Lateral movement: what it looks like in logs", tags: ["lateral-movement", "windows"], sources: [S.attack, S.e4624],
      v: checked("Technique IDs read in the MITRE ATT&CK v20.2 enterprise data and logon types on the Microsoft Learn 4624 page on 2026-12-25."),
      body: [
        { table: { columns: ["In the logs", "Usually means", "ATT&CK"], rows: [
          ["4624 logon type 10 from one internal host to a server", "Remote Desktop between machines", "T1021.001"],
          ["4624 logon type 3 by an admin account on many hosts in minutes", "Remote tools or file-share access spreading", "T1021"],
          ["A workstation logging on to other workstations", "Unusual in most companies: users don't administer each other's PCs", "T1021"],
          ["SSH between internal Linux servers by a non-admin account", "Movement after a server compromise", "T1021.004"],
          ["A new account used on a second host soon after creation", "The attacker using their new foothold (svc-backup2 on SC07-FS01)", "T1078"],
        ] } },
        { md: "Detection idea: baseline which accounts log on to which hosts; alert on a privileged account's first logon to a host, and on workstation-to-workstation logons." },
      ] }),
    note("en12", { level: "Advanced", title: "Worked example: the workstation beacon, end to end", tags: ["walkthrough"],
      body: [
        { table: { columns: ["Time (UTC)", "Evidence", "Source"], rows: [
          ["04:44:02", "divya.p opens WINWORD.EXE on SC07-WS-015", "4688 (en03)"],
          ["04:44:40", "Word starts cmd.exe /c C:\\Users\\Public\\inv_update.cmd", "4688 (l09)"],
          ["04:44:41", "cmd starts PowerShell running inv_update.ps1", "4688 (l09)"],
          ["04:45:03", "PowerShell starts C:\\Users\\Public\\svchelper.exe", "4688 (l09)"],
          ["04:45:08", "DNS lookup of cdn-check.example.net, then GET /c, UA svchelper/1.0", "pcap (en09)"],
          ["04:45 onward", "120 requests, every 60 s, jitter 0.05", "proxy (en06)"],
        ] } },
        { md: "Verdict: a malicious document led to a program that beacons (T1204.002 → T1059 → T1071.001). Contain: isolate SC07-WS-015, block cdn-check.example.net, collect svchelper.exe's hash and the document, search every endpoint for the hash and the domain ([ti04](/prep/soc/threat-intel): no other host), ask divya.p where the document came from ([phishing](/prep/soc/phishing)), reimage. Priority P2 by [tr08](/prep/soc/triage): one ordinary workstation, foothold stage." },
      ] }),
  ],
};
