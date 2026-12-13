# Module 9 — Web Security and the OWASP Top 10:2025

> Almost every organisation now runs on web applications and APIs. Most serious web flaws come down to one of two mistakes: trusting what the user sends, or forgetting to check who is asking.

## Goal

By the end of this module you can:

- explain how a web application handles a request, from browser to database and back;
- explain sessions and cookies, and why the server must check permissions on every request;
- name all ten categories of the **OWASP Top 10:2025** in order, with an example and a fix for each;
- explain broken access control and injection as concepts, and the standard fix for each;
- check a web application's security headers and map one in your own lab;
- practise safely on a deliberately vulnerable app running on your own machine.

**Before you start:** Module 1 (HTTP and HTTPS), Module 3 (hashing and encryption) and Module 8 (CVE and CVSS). The [Penetration Testing — Intermediate](/academies/security/pen-testing/intermediate) page has a section on web application testing.

## How a web application works

:::simple
Your browser sends a request. The web server passes it to the application code. The code may ask a database for data, then builds a response and sends it back. Every security check has to happen on the server, because the user controls everything on their side.
:::

**Analogy.** A bank counter. You (the browser) hand a slip through the window. The clerk (the application) reads it, checks your ID and whether you may do what the slip asks, then goes to the vault (the database). A good clerk checks every slip, every time. A clerk who assumes "they were allowed a minute ago, so they're allowed now" — or who does whatever the slip says without reading it critically — is how money goes missing.

```flow
{
  "title": "One web request, end to end",
  "layout": "flow",
  "steps": [
    { "label": "Browser", "sublabel": "Sends a request + cookie", "detail": "Everything here is under the user's control", "color": "blue" },
    { "label": "Web server", "sublabel": "TLS, routing", "detail": "Apache, nginx, a cloud load balancer", "color": "slate" },
    { "label": "Application", "sublabel": "Checks, then acts", "detail": "Who is this? May they do this? Is the input safe to use?", "color": "purple" },
    { "label": "Database", "sublabel": "Stores the data", "detail": "Should run only safe, parameterised queries", "color": "amber" },
    { "label": "Response", "sublabel": "Back to the browser", "detail": "Data, plus security headers", "color": "green" }
  ]
}
```

### Sessions and cookies

HTTP itself has no memory: each request stands alone. After you log in, the server gives your browser a **session ID** — a long random value stored in a **cookie**. The browser sends that cookie with every following request, and the server uses it to look up who you are.

That makes the session cookie as valuable as your password while it is valid. Servers protect it with cookie flags:

- **Secure** — send it only over HTTPS.
- **HttpOnly** — page scripts can't read it, which limits the damage from some script-injection flaws.
- **SameSite** — limits when the browser sends it on requests that start from other websites.

**Client-side checks are not security.** Hiding a button, disabling a form field or validating input with JavaScript improves usability — but the user can change anything in their own browser. The server must check everything again.

## The OWASP Top 10:2025

**OWASP**, the open-source foundation for application security, publishes the **Top 10**, an awareness list of the most critical web application security risks. The 2025 edition is the eighth. It is a starting point for awareness and training, not a complete testing standard.

| # | Category | In plain words | Example | Main fixes |
|---|---|---|---|---|
| **A01** | Broken Access Control | Users can act outside their intended permissions | Changing an order number in a URL shows someone else's order | Deny by default; check permissions on the server for every request, in one shared place |
| **A02** | Security Misconfiguration | Something is set up insecurely | Default admin account left on; detailed error pages in production | Repeatable, automated hardening; remove unused features; check settings in every environment |
| **A03** | Software Supply Chain Failures | Trusted components or the build and delivery process are compromised or neglected | An unmaintained library with a known flaw; a tampered build pipeline | Keep a software bill of materials (SBOM); use trusted, signed sources; control changes to pipelines |
| **A04** | Cryptographic Failures | Sensitive data isn't properly protected | Passwords stored with a fast unsalted hash; a site without HTTPS | TLS 1.2 or newer everywhere, with HSTS; strong salted password hashing; good key management |
| **A05** | Injection | User input is passed to an interpreter as part of a command or query | Input that changes the meaning of a database query | Keep data separate from commands: parameterised queries or safe APIs |
| **A06** | Insecure Design | The design itself is missing a control | A password-reset flow that can be completed without proving identity | Threat modelling; secure design patterns; test the misuse cases, not just the use cases |
| **A07** | Authentication Failures | The system accepts someone who isn't who they claim to be | No limit on login attempts; default passwords; sessions that never expire | MFA; check passwords against breached lists; limit failed attempts; new session ID at login |
| **A08** | Software or Data Integrity Failures | Code or data is trusted without checking it hasn't been changed | Auto-updates downloaded without signature checks | Digital signatures; trusted repositories; never trust unsigned data from clients |
| **A09** | Security Logging and Alerting Failures | Attacks happen and nobody notices or responds | Failed logins not logged; logs nobody reads | Log security events with context; protect logs from tampering; alerts with a response plan |
| **A10** | Mishandling of Exceptional Conditions | The application handles errors and unusual situations unsafely | An error that skips a security check ("fails open") or leaks internal details | Handle errors where they happen; fail closed; roll back half-finished transactions |

