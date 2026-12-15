// SEC1 Stage 3: the timed mock exam for the Cybersecurity & Ethical Hacking
// career track (/roadmaps/cybersecurity-ethical-hacking/mock-exam). 60 NEW
// original questions written by SynfraCore — none is copied or reworded
// from the 170 questions in cybersecurity-level-1/2/3, from the lesson text
// (validate:practice checks 10-word overlaps with every lesson and rejects
// duplicate question text across all sets), from a vendor course or from
// any exam dump. No question is a real exam question.
//
// NOT listed in practiceSets (lib/data/practice/index.ts): it is not an
// untimed /practice page and not part of the Daily pool. It is listed in
// mockExamSets instead. `domain` is a module's practiceDomain, so the
// result is scored by topic (module) and by level (the module's level).
// Spread: Level 1 — 3 per module (15); Level 2 — 4 per module (32);
// Level 3 — 4 + 3 + 3 + 3 (13). The page presents them interleaved.
import type { PracticeQuestion, PracticeSet } from "../types";

const M1 = "Module 1 — Networks for security";
const M2 = "Module 2 — Linux and Windows basics";
const M3 = "Module 3 — Security fundamentals";
const M4 = "Module 4 — Law, ethics and scope";
const M5 = "Module 5 — Safe home lab";
const M6 = "Module 6 — Recon and OSINT";
const M7 = "Module 7 — Scanning and enumeration";
const M8 = "Module 8 — Vulnerability assessment and CVSS";
const M9 = "Module 9 — Web security and OWASP Top 10";
const M10 = "Module 10 — Passwords and authentication";
const M11 = "Module 11 — Privilege escalation concepts";
const M12 = "Module 12 — Active Directory basics";
const M13 = "Module 13 — Reporting";
const M14 = "Module 14 — Cloud security testing concepts";
const M15 = "Module 15 — The blue-team view";
const M16 = "Module 16 — Capstone assessment";
const M17 = "Module 17 — Security careers";

