# Module 10 — Passwords and Authentication

> Most break-ins don't start with clever code. They start with someone logging in — using a password that was guessed, reused from another site, or copied from a leak. Getting authentication right closes the most common way in.

## Goal

By the end of this module you can:

- explain the three kinds of authentication factor and what multi-factor authentication (MFA) adds;
- explain how a system should store passwords — salted, slow hashing — and why fast hashes fail;
- explain the main password attacks as concepts: guessing, spraying, credential stuffing and offline cracking;
- explain the current NIST password rules and why they dropped forced changes and complexity rules;
- explain which MFA methods resist phishing and which don't;
- find failed logins in your own lab's logs, and write a password policy a company could actually use.

**Before you start:** Module 2 (Linux users and `/etc/shadow`), Module 3 (hashing vs encryption) and Module 9 (sessions and cookies, and A07 Authentication Failures). The [Ethical Hacking — Intermediate](/academies/security/ethical-hacking/intermediate) page has a short section on password attacks, with detection and fixes.

## What authentication is

:::simple
**Authentication** answers "who are you?" — the system checks a claim of identity. **Authorisation** comes after and answers "what may you do?" (Module 9's access control). If authentication is weak, every permission check after it protects the wrong person.
:::

There are three kinds of **factor**:

| Factor | Means | Examples |
|---|---|---|
| Something you **know** | A secret in your head | Password, PIN |
| Something you **have** | A device you hold | Phone authenticator app, hardware security key, smart card |
| Something you **are** | A body feature | Fingerprint, face |

**Multi-factor authentication (MFA)** needs two or more *different* kinds. A password plus a security question is still one kind (two things you know), so it is not MFA.

**Analogy.** A bank locker. The key (something you have) isn't enough on its own; the bank also checks your signature (something you know how to produce) and your face against your ID (something you are). A thief who copies one of these still can't open the locker.

## How passwords should be stored

A server must never store your password as you typed it. It stores a **hash** instead (Module 3): a one-way fingerprint of the password. At login, it hashes what you typed and compares the two.

Three things make stored hashes hard to attack:

- **A salt** — a random value, different for every password, stored beside the hash. Two people with the same password get different hashes. Attackers can't use precomputed tables of common passwords (sometimes called *rainbow tables*); they have to start again for every account.
- **A slow algorithm** — a hash designed to take real time and memory. General-purpose hashes such as SHA-256 are built to be fast, which helps an attacker try billions of guesses. Password hashing algorithms are deliberately slow.
- **A pepper** (optional) — a secret value shared by all passwords and kept *outside* the database, for example in a separate secrets store. OWASP notes that a pepper alone adds no security; it's an extra layer on top of proper hashing.

The OWASP Password Storage Cheat Sheet recommends, in order:

| Choice | When | OWASP's minimum settings |
|---|---|---|
| **Argon2id** | First choice | 19 MiB of memory, 2 iterations, 1 degree of parallelism |
| **scrypt** | If Argon2id isn't available | CPU/memory cost 2^17, block size 8, parallelism 1 |
| **bcrypt** | Legacy systems | Work factor 10 or more; passwords limited to 72 bytes |
| **PBKDF2-HMAC-SHA256** | When FIPS-140 compliance (a US government standard for cryptographic modules) is required | 600,000 iterations or more |

```flow
{
  "title": "Checking a password at login",
  "layout": "flow",
  "steps": [
    { "label": "User types password", "sublabel": "Sent over HTTPS", "detail": "Never logged, never stored as typed", "color": "blue" },
    { "label": "Look up the account", "sublabel": "Stored: algorithm, salt, hash", "detail": "One row per user", "color": "slate" },
    { "label": "Hash with the same salt", "sublabel": "Slow algorithm", "detail": "Argon2id, scrypt, bcrypt or PBKDF2", "color": "purple" },
    { "label": "Compare in constant time", "sublabel": "Match or no match", "detail": "Same speed either way, so timing leaks nothing", "color": "amber" },
    { "label": "Then the second factor", "sublabel": "MFA", "detail": "A security key, passkey or authenticator app", "color": "green" }
  ]
}
```

## Annotated example: salted, slow hashing in Python

This script uses only Python's standard library. It uses PBKDF2 with OWASP's iteration count, because PBKDF2 is built into Python. In a real application you would usually use Argon2id through a maintained library.

```python
# m10_hash.py — run on your learner VM: python3 m10_hash.py
import hashlib, hmac, os

ITERATIONS = 600_000  # OWASP's minimum for PBKDF2-HMAC-SHA256

def hash_password(password: str) -> str:
    salt = os.urandom(16)  # 16 random bytes, new for every password
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS)
    return f"pbkdf2_sha256${ITERATIONS}${salt.hex()}${digest.hex()}"

def verify_password(password: str, stored: str) -> bool:
    _, iterations, salt_hex, digest_hex = stored.split("$")
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"),
                                 bytes.fromhex(salt_hex), int(iterations))
    return hmac.compare_digest(digest.hex(), digest_hex)

a = hash_password("correct horse battery staple")
b = hash_password("correct horse battery staple")
print(a)
print(b)
print("Same password, same stored value?", a == b)
print("Right password accepted?", verify_password("correct horse battery staple", a))
print("Wrong password accepted?", verify_password("Correct horse battery staple", a))
```

- `os.urandom(16)` — a fresh random salt for each call. That's why the two stored values printed for the same password are different.
- `pbkdf2_hmac(..., 600_000)` — the hash runs 600,000 rounds. You'll notice a short pause: that pause is the point. It costs a real user almost nothing once, but it multiplies an attacker's cost by every guess.
- The stored string keeps the **algorithm, iteration count and salt** beside the hash, so you can raise the iteration count later and still check old passwords.
- `hmac.compare_digest` — compares in constant time, so how long the comparison takes doesn't reveal how many characters matched.
- The last line is `False`: one capital letter changes the whole hash.

## Password attacks — concepts, detection and fixes

You need to recognise these attacks to defend against them. Practise them only in your own lab or on authorised training platforms, using only the accounts and data they give you.

| Attack | Concept | Main signal for defenders | Main fixes |
|---|---|---|---|
| **Online guessing** (brute force) | Many passwords tried against one account through the real login page | Bursts of failed logins for one account | Rate limiting (slowing or pausing sign-in attempts after repeated failures); MFA; block common passwords |
| **Password spraying** | One or two common passwords tried against many accounts, slowly, to stay under lockout limits | Failed logins spread across many accounts from one source | Block common passwords; MFA; alert on many accounts failing from one source |
| **Credential stuffing** | Username and password pairs leaked from *another* site are tried here, because people reuse passwords | Many logins from unusual sources, with a higher-than-normal success rate | MFA; check passwords against breached lists; alert on unusual sign-ins |
| **Offline cracking** | After hashes are stolen, guesses are hashed and compared on the attacker's own machine — no lockout applies | The cracking itself is invisible; detect the *theft* of the hashes | Slow, salted hashing; long passwords; protect the database and backups |
| **Phishing** | A fake login page collects the password — and sometimes a one-time code typed straight after | Sign-ins from new devices or places right after a suspicious email | Phishing-resistant MFA; user reporting; email filtering |

Offline cracking explains why storage matters so much. Against a fast unsalted hash, an attacker with a modern graphics card can test enormous numbers of guesses per second. Against Argon2id with a unique salt, each guess costs real memory and time — and the attacker has to start again for every account.

## The current NIST password rules

The US National Institute of Standards and Technology (NIST) publishes **SP 800-63B**, the most widely referenced guide to authentication. The current version is **SP 800-63B-4**, published in July 2025. It replaced the 2017 edition (updated in 2020). Organisations around the world use it, not just the US government.

Its key rules for passwords (the verifier is the system that checks the password):

- **Length:** at least **15 characters** when the password is the only factor; at least **8** when it is part of MFA. Verifiers should allow passwords of **at least 64 characters**.
- **No composition rules:** the verifier "SHALL NOT" require mixtures of character types. Rules like "one capital, one number, one symbol" push people towards predictable patterns such as `Password1!`.
- **No forced periodic changes:** verifiers "SHALL NOT" make people change passwords on a schedule, but they must force a change if there is evidence the password has been compromised.
- **A blocklist:** check each new password against a list of commonly used, expected or compromised passwords, and reject matches.
- **No hints and no security questions** ("knowledge-based authentication").
- **Passwords are not phishing-resistant.** At its middle assurance level (AAL2), NIST requires verifiers to offer at least one phishing-resistant option.

Why the change from older advice? Forced changes and complexity rules made passwords *harder to remember* without making them much harder to guess. People responded with tiny predictable edits (`Summer2025!` → `Autumn2025!`). Length, a blocklist and MFA do far more.

**What this means for you:** use a **password manager**, so every site gets a long, random, unique password you never have to remember. Then credential stuffing can't reach you, because nothing is reused.

## MFA: which kinds resist phishing

Not all MFA is equal. The question is: *if I type my details into a perfect fake of the real site, does the second factor still protect me?*

| Method | How it works | Resists phishing? |
|---|---|---|
| SMS code | A code is texted to your phone | No — you can be tricked into typing it into the fake page; SIM-swap fraud can also redirect texts |
| Authenticator app code (TOTP) | Your app shows a code that changes every 30 seconds | No — the code can be typed into a fake page and relayed in real time |
| Push approval | You tap "Approve" on your phone | No — attackers can send repeated prompts until someone taps Approve ("MFA fatigue"); number matching reduces this |
| **Security key or passkey (FIDO2/WebAuthn)** | Your device signs a challenge, and the signature is bound to the real website's address | **Yes** — a fake site has a different address, so the key won't sign for it |

Any MFA is far better than none. But for administrators, email and finance accounts, aim for **phishing-resistant** methods: hardware security keys or passkeys.

:::tip Try it (2 minutes) — your own accounts only
Open the security settings of your main email account. Check: (1) Is MFA on? (2) Which method? (3) Does it offer passkeys or a security key? If MFA is off, turn it on now. This is the single most valuable security change most people can make.
:::

## Lab: see storage and failed logins in your own lab

**Where:** your **learner VM** only. Everything happens on that one machine; nothing is sent to any other system.

1. **Two users, one password.** Create two test accounts and give both the *same* password when asked:

```bash
sudo adduser m10user1
sudo adduser m10user2
sudo grep '^m10user' /etc/shadow
```

Each line looks like `m10user1:$y$<parameters>$<salt>$<hash>:...`. The field between the colons, starting with `$`, is the stored hash. `$y$` means **yescrypt**, the slow hashing method many current Linux distributions use by default (older systems show `$6$`, SHA-512-crypt). Compare the two lines: same password, **different salt, different hash**.

2. **Run the hashing script.** Save the annotated example as `m10_hash.py` and run `python3 m10_hash.py`. Note the pause, and that the two stored values differ.
3. **Produce failed logins on purpose.** Start the SSH server on the learner VM, then log in to *your own machine* with a wrong password three times, then once with the right one:

```bash
sudo systemctl start ssh
ssh m10user1@127.0.0.1
```

4. **Find them in the logs.** On Debian-based systems such as Kali, the SSH service's log is in the journal:

```bash
sudo journalctl -u ssh --since "15 minutes ago"
```

Find the `Failed password for m10user1` lines and the final `Accepted password` line. Note the time, the account and the source address (`127.0.0.1`) — exactly what a defender's alert would use.

5. **Clean up.** Stop SSH and remove the test users:

```bash
sudo systemctl stop ssh
sudo deluser --remove-home m10user1
sudo deluser --remove-home m10user2
```

6. **Write a policy.** In half a page, write a password and MFA policy for a small fictional company, following SP 800-63B-4: minimum length, blocklist, no forced changes, no composition rules, rate limiting, MFA everywhere, phishing-resistant MFA for admins, and a password manager for staff.
7. **Optional, authorised platforms:** TryHackMe and Hack The Box have password-security rooms. Use only the hashes and accounts the room gives you.

## Detect and fix

On Windows, these are the Security log events to know. The titles are Microsoft's own:

| Event ID | Title |
|---|---|
| 4624 | An account was successfully logged on |
| 4625 | An account failed to log on |
| 4740 | A user account was locked out |

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| Many 4625 events (or `Failed password` lines) for one account | Online guessing | Rate limiting; MFA; alert on bursts |
| One or two failures each across many accounts, from one source | Password spraying | Block common passwords; MFA; alert on failures across many accounts |
| A successful sign-in from a new country or device straight after failures | A guess or a stolen password worked | Force a reset; review the session; require MFA |
| Passwords stored with MD5, SHA-1 or plain SHA-256, or unsalted | Offline cracking will be fast after any breach | Move to Argon2id (or scrypt, bcrypt, PBKDF2): rehash each user at their next login |
| A policy forcing changes every 90 days plus complexity rules | Predictable passwords, more helpdesk resets | Follow SP 800-63B-4: length, blocklist, no forced changes |
| SMS or push MFA on admin accounts | Phishing and MFA-fatigue risk | Security keys or passkeys for admins |
| Default or shared accounts still enabled | Anyone who knows the default can log in | Change or disable defaults at install; one named account per person |

## Checklist

- ☐ I can name the three factor types and explain why two passwords aren't MFA.
- ☐ I can explain salt, slow hashing and pepper, and list OWASP's four recommended algorithms in order.
- ☐ I can explain guessing, spraying, credential stuffing and offline cracking, with a detection signal and a fix for each.
- ☐ I can state SP 800-63B-4's length, composition, change and blocklist rules.
- ☐ I can explain why a security key resists phishing and an SMS code doesn't.
- ☐ I saw two different hashes for the same password in my own `/etc/shadow`, and found my own failed logins in the logs.
- ☐ I wrote a password and MFA policy, and I turned on MFA for my own main email.

## Sources

- NIST SP 800-63B-4, Digital Identity Guidelines: Authentication and Authenticator Management (July 2025): https://csrc.nist.gov/pubs/sp/800/63/b/4/final and https://pages.nist.gov/800-63-4/sp800-63b.html
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- Microsoft Learn — security audit events 4624, 4625 and 4740: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Ethical Hacking — Intermediate](/academies/security/ethical-hacking/intermediate) (password attacks: detection and fixes).
- Next module: **Module 11 — Privilege escalation concepts**.

Only test systems you own or have written permission to test.
