// DevOps workbook: "Interview questions: fundamentals to senior". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, qa } from "./sources";

export const interviewQuestions: PrepSection = {
  slug: "interview-questions",
  title: "Interview questions: fundamentals to senior",
  intro: "Forty questions, easiest first. Answer aloud in under two minutes, then compare. The deep tool questions are in the sections before this one.",
  items: [
    qa("q01", {
      level: "Basic",
      title: "What problem does DevOps solve?",
      tags: ["culture"],
      answer: `Developers were paid for change and operations for stability, so each side slowed the other. DevOps gives one team both goals: deliver often, and keep it working.

In practice: small changes, automatic tests and deployments, shared responsibility for production, and learning from failures. If you name only tools, you miss the point.`,
    }),
    qa("q02", {
      level: "Basic",
      title: "Continuous integration, delivery, deployment: explain the three",
      tags: ["ci","cd"],
      answer: `- **Integration**: everyone merges small changes often, and each change is built and tested automatically.
- **Delivery**: every good build **could** go to production; a person decides.
- **Deployment**: every good build **does** go to production, without a person.

Many companies say "CI/CD" and mean delivery. Ask which one they have.`,
    }),
    qa("q03", {
      level: "Basic",
      title: "What is infrastructure as code?",
      tags: ["iac"],
      answer: `Servers, networks and settings are described in files, kept in Git, reviewed, and applied by a tool.

You gain three things: the same result every time, a history of who changed what, and a fast rebuild after a disaster. The price is discipline: changes by hand make the code and reality drift apart.`,
    }),
    qa("q04", {
      level: "Basic",
      title: `What does "idempotent" mean?`,
      tags: ["iac","automation"],
      answer: `Running something twice gives the same result as running it once. "Make sure the folder exists" is idempotent; "add this line to the file" is not.

It matters because automation is repeated: a job stops in the middle, and you start it again. \`mkdir -p\` and \`kubectl apply\` are everyday examples.`,
    }),
    qa("q05", {
      level: "Basic",
      title: "What happens when you type a web address and press Enter?",
      tags: ["networking"],
      answer: `1. **DNS** turns the name into an address.
2. The browser opens a **TCP** connection to port 443.
3. **TLS**: the server shows its certificate, and both sides agree on a key.
4. The browser sends an **HTTP** request, usually to a load balancer.
5. The app answers, perhaps after asking a cache or a database.
6. The browser draws the page and fetches more files.

Say which step breaks for each error: "cannot find the server" is step 1, a certificate warning is step 3, and a 502 is step 4 or 5.`,
    }),
    qa("q06", {
      level: "Basic",
      title: "TCP or UDP: what is the difference?",
      tags: ["networking"],
      answer: `**TCP** opens a connection, checks that everything arrives, and keeps the order. Websites, SSH and databases use it.

**UDP** sends without checking. It is faster and lighter, and good for DNS questions, calls and games, where a late packet is worthless. A useful detail: newer HTTP/3 runs over UDP and does its own checking.`,
    }),
    qa("q07", {
      level: "Basic",
      title: "What do 301, 401, 403, 404, 429, 500, 502, 503 and 504 mean?",
      tags: ["http"],
      answer: `- **301** moved for good. **404** not found. **429** too many requests.
- **401** you are not logged in. **403** you are logged in but not allowed.
- **500** the app failed. **503** it is not available now.
- **502** the proxy got a bad answer from the app. **504** the proxy got no answer in time.

For 502 and 504, look **behind** the proxy, not at the proxy.`,
    }),
    qa("q08", {
      level: "Basic",
      title: "What does a reverse proxy do?",
      tags: ["nginx","networking"],
      answer: `It stands in front of your apps and takes every request: it ends TLS, sends each path or host name to the right app, spreads the load, and can cache or limit requests. Nginx, HAProxy and Envoy are examples.

A **forward** proxy works for the users instead: it stands between them and the internet.`,
    }),
    qa("q09", {
      level: "Basic",
      title: "How does SSH key login work?",
      tags: ["ssh","security"],
      answer: `You keep a **private** key; the server has your **public** key in \`~/.ssh/authorized_keys\`. The server checks that you hold the private part, which never travels over the network.

Good habits: a passphrase on the key, no password login, no direct root login, and one key per person. For many servers, add short-lived certificates or a bastion host.`,
    }),
    qa("q10", {
      level: "Basic",
      title: "What is a build artifact, and why keep it?",
      tags: ["ci","artifacts"],
      answer: `It is the result of a build: a package, an image or a compiled site. Store it once, with a version, in a registry.

Then test and production get exactly the same thing, a rollback takes a minute, and you can answer "what is running there?". Building again for each environment loses all three.`,
    }),
    qa("q11", {
      level: "Basic",
      title: "Which deployment numbers would you measure?",
      tags: ["metrics","dora"],
      sources: [S.dora],
      volatile: true,
      v: checked(`Read against the DORA guide, which now lists five metrics (it used to be "four keys").`),
      answer: `The DORA research names five. Speed: how long a change takes to reach production, how often you deploy, and how fast you recover from a failed deployment. Stability: how many changes fail, and how much work is unplanned repair of earlier releases. Many people still say "the four keys", which is the older list.

Use them to compare a team with itself over time. Never use them to rank people, because then the numbers improve and the work does not.`,
    }),
    qa("q12", {
      level: "Intermediate",
      title: "Trunk-based development or long-lived branches?",
      tags: ["git","strategy"],
      answer: `With **trunk-based** work, branches live for a day or two and merge into \`main\` behind good tests; unfinished work hides behind a flag. With **long-lived** branches, releases are prepared on their own branch.

The first gives fewer conflicts and faster feedback. The second still fits products with several supported versions. Choose by how you release, not by fashion.`,
    }),
    qa("q13", {
      level: "Intermediate",
      title: "How do you make a Docker image safer?",
      tags: ["docker","security"],
      answer: `- a small base image with a fixed version, rebuilt regularly
- a normal user instead of root
- no secrets in any layer
- a scan in the pipeline that stops on serious, fixable findings
- at run time: a read-only file system and no extra rights

Also say who updates the base image. An image that was safe in January has known holes by June.`,
    }),
    qa("q14", {
      level: "Intermediate",
      title: "The security scan reports 200 findings. What do you do?",
      tags: ["security","scanning"],
      answer: `Sort, do not panic. First: findings that are serious, have a fix, and can be reached from outside. A new base image often removes most of the list in one step.

Then set a rule for the pipeline: new serious findings with a fix stop the build, old ones get a date and an owner. Exceptions are written down, with an end date.`,
    }),
    qa("q15", {
      level: "Intermediate",
      title: "Which deployment checks run after a release?",
      tags: ["cd","testing"],
      answer: `Start with a **smoke test**: the main page, login and one real request answer correctly. Next, compare errors and response time with the period before. Then wait a fixed time before you call it done.

If one of these fails, roll back automatically. A deployment is finished when users are fine, not when the pipeline is green.`,
    }),
    qa("q16", {
      level: "Intermediate",
      title: "How do you change a database without downtime?",
      tags: ["database","deployment"],
      answer: `Use small steps that work with the old **and** the new code ("expand and contract"):

1. Add the new column; nothing uses it yet.
2. Deploy code that writes both and reads the old one.
3. Copy the old data in small groups.
4. Switch reading to the new column.
5. Remove the old column in a later release.

A rename in one step breaks every old copy that still runs.`,
    }),
    qa("q17", {
      level: "Intermediate",
      title: "Where do you keep secrets?",
      tags: ["secrets","security"],
      answer: `In a secret store (Vault, or the one from your cloud), never in Git, images or chat. Apps read them at start or through a mounted file. People get access by role, and every read is logged.

Two points lift the answer: prefer **short-lived** access over passwords that live for years, and have a tested way to change a secret quickly.`,
    }),
    qa("q18", {
      level: "Intermediate",
      title: "What is the principle of least privilege? Give an example",
      tags: ["security"],
      answer: `Everybody and everything gets only the rights that the job needs, for only as long as needed.

Example: the pipeline that deploys the claims app may change that one app in one namespace. It may not read other secrets or create users. If someone steals its token, the damage stays small.`,
    }),
    qa("q19", {
      level: "Intermediate",
      title: "Vertical or horizontal scaling?",
      tags: ["scaling"],
      answer: `**Vertical**: a bigger machine. Simple, but it has an upper limit and often needs a restart. **Horizontal**: more machines. It also survives the loss of one, but the app must not keep data in its own memory.

Web servers usually scale out. A classic database first scales up, then adds read copies.`,
    }),
    qa("q20", {
      level: "Intermediate",
      title: `What makes an app "stateless"?`,
      tags: ["architecture"],
      answer: `No request depends on something that only one copy knows. Sessions are in a shared store or in a signed token, uploads are in object storage, and logs go to the output.

Then any copy can answer any request, and you can add, replace or remove copies at any time. This is what rolling updates and autoscaling need.`,
    }),
    qa("q21", {
      level: "Intermediate",
      title: "How do you put logs from 50 services in one place?",
      tags: ["logging"],
      answer: `Each app writes to its standard output in a structured form such as JSON. An agent on every node collects the lines, adds the service and pod name, and sends them to a central store such as Loki or Elasticsearch.

Decide three things early: a request id that travels through all services, how long to keep the logs, and what must never be logged (passwords, personal data).`,
    }),
    qa("q22", {
      level: "Intermediate",
      title: "SLI, SLO, SLA: what is the difference?",
      tags: ["slo","sre"],
      answer: `- **SLI**: the measurement. "99.95% of requests were good this month."
- **SLO**: our own target. "At least 99.9%."
- **SLA**: the contract with a customer, with a penalty if we miss it.

The SLA is normally looser than the SLO, so that you notice a problem before it costs money.`,
    }),
    qa("q23", {
      level: "Intermediate",
      title: "Ansible or Terraform?",
      tags: ["iac","ansible"],
      answer: `**Terraform** creates things (networks, machines, databases) and remembers them in a state. **Ansible** sets up what is inside a machine: packages, files, services. It works over SSH and keeps no state.

Many teams use both, one after the other. With ready-made images and Kubernetes, the Ansible part gets smaller.`,
    }),
    qa("q24", {
      level: "Intermediate",
      title: "What is a Helm chart, and when is it too much?",
      tags: ["kubernetes","helm"],
      sources: [S.kustomize],
      v: checked("Kustomize support in kubectl was read in the Kubernetes docs."),
      answer: `A chart is a package of Kubernetes templates with values that you can change per environment. It gives you versions, upgrades and rollbacks for a group of objects.

It is good for software that many teams install. For two environments with small differences, Kustomize (built into \`kubectl\`) is easier to read. Complicated templates are the usual regret.`,
    }),
    qa("q25", {
      level: "Intermediate",
      title: "How do you keep costs under control?",
      tags: ["cost"],
      answer: `Make them visible first: a label for team and service on everything, and a monthly report per team.

Then the quick wins: switch off test environments at night, delete unused disks and old images, and correct requests that are five times too big. Only after that talk about discounts. Keep one rule: do not save money on backups or on the second copy of a critical service.`,
    }),
    qa("q26", {
      level: "Advanced",
      title: "Design a pipeline for 50 teams",
      tags: ["design","platform"],
      answer: `Give teams a **paved road**: shared templates for build, test, scan and deploy, with a version. A new service starts with ten lines of settings.

Central and not optional: scans, signing, access to production. Free for the team: language, tests, release times.

Run it like a product: short docs, a support channel, and numbers such as time to first deployment. Change the templates step by step (5% of the repositories first), because one mistake stops 50 teams.`,
    }),
    qa("q27", {
      level: "Advanced",
      title: "High availability and disaster recovery: are they the same?",
      tags: ["ha","dr"],
      answer: `No. **High availability** survives the loss of a part (a pod, a node, a zone) with almost no break. **Disaster recovery** brings the service back after something big: a lost region, deleted data, an attack.

Two copies do not protect you from a wrong \`DELETE\`, because the copy deletes it too. Only a separate backup does. You need both, and both need practice.`,
    }),
    qa("q28", {
      level: "Advanced",
      title: "Explain RTO and RPO with numbers",
      tags: ["dr","backup"],
      answer: `**RTO** is how long you may be down. **RPO** is how much data you may lose, measured in time.

With one backup per night, the RPO is up to 24 hours, whatever the plan says. If the business asks for 15 minutes, you need log shipping or a replica, and that costs money. So ask: "What does one hour cost us?" Then choose, and **test** the recovery with a clock.`,
    }),
    qa("q29", {
      level: "Advanced",
      title: "Monolith or microservices?",
      tags: ["architecture"],
      answer: `Start from the teams, not from the technology. One team with one product is usually faster with a well-organised monolith: one build, one deployment, one place to look.

Separate services help when several teams block each other, or when one part needs very different scaling. The price is real: networks fail, tracing is needed, and data is spread out. Splitting one part at a time is safer than a full rewrite.`,
    }),
    qa("q30", {
      level: "Advanced",
      title: "How do you protect the software supply chain?",
      tags: ["security","supply chain"],
      answer: `Think along the path: code → dependencies → build → image → cluster.

- reviews and protected branches
- fixed versions for packages, base images and pipeline actions
- builds on clean, short-lived machines
- a list of contents (SBOM) and a **signature** for each image
- the cluster accepts only signed images from your registry

Name the weakest point honestly. Very often it is a third-party pipeline step with access to secrets.`,
    }),
    qa("q31", {
      level: "Advanced",
      title: "What happens to services when one of them becomes slow?",
      tags: ["resilience"],
      answer: `Callers wait, their connections fill up, and soon healthy services fail as well. A slow service can do more damage than a dead one.

The protection: **timeouts** on every call, few retries with growing waits, a **circuit breaker** that stops calling for a while, and a reduced answer (show the page without recommendations). Test it by adding delay on purpose in a test environment.`,
    }),
    qa("q32", {
      level: "Advanced",
      title: "How do you organise Terraform for many teams?",
      tags: ["terraform","design"],
      answer: `Many small states instead of one big one: split by environment and by what changes together, for example network, cluster and app. A mistake then hits only a small area, and plans stay fast.

Shared modules have versions and owners. Only the pipeline can apply, with its own rights per state. Read values from other states through a few clear outputs, not through everything.`,
    }),
    qa("q33", {
      level: "Advanced",
      title: "How do you separate teams on one Kubernetes cluster?",
      tags: ["kubernetes","multi-tenancy"],
      answer: `A namespace per team, plus four protections: **RBAC** (who can do what), **quotas** (how much they can use), **network policies** (who can talk to whom), and pod security standards.

Be clear about the limit: namespaces are not a hard wall, because teams share nodes and the control plane. For outside customers or strict rules, use separate clusters.`,
    }),
    qa("q34", {
      level: "Advanced",
      title: "How do you move 40 services from virtual machines to Kubernetes?",
      tags: ["migration"],
      answer: `Not all at once, and not all of them.

1. Make a list: traffic, risk, state, owner.
2. Start with one simple, stateless service that still matters, and learn.
3. Build the base: pipeline template, logs, metrics, access.
4. Move in groups. Send a small share of the traffic first and keep the old machines as the way back.
5. Leave databases for the end, or leave them where they are.

Set a stop point: if a service gains nothing, it stays.`,
    }),
    qa("q35", {
      level: "Advanced",
      title: "How do you decide whether to build or buy a tool?",
      tags: ["strategy"],
      answer: `Build only what makes your company different. Otherwise, compare the **full** price: licence or hosting on one side; on the other, the people who run it, upgrade it and answer at night.

Test the best two with one real team for two weeks. Check the way out as well: can you export the data? Many "free" tools cost half a person per year.`,
    }),
    qa("q36", {
      level: "Advanced",
      title: "How do you reduce manual work in operations?",
      tags: ["sre","toil"],
      sources: [S.sreToil],
      v: checked("The 50% goal was read in the Google SRE book."),
      answer: `Write down for two weeks what the team does by hand and how long it takes. Choose the task with the highest "often × minutes", and remove the reason if you can; automate it if you cannot.

Reserve fixed time for this, or urgent work will eat it. Google's SRE teams publish a goal: less than half of each person's time goes to this kind of work. Report the hours saved, because that is what managers understand.`,
    }),
    qa("q37", {
      level: "Advanced",
      title: "The company wants 99.99%. How do you answer?",
      tags: ["slo","design"],
      answer: `With arithmetic and one question. 99.99% is about 4.3 minutes per month, so no human can react in time: failover and rollback must be automatic.

Every part in the chain must be better than that, also your providers. Three services at 99.9% in a row give about 99.7% together. Then ask which function really needs it. Often only the payment does, and the reports can live with 99.5%.`,
    }),
    qa("q38", {
      level: "Scenario",
      title: "You join a team with no tests, no pipeline and releases by hand",
      tags: ["first 90 days"],
      answer: `**First 30 days:** watch a release, write down the steps, and look at the last incidents. Change nothing big.

**Days 30–60:** put the manual steps in a script, then in a pipeline, for one service. Add a smoke test and a tested way back.

**Days 60–90:** the second service from the same template, and one alert for what users feel.

Win trust with one thing that the team hates to do. A grand plan in week one makes enemies.`,
    }),
    qa("q39", {
      level: "Scenario",
      title: "How do you make on-call bearable?",
      tags: ["on-call","sre"],
      answer: `Count first: how many calls, at which hours, and how many needed action. Then:

- delete or fix every alert without an action
- every page has a runbook with the first three steps
- at least six people share the duty, with time off after a bad night
- the team that builds the service also feels its alerts
- one improvement from each week goes into the plan

If the number of calls does not fall, stop new features for a while. The error budget gives you the argument.`,
    }),
    qa("q40", {
      level: "Scenario",
      title: "Two senior engineers disagree about a tool. You must decide",
      tags: ["leadership"],
      answer: `Agree on the question before the answer: what must the tool do, and what would make us regret it? Write down four or five criteria **before** comparing.

Give both a fixed time for a small test with the same task. Decide, write half a page with the reasons, and name the date when you will look again. The person whose choice lost should help to write the risks, because they know them best.

What the interviewer hears: you are fair, you are quick, and you can say no without losing people.`,
    }),
  ],
};