**What changed from 2021**, according to OWASP's introduction to the 2025 edition:

- Server-Side Request Forgery (SSRF) — tricking a server into sending requests to places the attacker can't reach directly, such as internal systems — was its own category in 2021 and is now part of **A01 Broken Access Control**.
- **A03 Software Supply Chain Failures** is new. It expands 2021's "Vulnerable and Outdated Components" to the whole chain of dependencies, build systems and distribution.
- **A10 Mishandling of Exceptional Conditions** is new.
- Security Misconfiguration moved up from fifth to second place.
- Two categories were renamed: "Identification and Authentication Failures" became **Authentication Failures**, and "Security Logging and Monitoring Failures" became **Security Logging and Alerting Failures**, to stress alerting.

## Two categories up close

### Broken access control (A01)

**Authentication** asks *who are you?* **Access control** (authorisation, Module 3) asks *may you do this?* Broken access control means the second check is missing or wrong.

A common form is an **insecure direct object reference (IDOR)**: the application uses an ID the user can see and change — an order number, an account number, a file name — and returns the object without checking that it belongs to the user asking. Another is **privilege escalation within the app**: an ordinary user reaching an admin-only page or function because only the menu link was hidden, not the function itself.

**The fix** is a server-side check, on every request, that this user may access this specific object or function. Deny by default, write the check once and reuse it everywhere, and test it with two ordinary accounts and one admin account.

### Injection (A05)

An application often builds a command for another program — a database query, an operating-system command, a directory (LDAP) lookup. **Injection** happens when user input is pasted into that command as text, so that input can change the command's *meaning* instead of just being data. Cross-site scripting (XSS), where input ends up running as script in other users' browsers, is in this category too.

**Annotated example: the vulnerable pattern and the fix (Python)**

```python
# Vulnerable: the user's input becomes part of the SQL text itself
query = "SELECT name, email FROM customers WHERE id = " + customer_id
cursor.execute(query)

# Fixed: a parameterised query — the SQL text never changes,
# and the database driver sends customer_id separately, as data only
cursor.execute("SELECT name, email FROM customers WHERE id = %s", (customer_id,))
```

- In the first version, whatever is in `customer_id` is joined straight into the SQL text. If it contains SQL syntax, the database will run it as part of the command.
- In the fixed version, `%s` is a **placeholder**. The driver sends the query and the value separately, so the database treats the value only as data, whatever it contains.
- The placeholder style differs by driver (`%s`, `?` or `:name`), but the idea is the same in every language: **never build a query by joining strings with user input**.
- Input validation (for example, "an ID must be a number") is a useful extra layer, not a replacement for parameterised queries.

For XSS, the matching fix is **output encoding** for the place the data is shown (HTML, attribute, JavaScript or URL), which modern template frameworks do by default, plus a **Content Security Policy**.

## Security headers

Response headers can switch on browser protections. Check them on your lab app:

| Header | What it does |
|---|---|
| `Strict-Transport-Security` (HSTS) | Tells the browser to use HTTPS only for this site from now on |
| `Content-Security-Policy` | Limits where scripts, styles and other content may load from — a strong extra layer against XSS |
| `X-Content-Type-Options: nosniff` | Stops the browser guessing a file's type |
| `X-Frame-Options` or CSP `frame-ancestors` | Controls whether other sites may show this page in a frame (protects against clickjacking) |
| `Referrer-Policy` | Limits how much of the URL is sent to other sites |

