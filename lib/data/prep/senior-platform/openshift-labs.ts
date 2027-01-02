// Senior platform workbook: OpenShift / Kubernetes break-and-fix labs on the
// free Red Hat Developer Sandbox. The Sandbox is a shared, multi-tenant
// cluster: every lab stays inside the user's own project and needs no
// cluster-admin. Reviewed against the OpenShift 4.18 and Kubernetes docs,
// not executed here; outputs are labelled "Example output".
import type { PrepSection } from "../types";
import { L, S, checked, labTask, note } from "./sources";

const T = ["openshift", "lab"];
// Pinned tag, present in registry.access.redhat.com's tag list for
// ubi9/httpd-24 on 2027-01-02. It runs as a non-root user and listens on 8080.
const IMG = "registry.access.redhat.com/ubi9/httpd-24:1-1769458844";
const say = (text: string) => [{ md: `**What to say in the interview.** ${text}` }];

const deploy = (name: string, extra = "", container = "") => `oc apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
  labels: { lab: ${name} }
spec:
  replicas: 1
  selector: { matchLabels: { app: ${name} } }
  template:
    metadata: { labels: { app: ${name}, lab: ${name} } }
    spec:${extra}
      containers:
      - name: web
        image: ${IMG}
        ports: [{ containerPort: 8080 }]${container}
EOF`;

