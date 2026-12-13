# Module 3 — Security Fundamentals: CIA, Threats, Risk and Crypto Basics

> Security is not about stopping every possible attack. It is about protecting what matters most, against the threats most likely to happen, at a cost the organisation can carry.

## Goal

By the end of this module you can:

- explain confidentiality, integrity and availability with real examples;
- tell a threat, a vulnerability and a risk apart, and rank risks;
- describe authentication factors and why MFA works;
- explain hashing, symmetric encryption, public-key encryption and digital signatures — and which one solves which problem;
- recognise the most common threats a beginner analyst will meet.

**Before you start:** Modules 1 and 2. This module is a short, ordered recap; the [Security Fundamentals topic](/academies/security/security-fundamentals/fundamentals) and its [notes](/academies/security/security-fundamentals/notes) go deeper.

## The CIA triad: what we protect

:::simple
Security protects three things about information: only the right people can see it (confidentiality), nobody can secretly change it (integrity), and it is there when needed (availability).
:::

**Analogy.** Think of your bank account:

- **Confidentiality** — strangers can't see your balance.
- **Integrity** — nobody can quietly change your balance or a payment amount.
- **Availability** — you can actually log in and pay when you need to.

```flow
{
  "title": "The CIA triad — and what breaks each part",
  "layout": "flow",
  "steps": [
    { "label": "Confidentiality", "sublabel": "Only authorised eyes", "detail": "Broken by: a data leak, a stolen laptop, a public cloud bucket", "color": "blue" },
    { "label": "Integrity", "sublabel": "No unauthorised changes", "detail": "Broken by: altered records, a tampered download", "color": "purple" },
    { "label": "Availability", "sublabel": "There when needed", "detail": "Broken by: a server outage, ransomware, a flood of traffic", "color": "green" }
  ]
}
```

Every control you will ever learn protects at least one of the three. When you read about an incident, practise asking: *which part of CIA was hit?*

Two more ideas often sit next to CIA:

- **Authenticity** — you can trust who something came from.
- **Non-repudiation** — someone cannot later deny they sent or signed something. Digital signatures (below) provide this.

## AAA: how systems decide who you are and what you can do

| Step | Question | Example |
|---|---|---|
| **Authentication** | Who are you? | Password plus a code from an authenticator app |
| **Authorisation** | What are you allowed to do? | Read-only access to the finance folder |
| **Accounting** (auditing) | What did you do? | The log entry showing you opened the file at 10:02 |

Authentication without authorisation means anyone who logs in can do anything. Authorisation without accounting means nobody can tell afterwards what happened. You need all three.

### Authentication factors and MFA

There are three kinds of factor:

1. **Something you know** — a password or PIN.
2. **Something you have** — a phone with an authenticator app, a hardware security key.
3. **Something you are** — a fingerprint or face.

**Multi-factor authentication (MFA)** needs factors from at least two *different* kinds. A password plus a security question is still one kind (both are things you know), so it is not MFA. A password plus a code from an app on your phone is.

Why MFA matters: most account takeovers start with a password that was guessed, reused from another breached site, or handed over on a fake login page. MFA means the password alone is no longer enough. Some MFA methods resist fake login pages better than others: hardware keys and passkeys (built on the FIDO2 standard) are bound to the real website, while SMS codes and push approvals can still be relayed by a convincing fake page.

## Threats, vulnerabilities and risk

These three words are often mixed up. They are different:

| Term | Meaning | Example |
|---|---|---|
| **Asset** | Something of value | The customer database |
| **Threat** | Something that could cause harm | A criminal group that wants customer data |
| **Vulnerability** | A weakness the threat could use | The database server hasn't been patched in a year |
| **Risk** | The chance of harm and how bad it would be | High: a known, unpatched weakness on a valuable system |

A common working formula is **risk = likelihood × impact**. A vulnerability on a test server with no real data is low impact. The same vulnerability on the payment system is high impact. Security teams fix the high-risk items first — not simply the newest or the most talked-about ones.

