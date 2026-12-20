// DevOps workbook: "Kubernetes". Outputs come from the stored runs (sources.ts).
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa } from "./sources";

export const kubernetesTasks: PrepSection = {
  slug: "kubernetes",
  title: "Kubernetes",
  intro: "Fourteen tasks and six questions on a local cluster. Create one with [kind](https://kind.sigs.k8s.io/docs/user/quick-start/): `kind create cluster`. Each task works in its own namespace and removes it at the end. Pod names and times will differ on your machine. Step by step: [Kubernetes labs](/academies/devops/kubernetes/labs).",
  countLabel: "14 tasks, 6 questions",
  items: [
    onceTask("k01", {
      level: "Basic",
      title: "Deploy an app and watch it heal itself",
      tags: ["deployment","replicaset"],
      sources: [S.k8sDeploy],
      why: "The Deployment looks after a ReplicaSet, and the ReplicaSet keeps the right number of pods. Draw those three boxes when they ask.",
      mistake: ["Creating bare pods for an app.", "Nobody replaces a bare pod when its node dies. Use a Deployment (or a StatefulSet, DaemonSet or Job)."],
      task: "Create a Deployment with two copies of Nginx. Delete one pod and show that the number goes back to two.",
      code: `kubectl create namespace k01
kubectl -n k01 create deployment web --image=nginx:1.29-alpine --replicas=2
kubectl -n k01 rollout status deployment/web --timeout=120s | tail -1
pod=$(kubectl -n k01 get pods -l app=web -o name | head -1)
kubectl -n k01 delete "$pod" --wait=true > /dev/null
kubectl -n k01 rollout status deployment/web --timeout=60s | tail -1
kubectl -n k01 get deployment,replicaset
kubectl delete namespace k01 --wait=false`,
    }),
    onceTask("k02", {
      level: "Basic",
      title: "Reach pods through a Service",
      tags: ["service","dns"],
      sources: [S.k8sSvc],
      why: "Pods come and go and change address. The Service gives one name that stays. Inside the same namespace, `http://web` is enough.",
      mistake: ["Calling a pod by its IP address.", "It changes at every restart. Always use the Service name."],
      task: "Put a Service in front of the pods. Call it by name from another pod, and show the addresses behind it.",
      code: `kubectl create namespace k02
kubectl -n k02 create deployment web --image=nginx:1.29-alpine --replicas=2
kubectl -n k02 expose deployment web --port=80
kubectl -n k02 rollout status deployment/web --timeout=120s | tail -1
kubectl -n k02 get endpointslices -o jsonpath='{range .items[*].endpoints[*]}{"ready address: "}{.addresses[0]}{"\\n"}{end}'
kubectl -n k02 run test --image=busybox:1.37 --restart=Never -q -i --rm -- wget -qO- -T 5 http://web.k02.svc.cluster.local | grep -o '<title>.*</title>'
kubectl delete namespace k02 --wait=false`,
    }),
    onceTask("k03", {
      level: "Intermediate",
      title: "The Service has no endpoints",
      tags: ["service","labels","debugging"],
      sources: [S.k8sSvc],
      why: "A Service finds pods only by label. No matching, ready pod means no address, and the caller gets an error.",
      mistake: [`Restarting the pods because "the Service is broken".`, "Compare the selector with the labels first. It takes ten seconds."],
      task: "The pods are healthy, but the Service does not answer. Find the mistake and fix it.",
      code: `kubectl create namespace k03
kubectl -n k03 create deployment web --image=nginx:1.29-alpine
kubectl -n k03 rollout status deployment/web --timeout=120s | tail -1
kubectl -n k03 create service clusterip web --tcp=80:80
kubectl -n k03 set selector service/web app=website          # the mistake
sleep 2
echo "selector: $(kubectl -n k03 get service web -o jsonpath='{.spec.selector}')"
echo "labels:   $(kubectl -n k03 get pods -o jsonpath='{.items[0].metadata.labels.app}')"
echo "addresses: [$(kubectl -n k03 get endpointslices -o jsonpath='{.items[*].endpoints[*].addresses[0]}')]"
kubectl -n k03 set selector service/web app=web
sleep 2
echo "fixed:     $(kubectl -n k03 get endpointslices -o jsonpath='{.items[*].endpoints[*].addresses[0]}' | wc -w | tr -d ' ') address"
kubectl delete namespace k03 --wait=false`,
    }),
    onceTask("k04", {
      level: "Intermediate",
      title: "Readiness and liveness are not the same",
      tags: ["probes"],
      sources: [S.k8sProbes, S.k8sPod],
      why: "This is one of the most asked Kubernetes questions, and the restart count in the output proves the answer.",
      mistake: ["Checking the database in the liveness probe.", "When the database is slow, every pod restarts at once and the outage gets worse. Put that check in readiness, if anywhere."],
      task: "Run an app whose readiness check fails at first. Show that it is running but gets no traffic. Then make it ready.",
      code: `kubectl create namespace k04
kubectl -n k04 apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata:
  name: web
  labels: { app: web }
spec:
  containers:
    - name: web
      image: nginx:1.29-alpine
      readinessProbe:
        exec: { command: ["test", "-f", "/tmp/ready"] }
        periodSeconds: 2
      livenessProbe:
        httpGet: { path: /, port: 80 }
        periodSeconds: 5
YAML
kubectl -n k04 expose pod web --port=80
kubectl -n k04 wait --for=jsonpath='{.status.phase}'=Running pod/web --timeout=90s
ready() { kubectl -n k04 get endpointslices -o jsonpath='{.items[*].endpoints[*].conditions.ready}'; }
echo "1. $(kubectl -n k04 get pod web --no-headers | awk '{print $2, $3, "restarts=" $4}'), ready for traffic: $(ready)"
kubectl -n k04 exec web -- touch /tmp/ready
kubectl -n k04 wait --for=condition=Ready pod/web --timeout=30s
echo "2. $(kubectl -n k04 get pod web --no-headers | awk '{print $2, $3, "restarts=" $4}'), ready for traffic: $(ready)"
kubectl delete namespace k04 --wait=false`,
      after: [{ md: "**Readiness** fails: no traffic, no restart. **Liveness** fails: the container is restarted. A **startup** probe holds the other two back until a slow app has started." }],
    }),
    onceTask("k05", {
      level: "Intermediate",
      title: "Settings from a ConfigMap and a Secret",
      tags: ["configmap","secret"],
      sources: [S.k8sSecret],
      why: "Base64 only changes how the text looks. Protect Secrets with RBAC, turn on encryption at rest for etcd, and keep the real values in a vault.",
      mistake: ["Changing a ConfigMap and waiting for the app to notice.", "Environment values are read once, at start. Run `kubectl rollout restart deployment/<name>`."],
      task: "Give a pod one value from a ConfigMap and one from a Secret. Then show why a Secret is not encryption.",
      code: `kubectl create namespace k05
kubectl -n k05 create configmap app --from-literal=LOG_LEVEL=info
kubectl -n k05 create secret generic db --from-literal=DB_PASSWORD=practice-only
kubectl -n k05 apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: show }
spec:
  restartPolicy: Never
  containers:
    - name: show
      image: busybox:1.37
      command: ["sh", "-c", "echo level=$LOG_LEVEL password-length=\${#DB_PASSWORD}"]
      envFrom:
        - configMapRef: { name: app }
        - secretRef: { name: db }
YAML
kubectl -n k05 wait --for=jsonpath='{.status.phase}'=Succeeded pod/show --timeout=90s
kubectl -n k05 logs show
echo "anyone with read access: $(kubectl -n k05 get secret db -o jsonpath='{.data.DB_PASSWORD}' | base64 -d)"
kubectl delete namespace k05 --wait=false`,
    }),
    onceTask("k06", {
      level: "Intermediate",
      title: "CrashLoopBackOff: find the reason",
      tags: ["crashloop","debugging","logs"],
      sources: [S.k8sPod],
      why: `CrashLoopBackOff is not the error. It means: "it crashed several times, so I wait longer before each new try". The wait grows from 10 seconds up to 5 minutes.`,
      mistake: ["Running `kubectl logs` without `--previous`.", "The new container may have no log lines yet. `--previous` shows the one that crashed."],
      task: "A pod keeps crashing. Show its state, read the log of the **previous** container, and find the exit code.",
      code: `kubectl create namespace k06
kubectl -n k06 run app --image=busybox:1.37 -- sh -c 'echo "starting"; echo "ERROR: cannot read /config/app.yaml"; exit 1'
for i in $(seq 1 45); do
  kubectl -n k06 get pod app --no-headers 2>/dev/null | grep -q CrashLoopBackOff && break; sleep 2
done
kubectl -n k06 get pod app --no-headers | awk '{ print $1, $2, $3 }'
kubectl -n k06 logs app --previous
echo "last exit code: $(kubectl -n k06 get pod app -o jsonpath='{.status.containerStatuses[0].lastState.terminated.exitCode}')"
kubectl delete namespace k06 --wait=false`,
    }),
    onceTask("k07", {
      level: "Basic",
      title: "ImagePullBackOff: find the reason",
      tags: ["image","debugging"],
      sources: [S.k8sImages],
      why: "The answer is always in the events: `kubectl describe pod <name>`, at the bottom.",
      mistake: ["Looking in the container log.", "There is no container yet, so there is no log. Look at the events."],
      task: "Start a pod with an image tag that does not exist. Find the message that explains it, then fix the tag.",
      code: `kubectl create namespace k07
kubectl -n k07 create deployment web --image=nginx:1.29-alpin
for i in $(seq 1 30); do
  kubectl -n k07 get pods --no-headers 2>/dev/null | grep -qE 'ErrImagePull|ImagePullBackOff' && break; sleep 2
done
kubectl -n k07 get pods --no-headers | awk '{ print $2, $3 }'
kubectl -n k07 get events --field-selector reason=Failed -o jsonpath='{.items[0].message}' | grep -o 'Failed to pull image "[^"]*"'
kubectl -n k07 set image deployment/web nginx=nginx:1.29-alpine
kubectl -n k07 rollout status deployment/web --timeout=120s | tail -1
kubectl delete namespace k07 --wait=false`,
      after: [{ md: "The usual reasons: a wrong name or tag, a private registry without `imagePullSecrets`, no network path to the registry, or a pull limit." }],
    }),
    onceTask("k08", {
      level: "Advanced",
      title: "OOMKilled: limits that are too small",
      tags: ["resources","oom"],
      sources: [S.k8sRes, S.k8sQos],
      why: "Too much memory: the container is killed. Too much CPU: it is only slowed down. The scheduler looks at **requests**; the node enforces **limits**.",
      mistake: ["Setting no requests at all.", "The scheduler then packs too many pods on one node, and yours are the first to be removed when memory runs out."],
      task: "Give a container a 32 MiB memory limit and let it use more. Show the reason and the exit code.",
      code: `kubectl create namespace k08
kubectl -n k08 apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: hungry }
spec:
  restartPolicy: Never
  containers:
    - name: hungry
      image: busybox:1.37
      command: ["sh", "-c", "tail /dev/zero"]
      resources:
        requests: { cpu: 50m, memory: 16Mi }
        limits: { memory: 32Mi }
YAML
kubectl -n k08 wait --for=jsonpath='{.status.phase}'=Failed pod/hungry --timeout=90s
kubectl -n k08 get pod hungry -o jsonpath='{.status.containerStatuses[0].state.terminated.reason}{" exit="}{.status.containerStatuses[0].state.terminated.exitCode}{"\\n"}'
echo "QoS class: $(kubectl -n k08 get pod hungry -o jsonpath='{.status.qosClass}')"
kubectl delete namespace k08 --wait=false`,
    }),
    onceTask("k09", {
      level: "Intermediate",
      title: "A bad release: roll back",
      tags: ["rollout","rollback"],
      sources: [S.k8sDeploy],
      why: "With the default settings (25% extra, 25% missing), Kubernetes adds new pods before it removes old ones. A broken image therefore does not take the site down.",
      mistake: [`Saying "rolling back fixes everything".`, "It brings back the old image. It does not undo a database change, so database changes must work with both versions."],
      task: "Release a broken image, show that the old pods still serve, and go back to the last good version.",
      code: `kubectl create namespace k09
kubectl -n k09 create deployment web --image=nginx:1.28-alpine --replicas=3
kubectl -n k09 rollout status deployment/web --timeout=180s | tail -1
kubectl -n k09 set image deployment/web nginx=nginx:0.0.0-broken
kubectl -n k09 rollout status deployment/web --timeout=20s 2>&1 | tail -1
echo "still available: $(kubectl -n k09 get deployment web -o jsonpath='{.status.availableReplicas}') of 3"
kubectl -n k09 rollout undo deployment/web
kubectl -n k09 rollout status deployment/web --timeout=60s | tail -1
kubectl -n k09 get deployment web -o jsonpath='{.spec.template.spec.containers[0].image}{"\\n"}'
kubectl delete namespace k09 --wait=false`,
      after: [{ md: "Choose an older version with `kubectl rollout history` and `rollout undo --to-revision=2`. By default, Kubernetes keeps the last 10." }],
    }),
    onceTask("k10", {
      level: "Advanced",
      title: "The pod stays Pending",
      tags: ["scheduling","debugging"],
      sources: [S.k8sRes],
      why: `Pending means "no node fits". Other reasons: a taint without a toleration, a node selector that matches nothing, or a volume that cannot be attached.`,
      mistake: ["Adding nodes at once.", "First check whether the request is right. Many requests are copied from another app and far too big."],
      task: "Ask for more CPU than any node has. Find the scheduler's message and fix the request.",
      code: `kubectl create namespace k10
kubectl -n k10 create deployment big --image=nginx:1.29-alpine
kubectl -n k10 set resources deployment/big --requests=cpu=500
sleep 5
kubectl -n k10 get pods --no-headers | awk '{ print $2, $3 }' | sort
kubectl -n k10 get events --field-selector reason=FailedScheduling -o jsonpath='{.items[0].message}' | cut -d. -f1
kubectl -n k10 set resources deployment/big --requests=cpu=50m
kubectl -n k10 rollout status deployment/big --timeout=90s | tail -1
kubectl delete namespace k10 --wait=false`,
      after: [{ md: "`500` means 500 whole CPUs; `500m` means half a CPU. One missing letter is a very real mistake." }],
    }),
    onceTask("k11", {
      level: "Intermediate",
      title: "Run a job now and every night",
      tags: ["job","cronjob"],
      sources: [S.k8sCron],
      why: "`--from=cronjob/...` tests tonight's job today. Without `Forbid`, a slow job can overlap with the next one.",
      mistake: ["Forgetting the time zone.", "Without `spec.timeZone`, the schedule follows the clock of the control plane, which is often UTC. Set it, for example `Asia/Kolkata`."],
      task: "Run a one-time Job, then create a CronJob for 02:30 each night that never runs twice at the same time. Start it by hand once to test it.",
      code: `kubectl create namespace k11
kubectl -n k11 create job report --image=busybox:1.37 -- sh -c 'echo "report finished"'
kubectl -n k11 wait --for=condition=complete job/report --timeout=90s
kubectl -n k11 logs job/report
kubectl -n k11 create cronjob nightly --image=busybox:1.37 --schedule='30 2 * * *' -- sh -c 'echo "nightly cleanup finished"'
kubectl -n k11 patch cronjob nightly -p '{"spec":{"concurrencyPolicy":"Forbid"}}'
kubectl -n k11 create job test-run --from=cronjob/nightly
kubectl -n k11 wait --for=condition=complete job/test-run --timeout=90s
kubectl -n k11 logs job/test-run
kubectl delete namespace k11 --wait=false`,
    }),
    onceTask("k12", {
      level: "Intermediate",
      title: "Keep data when the pod goes away",
      tags: ["pvc","storage"],
      why: "The claim (PVC) is the request, the volume (PV) is the real storage, and the storage class creates it on demand.",
      mistake: ["Running a database as a Deployment with several replicas on one claim.", "Use a StatefulSet, so each copy gets its own volume and a fixed name. Or use a managed database."],
      task: "Ask for 100 MiB of storage, write a file, delete the pod, and read the file from a new pod.",
      code: `kubectl create namespace k12
kubectl -n k12 apply -f - <<'YAML'
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 100Mi } }
YAML
run() {
  kubectl -n k12 run "$1" --image=busybox:1.37 --restart=Never --overrides='{"spec":{"volumes":[{"name":"d","persistentVolumeClaim":{"claimName":"data"}}],"containers":[{"name":"c","image":"busybox:1.37","command":["sh","-c","'"$2"'"],"volumeMounts":[{"name":"d","mountPath":"/data"}]}]}}' > /dev/null
  kubectl -n k12 wait --for=jsonpath='{.status.phase}'=Succeeded "pod/$1" --timeout=120s > /dev/null
  kubectl -n k12 logs "$1"
}
run writer 'echo claim-42 > /data/file.txt; echo written'
kubectl -n k12 delete pod writer > /dev/null
run reader 'cat /data/file.txt'
kubectl -n k12 get pvc data --no-headers | awk '{ print $1, $2, $4, $5 }'
kubectl delete namespace k12 --wait=false`,
    }),
    onceTask("k13", {
      level: "Advanced",
      title: "Give a service account the smallest rights",
      tags: ["rbac","security"],
      why: "A Role says what is allowed in one namespace; a RoleBinding says who gets it. `auth can-i` gives proof instead of hope.",
      mistake: ["Giving a pipeline `cluster-admin` because it is easy.", "Anyone who can change the pipeline then owns the whole cluster. Start from zero and add what it needs."],
      task: "Create an account that may only read pods in one namespace. Prove what it can and cannot do.",
      code: `kubectl create namespace k13
kubectl -n k13 create serviceaccount viewer
kubectl -n k13 create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n k13 create rolebinding viewer-reads --role=pod-reader --serviceaccount=k13:viewer
can() { printf '%-28s %s\\n' "$1\${2:+ in $2}" "$(kubectl auth can-i $1 --as=system:serviceaccount:k13:viewer -n "\${2:-k13}" 2>/dev/null)"; }
can "list pods"
can "delete pods"
can "get secrets"
can "list pods" default
kubectl delete namespace k13 --wait=false`,
    }),
    onceTask("k14", {
      level: "Basic",
      title: "Ask the cluster instead of searching the web",
      tags: ["kubectl","explain"],
      why: "`explain` and a server-side dry run are faster than a search, and they match the version of **your** cluster.",
      mistake: ["Copying YAML from an old article.", "The API version or field may be gone. Run the dry run in your pipeline too."],
      task: "Use `kubectl` to find the meaning of a field, print only the values you need, and check a file without applying it.",
      code: `kubectl explain deployment.spec.strategy.rollingUpdate.maxSurge | sed -n '/^FIELD/p'
kubectl get nodes -o custom-columns='NAME:.metadata.name,OS:.status.nodeInfo.osImage'
cat > bad.yaml <<'YAML'
apiVersion: v1
kind: Service
metadata: { name: web }
spec:
  selectors: { app: web }
  ports: [{ port: 80 }]
YAML
kubectl apply --dry-run=server -f bad.yaml 2>&1 | grep -o 'unknown field.*'`,
    }),
    qa("k15", {
      level: "Intermediate",
      title: "Explain what happens after kubectl apply",
      tags: ["architecture"],
      sources: [S.k8sDeploy],
      v: checked("Read against the Deployment page; the control-plane flow is standard teaching content."),
      answer: `1. The **API server** checks who you are, what you may do, and whether the object is valid. It stores it in **etcd**.
2. The Deployment **controller** sees the new object and creates a ReplicaSet, which creates pods.
3. The **scheduler** picks a node for each pod, using requests, taints and other rules.
4. The **kubelet** on that node tells the container runtime to pull the image and start it.
5. When the readiness probe passes, the pod's address joins the Service.

Each part only watches the API server and does its own piece. That is the "desired state" idea in one picture.`,
    }),
    qa("k16", {
      level: "Basic",
      title: "ClusterIP, NodePort, LoadBalancer: when do you use each?",
      tags: ["service"],
      sources: [S.k8sSvc],
      v: checked("Read against the Service page."),
      answer: `- **ClusterIP** (the default): only inside the cluster. Most services need only this.
- **NodePort**: a fixed high port on every node. Good for tests and simple setups.
- **LoadBalancer**: asks the cloud provider for an outside address. On a local cluster it stays "pending" unless you add a load balancer.

For many web apps, use one entry point (Ingress or Gateway) in front of ClusterIP services.`,
    }),
    qa("k17", {
      level: "Intermediate",
      title: "Ingress or Gateway API?",
      tags: ["ingress","gateway"],
      sources: [S.k8sIngress],
      volatile: true,
      v: checked("Read against the Ingress page, which recommends Gateway."),
      answer: `Both bring outside HTTP traffic to your services by host name and path, and both need a **controller** in the cluster. An Ingress object alone does nothing.

Ingress is stable, but its API is frozen: no new features. The Kubernetes project recommends **Gateway** for new work. It separates the platform team's part (the gateway) from the app team's part (the routes). In an interview, say that you can read both, because many clusters still run Ingress.`,
    }),
    qa("k18", {
      level: "Intermediate",
      title: "Does HPA work without extra parts?",
      tags: ["autoscaling"],
      sources: [S.k8sHpa],
      volatile: true,
      v: checked("Read against the Horizontal Pod Autoscaling page."),
      answer: `No. For CPU and memory it needs the **Metrics Server** (or another metrics source), and the containers need **requests**, because the target is a percentage of the request.

If \`kubectl get hpa\` shows \`<unknown>\`, check those two things first. The autoscaler adds pods, not nodes; for nodes you need a cluster autoscaler. It is also not quick: a sudden wave still needs spare copies.`,
    }),
    qa("k19", {
      level: "Intermediate",
      title: "Deployment, StatefulSet or DaemonSet?",
      tags: ["workloads"],
      answer: `- **Deployment**: copies that are all the same, such as web and API services.
- **StatefulSet**: each copy has a fixed name, its own storage, and a fixed order, such as databases and queues.
- **DaemonSet**: one copy on every node, such as log collectors and monitoring agents.

Add **Job** and **CronJob** for work that ends. A good follow-up from your side: "Can the app lose its disk?" If not, it needs a StatefulSet or a service outside the cluster.`,
    }),
    qa("k20", {
      level: "Advanced",
      title: "How do you update the cluster without downtime?",
      tags: ["upgrade","maintenance"],
      sources: [S.k8sReleases],
      volatile: true,
      v: checked("The supported versions were read on the Kubernetes releases page; the steps are general practice."),
      answer: `1. Read the release notes and look for removed APIs in your manifests.
2. Test on a non-production cluster.
3. Upgrade the control plane one minor version at a time, then the nodes.
4. For each node: \`kubectl drain\`, upgrade, \`kubectl uncordon\`.
5. Protect apps with at least two copies, readiness probes and a **PodDisruptionBudget**, so a drain never removes every copy.

On 20 December 2026 the supported versions are 1.38, 1.37 and 1.36. Three versions get fixes at a time, so plan upgrades as regular work, not as a rescue.`,
    }),
  ],
};
