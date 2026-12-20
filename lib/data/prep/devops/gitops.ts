// DevOps workbook: "GitOps and deployment strategies". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa, reviewed, reviewedTask } from "./sources";

export const gitopsTasks: PrepSection = {
  slug: "gitops",
  title: "GitOps and deployment strategies",
  intro: "Argo CD, blue-green and canary. Two strategies run on a plain local cluster, so you can see the traffic move without extra tools. Step by step: [Argo CD labs](/academies/devops/argocd/labs).",
  countLabel: "3 tasks, 5 questions",
  items: [
    reviewedTask("o01", {
      level: "Intermediate",
      title: "Describe an app for Argo CD",
      tags: ["argocd","application"],
      sources: [S.acdAuto, S.acdSetup, S.acdWaves],
      volatile: true,
      why: "The pipeline never needs access to the cluster. It only changes Git, and the cluster pulls the change.",
      mistake: ["Fixing production with `kubectl edit`.", "With `selfHeal`, your fix disappears again. Change Git, even during an incident."],
      v: reviewed("a cluster with Argo CD", "Parsed on every build. Checked against the Argo CD declarative setup, automated sync and sync waves pages."),
      task: "Let Argo CD deploy the folder `claims/production` from Git. It must remove what is deleted in Git and undo manual changes. A database migration must run before the new version starts.",
      solution: [{ label: "application.yaml", lang: "yaml", code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: claims-production
  namespace: argocd
spec:
  project: claims
  source:
    repoURL: https://git.example.com/deploy.git
    targetRevision: main
    path: claims/production
  destination:
    server: https://kubernetes.default.svc
    namespace: claims
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true` }, { label: "claims/production/migrate.yaml", lang: "yaml", code: `apiVersion: batch/v1
kind: Job
metadata:
  name: migrate
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 1
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: registry.example.com/claims-api:1.4.0
          command: ["./migrate", "up"]` }],
      expected: "A merge to `main` reaches the cluster within about 3 minutes, or at once with a webhook. The migration runs first. If it fails, the new version is not deployed.",
      after: [{ md: "Both `prune` and `selfHeal` are **off** by default. Without them, Argo CD reports a difference but does not fix it." }],
    }),
    onceTask("o02", {
      level: "Advanced",
      title: "Blue-green with a plain Service",
      tags: ["blue-green","service"],
      sources: [S.k8sSvc, S.roBlueGreen],
      why: "Switching back takes seconds, because blue is still running. The price is double capacity during the release.",
      mistake: ["Forgetting the database.", "Both colours use the same one. The new schema must work with the old version, or you cannot switch back."],
      task: "Run version 1 (blue) and version 2 (green) side by side. Switch all traffic at once, then switch back.",
      code: `kubectl create namespace o02
for v in blue green; do
  kubectl -n o02 create configmap "$v" --from-literal=index.html="version: $v"
  kubectl -n o02 apply -f - <<YAML
apiVersion: apps/v1
kind: Deployment
metadata: { name: web-$v }
spec:
  replicas: 2
  selector: { matchLabels: { app: web, color: $v } }
  template:
    metadata: { labels: { app: web, color: $v } }
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          readinessProbe: { httpGet: { path: /, port: 80 } }
          volumeMounts: [{ name: page, mountPath: /usr/share/nginx/html }]
      volumes: [{ name: page, configMap: { name: $v } }]
YAML
done
kubectl -n o02 rollout status deployment/web-blue --timeout=120s | tail -1
kubectl -n o02 rollout status deployment/web-green --timeout=120s | tail -1
kubectl -n o02 create service clusterip web --tcp=80:80
kubectl -n o02 run client --image=busybox:1.37 -- sleep 600
kubectl -n o02 wait --for=condition=Ready pod/client --timeout=60s > /dev/null
for v in blue green blue; do
  kubectl -n o02 set selector service/web "app=web,color=$v" > /dev/null; sleep 4
  echo "switched to $v -> $(kubectl -n o02 exec client -- wget -qO- -T 5 http://web)"
done
kubectl delete namespace o02 --wait=false`,
      after: [{ md: "Argo Rollouts does the same with an `activeService` and an optional `previewService`. It switches by itself unless you set `autoPromotionEnabled: false`." }],
    }),
    onceTask("o03", {
      level: "Advanced",
      title: "A canary with one copy in ten",
      tags: ["canary","replicas"],
      sources: [S.roCanary],
      why: "A canary limits the damage: if the new version is bad, one user in ten sees it, not everyone.",
      mistake: [`Starting a canary without deciding what "bad" means.`, "Agree on numbers first, such as error rate and response time, and compare canary with stable."],
      task: "Send about 10% of the traffic to a new version by using only replica counts. Measure the split with 200 requests.",
      code: `kubectl create namespace o03
for v in stable canary; do
  kubectl -n o03 create configmap "$v" --from-literal=index.html="$v"
  kubectl -n o03 apply -f - <<YAML
apiVersion: apps/v1
kind: Deployment
metadata: { name: web-$v }
spec:
  replicas: $([ "$v" = stable ] && echo 9 || echo 1)
  selector: { matchLabels: { app: web, track: $v } }
  template:
    metadata: { labels: { app: web, track: $v } }
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          readinessProbe: { httpGet: { path: /, port: 80 } }
          volumeMounts: [{ name: page, mountPath: /usr/share/nginx/html }]
      volumes: [{ name: page, configMap: { name: $v } }]
YAML
done
kubectl -n o03 rollout status deployment/web-stable --timeout=180s | tail -1
kubectl -n o03 rollout status deployment/web-canary --timeout=120s | tail -1
kubectl -n o03 create service clusterip web --tcp=80:80       # selects app=web: both tracks
kubectl -n o03 run client --image=busybox:1.37 -- sleep 600
kubectl -n o03 wait --for=condition=Ready pod/client --timeout=60s > /dev/null; sleep 3
kubectl -n o03 exec client -- sh -c 'for i in $(seq 200); do wget -qO- -T 5 http://web; echo; done' | grep -v '^$' | sort | uniq -c
kubectl delete namespace o03 --wait=false`,
      after: [{ md: "The split is close to 10%, not exact. For exact steps such as 5%, 25% and 50% with automatic checks, use Argo Rollouts (`setWeight`, `pause`) or a gateway that splits by weight." }],
    }),
    qa("o04", {
      level: "Basic",
      title: "What is GitOps, in one minute?",
      tags: ["gitops","fundamentals"],
      answer: `Git holds the wanted state of the system. A tool **inside** the cluster compares it with the real state and makes them equal.

Three results to name: every change is a reviewed pull request; a rollback is a \`git revert\`; and the pipeline needs no password for the cluster. The limit to name: Git must never hold plain secrets, and urgent fixes also have to go through Git.`,
    }),
    qa("o05", {
      level: "Intermediate",
      title: `Argo CD shows "Synced" but "Degraded". What does that mean?`,
      tags: ["argocd","health"],
      sources: [S.acdHealth],
      volatile: true,
      v: checked("Read against the Argo CD health page."),
      answer: `They answer two different questions. **Synced**: the cluster matches Git. **Degraded**: the app itself is not working, for example because pods crash.

So the deployment worked, and the version is bad. Open the pod's events and logs. The fix is a new commit or a revert, not another sync. The opposite, "OutOfSync" but "Healthy", often means that somebody changed something by hand.`,
    }),
    qa("o06", {
      level: "Intermediate",
      title: "Where do secrets go in GitOps?",
      tags: ["secrets","gitops"],
      sources: [S.acdSecrets],
      volatile: true,
      v: checked("Read against the Argo CD secret management page."),
      answer: `Not in Git as plain text, and not as base64 either. The Argo CD docs recommend tools that create the secret **in the destination cluster**:

- **External Secrets Operator**: Git holds a reference, and the operator reads the value from a vault.
- **Sealed Secrets**: Git holds an encrypted value that only the cluster can open.
- **Secrets Store CSI driver**: the value is mounted from the vault into the pod.

Choose the first when the company already has a vault. Add one sentence about rotation: changing the value in the vault must also reach the running pods.`,
    }),
    qa("o07", {
      level: "Intermediate",
      title: "Rolling, blue-green or canary: how do you choose?",
      tags: ["strategy"],
      answer: `Ask three questions: how expensive is a mistake, how much spare capacity is there, and can you measure quality?

- **Rolling**: the default. No extra cost, but both versions run together for a while.
- **Blue-green**: one fast switch and a fast way back. It needs double capacity.
- **Canary**: the smallest risk for users. It needs enough traffic and good monitoring.

Many teams add **feature flags**: the code is deployed but switched off. Then a release is a setting, not a deployment.`,
    }),
    qa("o08", {
      level: "Scenario",
      title: "How do you order resources in one sync?",
      tags: ["argocd","sync waves"],
      sources: [S.acdWaves],
      volatile: true,
      v: checked("Read against the Argo CD sync phases and waves page."),
      answer: `Use the annotation \`argocd.argoproj.io/sync-wave\` with a whole number. Lower numbers go first, the default is 0, and negative numbers are allowed.

A common order: namespace and settings in wave -1, the database in wave 0, the app in wave 1. Argo CD waits until a wave is healthy before it starts the next one. So if wave 0 never becomes healthy, the app never starts. Hooks are for **actions**: \`PreSync\` for a migration, \`PostSync\` for a smoke test, \`SyncFail\` for a message to the team.`,
    }),
  ],
};
