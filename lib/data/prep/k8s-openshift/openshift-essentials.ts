// Kubernetes & OpenShift workbook: "OpenShift essentials". No OpenShift
// cluster was used: every item was reviewed against the Red Hat OpenShift docs
// source (OCP 4.22 / OpenShift 5.0, see sources.ts) and is marked not executed.
import type { PrepSection } from "../types";
import { S, glossary, ocpChecked, ocpTask, qa, unchecked } from "./sources";

export const openshiftEssentials: PrepSection = {
  slug: "openshift-essentials",
  title: "OpenShift essentials",
  intro: "What OpenShift adds on top of Kubernetes, and where it does things its own way. No OpenShift cluster was used for this workbook: each item names the Red Hat doc it was reviewed against and is marked **not executed**. OpenShift Local (a single-node cluster on a laptop) is enough to try most of it.",
  countLabel: "4 tasks, 11 questions",
  items: [
    qa("e01", {
      level: "Basic", title: "OpenShift versus plain Kubernetes, in one minute", tags: ["openshift", "overview"],
      sources: [S.ocpRelease, S.ocp50], volatile: true,
      answer: "OpenShift Container Platform is Kubernetes plus what most companies would otherwise assemble themselves: a built-in image registry, **Routes** and a managed ingress, builds (BuildConfig, S2I), a web console, OAuth login, monitoring, and **Operators** that manage the platform's own parts. It is stricter by default: pods run as a random non-root user under **security context constraints**. The OS (RHCOS), the cluster and its updates are managed together. OCP 4.22 is based on Kubernetes 1.35, and OpenShift 5.0 on Kubernetes 1.36.",
      v: ocpChecked("the OCP 4.22 and OpenShift 5.0 'about this release' notes."),
    }),
    qa("e02", {
      level: "Basic", title: "oc or kubectl?", tags: ["oc", "kubectl"],
      sources: [S.ocpRelease],
      answer: "`oc` includes everything `kubectl` does (`oc get pods` works the same) and adds OpenShift commands: `oc login`, `oc new-project`, `oc new-app`, `oc start-build`, `oc adm` for cluster administration, `oc debug node/<node>`. Use either for standard objects; use `oc` for Projects, Routes, builds and administration.",
      v: ocpChecked("the oc CLI's role in the OCP 4.22 docs."),
    }),
    ocpTask("e03", {
      level: "Intermediate", title: "Projects, and changing what every new project gets", tags: ["project", "template"],
      sources: [S.projectTemplate],
      task: "Make every new project start with a default NetworkPolicy and a quota: export the bootstrap project template, edit it, and tell the cluster to use it.",
      code: `oc adm create-bootstrap-project-template -o yaml > template.yaml
# add your NetworkPolicy and ResourceQuota objects under "objects:", then:
oc create -f template.yaml -n openshift-config
oc edit project.config.openshift.io/cluster
#   spec:
#     projectRequestTemplate:
#       name: project-request`,
      expected: "New projects created with `oc new-project` (or a self-service request) contain the extra objects. Existing projects do not change.",
      what: "the 'modifying the template for new projects' module.",
    }),
    ocpTask("e04", {
      level: "Intermediate", title: "Expose an app with an edge Route", tags: ["route", "tls"],
      sources: [S.routeEdge],
      task: "Publish the `frontend` Service at `www.example.com` over HTTPS, with TLS ending at the router and plain HTTP to the pod.",
      code: "oc create route edge --service=frontend --cert=tls.crt --key=tls.key --ca-cert=ca.crt --hostname=www.example.com",
      expected: "`oc get route frontend` shows the host and `edge` termination. Without `--cert`/`--key` the router's default certificate is used.",
      what: "the 'creating an edge route with a custom certificate' module.",
    }),
    qa("e05", {
      level: "Intermediate", title: "Edge, passthrough, re-encrypt: three Route TLS types", tags: ["route", "tls"],
      sources: [S.routeEdge, S.routePassthrough, S.routeReencrypt],
      answer: "- **Edge**: TLS ends at the router; router to pod is plain HTTP. The simplest choice.\n- **Passthrough**: the router forwards encrypted traffic untouched; the pod holds the certificate. The router cannot read paths or add headers.\n- **Re-encrypt**: TLS ends at the router, which opens a new TLS connection to the pod. Use it when traffic inside the cluster must be encrypted too.",
      v: ocpChecked("the edge, passthrough and re-encrypt route modules."),
    }),
    qa("e06", {
      level: "Intermediate", title: "Routes, Ingress and Gateway API on OpenShift", tags: ["route", "ingress", "gateway-api"],
      sources: [S.routeIngress, S.gatewayOcp, S.ocp419], volatile: true,
      answer: "The **Route** is OpenShift's own object and is served by the Ingress Controller (HAProxy router). An ordinary **Ingress** object also works: OpenShift creates a matching Route for it automatically. **Gateway API** is GA since OCP 4.19. The Ingress Operator manages its CRDs, and the implementation is based on OpenShift Service Mesh. One documented limit in 4.22: Gateway API does not support user-defined networks (UDN).",
      v: ocpChecked("the route-from-Ingress module, the Gateway API implementation module and the OCP 4.19 release notes."),
    }),
    qa("e07", {
      level: "Advanced", title: "Security context constraints and the default SCC", tags: ["scc", "security"],
      sources: [S.scc, S.sccPsa, S.seccompDefault, S.ocp411], volatile: true,
      answer: "**SCCs** decide what a pod may request: user IDs, capabilities, host access, volume types. SCCs and Pod Security Admission are two independent checks, and a pod must pass both. On clusters installed with 4.11 or later, ordinary pods get **restricted-v2**. The OCP 4.22 docs list **restricted-v3** (like restricted-v2, plus a required Linux user namespace) as the default for authenticated users on a new installation. The default list also includes `anyuid`, `nonroot-v2`, `hostnetwork-v2` and `privileged`. To see which SCC admitted a pod: `oc get pod <pod> -o jsonpath='{.metadata.annotations.openshift\\.io/scc}'`. Grant a different SCC to a **ServiceAccount**, never to `system:authenticated`.",
      v: ocpChecked("the SCC, SCC-and-PSA and default seccomp profile modules and the OCP 4.11 release notes. The release that made restricted-v3 the default is not stated there (needs verification)."),
    }),
    ocpTask("e08", {
      level: "Advanced", title: "Make an image run under a random user ID", tags: ["arbitrary-uid", "images"],
      sources: [S.arbitraryUid],
      task: "An image works on Docker but fails on OpenShift with \"permission denied\" on `/app/data`. Change the Dockerfile so it runs under OpenShift's random UID.",
      code: `# OpenShift runs the container as a random UID that belongs to group 0 (root group)
RUN chgrp -R 0 /app && chmod -R g=u /app
# listen on a port above 1024; a non-root user cannot bind below it
EXPOSE 8080
USER 1001`,
      expected: "The pod starts under restricted-v2 with a UID like `1000680000` and can write to `/app/data`, because the group permissions now equal the owner's.",
      what: "the 'guidelines for images (support arbitrary user ids)' module.",
    }),
    qa("e09", {
      level: "Intermediate", title: "DeploymentConfig is deprecated: what now?", tags: ["deploymentconfig", "deprecations"],
      sources: [S.ocp414, S.ocpDeprecated], volatile: true,
      answer: "**DeploymentConfig** was deprecated in OCP 4.14 and is still listed as deprecated in 4.22 and 5.0. Use a standard Kubernetes **Deployment**. DeploymentConfig's automatic rollout on a new image is replaced by the **image trigger annotation** `image.openshift.io/triggers` on the Deployment, (the Deployment's own rolling update covers most of its strategies).",
      v: ocpChecked("the OCP 4.14 release notes and the 4.22 and 5.0 deprecated-features tables."),
    }),
    qa("e10", {
      level: "Intermediate", title: "BuildConfig strategies: S2I, Docker, and the deprecated Pipeline", tags: ["buildconfig", "s2i"],
      sources: [S.buildS2i, S.buildDocker, S.buildPipeline], volatile: true,
      answer: "A **BuildConfig** builds an image inside the cluster and pushes it to the internal registry. **Source-to-Image (S2I)** takes source code and a builder image (for example Node.js) and produces a runnable image without a Dockerfile. The **Docker** strategy builds from your Dockerfile. The **Pipeline** (Jenkins) strategy is deprecated; use OpenShift Pipelines (Tekton) or an external CI instead. Start a build with `oc start-build <bc> --follow`.",
      v: ocpChecked("the S2I, Docker and Pipeline build strategy modules."),
    }),
    qa("e11", {
      level: "Intermediate", title: "ImageStreams and automatic rollouts", tags: ["imagestream", "triggers"],
      sources: [S.imageTriggers],
      answer: "An **ImageStream** is a named pointer to images (in the internal registry or outside). A tag like `shop:prod` points at one image digest. Re-pointing the tag is a promotion, and nothing is copied. With the annotation `image.openshift.io/triggers` on a Deployment, OpenShift updates the Deployment's image when the ImageStream tag changes, which starts a rollout.",
      v: ocpChecked("the 'triggering updates on image stream changes' module."),
    }),
    qa("e12", {
      level: "Advanced", title: "OpenShift SDN is gone: OVN-Kubernetes", tags: ["networking", "ovn-kubernetes"],
      sources: [S.ocp417], volatile: true,
      answer: "**OpenShift SDN was deprecated in 4.15 and 4.16 and removed in OCP 4.17.** **OVN-Kubernetes** is the network plugin from then on, so a cluster still on SDN has to move to OVN-Kubernetes as part of its upgrade plan. OVN-Kubernetes enforces NetworkPolicy and is the base for newer features such as user-defined networks.",
      v: ocpChecked("the OCP 4.17 release notes."),
    }),
    qa("e13", {
      level: "Intermediate", title: "Operators and OLM, in one answer", tags: ["operators", "olm"],
      sources: [S.ocpRelease],
      answer: "An **Operator** is a controller that runs software the way an expert would: install, upgrade, back up, fail over. OpenShift manages its own parts with **cluster Operators** (`oc get clusteroperators`). Optional software (GitOps, Pipelines, databases) is installed through the **Operator Lifecycle Manager (OLM)** from OperatorHub, by choosing a channel and an approval mode (automatic or manual updates).",
      v: unchecked("The OLM objects and fields (Subscription, OperatorGroup, approval) were not checked against the 4.22 or 5.0 docs (needs verification)."),
    }),
    ocpTask("e14", {
      level: "Basic", title: "Is a pod being refused by an SCC?", tags: ["scc", "troubleshooting"],
      sources: [S.scc, S.sccExample, S.sccRbac, S.seccompDefault],
      task: "A Deployment has 0 pods and its ReplicaSet shows `FailedCreate`. Find out whether an SCC refused it, and which SCC the account is allowed to use.",
      code: `oc describe rs -l app=<app> | grep -A3 FailedCreate
# the event names the fields that no SCC the pod may use allows
# (a root UID, hostPath, a capability)
oc adm policy who-can use scc anyuid   # RBAC grants only, not the SCC's own users/groups fields
oc get pod <a-working-pod> -o jsonpath='{.metadata.annotations.openshift\\.io/scc}'`,
      expected: "The ReplicaSet event names the refused fields. Fix the pod spec first (run as non-root, drop the capability). Grant a wider SCC to that one ServiceAccount only as a last resort.",
      what: "the SCC, example SCC (who-can) and default seccomp profile modules.",
    }),
    glossary("e15", {
      level: "Basic", title: "OpenShift words", tags: ["glossary"],
      sources: [S.scc, S.routeEdge, S.imageTriggers],
      v: ocpChecked("the OCP 4.22 docs for each term."),
      terms: [
        { term: "Project", meaning: "A namespace plus OpenShift's metadata and request workflow." },
        { term: "Route", meaning: "OpenShift's object for exposing a Service at a hostname, served by the router." },
        { term: "SCC", meaning: "Security context constraint: what a pod may ask for (user IDs, host access, capabilities)." },
        { term: "ImageStream", meaning: "Named tags that point at image digests, used for triggers and promotion." },
        { term: "BuildConfig", meaning: "How to build an image in the cluster (S2I, Docker)." },
        { term: "RHCOS", meaning: "Red Hat Enterprise Linux CoreOS, the managed OS of OpenShift nodes." },
        { term: "Cluster Operator", meaning: "An Operator that manages one part of the platform itself." },
        { term: "OLM", meaning: "Operator Lifecycle Manager: installs and updates optional Operators." },
      ],
    }),
  ],
};
