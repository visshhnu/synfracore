// Kubernetes & OpenShift workbook: "Networking". Task code and outputs come
// from the run records (runs/kind/<id>.sh, runs/kind-records.json). Gateway
// API is the current way in; Ingress is taught as the older API.
import type { PrepSection } from "../types";
import { S, checked, glossary, onceTask, qa } from "./sources";

export const networking: PrepSection = {
  slug: "networking",
  title: "Networking",
  intro: "Services, DNS, NetworkPolicy and the Gateway API. The Gateway tasks need the one-time Envoy Gateway setup from the [one-hour plan](/prep/k8s-openshift/one-hour-plan). The basic Service types and \"the Service has no endpoints\" are in the [DevOps workbook](/prep/devops/kubernetes).",
  countLabel: "6 tasks, 6 questions",
  items: [
    onceTask("n01", {
      level: "Basic", title: "ClusterIP and NodePort, and the EndpointSlices behind them", tags: ["service", "nodeport", "endpointslices"],
      sources: [S.svc, S.eps], reviewedAgainst: "the Kubernetes Service and EndpointSlices pages",
      why: "A Service is a stable name and IP; the pod IPs behind it live in **EndpointSlices**. A NodePort opens the same port on every node.",
      task: "Expose a 2-replica Deployment as ClusterIP and as NodePort. Count the pod IPs behind it and call the NodePort through a node's IP.",
    }),
    onceTask("n02", {
      level: "Intermediate", title: "Which short names resolve from another namespace?", tags: ["dns", "service"],
      sources: [S.dns], reviewedAgainst: "the Kubernetes DNS for Services and Pods page",
      why: "A pod's `/etc/resolv.conf` has a search list that starts with its own namespace. So `billing` works only inside billing's namespace; from anywhere else use `billing.<namespace>`.",
      mistake: ["Hard-coding `billing` in an app that runs in another namespace.", "Use `<service>.<namespace>` (or the full `.svc.cluster.local` name)."],
      task: "From a pod in namespace `n02`, call the `billing` Service in `n02-other` by three names.",
    }),
    onceTask("n03", {
      level: "Intermediate", title: "Default-deny, then allow only the API to reach the database", tags: ["networkpolicy"],
      sources: [S.netpol], reviewedAgainst: "the Kubernetes network policies page",
      why: "Pods accept traffic from everywhere until a NetworkPolicy selects them. The usual pattern is a default-deny per namespace plus narrow allow rules.",
      mistake: ["Writing NetworkPolicies on a cluster whose network plugin ignores them.", "The API accepts them either way. Test once that a blocked call really fails. kind's default plugin enforces them, as this run shows."],
      task: "Show a `web` pod reaching `db`. Add a default-deny ingress policy and an allow rule for `app=api`, then test from `web` and from `api`.",
    }),
    onceTask("n04", {
      level: "Intermediate", title: "Gateway API: two hostnames, two Services, one Gateway", tags: ["gateway-api", "httproute"],
      sources: [S.gateway, S.gwapi, S.envoyGw], reviewedAgainst: "the Gateway API HTTPRoute page", volatile: true,
      why: "Gateway API splits the job: the platform team owns the **Gateway** (listeners, certificates), app teams own **HTTPRoutes**. It is the current Kubernetes API for traffic coming in.",
      task: "Create a Gateway and two HTTPRoutes that send `shop.synfracore.test` and `blog.synfracore.test` to different Services. Test both hostnames.",
    }),
    onceTask("n05", {
      level: "Advanced", title: "A 90/10 canary with HTTPRoute weights", tags: ["gateway-api", "canary"],
      sources: [S.gwSplit], reviewedAgainst: "the Gateway API traffic-splitting guide", volatile: true,
      why: "Weighted `backendRefs` give a canary without a service mesh or a second Ingress. The split is per request, so 200 requests land close to 180/20, not exactly.",
      task: "Send 90% of requests to `shop-v1` and 10% to `shop-v2`. Make 200 requests and count where each went.",
    }),
    onceTask("n06", {
      level: "Basic", title: "Reach a Service from your laptop with port-forward", tags: ["port-forward"],
      sources: [S.portForward], reviewedAgainst: "the kubectl port-forward reference",
      why: "The quickest safe way to look at an internal admin page: no Service type change, nothing exposed to others.",
      mistake: ["Changing a Service to NodePort or LoadBalancer just to look at it.", "`kubectl port-forward service/<name> 8080:80` and stop it when done."],
      task: "Forward local port 8080 to an internal Service and fetch its page.",
    }),
    qa("n07", {
      level: "Intermediate", title: "Ingress or Gateway API, and what happened to Ingress NGINX?", tags: ["ingress", "gateway-api", "ingress-nginx"],
      sources: [S.ingress, S.gateway, S.ingressNginx],
      answer: "**Ingress** is the older, frozen API: one object with host and path rules, and everything else in controller-specific annotations. **Gateway API** is where new features land: roles split between Gateway and Route objects, weights, header matching and more, written in the spec instead of annotations.\n\n**Ingress NGINX retired (March 2026).** The community ingress-nginx controller stopped receiving releases and security fixes. Existing Ingress objects still work with other controllers, but plan new work on Gateway API.\n\nOn OpenShift, the platform's own way in is the **Route**; see [OpenShift essentials](/prep/k8s-openshift/openshift-essentials).",
      v: checked("Read against the Kubernetes Ingress and Gateway pages and the Ingress NGINX retirement post on 2026-12-22."),
    }),
    qa("n08", {
      level: "Advanced", title: "kube-proxy modes: iptables, IPVS, nftables", tags: ["kube-proxy"],
      sources: [S.vips], volatile: true,
      answer: "kube-proxy turns Services into rules on each node. On Linux, **iptables** is the default mode. **nftables** is the newer mode (it needs kernel 5.13 or newer). **IPVS** is deprecated since v1.35. The upstream plan is to disable it by default in v1.40 and remove it in v1.43, so don't pick it for a new cluster. Some network plugins replace kube-proxy entirely with eBPF.",
      v: checked("Read against the Kubernetes virtual IPs and service proxies page on 2026-12-22."),
    }),
    qa("n09", {
      level: "Intermediate", title: "Endpoints or EndpointSlices?", tags: ["endpointslices"],
      sources: [S.eps, S.deprecations],
      answer: "**EndpointSlices** are the current API; kube-proxy has read them for years, and each slice holds up to 100 endpoints by default, so large Services update cheaply. The old **Endpoints** API is deprecated since v1.33, and `kubectl get endpoints` prints a warning. Each slice carries the label `kubernetes.io/service-name`, so selecting on it lists the pods behind one Service (as in [n01](/prep/k8s-openshift/networking#n01)).",
      v: checked("Read against the Kubernetes EndpointSlices page and deprecation guide on 2026-12-22."),
    }),
    qa("n10", {
      level: "Intermediate", title: "What does the Kubernetes network model promise?", tags: ["cni", "network-model"],
      sources: [S.netmodel],
      answer: "Every pod gets its own IP, and every pod can reach every other pod **without NAT**, across nodes. Kubernetes does not build this itself: a **CNI network plugin** does (kindnet on kind, OVN-Kubernetes on OpenShift, Calico or Cilium elsewhere). Services, DNS and NetworkPolicy sit on top. Whether NetworkPolicy is enforced depends on the plugin.",
      v: checked("Read against the Kubernetes cluster networking page on 2026-12-22."),
    }),
    qa("n11", {
      level: "Scenario", title: "The Gateway exists but the route returns 404", tags: ["gateway-api", "troubleshooting"],
      sources: [S.gwapi],
      answer: "Read the **status**, top-down:\n\n1. `kubectl get gateway <name>`: is it `Programmed`? If not, the controller or GatewayClass is the problem.\n2. `kubectl describe httproute <name>`: under `status.parents`, is it `Accepted` and `ResolvedRefs`? `NotAllowedByListeners` means the Gateway's `allowedRoutes` does not let this namespace attach. A backend in another namespace needs a **ReferenceGrant** there.\n3. Is the request's Host header one of the route's `hostnames`? A 404 from the proxy usually means no route matched.\n4. Only then check the Service and its EndpointSlices.",
      v: checked("Read against the Gateway API HTTPRoute page on 2026-12-22."),
    }),
    glossary("n12", {
      level: "Basic", title: "Networking words", tags: ["glossary"],
      sources: [S.svc, S.gateway, S.netpol],
      terms: [
        { term: "ClusterIP", meaning: "A virtual IP inside the cluster for a Service. The default type." },
        { term: "Headless Service", meaning: "`clusterIP: None`: DNS returns the pod IPs directly (used with StatefulSets)." },
        { term: "EndpointSlice", meaning: "The list of ready pod addresses behind a Service." },
        { term: "GatewayClass", meaning: "Which controller implements Gateways (cluster-wide, like a StorageClass)." },
        { term: "Gateway", meaning: "A listener: ports, protocols, certificates. Owned by the platform team." },
        { term: "HTTPRoute", meaning: "Rules that send matching requests to Services. Owned by app teams." },
        { term: "NetworkPolicy", meaning: "Allow-list rules for pod traffic, enforced by the network plugin." },
        { term: "CNI plugin", meaning: "The component that gives pods their IPs and connects them." },
      ],
    }),
  ],
};
