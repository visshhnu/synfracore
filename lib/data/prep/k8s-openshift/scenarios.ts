// Kubernetes & OpenShift workbook: "Scenarios". Interview-style incidents,
// answered with the method from the troubleshooting section. Teaching
// content: nothing here claims a run.
import type { PrepSection } from "../types";
import { S, checked, ocpChecked, qa } from "./sources";

export const scenarios: PrepSection = {
  slug: "scenarios",
  title: "Scenarios",
  intro: "Twelve incidents as interviewers describe them. Answer in order: what you check first, what it tells you, what you change, how you stop it happening again. Each answer links to the task where you can reproduce the evidence.",
  items: [
    qa("sc01", {
      level: "Scenario", title: "After a release, half the pods are CrashLoopBackOff", tags: ["crashloopbackoff", "rollback"],
      sources: [S.rollout, S.debugApp],
      answer: "1. **Users first**: if the old pods are still serving, the rollout has stalled safely; if errors reach users, `kubectl rollout undo deployment/<name>` now.\n2. `kubectl logs <new-pod> --previous` and `kubectl describe pod`: exit code and reason ([t01](/prep/k8s-openshift/troubleshooting#t01)).\n3. Compare the two ReplicaSets' pod templates: image, env, ConfigMap or Secret references, probes.\n4. Usual causes: a missing setting in production, a dependency the new code needs, a probe that now fails.\n5. Prevention: a pre-production stage with production-like config, and readiness probes so a bad version never takes traffic.",
      v: checked("Read against the kubectl rollout and debug Pods pages on 2026-12-22."),
    }),
    qa("sc02", {
      level: "Scenario", title: "Pods are Pending after the team doubled the replicas", tags: ["pending", "capacity"],
      sources: [S.res, S.quota],
      answer: "Read the FailedScheduling event ([t13](/prep/k8s-openshift/troubleshooting#t13)). `Insufficient cpu` or `memory` means the **requests** do not fit on any node. That is a scheduling limit, not real usage. Check: are requests realistic (compare with actual usage)? Is there a ResourceQuota (then the error is on the ReplicaSet, not the pod)? Is the cluster autoscaler allowed to add nodes, and is it at its maximum? Fix by right-sizing requests or adding capacity, not by removing requests.",
      v: checked("Read against the Kubernetes resource management and quota pages on 2026-12-22."),
    }),
    qa("sc03", {
      level: "Scenario", title: "The Service works by pod IP but not by Service name", tags: ["service", "dns"],
      sources: [S.debugSvc, S.dns],
      answer: "Split it in two. **DNS**: from a pod in the same namespace, does the name resolve? From another namespace you need `<svc>.<namespace>` ([n02](/prep/k8s-openshift/networking#n02)). **Service to pods**: `kubectl get endpointslices -l kubernetes.io/service-name=<svc>`. If it is empty, the selector does not match the pod labels, or the pods are not Ready ([t05](/prep/k8s-openshift/troubleshooting#t05)). Then check that `targetPort` is the port the container listens on. A NetworkPolicy can also block it ([n03](/prep/k8s-openshift/networking#n03)).",
      v: checked("Read against the Kubernetes debug Services page on 2026-12-22."),
    }),
    qa("sc04", {
      level: "Scenario", title: "A node upgrade is stuck: drain never finishes", tags: ["drain", "pdb"],
      sources: [S.drain, S.pdb],
      answer: "Drain is waiting on an eviction. It prints which pod and why: usually a **PodDisruptionBudget** that allows zero disruptions ([o01](/prep/k8s-openshift/cluster-ops#o01)), often because the app has 1 replica and `minAvailable: 1`. Talk to the owner: scale to 2 first, or agree a short outage. Never delete the PDB silently. Other blockers: pods with no controller (need `--force`, and they are lost), local `emptyDir` data, and pods stuck Terminating on a finalizer.",
      v: checked("Read against the Kubernetes drain and disruptions pages on 2026-12-22."),
    }),
    qa("sc05", {
      level: "Scenario", title: "A namespace is stuck in Terminating", tags: ["finalizers", "namespace"],
      sources: [S.finalizers],
      answer: "A namespace waits until every object in it is gone, and an object waits for its **finalizers**. Find what is left: `kubectl api-resources --verbs=list --namespaced -o name | xargs -n1 kubectl get -n <ns> --ignore-not-found`, and read `kubectl get ns <ns> -o yaml` status conditions. Usually a controller that should remove a finalizer was uninstalled first (an operator, a CRD's controller). Reinstall it or fix it so it can clean up. Removing finalizers by hand is the last resort, because the external thing (a cloud disk, a DNS record) may be left behind.",
      v: checked("Read against the Kubernetes finalizers page on 2026-12-22."),
    }),
    qa("sc06", {
      level: "Scenario", title: "Memory grows until OOMKilled every few hours", tags: ["oomkilled", "memory"],
      sources: [S.res, S.eviction],
      answer: "Confirm it is the container limit: reason `OOMKilled`, exit 137 ([t03](/prep/k8s-openshift/troubleshooting#t03)), not a node eviction. Look at the memory graph: a steady climb that resets at each restart is a **leak**, and raising the limit only buys time. A plateau just above the limit means the **limit is too small**. Check language runtimes that size their heap from the machine instead of the container. Short term: raise the limit to just above the real peak. Long term: fix the leak, and alert before the limit, not on the restart.",
      v: checked("Read against the Kubernetes resource management page on 2026-12-22."),
    }),
    qa("sc07", {
      level: "Scenario", title: "kubectl times out against production", tags: ["apiserver", "control-plane"],
      sources: [S.health, S.debugCluster],
      answer: "First rule out your own side: VPN, kubeconfig context, an expired token or certificate (`kubectl config current-context`, `kubectl get --raw /readyz` from a working jump host). If the API server is really down on a self-managed cluster: check etcd health (`/readyz/etcd`), disk space and latency on the etcd nodes, and expired control-plane certificates ([o03](/prep/k8s-openshift/cluster-ops#o03)). Running workloads usually keep serving while the API is down, so say that to calm the incident channel, and do not restart nodes blindly.",
      v: checked("Read against the Kubernetes health endpoints and troubleshooting clusters pages on 2026-12-22."),
    }),
    qa("sc08", {
      level: "Scenario", title: "A pod runs on Kubernetes but is refused on OpenShift", tags: ["openshift", "scc"],
      sources: [S.scc, S.arbitraryUid],
      answer: "OpenShift runs pods as a **random non-root UID** under the restricted SCC. Typical errors: permission denied writing to a folder owned by root, binding to port 80, or an SCC refusal on the ReplicaSet because the spec asks for `runAsUser: 0` or a capability. Fix the **image**: group 0 ownership and `chmod g=u` on writable folders, a port above 1024 ([e08](/prep/k8s-openshift/openshift-essentials#e08)). Granting `anyuid` to the app's ServiceAccount is the quick fix that reviewers dislike; use it only when the image cannot be changed.",
      v: ocpChecked("the SCC and arbitrary-UID image guideline modules."),
    }),
    qa("sc09", {
      level: "Scenario", title: "Argo CD shows OutOfSync right after every sync", tags: ["argocd", "drift"],
      sources: [S.argoSync],
      answer: "Something changes the live object after Argo CD applies it: an HPA changing `replicas`, a mutating webhook adding fields, an operator filling defaults, or a person with `kubectl`. Find the field with the app diff in the UI or `argocd app diff`. Then fix the source of truth: remove `replicas` from Git when an HPA owns it, or tell Argo CD to ignore that field (`ignoreDifferences`). If it is a person, self-heal will keep undoing their change, so fix the process.",
      v: checked("Read against the Argo CD automated sync docs on 2026-12-22."),
    }),
    qa("sc10", {
      level: "Scenario", title: "The Gateway works for one team but not another", tags: ["gateway-api"],
      sources: [S.gwapi],
      answer: "Gateway API is built for exactly this split, so check its permissions: the Gateway listener's `allowedRoutes.namespaces` may admit only some namespaces, and the other team's HTTPRoute status will say it is not allowed. A route sending traffic to a Service in **another** namespace needs a **ReferenceGrant** in the Service's namespace. Read `kubectl describe httproute` status before anything else ([n11](/prep/k8s-openshift/networking#n11)).",
      v: checked("Read against the Gateway API HTTPRoute page on 2026-12-22."),
    }),
    qa("sc11", {
      level: "Scenario", title: "Someone ran kubectl delete on a production Deployment", tags: ["recovery", "gitops"],
      sources: [S.gc],
      answer: "If the cluster is managed by GitOps, Argo CD recreates it at the next sync, so trigger a sync now. If not, re-apply the last known manifest from Git or CI. With neither, `kubectl get` from a backup tool or another environment. Pods are deleted with it (cascading), so expect a short outage while new pods start. Afterwards: limit `delete` rights in production, require changes through Git, and add a protection such as an admission policy for critical objects.",
      v: checked("Read against the Kubernetes garbage collection page on 2026-12-22."),
    }),
    qa("sc12", {
      level: "Scenario", title: "A certificate on the way in expired overnight", tags: ["tls", "certificates"],
      sources: [S.gateway, S.routeEdge],
      answer: "Find where TLS ends: a Gateway listener's `certificateRefs` Secret, an Ingress `tls` Secret, or an OpenShift Route's own certificate. Check the end date: decode the Secret's `tls.crt` and read it with `openssl x509 -enddate -noout`. Replace the Secret (the proxy reloads it), or renew through cert-manager and find out why its renewal failed. Prevention: automated renewal plus an alert at 21 days left, for every certificate, not just the main site.",
      v: checked("Read against the Kubernetes Gateway page and the OpenShift edge route module on 2026-12-22."),
    }),
  ],
};