:::tip Try it (2 minutes) — on your learner VM
With the lab app below running, run `curl -I http://127.0.0.1:3000/` and list which of the headers in the table appear. Which are missing?
:::

## Lab: map a deliberately vulnerable shop

**Where:** **OWASP Juice Shop**, a deliberately insecure web shop made by OWASP for training, running in Docker on your **learner VM** and listening only on `127.0.0.1`. You may also use **PortSwigger's Web Security Academy**, a free, authorised training platform with its own lab targets. Never test a real website.

1. While the learner VM still has its temporary NAT adapter (Module 5), install Docker and pull the image. Then remove the NAT adapter. Start the shop so that it listens on the VM's loopback address only:

```bash
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

2. Open `http://127.0.0.1:3000` in the learner VM's browser. Open the browser's developer tools (F12) → **Network** tab, and use the shop normally: browse, search, register **two** accounts of your own, log in, add items to the basket.
3. **Map the application.** List every page and every API call (`/api/…` or `/rest/…`) you saw in the Network tab, with its method (GET, POST …).
4. **Cookies.** In developer tools → Application (or Storage), find the cookies and tokens the shop sets after login. Note which have the Secure, HttpOnly and SameSite flags.
5. **Headers.** Run the try-it command and fill in the header table for the shop.
6. **Access control, conceptually.** For each API call that includes an ID (a basket number, a user number), write down: *what check should the server make here, and how would I confirm it with my two accounts?* Juice Shop's own challenge list and its official companion guide (*Pwning OWASP Juice Shop*) explain the intended exercises and solutions — use them when you get stuck.
7. **Map to the Top 10.** For five things you noticed, name the OWASP Top 10:2025 category it fits and the fix from the table above.
8. Stop the container with Ctrl+C. Because of `--rm`, it is deleted, and the next start is a fresh shop.

## Detect and fix

| What a defender sees | What it might mean | How to fix or reduce it |
|---|---|---|
| One user requesting many different object IDs in sequence | Someone probing for broken access control (A01) | Server-side ownership checks; alert on the pattern; use non-guessable IDs as an extra layer |
| Database errors or stack traces shown to users | Unhandled errors (A10) that also leak internals (A02) | Generic error pages; log details on the server only |
| Queries built by joining strings with input in code review | Injection risk (A05) | Parameterised queries everywhere; add a static analysis rule that flags string-built queries |
| Missing HSTS, CSP or `nosniff` headers | Browser protections are off (A02) | Add the headers at the web server or framework level and test them |
| Session cookies without Secure or HttpOnly | Session theft is easier (A07) | Set the flags; regenerate the session ID at login; expire idle sessions |
| No record of failed logins or access-control denials | Attacks go unseen (A09) | Log them with user and source; alert on bursts |
| Libraries several major versions behind | Known flaws in components (A03) | Keep an SBOM; update regularly; watch advisories and KEV (Module 8) |

## Checklist

- ☐ I can trace one request from browser to database and back.
- ☐ I can explain session cookies and the Secure, HttpOnly and SameSite flags.
- ☐ I can name the ten OWASP Top 10:2025 categories in order, with an example and a fix for each.
- ☐ I can explain what changed from the 2021 list.
- ☐ I can explain IDOR and why the fix belongs on the server.
- ☐ I can explain why parameterised queries stop injection.
- ☐ I ran Juice Shop on 127.0.0.1 only, mapped its pages and APIs, and checked its headers and cookies.

## Sources

- OWASP Top 10:2025 — the list and introduction: https://top10.owasp.org/2025/
- OWASP Top 10:2025 category pages (descriptions and prevention): https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/ (and A02–A10 from the same site)
- OWASP Juice Shop: https://owasp.org/www-project-juice-shop/
- Checked on 14 December 2026.

## Where to go next

- Deeper reading: [Penetration Testing — Intermediate](/academies/security/pen-testing/intermediate) (web application testing).
- Free, authorised practice: PortSwigger Web Security Academy.
- Next module: **Module 10 — Passwords and authentication**.

Only test systems you own or have written permission to test.
