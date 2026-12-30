// SEC1 Stage 2: original practice questions for Level 1 (Foundations) of
// the Cybersecurity & Ethical Hacking track (/roadmaps/cybersecurity-
// ethical-hacking). Written by SynfraCore — not from any vendor course,
// exam dump or the lesson text (validate:practice checks for 10-word
// overlaps with every lesson). Ten questions per module; each module page
// shows the questions whose `domain` matches its practiceDomain in
// lib/data/tracks/cybersecurity.ts. No question is a real exam question.
// IT Act facts: India Code, The Information Technology Act, 2000 (updated
// PDF), Sections 43 and 66 — see `sources`.
import type { PracticeSet } from "../types";

const M1 = "Module 1 — Networks for security";
const M2 = "Module 2 — Linux and Windows basics";
const M3 = "Module 3 — Security fundamentals";
const M4 = "Module 4 — Law, ethics and scope";
const M5 = "Module 5 — Safe home lab";

export const cybersecurityLevel1Practice: PracticeSet = {
  slug: "cybersecurity-level-1",
  title: "Cybersecurity Level 1 Practice Questions",
  academy: "security",
  technology: "ethical-hacking",
  level: "Beginner",
  lastVerified: "2026-12-13",
  sources: [
    { label: "India Code — The Information Technology Act, 2000 (updated text, PDF)", url: "https://www.indiacode.nic.in/bitstream/123456789/13116/1/it_act_2000_updated.pdf" },
    { label: "RFC 1918 — Address Allocation for Private Internets", url: "https://www.rfc-editor.org/rfc/rfc1918" },
    { label: "RFC 2606 — Reserved Top Level DNS Names", url: "https://www.rfc-editor.org/rfc/rfc2606" },
    { label: "RFC 9116 — A File Format to Aid in Security Vulnerability Disclosure (security.txt)", url: "https://www.rfc-editor.org/rfc/rfc9116" },
    { label: "Microsoft Learn — Event 4625: An account failed to log on", url: "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625" },
  ],
  questions: [
    // ── Module 1 ──────────────────────────────────────────────────────
    {
      id: "cyb1-01", domain: M1,
      question: "A browser connects to a shopping site using HTTPS without naming a port. Which TCP port does it use by default?",
      options: ["80", "443", "22", "3389"],
      correct: 1,
      explanation: "HTTPS defaults to TCP port 443. Port 80 is plain HTTP, 22 is SSH and 3389 is Windows Remote Desktop.",
    },
    {
      id: "cyb1-02", domain: M1,
      question: "Which of these IPv4 addresses belongs to a private (RFC 1918) range?",
      options: ["172.32.0.1", "11.0.0.1", "192.169.1.1", "172.20.4.9"],
      correct: 3,
      explanation: "Private IPv4 space is every 10.x address, 172.16 through 172.31, and every 192.168.x address. Only 172.20.4.9 sits inside one of those blocks.",
    },
    {
      id: "cyb1-03", domain: M1,
      question: "How many IPv4 addresses does the network 10.10.10.0/24 contain in total?",
      options: ["256", "24", "254", "65,536"],
      correct: 0,
      explanation: "A /24 leaves 8 bits for hosts, and 2 to the power 8 is 256 (10.10.10.0 to 10.10.10.255). Two of them are normally reserved, leaving 254 usable hosts.",
    },
    {
      id: "cyb1-04", domain: M1,
      question: "In what order are the packets of a TCP three-way handshake sent?",
      options: ["ACK, SYN, SYN-ACK", "SYN-ACK, SYN, ACK", "SYN, SYN-ACK, ACK", "SYN, ACK, FIN"],
      correct: 2,
      explanation: "The client opens with SYN, the server replies with SYN-ACK, and the client confirms with ACK. Only then does data flow.",
    },
    {
      id: "cyb1-05", domain: M1,
      question: "Which statement about UDP is correct?",
      options: [
        "It retransmits every lost packet automatically, the same way TCP does",
        "It sends data without first setting up a connection, and does not guarantee delivery",
        "It is only used for loading web pages, since browsers need it for every HTTPS request",
        "It always encrypts the data it carries, which is why DNS lookups rely on it",
      ],
      correct: 1,
      explanation: "UDP is connectionless and gives no delivery guarantee, which makes it fast. DNS lookups and video calls commonly use it.",
    },
    {
      id: "cyb1-06", domain: M1,
      question: "What does a DNS A record hold?",
      options: ["The mail server for a domain", "An alias pointing to another name", "Free-form text such as SPF data", "An IPv4 address for the name"],
      correct: 3,
      explanation: "An A record maps a name to an IPv4 address. MX names the mail server, CNAME is an alias, TXT holds text, and AAAA holds an IPv6 address.",
    },
    {
      id: "cyb1-07", domain: M1,
      question: "A firewall log shows one outside address sending SYN packets to hundreds of different ports on one server within a minute. What is the most likely explanation?",
      options: ["Someone is mapping which ports are open", "The server is downloading updates", "A user forgot their password", "The DNS resolver is failing"],
      correct: 0,
      explanation: "SYN packets to many ports from a single source is the classic signature of a port scan. Defenders alert on it and keep only necessary ports reachable.",
    },
    {
      id: "cyb1-08", domain: M1,
      question: "A web server answers a request with status code 404. What does that mean?",
      options: ["The request succeeded", "You must log in first", "The requested page was not found", "The server crashed while answering"],
      correct: 2,
      explanation: "404 means not found. 200 is success, 401 means authentication is needed, and 500 signals a server-side error.",
    },
    {
      id: "cyb1-09", domain: M1,
      question: "Why should a session cookie only ever be sent over HTTPS?",
      options: [
        "Cookies cannot be stored by browsers at all when the site uses plain HTTP connections",
        "Anyone who captures the cookie can act as the logged-in user, and HTTP exposes it in transit",
        "HTTPS makes cookies load faster, because the browser caches encrypted cookies for longer",
        "Session cookies contain the server's private key, which must never leave an HTTPS connection",
      ],
      correct: 1,
      explanation: "A session cookie works like a temporary key to the account. Over plain HTTP it travels unencrypted, so anyone on the path could copy and reuse it.",
    },
    {
      id: "cyb1-10", domain: M1,
      question: "You capture your own HTTPS browsing in Wireshark. Which of these can you normally NOT read in the capture?",
      options: ["The server's IP address", "The destination port", "The DNS lookup for the site", "The contents of the web page"],
      correct: 3,
      explanation: "TLS encrypts the HTTP content. Addresses, ports and the earlier DNS query stay visible, and the server name usually appears in the handshake.",
    },

    // ── Module 2 ──────────────────────────────────────────────────────
    {
      id: "cyb1-11", domain: M2,
      question: "On Linux, which account always has user ID (UID) 0?",
      options: ["The first user created", "nobody", "root", "www-data"],
      correct: 2,
      explanation: "UID 0 is root, the all-powerful superuser. Regular accounts usually start at UID 1000, and service accounts such as www-data have their own low-privilege IDs.",
    },
    {
      id: "cyb1-12", domain: M2,
      question: "A file has permission mode 640. Who can do what?",
      options: [
        "Owner can read and write; group can read; everyone else has no access",
        "Everyone can read and write the file, including users outside the group",
        "Owner can only execute; group can write; others can read but not change",
        "Owner can read; group and others can write; no one can execute the file",
      ],
      correct: 0,
      explanation: "Each digit adds read (4), write (2) and execute (1). 6 is read plus write for the owner, 4 is read for the group, and 0 means nothing for others.",
    },
    {
      id: "cyb1-13", domain: M2,
      question: "Which Linux file stores the password hashes, and is readable only by root?",
      options: ["/etc/passwd", "/etc/shadow", "/etc/hosts", "/var/log/auth.log"],
      correct: 1,
      explanation: "/etc/shadow holds the hashes and is locked down. /etc/passwd lists accounts and must be world-readable, so hashes were moved out of it long ago.",
    },
    {
      id: "cyb1-14", domain: M2,
      question: "In the Windows Security log, what does Event ID 4625 record?",
      options: ["A new user account was created", "A successful logon", "Admin-level privileges were assigned", "An account failed to log on"],
      correct: 3,
      explanation: "4625 is a failed logon. 4624 is a successful logon, 4672 marks special privileges for a logon, and 4720 records account creation.",
    },
    {
      id: "cyb1-15", domain: M2,
      question: "Why should the sudo configuration be edited with visudo rather than a normal text editor?",
      options: [
        "visudo checks the syntax before saving, so a mistake can't silently break or weaken sudo",
        "visudo encrypts the sudoers file on saving, so other users can never read who has rights",
        "Normal text editors cannot open any file in /etc, so visudo is the only way to change it",
        "visudo automatically grants the person editing it root access forever, so no one needs sudo",
      ],
      correct: 0,
      explanation: "A broken sudoers file can lock admins out or grant far more access than intended. visudo validates the file first and refuses to save an invalid one.",
    },
    {
      id: "cyb1-16", domain: M2,
      question: "Why is a root-owned program with the SUID bit set, when it doesn't need it, a security problem?",
      options: [
        "It makes the program run more slowly",
        "Any user who runs it gets root's permissions while it runs",
        "It hides the program from the process list",
        "It deletes the program after one use",
      ],
      correct: 1,
      explanation: "SUID makes a program run with its owner's rights. If the owner is root and the program can be misused, an ordinary user may gain root.",
    },
    {
      id: "cyb1-17", domain: M2,
      question: "Which setup best follows the principle of least privilege for a web server?",
      options: [
        "Run it as root so it never hits a permission error",
        "Run it under the administrator's personal account",
        "Run it as a dedicated low-privilege service account",
        "Give every user write access to its folder",
      ],
      correct: 2,
      explanation: "A dedicated low-privilege account limits the damage if the web server is ever compromised. Running as root hands over the whole system.",
    },
    {
      id: "cyb1-18", domain: M2,
      question: "On an Ubuntu server, where would you look first for records of SSH login attempts?",
      options: ["/var/log/auth.log", "/etc/os-release file", "/tmp/ssh-sessions", "/usr/bin/sshd.log"],
      correct: 0,
      explanation: "Debian and Ubuntu write authentication events, including SSH and sudo, to /var/log/auth.log. RHEL-family systems use /var/log/secure, and journalctl works on both.",
    },
    {
      id: "cyb1-19", domain: M2,
      question: "What is the closest Windows equivalent of a Linux user typing sudo before a command?",
      options: ["Opening Task Manager and ending the process that needs more rights", "Approving a User Account Control (UAC) prompt to run as administrator", "Running tasklist /v to list every running process with its user account", "Opening Event Viewer and enabling the Security log for the account"],
      correct: 1,
      explanation: "UAC asks for approval before a program gets administrator rights, much like sudo raises a single command to root.",
    },
    {
      id: "cyb1-20", domain: M2,
      question: "The Security log shows thirty 4625 events for one account in two minutes, then a 4624 for the same account. What should an analyst suspect?",
      options: [
        "The user changed their wallpaper",
        "A routine software update",
        "The account was deleted",
        "A password was guessed after repeated attempts",
      ],
      correct: 3,
      explanation: "Many failures followed by a success suggests guessing that finally worked. MFA, a lockout policy and an alert on this pattern reduce the risk.",
    },

    // ── Module 3 ──────────────────────────────────────────────────────
    {
      id: "cyb1-21", domain: M3,
      question: "Ransomware encrypts a hospital's files so staff cannot open patient records. Which part of the CIA triad is hit most directly?",
      options: ["Availability", "Confidentiality only", "Non-repudiation", "None of them"],
      correct: 0,
      explanation: "The records still exist but cannot be used when needed, which is a loss of availability. If data is also copied out, confidentiality is hit as well.",
    },
    {
      id: "cyb1-22", domain: M3,
      question: "An attacker secretly changes the bank account number printed on a supplier's invoice. Which CIA property is broken?",
      options: ["Availability", "Confidentiality", "Integrity", "Accounting"],
      correct: 2,
      explanation: "Integrity means information is not changed without authorisation. A silently altered account number is a direct integrity failure.",
    },
    {
      id: "cyb1-23", domain: M3,
      question: "A login asks for a password and then the name of your first school. Is that multi-factor authentication?",
      options: [
        "Yes, because there are two separate questions to answer",
        "No, both are things you know, so it is one factor type",
        "Yes, as long as both answers are long and hard to guess",
        "Only if it is used on a phone, which adds a second factor",
      ],
      correct: 1,
      explanation: "MFA needs two different factor types: know, have or are. A password and a security answer are both knowledge, so this is single-factor.",
    },
    {
      id: "cyb1-24", domain: M3,
      question: "A company's file server has not been patched for a year. In risk language, the missing patches are a…",
      options: ["threat", "risk acceptance", "control", "vulnerability"],
      correct: 3,
      explanation: "A vulnerability is a weakness that could be used. The threat is whoever might use it, and the risk combines likelihood and impact.",
    },
    {
      id: "cyb1-25", domain: M3,
      question: "A business buys cyber insurance to cover the cost of a possible breach. Which risk treatment is this?",
      options: ["Transfer", "Avoid", "Accept", "Mitigate"],
      correct: 0,
      explanation: "Insurance moves the financial impact to another party, which is risk transfer. It does not make the breach less likely.",
    },
    {
      id: "cyb1-26", domain: M3,
      question: "Which is the best choice for storing user passwords in a new application's database?",
      options: ["Plain text in an encrypted database column, with the key kept on the server", "Base64 encoding of each password, so it is unreadable when viewed directly", "A slow, salted password-hashing function such as Argon2 or bcrypt", "A single fast SHA-256 hash of each password, stored without any salt"],
      correct: 2,
      explanation: "Slow, salted functions make large-scale guessing expensive and give identical passwords different hashes. Fast hashes allow billions of guesses per second.",
    },
    {
      id: "cyb1-27", domain: M3,
      question: "A configuration file stores an API key as Base64 text. How well protected is the key?",
      options: [
        "Strongly, because Base64 is a form of encryption",
        "Moderately, because only administrators know Base64",
        "It depends on the key length",
        "Not at all, because anyone can decode Base64 without a key",
      ],
      correct: 3,
      explanation: "Base64 is an encoding for representing data, not a way of hiding it. Decoding needs no secret, so the key is effectively stored in plain text.",
    },
    {
      id: "cyb1-28", domain: M3,
      question: "Which key does a sender use to create a digital signature?",
      options: ["The receiver's public key", "The sender's own private key", "A shared symmetric key", "The certificate authority's public key"],
      correct: 1,
      explanation: "The sender signs with their private key, and anyone can verify the signature with the matching public key. That proves origin and integrity.",
    },
    {
      id: "cyb1-29", domain: M3,
      question: "Once an HTTPS connection is set up, what kind of encryption protects the bulk of the page data?",
      options: [
        "Symmetric encryption with a session key, for example AES",
        "Public-key encryption of every single byte, for example RSA",
        "Base64 encoding of the page, which browsers decode on arrival",
        "No encryption, only a hash that proves the page is unchanged",
      ],
      correct: 0,
      explanation: "Public-key methods are used to agree a fresh session key. After that, fast symmetric encryption such as AES carries the traffic.",
    },
    {
      id: "cyb1-30", domain: M3,
      question: "Which MFA method best resists a convincing fake login page that relays whatever you type?",
      options: ["An SMS code sent to your phone", "An email code with a short expiry", "A FIDO2 security key or passkey", "A second password typed after the first"],
      correct: 2,
      explanation: "FIDO2 keys and passkeys are tied to the genuine website's origin, so a look-alike domain cannot use them. Typed or approved codes can be relayed.",
    },

    // ── Module 4 ──────────────────────────────────────────────────────
    {
      id: "cyb1-31", domain: M4,
      question: "What turns a security test of someone else's system into lawful, professional work?",
      options: [
        "Good intentions and a careful, non-destructive test",
        "Written authorisation from a person entitled to give it",
        "Finding only minor issues that cause no lasting harm at all",
        "Telling the owner about every finding afterwards",
      ],
      correct: 1,
      explanation: "Permission from the owner or person in charge is the legal line. Intent, the size of the finding and reporting later do not replace it.",
    },
    {
      id: "cyb1-32", domain: M4,
      question: "Under Section 43 of India's IT Act, 2000, what is the consequence for accessing a computer system without the owner's permission?",
      options: [
        "Nothing, if no data was copied",
        "A warning letter only",
        "A mandatory ban from using computers",
        "Liability to compensate whoever suffered the harm",
      ],
      correct: 3,
      explanation: "Section 43 lists unauthorised access itself among its acts and makes the person liable to compensate the person affected. No damage needs to occur.",
    },
    {
      id: "cyb1-33", domain: M4,
      question: "When does an act listed in Section 43 of the IT Act also become an offence under Section 66?",
      options: [
        "When it is done dishonestly or fraudulently",
        "Only when the system belongs to the government",
        "Only when more than one computer is involved",
        "Whenever it happens at night",
      ],
      correct: 0,
      explanation: "Section 66 applies to any Section 43 act done dishonestly or fraudulently, turning a civil liability into a criminal offence.",
    },
    {
      id: "cyb1-34", domain: M4,
      question: "What is the maximum term of imprisonment under Section 66 of the IT Act, 2000?",
      options: ["Six months", "One year", "Three years", "Ten years"],
      correct: 2,
      explanation: "The court can impose a jail term of at most three years, a fine capped at five lakh rupees, or both together.",
    },
    {
      id: "cyb1-35", domain: M4,
      question: "What is the maximum fine under Section 66 of the IT Act, 2000?",
      options: ["Fifty thousand rupees", "Five lakh rupees", "One crore rupees", "There is no fine, only imprisonment"],
      correct: 1,
      explanation: "The fine can extend to five lakh rupees, and the court may impose it with or without imprisonment of up to three years.",
    },
    {
      id: "cyb1-36", domain: M4,
      question: "A friend who works as a developer at a company says you may test the company's website. What should you do?",
      options: [
        "Start testing straight away, since an employee of the company agreed",
        "Test only at night, when the website has the fewest visitors to disrupt",
        "Test, but share the results only with your friend instead of the company",
        "Get signed authorisation from someone with authority over that system first",
      ],
      correct: 3,
      explanation: "An employee's say-so is not authorisation unless they have authority over the system. Written permission must come from the owner or the person in charge.",
    },
    {
      id: "cyb1-37", domain: M4,
      question: "During an authorised test you find a file containing passwords for a system that is out of scope. What is the right action?",
      options: [
        "Stop, do not use the passwords, record the finding and tell your client contact",
        "Use them quickly to check whether they work, then report how far they reached",
        "Expand the scope yourself because the risk is serious, and tell the client later",
        "Delete the file from the server to protect the client, then carry on testing",
      ],
      correct: 0,
      explanation: "Out-of-scope means not authorised. Report what you saw without using it, and let the client decide what to do next.",
    },
    {
      id: "cyb1-38", domain: M4,
      question: "Where does the security.txt standard (RFC 9116) place the file that names an organisation's security contact?",
      options: ["/robots.txt", "/admin/security.txt", "/.well-known/security.txt", "/security/contact.html"],
      correct: 2,
      explanation: "RFC 9116 puts the file at /.well-known/security.txt. It tells researchers how to report a weakness privately.",
    },
    {
      id: "cyb1-39", domain: M4,
      question: "A bug bounty programme lists www and api subdomains in scope. You notice an unlisted staging subdomain of the same company. Is testing it covered?",
      options: [
        "Yes, every subdomain of the company is covered",
        "No, only the assets the programme lists are covered",
        "Yes, if you report the result within 24 hours",
        "Yes, staging systems never need permission",
      ],
      correct: 1,
      explanation: "A programme's permission is limited to its published scope. Unlisted assets are out of scope even when the same company owns them.",
    },
    {
      id: "cyb1-40", domain: M4,
      question: "How do scope and rules of engagement differ?",
      options: [
        "They are two names for the same document",
        "Scope covers pricing; rules of engagement cover the report format",
        "Scope is only for web tests; rules of engagement are only for networks",
        "Scope lists the targets; rules of engagement set the methods, timing and limits",
      ],
      correct: 3,
      explanation: "Scope lists the targets in and out. Rules of engagement set the window, allowed techniques, stop conditions and emergency contacts.",
    },

    // ── Module 5 ──────────────────────────────────────────────────────
    {
      id: "cyb1-41", domain: M5,
      question: "Which virtual network mode should a deliberately vulnerable practice VM use?",
      options: ["Bridged", "NAT", "Host-only", "Whichever is the default"],
      correct: 2,
      explanation: "Host-only keeps the VM on a private network shared only with your host and other lab VMs. Bridged and NAT both give it a path outward.",
    },
    {
      id: "cyb1-42", domain: M5,
      question: "Why is bridged networking dangerous for a vulnerable practice VM?",
      options: [
        "It makes the VM much slower, since every packet goes through the router first",
        "It puts the VM directly on your home network, where other devices can reach it",
        "It deletes the VM's snapshots each time the network adapter is changed over",
        "It prevents the VM from starting at all until the host's firewall is turned off",
      ],
      correct: 1,
      explanation: "Bridged mode makes the VM look like another device on your Wi-Fi. Its known weaknesses then become a door into your home network.",
    },
    {
      id: "cyb1-43", domain: M5,
      question: "Why is lab.example a safe name to use for a practice target?",
      options: [
        "The .example top-level domain is reserved, so it can never be a real internet site",
        "It is registered to SynfraCore, which points it at a safe server for all learners",
        "Browsers refuse to open any .example address, so nothing can ever reach it",
        "It only resolves on Linux hosts, so Windows tools cannot be aimed at it by mistake",
      ],
      correct: 0,
      explanation: "RFC 2606 reserves .example for documentation and examples. A command aimed at lab.example can only reach what your own hosts file points it to.",
    },
    {
      id: "cyb1-44", domain: M5,
      question: "In this course's lab convention, which address is your practice target VM?",
      options: ["10.10.10.1", "10.10.10.10", "192.168.1.1", "10.10.10.5"],
      correct: 3,
      explanation: "The target is 10.10.10.5 (also lab.example). The host is 10.10.10.1 and the learner VM is 10.10.10.10, all on 10.10.10.0/24.",
    },
    {
      id: "cyb1-45", domain: M5,
      question: "What is the main reason to revert the target VM to a clean snapshot after each session?",
      options: [
        "To return it to a known state, whatever changed during practice",
        "To update its operating system to the newest patches each time",
        "To give it internet access again after the lab network is closed",
        "To make it faster to download and share with other learners",
      ],
      correct: 0,
      explanation: "Practice changes systems. Reverting removes leftovers, so every session starts from the same known baseline.",
    },
    {
      id: "cyb1-46", domain: M5,
      question: "Your target VM shows an address of 192.168.1.37, the same range as your home router. What has most likely happened?",
      options: [
        "The hosts file on the learner VM points at the wrong address",
        "The snapshot is corrupted, so the VM picked a random address",
        "The VM's adapter is bridged to your home network",
        "The target is correctly isolated on the host-only network",
      ],
      correct: 2,
      explanation: "Getting an address from the home router means the VM sits on the home network. Move it onto the host-only network and give it its lab address again.",
    },
    {
      id: "cyb1-47", domain: M5,
      question: "Your learner VM needs software updates. What is the safe approach?",
      options: [
        "Bridge the target VM so both can update",
        "Add a temporary NAT adapter to the learner VM, update, then remove it",
        "Turn off the host's firewall during updates",
        "Copy the updates through a shared folder on the target",
      ],
      correct: 1,
      explanation: "Only the learner VM gets temporary outside access, and only while updating. The vulnerable target never gets a NAT or bridged adapter.",
    },
    {
      id: "cyb1-48", domain: M5,
      question: "A web app is started with its port published as 127.0.0.1:3000:3000. Who can reach it?",
      options: [
        "Anyone on the internet",
        "Every device on your home network",
        "Only the other VMs on the host-only network",
        "Only programs running on that same machine",
      ],
      correct: 3,
      explanation: "Binding to 127.0.0.1 means it listens on the loopback address only. Nothing outside that machine can connect to it.",
    },
    {
      id: "cyb1-49", domain: M5,
      question: "What does adding the line '10.10.10.5 lab.example' to the learner VM's hosts file do?",
      options: [
        "Makes lab.example resolve to 10.10.10.5 on that VM, checked before DNS",
        "Registers lab.example on the internet so other learners can reach it",
        "Blocks all traffic to 10.10.10.5 from that VM until the line is removed",
        "Changes the target VM's IP address to 10.10.10.5 the next time it boots",
      ],
      correct: 0,
      explanation: "The hosts file is a local name list the system checks before asking DNS. It affects only the machine where it is edited.",
    },
    {
      id: "cyb1-50", domain: M5,
      question: "Which result shows your lab is correctly isolated?",
      options: [
        "The target VM can browse the internet",
        "Your phone on home Wi-Fi can reach the target",
        "The learner VM reaches the target, but the target cannot reach the internet",
        "The target appears in your home router's device list",
      ],
      correct: 2,
      explanation: "Lab machines should reach each other and nothing else. Any route from the target to the internet or home network needs fixing.",
    },
  ],
};
