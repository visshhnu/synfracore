// DevOps prep workbook: the 40-question mock test (Phase 9, 2026-12-20).
// Original questions written with Claude for this workbook from its own
// sections; not real exam questions, not from any vendor/course material or
// exam dump. Domains: Linux & shell 7, Git 4, Docker 6, Kubernetes 8,
// CI/CD 4, Terraform 4, GitOps 2, Monitoring 5.
// Behaviour questions match the workbook's stored runs (lib/data/prep/devops);
// changing facts were read in the official docs below on 2026-12-20.
// RAW keeps the correct option first for review; balanceAnswerPositions
// spreads the positions (≤40% each).
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-devops-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Linux & shell", "df shows a full disk, but du finds only half of that space. What is the most likely reason?", ["A process still holds a deleted file open", "The disk is broken", "du counts in a different unit", "The swap file is hidden"], "Space is freed only when the last process closes the file. Find it with lsof +L1."),
  q(2, "Linux & shell", "A process ends with exit code 137. What happened?", ["It received SIGKILL (128 + 9)", "It could not find a file", "It ended normally", "It received SIGTERM"], "137 is 128 plus signal 9. SIGTERM would give 143."),
  q(3, "Linux & shell", "You edited a systemd unit file. What must you run before you restart the service?", ["systemctl daemon-reload", "systemctl enable", "journalctl --sync", "Nothing, systemd sees the change"], "daemon-reload makes systemd read the unit files again."),
  q(4, "Linux & shell", "Which command shows the process that listens on TCP port 8080?", ["ss -ltnp 'sport = :8080'", "df -h 8080", "ping localhost:8080", "ps --port 8080"], "The -p option adds the process. You need root to see processes of other users."),
  q(5, "Linux & shell", "What does pipefail change in a Bash script?", ["A pipe fails if any command in it fails", "Pipes run faster", "Pipes are not allowed", "The script stops on unset variables"], "Without it, only the last command of the pipe decides the exit code."),
  q(6, "Linux & shell", "A client gets 'connection refused'. What does that tell you?", ["The machine answered, but nothing accepts connections on that port", "A firewall silently dropped the packet", "The name could not be resolved", "The certificate has expired"], "Silently dropped packets lead to a timeout instead."),
  q(7, "Linux & shell", "A script must remove its temporary folder even when a step fails. What do you use?", ["trap with EXIT", "rm on the last line", "a longer sleep", "set -x"], "The last line may never be reached. An EXIT trap runs on success and on failure."),
  q(8, "Git", "A bad commit is already on the shared main branch. What is the safe way to undo it?", ["git revert", "git reset --hard and a force push", "Delete the branch", "git commit --amend"], "Revert adds an opposite commit and keeps the history that others already have."),
  q(9, "Git", "After which command are your uncommitted changes to tracked files gone?", ["git reset --hard", "git reset --soft HEAD~1", "git fetch", "git tag -a v1"], "Soft and mixed resets keep the content of your files. Hard does not."),
  q(10, "Git", "When should you avoid a rebase?", ["When other people work on the same branch", "When the branch has two commits", "When main has moved on", "When the branch exists only on your laptop"], "A rebase makes new commits, so other people's copies no longer match."),
  q(11, "Git", "Which tool finds the commit that introduced a bug by halving the history?", ["git bisect", "git blame", "git stash", "git describe"], "With bisect run, a test command answers good or bad for you."),
  q(12, "Docker", "Why should you copy the dependency list and install before you copy the code?", ["A code change then keeps the install layer in the cache", "The image has no layers then", "Docker requires this order", "It encrypts the dependencies"], "When a step changes, all later steps run again. Code changes most often, so it goes last."),
  q(13, "Docker", "What is the main effect of a multi-stage build?", ["The final image leaves out the build tools", "The app runs in several containers", "The build needs no network", "The image runs on every processor"], "Only what you copy from the build stage reaches the final image."),
  q(14, "Docker", "Two containers run on the default bridge network. Why does calling one by name fail?", ["Name lookup works only on networks that you create", "Both need a published port", "Names need a paid registry", "Containers can never talk to each other"], "On a user-defined network, Docker resolves container names."),
  q(15, "Docker", "What does EXPOSE 8080 do in a Dockerfile?", ["It documents the port, but does not publish it", "It opens port 8080 on the host", "It starts a firewall rule", "It changes the port of the app"], "Publishing happens at run time with -p."),
  q(16, "Docker", "How do you give a token to one build step without leaving it in the image?", ["RUN --mount=type=secret", "ARG TOKEN", "ENV TOKEN", "COPY token.txt and delete it later"], "ARG, ENV and deleted files can stay in the image history or in a layer."),
  q(17, "Docker", "Which field proves that a container was stopped because it used too much memory?", ["State.OOMKilled is true", "The exit code is 137", "The image is large", "State.Running is false"], "137 only says SIGKILL, and that can have other reasons."),
  q(18, "Kubernetes", "A readiness probe fails. What does Kubernetes do?", ["It stops sending Service traffic to the pod", "It restarts the container", "It deletes the Deployment", "It moves the pod to another node"], "A restart is the result of a failed liveness probe."),
  q(19, "Kubernetes", "A pod is in CrashLoopBackOff. Which command shows why the last container died?", ["kubectl logs <pod> --previous", "kubectl get nodes", "kubectl scale --replicas=0", "kubectl cordon <node>"], "The new container may have no log lines yet, so read the previous one."),
  q(20, "Kubernetes", "A Service has no endpoints, although the pods are healthy. What do you check first?", ["Whether the selector matches the pod labels", "Whether the nodes have free disk", "Whether the image is too old", "Whether DNS works outside the cluster"], "A Service finds pods only through labels."),
  q(21, "Kubernetes", "What does the scheduler use to decide whether a pod fits on a node?", ["Resource requests", "Resource limits", "The size of the image", "The age of the node"], "Limits are enforced later, on the node."),
  q(22, "Kubernetes", "How are values in a Secret protected by default?", ["Only by base64, which is not encryption", "By AES encryption in every cluster", "By the password of the user", "They cannot be read again"], "Turn on encryption at rest, and limit read access with RBAC."),
  q(23, "Kubernetes", "A container uses more CPU than its limit. What happens?", ["It is slowed down", "It is killed with exit code 137", "The pod is moved", "The limit is raised"], "Too much memory kills a container. Too much CPU only throttles it."),
  q(24, "Kubernetes", "A new version fails its image pull during a rolling update. Why do users notice nothing?", ["Old pods stay until new ones are ready", "Kubernetes repairs the image", "Traffic waits in a queue", "The Service caches the pages"], "With the default settings, Kubernetes removes old pods only as new ones become available."),
  q(25, "Kubernetes", "Which object fits a database whose copies each need their own disk and a fixed name?", ["StatefulSet", "Deployment", "DaemonSet", "CronJob"], "A StatefulSet gives each copy a stable name and its own storage."),
  q(26, "CI/CD", "What separates continuous delivery from continuous deployment?", ["A person decides about the production release", "Delivery has no tests", "Deployment is only for containers", "Delivery needs Jenkins"], "With continuous deployment, every good build goes out without that decision."),
  q(27, "CI/CD", "Why build the package once and use it in every environment?", ["Production gets exactly what was tested", "It is required by Git", "It makes tests unnecessary", "It hides the version"], "A second build can contain something different."),
  q(28, "CI/CD", "In a Jenkinsfile, where do you publish the test report so that it also appears after a failure?", ["In post { always { ... } }", "In the last line of steps", "In the environment block", "In the agent block"], "A failed step ends the stage, so later steps do not run."),
  q(29, "CI/CD", "What is the strongest way to pin a third-party GitHub Action?", ["By its full commit SHA", "By its major version tag", "By the main branch", "By its name only"], "Tags and branches can be moved to different code. A commit id cannot."),
  q(30, "Terraform", "You renamed a resource in the code, and the plan wants to destroy and create it. What do you add?", ["A moved block", "A second provider", "A larger timeout", "A new workspace"], "The moved block tells Terraform that it is the same object with a new address."),
  q(31, "Terraform", "terraform plan -detailed-exitcode returns 2. What does it mean?", ["There are changes to apply", "The syntax is wrong", "Nothing has changed", "The state is locked"], "0 means no change and 1 means an error. That makes drift checks easy."),
  q(32, "Terraform", "Why should the state file not be in Git?", ["It can hold secrets, and there is no locking", "Git cannot store JSON", "It is too small", "Terraform deletes it"], "Use a remote backend with locking and limited access."),
  q(33, "Terraform", "A colleague's apply is still running and holds the state lock. What do you do?", ["Wait, or ask the colleague", "Run force-unlock at once", "Delete the state file", "Copy the state and apply from there"], "force-unlock is for your own lock after a crashed run."),
  q(34, "GitOps", "Argo CD shows 'Synced' and 'Degraded'. What is true?", ["The cluster matches Git, but the app is not healthy", "Git and the cluster differ", "Argo CD lost its connection", "The app is paused"], "Sync compares with Git. Health looks at the running app."),
  q(35, "GitOps", "Why must a blue-green release think about the database?", ["Both versions use the same one, so its schema must fit both", "Databases cannot run in two colours", "Green has no network", "The switch deletes old tables"], "Otherwise you cannot switch back to the old version."),
  q(36, "Monitoring", "Which PromQL function turns a request counter into requests per second?", ["rate()", "avg_over_time()", "count()", "absent()"], "rate() gives the average per second and handles counter resets."),
  q(37, "Monitoring", "How many minutes of full downtime does a 99.9% SLO allow in 30 days?", ["About 43", "About 4", "About 430", "About 14"], "30 days are 43,200 minutes, and 0.1% of that is 43.2."),
  q(38, "Monitoring", "What does 'for: 10m' do in a Prometheus alert rule?", ["The condition must hold for 10 minutes before it fires", "The alert is sent for 10 minutes", "The query looks back 10 minutes", "The alert repeats after 10 minutes"], "During that time the alert is pending."),
  q(39, "Monitoring", "Which alert is the best reason to wake somebody at night?", ["5% of user requests have failed for 10 minutes", "CPU is at 85% on one server", "A build took two minutes longer", "A certificate ends in 60 days"], "Page for user pain. The others can wait until morning."),
  q(40, "Monitoring", "What is the purpose of a blameless postmortem?", ["To learn how the system allowed the failure", "To find the person who is guilty", "To replace the monitoring", "To close the ticket faster"], "People report more openly, and the actions improve the system."),
];

export const prepDevopsMock: PracticeSet = {
  slug: "prep-devops-mock",
  title: "DevOps Interview Mock Test (Prep Workbook)",
  academy: "devops",
  technology: "kubernetes",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-20",
  sources: [
    { label: "Kubernetes: liveness, readiness and startup probes", url: "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" },
    { label: "Kubernetes: resource management for Pods", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" },
    { label: "Docker: build secrets", url: "https://docs.docker.com/build/building/secrets/" },
    { label: "Terraform: plan command", url: "https://developer.hashicorp.com/terraform/cli/commands/plan" },
    { label: "Jenkins: Pipeline syntax", url: "https://www.jenkins.io/doc/book/pipeline/syntax/" },
    { label: "GitHub Docs: security hardening for Actions", url: "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions" },
    { label: "Prometheus: query functions", url: "https://prometheus.io/docs/prometheus/latest/querying/functions/" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-devops-mock"),
};