### What you can do with a risk

1. **Reduce (mitigate)** it — patch, add MFA, restrict access.
2. **Transfer** it — insurance, or a contract that makes a supplier responsible.
3. **Avoid** it — stop doing the risky thing (switch off the old system).
4. **Accept** it — record that the business knowingly lives with it, because fixing it costs more than the harm it could do.

"Ignore it" is not on the list. Accepting a risk is a written decision by someone with the authority to make it.

### Defence in depth

No single control is perfect, so you layer them: a firewall, then patched systems, then MFA, then least-privilege access, then monitoring and backups. An attacker has to get past every layer; a defender only needs one layer to catch them.

## Common threats a beginner should recognise

| Threat | What it is | Main defences |
|---|---|---|
| **Phishing** | A fake message that tricks someone into clicking, paying or typing a password | Awareness training, email filtering, MFA, a "report phishing" button |
| **Malware** | Any harmful software: viruses, worms, trojans, spyware | Patching, endpoint protection, least privilege, application allow-listing |
| **Ransomware** | Malware that encrypts an organisation's files and demands payment | Offline and tested backups, patching, MFA on remote access, network segmentation |
| **Social engineering** | Manipulating people rather than computers (a fake "IT support" phone call) | Verification procedures, training, a culture where it's fine to say no |
| **Insider threat** | Harm by someone who already has access, deliberately or by mistake | Least privilege, separation of duties, logging and review |
| **Unpatched software** | Known weaknesses that already have a fix | A patch-management process with deadlines by severity |
| **Misconfiguration** | Insecure settings, such as a public storage bucket or a default password | Secure baselines, configuration reviews, automated checks |

## Cryptography basics: four tools, four jobs

:::simple
Cryptography gives you four tools. Hashing checks that something hasn't changed. Symmetric encryption hides data with one shared key. Public-key encryption lets strangers set up a secret safely. Digital signatures prove who sent something and that it wasn't changed.
:::

### 1. Hashing — integrity

A **hash function** turns any input into a fixed-length fingerprint. SHA-256, for example, always produces 256 bits (64 hexadecimal characters). Good hash functions are:

- **one-way** — you can't get the input back from the hash;
- **sensitive** — change one character of the input and the hash changes completely;
- **collision-resistant** — it is practically impossible to find two inputs with the same hash.

**Annotated example: checking a download**

```bash
sha256sum ubuntu-24.04-desktop-amd64.iso
# 3f2a…9c1e  ubuntu-24.04-desktop-amd64.iso
```

- `sha256sum` computes the SHA-256 hash of the file (on Windows: `certutil -hashfile <file> SHA256`).
- The long value (shortened here) is the file's fingerprint.
- You compare it with the value published on the official download page. If they match, the file wasn't corrupted or tampered with on the way. If even one character differs, don't use the file.

**Passwords are stored as hashes, not as text** — but not with a plain fast hash like SHA-256, because computers can try billions of guesses per second against it. Password storage uses **slow, salted** functions designed for the job, such as **bcrypt** or **Argon2**. A **salt** is a random value stored with each hash, so two users with the same password get different hashes.

### 2. Symmetric encryption — confidentiality with one key

**Symmetric** encryption uses the **same key** to lock and unlock. **AES** is the standard algorithm. It is fast and used for almost all bulk data: disk encryption, VPN traffic, the data inside an HTTPS connection.

The hard part is **sharing the key**: if you send it over the same channel as the data, anyone who can read the channel gets both.

### 3. Public-key (asymmetric) encryption — sharing secrets with strangers

**Asymmetric** encryption uses a **key pair**: a **public key** you can give to anyone, and a **private key** you never share. Data locked with the public key can only be unlocked with the matching private key. **RSA** and **elliptic-curve (ECC)** algorithms work this way.

It is slower than AES, so in practice it is used to agree or exchange a symmetric key safely — and then AES does the heavy lifting.

### 4. Digital signatures — authenticity and integrity

