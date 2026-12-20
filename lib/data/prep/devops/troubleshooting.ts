// DevOps workbook: "Troubleshooting scenarios". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, qa } from "./sources";

export const troubleshooting: PrepSection = {
  slug: "troubleshooting",
  title: "Troubleshooting scenarios",
  intro: "Fifteen situations from real interviews. Say your first three steps aloud before you open the answer. Good answers first limit the damage, then look for the cause.",
  items: [
    qa("x01", {
      level: "Scenario",
      title: `"The website is down." What do you do first?`,
      tags: ["incident","method"],
      answer: `1. **Confirm it** from outside: \`curl -I https://…\`. Is it down for everybody or only for one region or one page?
2. **Tell people**: open the incident and name one person who leads it.
3. **Ask what changed** in the last hour: a release, a setting, a certificate, traffic.
4. **Walk the path**: DNS → load balancer → service → app → database. Stop at the first part that does not answer.
5. **Repair before you explain**: if a release is the likely cause, roll back now.

Afterwards: find the cause, write it down, and add an alert that would have told you sooner.`,
    }),
    qa("x02", {
      level: "Scenario",
      title: "The pipeline went from 10 to 35 minutes",
      tags: ["ci","performance"],
      answer: `Compare one fast and one slow run, stage by stage. Do not guess. The usual findings:

- **Waiting time** grew: too few agents or runners, so jobs sit in a queue.
- **The cache** is gone: a new key, or the cache was removed. Then every build downloads everything.
- **The Docker layers** no longer match, because someone moved \`COPY . .\` up.
- **One test** waits for a timeout.

Fix the biggest one first. Then add a chart of the pipeline time, so nobody needs four weeks to notice the next one.`,
    }),
    qa("x03", {
      level: "Scenario",
      title: "A pod is OOMKilled every few hours",
      tags: ["kubernetes","memory"],
      sources: [S.k8sRes],
      v: checked("The meaning of limits was read in the Kubernetes docs."),
      answer: `First look at the shape of the memory chart.

- **Slow, steady climb until the kill:** a leak. A higher limit only buys time. Give the team a memory profile and the date it began.
- **Sudden peak:** a big request or a report. Limit the input, or move the work to a job.
- **Flat, close to the limit:** the limit is simply too small. Measure, then raise it.

Also check that the runtime knows its limit; a Java app, for example, sets its heap from the memory it believes it has. To keep users safe now: add copies and a readiness probe.`,
    }),
    qa("x04", {
      level: "Scenario",
      title: "The disk is 100% full on a production server",
      tags: ["linux","disk"],
      answer: `1. \`df -h\` (which filesystem) and \`df -i\` (files, not space).
2. \`du -xh --max-depth=1 /var | sort -h\` to find the folder.
3. Make space safely: empty an old log **in place**, clean the package cache, remove unused images.
4. If \`df\` and \`du\` disagree, look for deleted files that are still open: \`lsof +L1\`.

Do not delete database files or anything you cannot name. Then fix the reason: log rotation, a limit for container logs, and an alert at 80%.`,
    }),
    qa("x05", {
      level: "Scenario",
      title: "Users get 502 after every deployment, for about 20 seconds",
      tags: ["kubernetes","rollout"],
      sources: [S.k8sPod],
      v: checked("Readiness and termination were read on the Pod lifecycle page."),
      answer: `Traffic reaches pods that are not ready yet, or pods that are already stopping.

- Add a **readiness probe** that really tests the app, so new pods get traffic only when they can answer.
- Let old pods finish: the app must handle SIGTERM and complete its open requests. A short \`preStop\` wait gives the load balancer time to notice.
- Check \`maxUnavailable\`: with few copies, set it to 0.

Prove it: run a loop of requests during the next deployment and count the errors.`,
    }),
    qa("x06", {
      level: "Scenario",
      title: "It works in test but fails in production",
      tags: ["environments"],
      answer: `List the differences instead of trying things: version, settings, secrets, data size, network rules, access rights, traffic.

Fast checks: is it the **same image digest**? Do the two sets of variables have the same keys? Can the app reach its database from inside (\`kubectl exec … -- nc -zv db 5432\`)?

Long-term answer: build once and promote the same image; keep the settings of both environments in Git, so a diff shows the gap.`,
    }),
    qa("x07", {
      level: "Scenario",
      title: "Terraform wants to replace the production database",
      tags: ["terraform","safety"],
      sources: [S.tfLifecycle],
      v: checked("The lifecycle arguments were read in the Terraform docs."),
      answer: `**Do not apply.** Read the plan and find the line marked "forces replacement". It names the argument that causes it.

Typical reasons: a renamed resource (use a \`moved\` block), a changed value that cannot be updated in place (change it back, or plan a migration), or a new provider version with a different default.

Then protect it: \`prevent_destroy\` on the database, a rule in the pipeline that stops any plan with a destroy on data, and a tested backup.`,
    }),
    qa("x08", {
      level: "Scenario",
      title: "The certificate expired and everything is red",
      tags: ["tls","certificates"],
      answer: `Confirm it: \`openssl s_client -connect host:443 -servername host </dev/null | openssl x509 -noout -dates\`.

Renew it, install it, **reload** the web server, and check again from outside. Look at every place that uses the same certificate: load balancer, internal services, partners.

The real fix: automatic renewal, and an alert 30, 14 and 7 days before the end. Say why it was missed, for example because the reminder went to somebody who left.`,
    }),
    qa("x09", {
      level: "Scenario",
      title: "The API is slow, but CPU and memory look fine",
      tags: ["performance"],
      answer: `Then it is **waiting** for something. Look at what it waits for:

- the database: slow queries, locks, or a connection pool with no free connections
- another service: check its response time and your timeouts
- DNS or the network: compare the time by name and by address

A trace shows this in one picture. Without traces, log the time of each outside call. Compare p50 with p99: if only p99 is bad, a few requests are special, such as one very large customer.`,
    }),
    qa("x10", {
      level: "Scenario",
      title: "Nobody can merge: the required check never finishes",
      tags: ["github actions","ci"],
      answer: `Look at the state of the check.

- **"Expected, waiting for status"**: no workflow reports under this name. Someone renamed the job, or a path filter skips the workflow. Match the name again, or let the job always run and finish early.
- **"Queued"**: no runner with that label is free or online.
- **"Waiting for review"**: the job uses an environment that needs an approval.

If it is urgent, an administrator can merge with a note in the pull request. Switching off the rule "for a moment" is how it stays off.`,
    }),
    qa("x11", {
      level: "Scenario",
      title: "Argo CD keeps undoing my hotfix",
      tags: ["argocd","gitops"],
      sources: [S.acdAuto],
      volatile: true,
      v: checked("Read against the Argo CD automated sync page."),
      answer: `That is \`selfHeal\` doing its job: Git is the truth, and your change by hand is not in Git.

Commit the fix, use the fast review path, and let Argo CD apply it. If the situation really cannot wait, turn off automated sync for that **one** app, write it in the incident channel, make the change, and then put it in Git and turn the sync on again. Ask afterwards why the normal way was too slow.`,
    }),
    qa("x12", {
      level: "Scenario",
      title: "Half of the requests fail, the other half work",
      tags: ["load balancing"],
      answer: `"Half" usually means two copies, and one is bad. Compare them:

\`kubectl get pods -o wide\` shows the node, age and restarts. Call each pod directly. The bad one may run an old image, sit on a node with a network problem, or have a missing setting.

Take it out of the traffic (change its label), so that users are fine and you still have it for analysis. Then ask why its readiness probe said "ready".`,
    }),
    qa("x13", {
      level: "Scenario",
      title: "The nightly backup job was green for months, but the restore fails",
      tags: ["backup"],
      answer: `A green job only proves that the script ended. First secure what you have: do not let the rotation delete older backups, and try the older ones.

Usual causes: an empty file because of an error in a pipe (no \`pipefail\`), a missing table, a lost encryption key, or a newer database version.

The lesson is the real answer: a backup counts only after a **test restore**. Restore automatically each week into a throwaway database, count the rows, and alert on size and age.`,
    }),
    qa("x14", {
      level: "Scenario",
      title: "A node is NotReady",
      tags: ["kubernetes","nodes"],
      answer: `1. \`kubectl describe node <name>\`: read the conditions (memory, disk, network) and the last heartbeat.
2. On the node: \`systemctl status kubelet\`, then \`journalctl -u kubelet\`. Check the disk and the container runtime.
3. Protect the apps: \`kubectl cordon\` so nothing new lands there. If it stays bad, \`drain\` it and replace it.

In the cloud, replacing a node is often quicker than repairing it. If **many** nodes go NotReady together, stop looking at nodes: check the network or the control plane.`,
    }),
    qa("x15", {
      level: "Scenario",
      title: "You deployed the wrong version to production. What now?",
      tags: ["incident","honesty"],
      answer: `Say it at once in the incident channel: what you deployed, when, and what you are doing. Then roll back, check that users are fine, and write down the times.

Later, look at the system and not only at yourself: why was it possible? Perhaps the versions were typed by hand, or test and production looked the same on the screen. Propose one change, such as an approval that shows the version.

Interviewers ask this to see whether you hide mistakes. The honest, calm answer wins.`,
    }),
  ],
};