const byModule: PracticeQuestion[][] = [
  [
    {
      id: "csm-01", domain: M1,
      question: "On which TCP port does an SSH server listen by default?",
      options: ["21", "22", "23", "25"],
      correct: 1,
      explanation: "SSH listens on TCP 22. Port 21 is FTP control, 23 is Telnet and 25 is SMTP mail. Telnet sends everything, passwords included, as readable text, which is why SSH replaced it for remote administration.",
    },
    {
      id: "csm-02", domain: M1,
      question: "What does a network switch use to decide which of its ports a frame should leave on?",
      options: ["A table of DNS names", "The routing table of the nearest router", "A table of MAC addresses it has learned", "The TCP port number inside the packet"],
      correct: 2,
      explanation: "A switch works at layer 2. It learns which MAC address sits behind each of its ports and forwards each frame only where the destination MAC lives. Routers use IP routing tables; switches do not read TCP ports.",
    },
    {
      id: "csm-03", domain: M1,
      question: "Why do ordinary DNS lookups usually travel over UDP rather than TCP?",
      options: ["UDP encrypts the query", "A small question and answer fit in one packet, so no connection setup is needed", "TCP cannot carry DNS data at all", "UDP guarantees the answer arrives"],
      correct: 1,
      explanation: "A typical lookup is one small request and one small reply, so UDP avoids the cost of a handshake. UDP gives no delivery guarantee and no encryption. DNS still uses TCP for large answers and for zone transfers.",
    },
  ],
  [
    {
      id: "csm-04", domain: M2,
      question: "A Linux file shows the permissions -rwxr-x---. What may members of the file's group do?",
      options: ["Read, write and run it", "Nothing at all", "Only write to it", "Read and run it, but not change it"],
      correct: 3,
      explanation: "The three groups of three letters are owner, group and others. The owner has rwx, the group has r-x (read and execute, no write) and others have no rights at all.",
    },
    {
      id: "csm-05", domain: M2,
      question: "Which Windows Security event ID records that a new user account was created?",
      options: ["4720", "4624", "4740", "4634"],
      correct: 0,
      explanation: "Event 4720 is logged each time a user object is created. 4624 is a successful logon, 4634 a logoff and 4740 an account lockout. An unexpected 4720, especially outside working hours, deserves a look.",
    },
    {
      id: "csm-06", domain: M2,
      question: "On Linux, which file lists the user accounts and can be read by every user on the system?",
      options: ["/etc/shadow", "/etc/sudoers", "/etc/passwd", "/etc/hosts"],
      correct: 2,
      explanation: "/etc/passwd holds account names, user IDs, home folders and shells, and every user may read it. The password hashes moved long ago to /etc/shadow, which only root can read. /etc/hosts maps names to addresses.",
    },
  ],
  [
    {
      id: "csm-07", domain: M3,
      question: "What is the key difference between hashing and encryption?",
      options: ["Hashing needs a key and encryption does not", "Hashing is one-way, while encryption can be reversed with the right key", "They are two names for the same process", "Encryption always makes data shorter"],
      correct: 1,
      explanation: "A hash function turns input into a fixed-length value that cannot be turned back into the input. Encryption is designed to be reversed by whoever holds the key. That is why stored passwords are hashed, while files in transit are encrypted.",
    },
    {
      id: "csm-08", domain: M3,
      question: "An alert tells staff that an intrusion happened but does nothing to stop it. Which type of control is it?",
      options: ["Preventive", "Corrective", "Compensating", "Detective"],
      correct: 3,
      explanation: "A detective control spots and reports an event after or while it happens. Preventive controls stop it, corrective controls repair the damage, and compensating controls stand in when the normal control is not possible.",
    },
    {
      id: "csm-09", domain: M3,
      question: "What does non-repudiation give an organisation?",
      options: ["Proof that a specific party performed an action, which they cannot credibly deny", "A guarantee that a system never goes offline", "A way to make data unreadable to outsiders", "Faster network connections"],
      correct: 0,
      explanation: "Non-repudiation means strong evidence ties an action to its author. Digital signatures are the usual tool: only the holder of the private key could have signed. Confidentiality and availability are separate goals.",
    },
  ],
  [
    {
      id: "csm-10", domain: M4,
      question: "Which document best proves that a security test was authorised?",
      options: ["An email from any employee saying it is fine", "A signed authorisation from someone with authority over the systems, naming the scope and dates", "A screenshot of the company's website", "A note in your own diary"],
      correct: 1,
      explanation: "Permission must come from a person who actually has the authority to grant it, in writing, with the systems, dates and limits spelled out. A friendly employee usually has no such authority, however senior they sound.",
    },
    {
      id: "csm-11", domain: M4,
      question: "Midway through an authorised test, the client's contact asks on a call that you add one more server. What should you do?",
      options: ["Start testing it at once", "Test it quietly and mention it later", "Get the scope change confirmed in writing before testing that server", "Refuse to speak to the client again"],
      correct: 2,
      explanation: "A verbal request is easy to dispute afterwards. Ask for the change in writing, ideally an updated scope document, and only then test the new server. That protects both you and the client.",
    },
    {
      id: "csm-12", domain: M4,
      question: "What does coordinated (responsible) disclosure mean?",
      options: ["Publishing a flaw online the day you find it", "Selling the details to the highest bidder", "Keeping the flaw secret forever", "Reporting a flaw privately to the owner and allowing time for a fix before any publication"],
      correct: 3,
      explanation: "Coordinated disclosure gives the owner a private report and a reasonable period to fix the problem. Details are published, if at all, after users are protected. Many organisations publish a security.txt file saying where reports should go.",
    },
  ],
  [
    {
      id: "csm-13", domain: M5,
      question: "Why should a deliberately vulnerable lab VM have no shared folders with your main computer?",
      options: ["A compromised VM could otherwise reach files on your real computer", "Shared folders slow the VM's clock", "Shared folders break snapshots", "The VM cannot boot with a shared folder"],
      correct: 0,
      explanation: "A shared folder is a bridge between the lab and your own machine. If the target VM is taken over, anything in that folder, or anything reachable through it, is exposed. Keep the target isolated and move files deliberately.",
    },
    {
      id: "csm-14", domain: M5,
      question: "What is a virtual machine snapshot?",
      options: ["A screenshot of the VM's desktop", "A list of open ports", "A saved state of the VM that you can return to later", "A backup of your host's operating system"],
      correct: 2,
      explanation: "A snapshot records the VM's disk and settings at one moment, so you can roll back after a session. It is not a substitute for a proper backup of your own computer, and it lives on the same disk as the VM.",
    },
    {
      id: "csm-15", domain: M5,
      question: "Which virtual network setup lets two lab VMs reach each other but not the internet?",
      options: ["Bridged", "A host-only or internal network", "NAT with port forwarding to the internet", "Connecting the VM straight to your home router"],
      correct: 1,
      explanation: "A host-only or internal network is a private switch inside the virtualisation software. Lab machines can talk to each other, while bridged and port-forwarded setups expose them to your home network or beyond.",
    },
  ],
  [
    {
      id: "csm-16", domain: M6,
      question: "What does a WHOIS lookup for a domain usually show?",
      options: ["The website's source code", "Every employee's email address", "Passwords stored on the web server", "The registrar, registration and expiry dates, and name servers"],
      correct: 3,
      explanation: "WHOIS (and its successor RDAP) gives registration data: who the registrar is, key dates and the name servers. Personal contact details are now often redacted. It is a passive source that never touches the target's own servers.",
    },
    {
      id: "csm-17", domain: M6,
      question: "Which DNS record type publishes a domain's SPF policy?",
      options: ["TXT", "MX", "CNAME", "AAAA"],
      correct: 0,
      explanation: "SPF, which lists the servers allowed to send mail for a domain, is published as a TXT record. MX says where mail is delivered, CNAME is an alias and AAAA holds an IPv6 address.",
    },
    {
      id: "csm-18", domain: M6,
      question: "Why should OSINT notes record the source and date of every item found?",
      options: ["Search engines require it", "It makes the notes longer", "Public information changes, and the report must show where and when each fact was seen", "Dates hide the tester's identity"],
      correct: 2,
      explanation: "Pages are edited and records are removed. Noting the exact source and the date lets the client verify each item. It also shows the finding was real at that moment.",
    },
    {
      id: "csm-19", domain: M6,
      question: "Which source can show how a company's website looked years ago without contacting the company's own servers?",
      options: ["A port scan of the web server", "A public web archive such as the Wayback Machine", "The company's internal wiki", "A password reset form"],
      correct: 1,
      explanation: "Web archives store old copies of public pages on their own servers, so viewing them is passive reconnaissance. Old pages can reveal retired systems, staff names or technologies that are still worth checking for in scope.",
    },
  ],
  [
    {
      id: "csm-20", domain: M7,
      question: "How does a TCP connect scan differ from a SYN scan?",
      options: ["It completes the full three-way handshake, so the target's services are more likely to log it", "It sends no packets at all", "It only works against UDP ports", "It needs no network connection"],
      correct: 0,
      explanation: "A connect scan asks the operating system to open a normal connection, finishing the handshake. That needs no special rights but leaves more traces in service logs. A SYN scan stops after the first reply.",
    },
    {
      id: "csm-21", domain: M7,
      question: "Why should scan speed and time windows be agreed with the client before scanning?",
      options: ["Slow scans are illegal", "Fast scanning can overload fragile systems and trigger alarms the client was not expecting", "Scanners only work at night", "The speed decides the CVSS score"],
      correct: 1,
      explanation: "Older devices and busy services can fail under heavy scanning, and the client's monitoring team may treat an unannounced scan as an attack. Agreed timing and rates keep the test safe and expected.",
    },
    {
      id: "csm-22", domain: M7,
      question: "What is banner grabbing?",
      options: ["Copying a company's logo", "Changing a service's welcome message", "Reading the greeting a service sends when you connect, to learn what software it runs", "Blocking a service's adverts"],
      correct: 2,
      explanation: "Many services announce their name and sometimes their version when a client connects. Recording that text helps identify software, though banners can be edited or wrong, so confirm versions another way before reporting them.",
    },
    {
      id: "csm-23", domain: M7,
      question: "Why save the scanner's output to a file when scanning your lab target?",
      options: ["The scanner refuses to run otherwise", "Saved files make the scan faster", "It hides the scan from logs", "It is evidence for the report and a baseline to compare against after fixes"],
      correct: 3,
      explanation: "A saved, dated output file lets you quote exact results in the report and compare a later retest with the original scan. Relying on what scrolled past in a terminal leaves no evidence.",
    },
  ],
  [
    {
      id: "csm-24", domain: M8,
      question: "On the CVSS v4.0 qualitative rating scale, which score range is rated Medium?",
      options: ["0.1 to 3.9", "7.0 to 8.9", "4.0 to 6.9", "9.0 to 10.0"],
      correct: 2,
      explanation: "FIRST's CVSS v4.0 specification (Qualitative Severity Rating Scale, Table 22) puts Medium between 4.0 and 6.9. Lower scores, from 0.1, are Low; 7.0 up to 8.9 is High; 9.0 and above is Critical. The rating is a summary only; the full vector explains why a score is what it is.",
    },
    {
      id: "csm-25", domain: M8,
      question: "What does FIRST's Exploit Prediction Scoring System (EPSS) estimate?",
      options: ["How much a fix will cost", "How likely a published CVE is to see exploitation activity within the coming 30 days", "How many systems are affected worldwide", "The CVSS base score"],
      correct: 1,
      explanation: "EPSS is a probability, from 0 to 1, built from observed threat data and covering a 30-day window. It complements CVSS, which describes severity, and CISA's KEV catalog, which lists flaws already known to be exploited.",
    },
    {
      id: "csm-26", domain: M8,
      question: "What is a false positive in a vulnerability scan?",
      options: ["A finding the scanner reports that is not actually present", "A real flaw the scanner misses", "A finding with a CVSS score of zero", "A flaw that has been fixed and retested"],
      correct: 0,
      explanation: "A false positive is a reported problem that does not really exist, for example when a version check ignores a back-ported fix. A missed real flaw is a false negative. Confirm findings before they reach the report.",
    },
    {
      id: "csm-27", domain: M8,
      question: "In a CVSS v4.0 base vector, what does AV:N describe?",
      options: ["The flaw needs physical access", "No privileges are needed", "The attacker must be on the same local network", "The flaw can be exploited remotely across a network"],
      correct: 3,
      explanation: "AV is Attack Vector. N (Network) means the vulnerable component can be reached remotely. The other values are A (Adjacent), L (Local) and P (Physical). Privileges required is a separate metric, PR.",
    },
  ],
  [
    {
      id: "csm-28", domain: M9,
      question: "What does a Content-Security-Policy response header mainly help with?",
      options: ["Compressing pages", "Limiting where a page may load scripts and other resources from, reducing the damage of cross-site scripting", "Storing passwords", "Speeding up DNS lookups"],
      correct: 1,
      explanation: "A Content-Security-Policy tells the browser which sources of scripts, styles and other resources are allowed. A strict policy makes injected script much harder to run. It is a second layer; encoding output correctly is still the main fix.",
    },
    {
      id: "csm-29", domain: M9,
      question: "Why is the SameSite attribute on a session cookie useful?",
      options: ["It limits when the browser sends the cookie with requests from other sites, reducing cross-site request forgery", "It encrypts the cookie", "It makes the cookie last forever", "It hides the cookie from the server"],
      correct: 0,
      explanation: "With SameSite set to Lax or Strict, the browser holds back the cookie on most cross-site requests. Another site then cannot easily ride on the session. Anti-forgery tokens remain a good second defence.",
    },
    {
      id: "csm-30", domain: M9,
      question: "What is the strongest fix for an insecure direct object reference (IDOR)?",
      options: ["Hiding the ID in a longer number", "Removing the ID from the page design", "Checking on the server that the signed-in user may access each requested record", "Adding a CAPTCHA to the page"],
      correct: 2,
      explanation: "IDOR happens when the server trusts the ID it is given. The fix is an authorisation check on every request, tied to the signed-in user. Random-looking IDs only make guessing harder; they do not enforce access.",
    },
    {
      id: "csm-31", domain: M9,
      question: "A web app shows visitors full error traces listing internal library versions. Which OWASP category fits best?",
      options: ["Injection", "Broken Access Control", "Server-Side Request Forgery", "Security Misconfiguration"],
      correct: 3,
      explanation: "Detailed errors shown to the public are a configuration problem: production should log the detail and show a plain message. The leaked versions also help an attacker pick known flaws, so fix the setting and check the versions.",
    },
  ],
  [
    {
      id: "csm-32", domain: M10,
      question: "What does an account lockout or sign-in throttling policy mainly slow down?",
      options: ["Online guessing against the live sign-in page", "Cracking of a stolen hash file", "Phishing emails", "Network scanning"],
      correct: 0,
      explanation: "Throttling limits how many guesses can be made through the real sign-in page. It cannot help once an attacker holds a copy of the hashes, because those guesses happen offline, which is why slow hashing algorithms matter too.",
    },
    {
      id: "csm-33", domain: M10,
      question: "Why are passkeys resistant to phishing?",
      options: ["They are longer than passwords", "They are stored in a spreadsheet", "Each passkey is tied to the real site's domain, and no secret is typed that a fake site could capture", "They change every 30 seconds"],
      correct: 2,
      explanation: "A passkey is a key pair bound to the genuine domain. The browser will not use it on a lookalike site, and the private key never leaves the device. Typed codes, by contrast, can be relayed by a fake page.",
    },
    {
      id: "csm-34", domain: M10,
      question: "Under NIST SP 800-63B-4, when must a verifier force a password change?",
      options: ["Every 90 days", "Never, under any circumstances", "Whenever the user logs in from a new device", "When there is evidence the password has been compromised"],
      correct: 3,
      explanation: "SP 800-63B-4 says verifiers shall force a change when there is evidence of compromise, and shall not require periodic changes. Routine forced changes tend to produce predictable passwords such as a season plus a year.",
    },
    {
      id: "csm-35", domain: M10,
      question: "Why should a password reset link expire quickly and work only once?",
      options: ["To save server disk space", "So a leaked or intercepted link cannot be used later to take over the account", "Because email cannot carry long links", "So users remember their passwords"],
      correct: 1,
      explanation: "A reset link is a temporary key to the account. Short lifetimes and single use limit the damage if it sits in a forwarded email, a shared inbox or browser history.",
    },
  ],
  [
    {
      id: "csm-36", domain: M11,
      question: "What is vertical privilege escalation?",
      options: ["Moving to another user's data at the same level", "Copying files between two servers", "Gaining a higher level of rights, such as a normal user becoming an administrator", "Logging in from a new country"],
      correct: 2,
      explanation: "Vertical escalation climbs to more power, for example from a standard account to root or administrator. Horizontal escalation reaches a peer's data at the same level. Both are access-control failures.",
    },
    {
      id: "csm-37", domain: M11,
      question: "Why is a folder that every user can write to, placed in root's command search path, a risk?",
      options: ["Any user could plant a program there that root later runs by name", "It fills the disk", "It slows down every command", "It disables logging"],
      correct: 0,
      explanation: "When root types a command name, the system searches the folders in its path in order. A writable folder early in that list lets an ordinary user place a program with the same name. Keep root's path to root-owned folders.",
    },
    {
      id: "csm-38", domain: M11,
      question: "What does User Account Control (UAC) do on Windows?",
      options: ["Encrypts the hard disk", "Blocks all network traffic", "Deletes unused accounts", "Runs administrators with standard rights until they approve an elevation"],
      correct: 3,
      explanation: "With UAC, even an administrator's programs start with a standard token. Tasks that need full rights ask for consent first. It reduces silent changes, but daily work in a standard account is still the stronger habit.",
    },
    {
      id: "csm-39", domain: M11,
      question: "On an Ubuntu server, where are sudo uses normally recorded?",
      options: ["In the web server's access log", "In the authentication log and the system journal", "In the user's browser history", "Nowhere, sudo is never logged"],
      correct: 1,
      explanation: "On Ubuntu and Debian, sudo writes to the authentication log and the systemd journal, recording who ran what as which user. Forwarding these logs off the server keeps them safe if the machine is compromised.",
    },
  ],
  [
    {
      id: "csm-40", domain: M12,
      question: "Which Windows Security event ID does a domain controller log when it issues a Kerberos ticket-granting ticket?",
      options: ["4624", "4769", "4768", "4771"],
      correct: 2,
      explanation: "Event 4768 is logged on domain controllers each time the Key Distribution Center issues a TGT; failed requests appear as 4768 failures. 4769 is a service ticket request, 4771 a pre-authentication failure and 4624 a logon.",
    },
    {
      id: "csm-41", domain: M12,
      question: "What is Group Policy used for in Active Directory?",
      options: ["Applying settings centrally to many users and computers", "Storing user photos", "Replacing DNS", "Encrypting email"],
      correct: 0,
      explanation: "Group Policy Objects push settings, such as password rules, firewall rules and software restrictions, to users and computers in a site, domain or OU. One weak policy therefore spreads widely, so changes deserve review.",
    },
    {
      id: "csm-42", domain: M12,
      question: "What is an Organizational Unit (OU) mainly used for?",
      options: ["It is the main security boundary of the forest", "It holds the domain's password hashes", "It replaces domain controllers", "Grouping objects so that administration can be delegated and policies linked"],
      correct: 3,
      explanation: "An OU is a container for organising users, groups and computers. Admins delegate control over OUs and link Group Policy to them. It is an administrative boundary, not a security boundary; the forest is.",
    },
    {
      id: "csm-43", domain: M12,
      question: "Why is the krbtgt account important in a domain?",
      options: ["It is the first user created for staff", "Its secret key protects every ticket-granting ticket in the domain", "It runs the DNS service", "It stores Group Policy files"],
      correct: 1,
      explanation: "Domain controllers use the krbtgt account's key to protect the TGTs they issue. Anyone holding that key could forge tickets, so recovery plans include resetting its password carefully, following Microsoft's guidance.",
    },
  ],
  [
    {
      id: "csm-44", domain: M13,
      question: "What should a finding's reproduction steps allow an engineer to do?",
      options: ["Confirm the issue themselves and later check that the fix works", "Skip reading the rest of the report", "Calculate the testing fee", "Contact the tester's other clients"],
      correct: 0,
      explanation: "Clear steps, with the exact page, setting or request involved, let the owner see the problem first-hand and test their fix the same way. Vague findings get argued about instead of fixed.",
    },
    {
      id: "csm-45", domain: M13,
      question: "Who is the technical findings section of a report mainly written for?",
      options: ["The company's customers", "The press", "Engineers and system owners who will fix the issues", "The tester's friends"],
      correct: 2,
      explanation: "The executive summary speaks to leadership about risk and priorities. The detailed findings are for the people who change the systems, so they need precise locations, evidence and fixes.",
    },
    {
      id: "csm-46", domain: M13,
      question: "Why should a report state clearly what was out of scope or not tested?",
      options: ["To make the report longer", "To blame the client", "To hide mistakes", "So readers do not assume that untested systems are safe"],
      correct: 3,
      explanation: "A clean result only covers what was actually tested. Listing exclusions and limits, such as time, access or systems that were down, prevents a false sense of safety about everything else.",
    },
    {
      id: "csm-47", domain: M13,
      question: "What is a retest?",
      options: ["A second sales meeting", "Checking the reported findings again after fixes, to confirm they are resolved", "A new test of different systems", "Rewriting the report in another format"],
      correct: 1,
      explanation: "A retest repeats the original checks for each finding after the owner says it is fixed. The report is then updated with the date and the result, with fresh evidence for each closed item.",
    },
  ],
  [
    {
      id: "csm-48", domain: M14,
      question: "What does AWS recommend about using the account's root user?",
      options: ["Use it for all daily tasks", "Do not use it for everyday tasks; keep it for the few tasks that need root-level rights", "Share its password with the whole team", "Delete it after setup"],
      correct: 1,
      explanation: "AWS strongly recommends against using the root user for everyday work, because it has complete access to the account. Protect it with MFA and use IAM roles or users with limited permissions for daily tasks.",
    },
    {
      id: "csm-49", domain: M14,
      question: "What does Amazon S3 Block Public Access do?",
      options: ["It deletes public buckets", "It encrypts every object", "Its settings override policies and permissions that would allow public access", "It moves data to another region"],
      correct: 2,
      explanation: "Block Public Access settings, at account or bucket level, override bucket policies and access lists that grant public access. They do not edit those policies, so the policies still need cleaning up.",
    },
    {
      id: "csm-50", domain: M14,
      question: "In Google Cloud, which audit logs are disabled by default for most services?",
      options: ["Data Access audit logs, except for BigQuery", "Admin Activity audit logs", "System Event audit logs", "All audit logs"],
      correct: 0,
      explanation: "Google Cloud turns Data Access audit logs off by default, except for BigQuery, because they can be very large. Admin Activity logs are always written. Decide which data reads you need to see and enable those logs.",
    },
    {
      id: "csm-51", domain: M14,
      question: "For how long does Azure keep activity log events by default?",
      options: ["7 days", "30 days", "1 year", "90 days"],
      correct: 3,
      explanation: "By default the platform holds these events for 90 days, after which they are removed. To keep them longer, or to search them alongside other logs, send them elsewhere with a diagnostic setting.",
    },
  ],
  [
    {
      id: "csm-52", domain: M15,
      question: "In MITRE ATT&CK, what does a tactic describe?",
      options: ["The exact tool an attacker used", "The adversary's goal at that stage, such as gaining initial access", "A CVE number", "A firewall rule"],
      correct: 1,
      explanation: "Tactics are the why: the objective, such as Initial Access or Persistence. Techniques and sub-techniques are the how. Mapping detections to techniques shows which goals your monitoring can actually see.",
    },
    {
      id: "csm-53", domain: M15,
      question: "What is Sigma?",
      options: ["A paid antivirus product", "A Windows event ID", "A generic, open format for writing detection rules that can be shared and converted for different SIEMs", "A type of firewall"],
      correct: 2,
      explanation: "Sigma rules describe suspicious log events in a structured, vendor-neutral way. Converters turn a rule into the query language of a particular SIEM, so detection logic can be shared between teams and tools.",
    },
    {
      id: "csm-54", domain: M15,
      question: "What does an endpoint detection and response (EDR) tool mainly provide?",
      options: ["Detailed monitoring of activity on each device, with tools to investigate and contain it", "Faster internet access", "Website hosting", "Password storage for users"],
      correct: 0,
      explanation: "EDR records what happens on laptops and servers, such as processes, connections and file changes, and raises alerts. Responders can then investigate and, for example, isolate a device from the network.",
    },
  ],
  [
    {
      id: "csm-55", domain: M16,
      question: "Why compare your capstone scan results with your own list of what should be running?",
      options: ["To make the scan faster", "To pick a CVSS score", "To fill the report with tables", "Differences reveal services nobody expected, which are often the most important findings"],
      correct: 3,
      explanation: "An expected-services list turns raw scan output into findings: anything unexpected needs an owner and a reason, or it should be turned off. Drift from the plan is common, even in a small lab.",
    },
    {
      id: "csm-56", domain: M16,
      question: "Your capstone fix changes the lab target's firewall. What must happen before you mark the finding fixed?",
      options: ["Nothing, a change is enough", "Repeat the original check, record fresh evidence and the date", "Delete the original evidence", "Lower its severity"],
      correct: 1,
      explanation: "A fix is only proven by repeating the same check that found the issue. Record what you ran, when and the new result, and keep the original evidence so the report shows before and after.",
    },
    {
      id: "csm-57", domain: M16,
      question: "Why should the capstone report state the exact lab versions and snapshot you tested?",
      options: ["Versions make the report look technical", "It is a legal requirement for home labs", "So a reader knows exactly what was tested and can reproduce the results", "So the scanner runs faster"],
      correct: 2,
      explanation: "Results depend on the software versions and settings in place at the time. Naming them, with the snapshot used, lets you or a reader rebuild the same lab and repeat each step.",
    },
  ],
  [
    {
      id: "csm-58", domain: M17,
      question: "What makes a lab write-up valuable in a security portfolio?",
      options: ["It lists every tool you have ever installed", "It clearly explains scope, method, findings, fixes and detection, with no real secrets", "It is as long as possible", "It copies an official walkthrough"],
      correct: 1,
      explanation: "Employers look for judgement and communication: a defined scope, a clear method, findings with fixes and a note on how defenders would spot the activity. Remove passwords and anything that is not yours to share.",
    },
    {
      id: "csm-59", domain: M17,
      question: "A training platform forbids public write-ups for its active machines. What should you do?",
      options: ["Publish only once the platform's rules allow it, for example after the machine is retired", "Publish anyway under another name", "Sell the write-up privately", "Post only the answers without explanation"],
      correct: 0,
      explanation: "Following a platform's rules is part of professional behaviour, and employers notice. Keep private notes while the machine is active and publish after it is retired, if the rules allow that.",
    },
    {
      id: "csm-60", domain: M17,
      question: "In an interview you do not know the answer to a technical question. What is the best response?",
      options: ["Invent a confident answer", "Change the subject", "End the interview", "Say so honestly and explain how you would find out"],
      correct: 3,
      explanation: "Interviewers expect gaps. Admit the gap and describe how you would research it, such as official documentation and a test in your own lab. That shows honesty and method.",
    },
  ],
];