A **digital signature** works the other way round: the sender signs (a hash of) the message with their **private** key, and anyone can check it with the sender's **public** key. A valid signature proves the message came from the holder of the private key and wasn't changed. This is also what gives non-repudiation.

### How HTTPS uses all four

When you open an HTTPS site (Module 1), the server proves its identity with a **certificate** — its public key, digitally **signed** by a certificate authority your browser trusts. The two sides use public-key methods to agree on a fresh **symmetric** key, then **AES** (or a similar cipher) encrypts the traffic, with integrity checks on every record.

### Encoding is not encryption

**Base64**, URL encoding and hex are ways of *writing* data, not hiding it. Anyone can decode them without a key. If you ever see a "secret" that is just Base64, it is not protected.

| Need | Tool | Example |
|---|---|---|
| Detect changes | Hash | SHA-256 checksum of a download |
| Store passwords | Slow salted hash | bcrypt, Argon2 |
| Hide data, shared key | Symmetric encryption | AES for disk or VPN traffic |
| Set up a secret with a stranger | Public-key cryptography | The key exchange in TLS |
| Prove who sent it | Digital signature | Signed software updates, TLS certificates |

:::tip Try it (2 minutes) — on your own computer
On Linux or macOS run these two lines (on Windows, use Git Bash or WSL):

`echo -n "hello" | sha256sum` and then `echo -n "hellp" | sha256sum`

One letter changed. How many characters of the hash stayed the same?
:::

## Lab: integrity and encryption on your own machine

**Where:** your own computer or lab VM. Nothing here touches anyone else's system.

1. Download a Linux ISO (or any file) from an official site that publishes a SHA-256 checksum. Compute the hash and compare it with the published value.
2. Create a file `note.txt` with one sentence. Record its SHA-256. Change one letter and record it again. Write one line on what changed.
3. Encrypt and decrypt the file with AES using OpenSSL (you will be asked for a passphrase):

```bash
openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc
openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec.txt
```

4. Open `note.enc` in a text editor. Then open `note.dec.txt`. Explain which part of CIA each step protected.
5. Base64-encode the file (`base64 note.txt`) and decode it again (`base64 -d`). Write one sentence explaining why this is not protection.
6. Pick one real asset at home (your email account, for example). Write one threat, one vulnerability, a likelihood and impact (low/medium/high), and the control you will add.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| A downloaded file whose hash doesn't match the published one | Corruption or tampering | Don't use it; download again from the official source; report it |
| Passwords stored in plain text, Base64 or a fast unsalted hash | One database leak exposes every password | Re-hash with bcrypt or Argon2; force resets for affected accounts |
| Accounts protected by a password only | Easy takeover after phishing or a reused password | Enable MFA; prefer phishing-resistant methods (security keys, passkeys) for admins |
| A certificate warning on an internal site that users click through | Users are being trained to ignore real warnings | Fix the certificate; treat warnings as incidents, not noise |
| Backups stored on the same network as the servers | Ransomware can encrypt the backups too | Keep offline or immutable copies; test restores regularly |
| A risk nobody has written down an owner for | It will be ignored | Keep a risk register with an owner, a decision and a review date |

## Checklist

- ☐ I can explain C, I and A with one example of a breach of each.
- ☐ I can tell authentication, authorisation and accounting apart.
- ☐ I know the three factor types and why a password plus a security question is not MFA.
- ☐ I can tell a threat, a vulnerability and a risk apart, and name the four ways to treat a risk.
- ☐ I can say which crypto tool (hash, symmetric, public-key, signature) solves which problem.
- ☐ I verified a file's SHA-256 and encrypted a file with AES in my own lab.
- ☐ I know why Base64 is not encryption.

## Where to go next

- Deeper reading: [Security Fundamentals](/academies/security/security-fundamentals/fundamentals) and its [notes](/academies/security/security-fundamentals/notes).
- Next module: **Module 4 — Law, ethics, scope and rules of engagement**.

Only test systems you own or have written permission to test.
