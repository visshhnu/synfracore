# Node.js Certification Guide

_Last verified: 3 Dec 2026 against official sources._

## Certifications Available

Unlike most web-dev technologies covered so far on this platform, Node.js does have real, official certifications — **JSNAD** and **JSNSD**, administered by the **OpenJS Foundation**, the nonprofit that stewards Node.js itself. **As of this writing, registration for both exams has ended** — the Node.js project itself removed the registration link (tracked publicly at github.com/nodejs/nodejs.org, issue #8355). This is a pause in registration, not a confirmed permanent retirement — check **training.linuxfoundation.org** directly for the current status before assuming either is available again.

| Cert | Provider | Status | Format |
|------|----------|--------|--------|
| **JSNAD** — OpenJS Node.js Application Developer | OpenJS Foundation | Registration closed — verify at training.linuxfoundation.org | Proctored, hands-on/practical |
| **JSNSD** — OpenJS Node.js Services Developer | OpenJS Foundation | Registration closed — verify at training.linuxfoundation.org | Proctored, hands-on/practical |

**JSNAD** focuses on core Node.js competency broadly — modules, error handling, streams, debugging, child processes, npm. **JSNSD** focuses more narrowly on building and securing web services/APIs with Node — closer to the practical backend-service skillset this technology and the upcoming Express/REST API Design technologies build toward.

**A real, honest caveat:** even with legitimate proctored certifications available (genuinely rarer than it sounds among web-dev technologies), a certification alone rarely substitutes for demonstrable portfolio work in hiring for Node roles. The three projects in this course's Projects tab — a CLI tool, a streaming upload server, and a raw-`http` REST API — demonstrate the exact skills these certifications test, in a form an interviewer can actually inspect. Treat a certification as a credential that complements a portfolio, not a replacement for one.

---

## Core Topics

```javascript
// Module system
const { readFile } = require("node:fs/promises");   // CommonJS
import { readFile } from "node:fs/promises";          // ES Modules

// Streams -- reading, writing, piping
const fs = require("node:fs");
fs.createReadStream("in.txt").pipe(fs.createWriteStream("out.txt"));

// EventEmitter
const { EventEmitter } = require("node:events");
class MyEmitter extends EventEmitter {}
const emitter = new MyEmitter();
emitter.on("event", (data) => console.log(data));
emitter.emit("event", { hello: "world" });

// Error-first callbacks vs Promises vs async/await
fs.readFile("f.txt", (err, data) => { if (err) throw err; });   // callback
fs.promises.readFile("f.txt").then(console.log).catch(console.error); // Promise
async function read() {
  try { console.log(await fs.promises.readFile("f.txt")); }
  catch (err) { console.error(err); }
}

// process and environment
process.env.NODE_ENV;
process.argv;
process.exit(1);
process.on("unhandledRejection", (reason) => console.error(reason));

// child_process -- running other programs from Node
const { exec, spawn } = require("node:child_process");
exec("ls -la", (err, stdout) => console.log(stdout));
const child = spawn("node", ["-v"]);
child.stdout.on("data", (data) => console.log(data.toString()));

// worker_threads -- CPU-bound work off the main thread
const { Worker } = require("node:worker_threads");
new Worker("./worker.js", { workerData: 42 });

// cluster -- multi-process scaling
const cluster = require("node:cluster");
if (cluster.isPrimary) { cluster.fork(); }
```

```bash
# npm quick reference
npm init -y
npm install <pkg>              # add a dependency
npm install --save-dev <pkg>   # add a dev-only dependency
npm ci                         # reproducible install from package-lock.json
npm run <script>               # run a package.json script
npm outdated                   # see what has newer versions available
npm audit                      # check for known vulnerabilities in dependencies

# Node runtime flags worth knowing
node --inspect server.js       # attach Chrome DevTools debugger
node --prof server.js          # CPU profiling
node --trace-warnings app.js   # full stack traces on warnings
node --env-file=.env app.js    # native env file loading (newer Node versions)
```

## Study Resources

- **Node.js Documentation** (nodejs.org/docs) — authoritative official reference
- **training.linuxfoundation.org** — check here directly for current JSNAD/JSNSD registration status before planning around either exam
- **Node.js Design Patterns** (book) — commonly recommended for going beyond tutorial-level Node
- This platform's own Fundamentals through Advanced tabs, plus the three Projects, cover the practical skillset both certifications test

:::simple
**Should you get this certification?** Not right now — registration is closed, so there's nothing to sign up for today.

**One-line idea:** Node.js certifications technically still exist, but you can't sign up for one right now.

**Everyday comparison:** Like a store that still has the product on the shelf, but the till is closed — the thing exists, you just can't buy it today.

| Question | Answer (3 Dec 2026) |
|---|---|
| Do JSNAD/JSNSD still exist as credentials? | Yes — not announced as cancelled |
| Can you register for one today? | No — registration link was removed |
| Where to check if that's changed | training.linuxfoundation.org |
| What to do meanwhile | Build the three Projects in this course — they test the same skills |

**Try it in 2 minutes:** Go to training.linuxfoundation.org and search "Node.js." Is JSNAD listed as open for registration today?

**Answer:** Whatever you find there is more current than this page — that's exactly why the page tells you to check there directly instead of trusting a fixed answer.

**Common mistake + fix:** Paying a third-party site for "JSNAD exam vouchers" while registration is closed on the official side. Fix: only trust training.linuxfoundation.org or openjsf.org for registration status.

**Memory line:** Certs exist, registration doesn't — check the official site, not this page, for today's status.
:::