/** Round-robin across the 17 modules, so levels and topics are mixed
 * throughout the exam instead of grouped. Deterministic: same order on
 * every build. */
function interleave(groups: PracticeQuestion[][]): PracticeQuestion[] {
  const out: PracticeQuestion[] = [];
  const longest = Math.max(...groups.map((g) => g.length));
  for (let i = 0; i < longest; i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}

export const cybersecurityMockExam: PracticeSet = {
  slug: "cybersecurity-mock-exam",
  title: "Cybersecurity Track Mock Exam",
  academy: "security",
  technology: "ethical-hacking",
  level: "Intermediate",
  lastVerified: "2026-12-15",
  sources: [
    { label: "FIRST — CVSS v4.0 Specification Document, Qualitative Severity Rating Scale (Table 22; checked 15 December 2026)", url: "https://www.first.org/cvss/v4-0/specification-document#Qualitative-Severity-Rating-Scale" },
    { label: "FIRST — Exploit Prediction Scoring System (EPSS)", url: "https://www.first.org/epss/" },
    { label: "NIST SP 800-63B-4 — Authentication and Authenticator Management", url: "https://pages.nist.gov/800-63-4/sp800-63b.html" },
    { label: "Microsoft Learn — Event 4720: A user account was created", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4720" },
    { label: "Microsoft Learn — Event 4768: A Kerberos TGT was requested", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4768" },
    { label: "Microsoft Learn — Azure Monitor activity log", url: "https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log" },
    { label: "Google Cloud — Cloud Audit Logs overview", url: "https://docs.cloud.google.com/logging/docs/audit" },
    { label: "AWS — Blocking public access to your Amazon S3 storage", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html" },
    { label: "AWS — IAM root user", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html" },
    { label: "Sigma — detection format", url: "https://sigmahq.io/" },
    { label: "MITRE ATT&CK", url: "https://attack.mitre.org/" },
    { label: "OWASP Top 10:2025", url: "https://top10.owasp.org/2025/" },
    { label: "RFC 9116 — security.txt", url: "https://www.rfc-editor.org/rfc/rfc9116" },
  ],
  questions: interleave(byModule),
};