export const openshiftLabs: PrepSection = {
  slug: "openshift-labs",
  title: "OpenShift break-and-fix labs",
  intro: `Senior OpenShift rounds are practical: "this pod will not start, talk me through it". These labs run on the free Red Hat Developer Sandbox, a shared OpenShift cluster, so every lab stays inside your own project and needs no admin rights. Each lab breaks one thing on purpose, shows what you would see, and fixes it. They were reviewed against the OpenShift 4.18 and Kubernetes docs and not run here: outputs are marked "Example output" and yours will differ in names and times. Set up the Sandbox first (ol01). Object basics are in the ${L("/prep/k8s-openshift", "Kubernetes & OpenShift workbook")}.`,
  items: [
    note("ol01", { level: "Basic", title: "Set up the free Developer Sandbox (no credit card)", tags: [...T, "setup", "sandbox"], volatile: true,
      body: [
        { md: "**What it is.** The Red Hat Developer Sandbox is a free trial on a shared, multi-tenant OpenShift cluster. Red Hat's FAQ says: it is free, no credit card is required, you need a Red Hat account, and you validate a phone number. Your Sandbox is active for 30 days; you can export your work before one trial ends and import it when you start the next 30-day trial. Pods are deleted automatically after running for 12 hours in a row." },
        { md: "**Steps.**\n\n1. Open the Developer Sandbox page and choose **Start your sandbox for free**.\n2. Log in with your Red Hat account, or create one.\n3. Validate your phone number when asked.\n4. **Launch** the OpenShift console from the Sandbox page.\n5. Get the `oc` client: in the console, open the **?** (help) menu, then **Command Line Tools**, and download `oc` for your system.\n6. In the console, open your user name (top right), **Copy login command**, **Display Token**, and run the `oc login --token=… --server=…` line it shows in a terminal.\n7. Check: `oc whoami`, `oc project` (the project the Sandbox made for you) and `oc version`.\n\nMenu names can move between console versions; the docs for the `oc` CLI describe the same login flow." },
        { code: { label: "First commands after logging in", lang: "bash", code: "oc whoami\noc project                # the project you will use for every lab\noc version\noc get quota,limitrange   # the limits the Sandbox already set for you\n\n# Before a trial ends: keep your manifests (never export Secrets in plain text)\noc get deploy,svc,route,configmap -o yaml > my-labs-backup.yaml" } },
        { md: "**Lab rules.** Stay in your own project. Cluster-wide changes (nodes, SCCs, operators) are refused on a shared cluster, and that is by design, not a fault. The login token is a password: never paste it into chat, Git or a screenshot. Clean up after each lab with `oc delete all -l lab=<name>`." },
      ],
      sources: [S.sandbox, S.sandboxFaq, S.ocpCli], v: checked("Read against the Developer Sandbox page and FAQ, and the OpenShift 4.18 CLI docs, on 2027-01-02.") }),
    labTask("ol02", { level: "Intermediate", title: "ImagePullBackOff: a wrong image tag", tags: [...T, "images"],
      task: "Deploy an image with a tag that does not exist, find the reason from events, and fix it.",
      code: `${deploy("pull-lab").replace(IMG, IMG.replace("1-1769458844", "1-does-not-exist"))}
oc get pods -l app=pull-lab
oc describe pod -l app=pull-lab | sed -n '/Events:/,$p'

# Fix: point at a tag that exists, then watch the rollout
oc set image deploy/pull-lab web=${IMG}
oc rollout status deploy/pull-lab`,
      expected: "Example output:\n\n```\nNAME                        READY   STATUS             RESTARTS   AGE\npull-lab-6d9f7c9b8-x2k4q    0/1     ImagePullBackOff   0          40s\n…\nWarning  Failed   kubelet  Failed to pull image \"…:1-does-not-exist\": … manifest unknown\n```\n\nAfter the fix: `deployment \"pull-lab\" successfully rolled out`.",
      docs: `the OpenShift 4.18 images docs and the Kubernetes "debug pods" page`,
      after: say("\"ImagePullBackOff means the kubelet could not get the image: wrong name or tag, a private registry without a pull secret, or the registry unreachable. The event message tells which: 'manifest unknown' is a bad tag, 'unauthorized' is a missing pull secret.\""),
      sources: [S.ocpImages, S.k8sDebugPods, S.k8sPullSecret] }),
    labTask("ol03", { level: "Intermediate", title: "A readiness probe on the wrong port", tags: [...T, "probes"],
      task: "Add a readiness probe that checks the wrong port. The pod runs but never becomes Ready, so the Service sends it no traffic. Find it and fix it.",
      code: `${deploy("probe-lab", "", `
        readinessProbe:
          httpGet: { path: /, port: 9090 }
          periodSeconds: 5`)}
oc get pods -l app=probe-lab          # Running, but 0/1 READY
oc describe pod -l app=probe-lab | grep -A3 Readiness
oc get events --field-selector reason=Unhealthy | tail -3

# Fix: probe the port the app listens on
oc patch deploy/probe-lab --type=json -p '[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/port","value":8080}]'
oc rollout status deploy/probe-lab`,
      expected: "Example output:\n\n```\nNAME                         READY   STATUS    RESTARTS   AGE\nprobe-lab-7c6b9d5f4-9tq2m    0/1     Running   0          1m\n…\nWarning  Unhealthy  Readiness probe failed: Get \"http://10.x.x.x:9090/\": connection refused\n```",
      docs: "the OpenShift 4.18 application health docs and the Kubernetes probes page",
      after: say("\"Running but not Ready is a readiness problem, not a crash: the pod gets no Service traffic. A failing liveness probe is worse: it restarts the container. I check the probe's port and path first, then whether the app is slow to start and needs a startup probe.\""),
      sources: [S.ocpHealth, S.k8sProbes] }),
    labTask("ol04", { level: "Intermediate", title: "Exceeded quota: scaling past the project's limit", tags: [...T, "quota"],
      task: "Your Sandbox project has a quota set by Red Hat. Give a deployment large requests and scale it up until new pods are refused. Read the quota, then fix the request.",
      code: `oc describe quota                     # note the requests.memory hard limit
${deploy("quota-lab", "", `
        resources:
          requests: { memory: 1Gi, cpu: 100m }
          limits: { memory: 1Gi }`)}
oc scale deploy/quota-lab --replicas=10
oc get rs -l app=quota-lab
oc describe rs -l app=quota-lab | grep -i "exceeded quota" | head -2

# Fix: request what the app needs, not a guess
oc set resources deploy/quota-lab --requests=memory=128Mi,cpu=50m --limits=memory=256Mi
oc scale deploy/quota-lab --replicas=2`,
      expected: "Example output:\n\n```\nWarning  FailedCreate  replicaset-controller  Error creating: pods \"quota-lab-…\" is forbidden: exceeded quota: …, requested: requests.memory=1Gi, used: …, limited: …\n```\n\nThe Deployment shows fewer ready replicas than asked. After the fix both pods run.",
      docs: "the OpenShift 4.18 quotas docs and the Kubernetes resource quotas page",
      after: say("\"A quota error shows on the ReplicaSet, not the pod, because the pod was never created. `oc describe quota` shows used versus hard. The fix is right-sized requests; raising the quota is a platform decision, not a developer one.\""),
      sources: [S.ocpQuotas, S.k8sQuota] }),
    labTask("ol05", { level: "Intermediate", title: "A limit range filling in defaults you did not expect", tags: [...T, "limitrange"],
      task: "Deploy a container with no resources at all, then find which limits it got and where they came from.",
      code: `oc describe limitrange
${deploy("defaults-lab")}
oc get pod -l app=defaults-lab -o jsonpath='{.items[0].spec.containers[0].resources}'; echo`,
      expected: "Example output:\n\n```\n{\"limits\":{\"cpu\":\"…\",\"memory\":\"…\"},\"requests\":{\"cpu\":\"…\",\"memory\":\"…\"}}\n```\n\nThe values match the limit range's defaults, not anything in your YAML.",
      docs: "the Kubernetes limit ranges page and the OpenShift 4.18 quotas docs",
      after: say("\"A LimitRange sets default requests and limits for containers that set none, so a pod can be OOM-killed at a limit nobody wrote. I always set resources explicitly and check the limit range when numbers look unfamiliar.\""),
      sources: [S.k8sLimitRange, S.ocpQuotas] }),
    labTask("ol06", { level: "Intermediate", title: "RBAC: a service account that may not list pods", tags: [...T, "rbac"],
      task: "Create a service account, check whether it may list pods (it may not), then grant read-only access in your project only.",
      code: `oc create sa reader
NS=$(oc project -q)
oc auth can-i list pods --as=system:serviceaccount:$NS:reader      # no

# Fix: the built-in "view" role, bound in this project only
oc create rolebinding reader-view --clusterrole=view --serviceaccount=$NS:reader
oc auth can-i list pods --as=system:serviceaccount:$NS:reader      # yes
oc auth can-i delete pods --as=system:serviceaccount:$NS:reader    # still no

# If your user may not impersonate, read the binding instead:
oc describe rolebinding reader-view`,
      expected: "Example output:\n\n```\nno\nrolebinding.rbac.authorization.k8s.io/reader-view created\nyes\nno\n```",
      docs: "the OpenShift 4.18 authentication and authorization docs and the Kubernetes RBAC page",
      after: say("\"A RoleBinding grants a role in one namespace; a ClusterRoleBinding grants it everywhere. For an app that only reads, bind the view role in its own namespace. `oc auth can-i` proves the result instead of guessing.\""),
      sources: [S.ocpAuth, S.k8sRbac] }),
    labTask("ol07", { level: "Intermediate", title: "A route with TLS: edge termination and the redirect", tags: [...T, "routes", "tls"],
      task: "Expose the app with a route, find that plain HTTP is served, then switch to an edge-terminated TLS route that redirects HTTP to HTTPS.",
      code: `${deploy("route-lab")}
oc expose deploy/route-lab --port=8080
oc expose svc/route-lab                    # plain HTTP route
HOST=$(oc get route route-lab -o jsonpath='{.spec.host}')
curl -s -o /dev/null -w '%{http_code}\\n' "http://$HOST/"

# Fix: edge TLS (the router's certificate) and redirect insecure traffic
oc delete route route-lab
oc create route edge route-lab --service=route-lab --insecure-policy=Redirect
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\\n' "http://$HOST/"
curl -s -o /dev/null -w '%{http_code}\\n' "https://$HOST/"`,
      expected: "Example output:\n\n```\n200\n302 https://route-lab-….apps.…/\n200\n```\n\nWith an edge route, TLS ends at the router; traffic from the router to the pod is plain HTTP inside the cluster. Passthrough and re-encrypt are the other two types.",
      docs: "the OpenShift 4.18 routes docs",
      after: say("\"Edge ends TLS at the router, passthrough sends TLS straight to the pod, re-encrypt ends it at the router and opens a new TLS connection to the pod. For regulated traffic I'd use re-encrypt or passthrough so it is encrypted all the way.\""),
      sources: [S.ocpRoutes] }),
    labTask("ol08", { level: "Advanced", title: "SCC: a pod that insists on running as root", tags: [...T, "scc", "security"],
      task: "Ask for the pod to run as user 0. OpenShift's default security context constraint (restricted-v2) refuses it. Read the reason, then fix the workload, not the SCC.",
      code: `${deploy("scc-lab", `
      securityContext: { runAsUser: 0 }`)}
oc get rs -l app=scc-lab
oc describe rs -l app=scc-lab | grep -i "unable to validate against any security context constraint" | head -1

# Fix: drop the root request; the image already runs as a non-root user
oc patch deploy/scc-lab --type=json -p '[{"op":"remove","path":"/spec/template/spec/securityContext/runAsUser"}]'
oc rollout status deploy/scc-lab
oc get pod -l app=scc-lab -o jsonpath='{.items[0].metadata.annotations.openshift\\.io/scc}'; echo`,
      expected: "Example output:\n\n```\nError creating: … unable to validate against any security context constraint … runAsUser: Invalid value: 0 …\n…\nrestricted-v2\n```",
      docs: "the OpenShift 4.18 authentication and authorization docs (managing security context constraints)",
      after: say("\"restricted-v2 gives each project a user ID range and refuses root. On a shared cluster you cannot and should not grant anyuid; the right fix is an image that runs as any non-root UID and writes only to group-writable paths. Granting a wider SCC is a platform decision with a security review.\""),
      sources: [S.ocpAuth, S.k8sPss] }),
    labTask("ol09", { level: "Intermediate", title: "A PVC stuck in Pending", tags: [...T, "storage", "pvc"],
      task: "Create a claim that names a storage class that does not exist. It stays Pending and a pod using it will not start. Find out why and fix it.",
      code: `oc get storageclass                     # note which one is (default)
oc apply -f - <<'EOF'
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data-lab, labels: { lab: data-lab } }
spec:
  accessModes: [ReadWriteOnce]
  storageClassName: no-such-class
  resources: { requests: { storage: 1Gi } }
EOF
oc get pvc data-lab
oc describe pvc data-lab | sed -n '/Events:/,$p'

# Fix: storageClassName cannot be changed on an existing claim, so re-create it
oc delete pvc data-lab
oc apply -f - <<'EOF'
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data-lab, labels: { lab: data-lab } }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 1Gi } }
EOF
oc get pvc data-lab      # Pending until a pod uses it, if the class waits for the first consumer`,
      expected: "Example output:\n\n```\nNAME       STATUS    VOLUME   CAPACITY   ACCESS MODES   STORAGECLASS    AGE\ndata-lab   Pending                                      no-such-class   20s\n…\nWarning  ProvisioningFailed  storageclass.storage.k8s.io \"no-such-class\" not found\n```\n\nA claim on a class with `WaitForFirstConsumer` also shows Pending, with a \"waiting for first consumer\" event: that one is normal.",
      docs: "the OpenShift 4.18 storage docs and the Kubernetes persistent volumes page",
      after: say("\"Pending has two very different causes: a real failure (no class, no capacity, wrong access mode) and the normal wait-for-first-consumer binding. The event text tells them apart.\""),
      sources: [S.ocpStorage, S.k8sPv] }),
    labTask("ol10", { level: "Intermediate", title: "DNS: calling a service by the wrong name", tags: [...T, "dns", "networking"],
      task: "From one pod, call a service with a typo in its name, then by its short name, then by its full cluster name.",
      code: `${deploy("dns-lab")}
oc expose deploy/dns-lab --port=8080
NS=$(oc project -q)
POD=$(oc get pod -l app=dns-lab -o name | head -1)
oc exec $POD -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://dns-lba:8080/ || echo "failed"
oc exec $POD -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://dns-lab:8080/
oc exec $POD -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://dns-lab.$NS.svc.cluster.local:8080/
oc exec $POD -- cat /etc/resolv.conf`,
      expected: "Example output:\n\n```\nfailed            (curl: (6) Could not resolve host: dns-lba)\n200\n200\nsearch <project>.svc.cluster.local svc.cluster.local cluster.local …\n```\n\nThe search list in `resolv.conf` is why the short name works inside the same project.",
      docs: "the Kubernetes DNS for services and pods page and the OpenShift 4.18 networking overview",
      after: say("\"'Could not resolve host' is DNS; 'connection refused' or a timeout after resolving is the service, its endpoints or a network policy. I check the name, then `oc get endpoints` to see whether the service has ready pods behind it.\""),
      sources: [S.k8sDns, S.ocpNetOverview] }),
    labTask("ol11", { level: "Intermediate", title: "CrashLoopBackOff: a command that exits", tags: [...T, "crashloop"],
      task: "Start a container whose command fails at once. Read the previous container's log and the exit code, then fix the command.",
      code: `${deploy("crash-lab", "", `
        command: ["/bin/bash", "-c", "echo starting; cat /config/app.conf; exit 1"]`)}
sleep 30; oc get pods -l app=crash-lab
oc logs deploy/crash-lab --previous
oc get pod -l app=crash-lab -o jsonpath='{.items[0].status.containerStatuses[0].lastState.terminated.exitCode}'; echo

# Fix: remove the broken command override and use the image's own entry point
oc patch deploy/crash-lab --type=json -p '[{"op":"remove","path":"/spec/template/spec/containers/0/command"}]'
oc rollout status deploy/crash-lab`,
      expected: "Example output:\n\n```\nNAME                         READY   STATUS             RESTARTS      AGE\ncrash-lab-5f7d8c6b9-lq8vz    0/1     CrashLoopBackOff   2 (15s ago)   35s\nstarting\ncat: /config/app.conf: No such file or directory\n1\n```",
      docs: "the Kubernetes \"determine the reason for pod failure\" and \"debug running pods\" pages, and the OpenShift 4.18 support docs",
      after: say("\"CrashLoopBackOff is a symptom: the container keeps exiting and the kubelet backs off restarting it. `logs --previous` shows the run that died; the exit code and `lastState` say how. Exit 1 is the app; 137 usually means it was killed, often for memory.\""),
      sources: [S.k8sPodFailure, S.k8sDebugRunning, S.ocpSupport] }),
    labTask("ol12", { level: "Advanced", title: "OOMKilled: a memory limit smaller than the work", tags: [...T, "oom", "resources"],
      task: "Give a container a small memory limit and make it use more. Find the OOMKilled reason and exit code 137, then fix the limit or the work.",
      code: `${deploy("oom-lab", "", `
        command: ["/bin/bash", "-c", "x=$(head -c 200000000 /dev/zero | tr '\\\\0' a); sleep 3600"]
        resources:
          requests: { memory: 64Mi }
          limits: { memory: 64Mi }`)}
sleep 30
oc get pod -l app=oom-lab -o jsonpath='{.items[0].status.containerStatuses[0].lastState.terminated.reason} {.items[0].status.containerStatuses[0].lastState.terminated.exitCode}'; echo

# Fix: either the limit matches the real need, or the work uses less memory
oc set resources deploy/oom-lab --requests=memory=256Mi --limits=memory=384Mi`,
      expected: "Example output:\n\n```\nOOMKilled 137\n```\n\nThe pod shows restarts, and `oc describe pod` shows `Last State: Terminated, Reason: OOMKilled`.",
      docs: "the Kubernetes resource management page and the OpenShift 4.18 working with pods docs",
      after: say("\"137 is 128 plus signal 9: killed. With reason OOMKilled, the container passed its memory limit. I compare real use over time with the limit before raising it, because a leak will hit any limit eventually.\""),
      sources: [S.k8sResources, S.ocpPods] }),
    labTask("ol13", { level: "Intermediate", title: "CreateContainerConfigError: a missing ConfigMap key", tags: [...T, "configmap"],
      task: "Point an environment variable at a ConfigMap key that does not exist. The pod never starts its container. Find and fix it.",
      code: `oc create configmap app-config --from-literal=LOG_LEVEL=info
${deploy("config-lab", "", `
        env:
        - name: DB_HOST
          valueFrom: { configMapKeyRef: { name: app-config, key: DB_HOST } }`)}
oc get pods -l app=config-lab
oc describe pod -l app=config-lab | grep -i "couldn't find key" | head -1

# Fix: add the key (or mark the reference optional if the app copes without it)
oc patch configmap app-config -p '{"data":{"DB_HOST":"db.internal.example.com"}}'
oc rollout restart deploy/config-lab
oc rollout status deploy/config-lab`,
      expected: "Example output:\n\n```\nNAME                          READY   STATUS                       RESTARTS   AGE\nconfig-lab-6b8c9d7f5-m3x9p    0/1     CreateContainerConfigError   0          20s\n…\nError: couldn't find key DB_HOST in ConfigMap <project>/app-config\n```",
      docs: "the Kubernetes \"debug pods\" page and the OpenShift 4.18 building applications docs",
      after: say("\"CreateContainerConfigError means the pod spec refers to config that is not there: a missing ConfigMap, Secret or key. Nothing runs, so there are no logs; the event says which key. A change to a ConfigMap does not restart pods by itself, hence the rollout restart.\""),
      sources: [S.k8sDebugPods, S.ocpBuilding] }),
    labTask("ol14", { level: "Advanced", title: "A network policy that blocks the traffic you need", tags: [...T, "networkpolicy"],
      task: "Add a default-deny ingress policy, see a client pod lose access to the web pod, then allow only the client by label.",
      code: `${deploy("np-web")}
oc expose deploy/np-web --port=8080
${deploy("np-client")}
CLIENT=$(oc get pod -l app=np-client -o name | head -1)
oc exec $CLIENT -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://np-web:8080/

oc apply -f - <<'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: deny-all-ingress, labels: { lab: np-web } }
spec: { podSelector: {}, policyTypes: [Ingress] }
EOF
oc exec $CLIENT -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://np-web:8080/ || echo "timed out"

# Fix: allow only the client, to the web pods, on 8080
oc apply -f - <<'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-client-to-web, labels: { lab: np-web } }
spec:
  podSelector: { matchLabels: { app: np-web } }
  ingress:
  - from: [{ podSelector: { matchLabels: { app: np-client } } }]
    ports: [{ port: 8080 }]
EOF
oc exec $CLIENT -- curl -s -m 3 -o /dev/null -w '%{http_code}\\n' http://np-web:8080/`,
      expected: "Example output:\n\n```\n200\ntimed out\n200\n```\n\nA blocked connection usually times out rather than being refused. If your project already has policies from the Sandbox, read them first with `oc get networkpolicy`.",
      docs: "the Kubernetes network policies page and the OpenShift 4.18 network security docs",
      after: say("\"Policies add up: once any policy selects a pod, only what some policy allows gets in. A timeout after DNS resolves, inside the cluster, makes me check network policies before the app.\""),
      sources: [S.k8sNetpol, S.ocpNetSec] }),
    labTask("ol15", { level: "Intermediate", title: "A bad rollout, and rolling back", tags: [...T, "rollout"],
      task: "Roll out a broken image version, see the rollout stall while the old pods keep serving, then roll back and read the history.",
      code: `${deploy("rollout-lab")}
oc rollout status deploy/rollout-lab
oc set image deploy/rollout-lab web=${IMG.replace("1-1769458844", "1-broken")}
oc rollout status deploy/rollout-lab --timeout=60s || echo "rollout stalled"
oc get pods -l app=rollout-lab          # old pod still Running, new one failing

oc rollout undo deploy/rollout-lab
oc rollout status deploy/rollout-lab
oc rollout history deploy/rollout-lab`,
      expected: "Example output:\n\n```\nerror: timed out waiting for the condition\nrollout stalled\nNAME                           READY   STATUS             RESTARTS   AGE\nrollout-lab-7d9c…-old          1/1     Running            0          3m\nrollout-lab-5f6b…-new          0/1     ImagePullBackOff   0          60s\ndeployment.apps/rollout-lab rolled back\n```",
      docs: "the OpenShift 4.18 building applications docs and the Kubernetes debug pods page",
      after: say("\"A rolling update keeps old pods until new ones are ready, so a bad image stalls instead of taking the app down, as long as replicas and the surge settings allow it. `rollout undo` is a quick fix; in a GitOps setup the real fix is reverting the commit, or the controller puts the bad version back.\""),
      sources: [S.ocpBuilding, S.k8sDebugPods] }),
  ],
};

export const LAB_IMAGE = IMG;
