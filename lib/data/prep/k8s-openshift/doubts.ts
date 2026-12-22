// Kubernetes & OpenShift workbook: "Common doubts". Teaching content; facts
// that change carry their source and date.
import type { PrepSection } from "../types";
import { S, checked, ocpChecked, qa } from "./sources";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Common doubts",
  intro: "Eight honest answers before you start: titles, certificates, practice clusters and how deep to go.",
  items: [
    qa("w01", { level: "Basic", title: "Kubernetes engineer, OpenShift administrator, platform engineer: what is the difference?", tags: ["role"],
      answer: "- **Kubernetes engineer**: builds and runs clusters and helps teams use them; often on a cloud's managed Kubernetes.\n- **OpenShift administrator**: the same work on Red Hat OpenShift, with more weight on its own tools (Operators, SCCs, updates, `oc adm`).\n- **Platform engineer**: builds the internal product on top (templates, GitOps, a portal) so other teams can deliver on their own.\n\nAdverts mix the titles; read the duties." }),
    qa("w02", { level: "Basic", title: "Do I need a certificate (CKA, CKAD, Red Hat)?", tags: ["certification"],
      answer: "Not to get interviews, but a hands-on certificate helps when you have no production Kubernetes on your CV, because the exams are practical. Whatever you choose, interviewers test the same things: can you find why a pod is failing, and do you understand what you typed. This workbook trains those. Check the current exam details on the certifying body's own site before you book." }),
    qa("w03", { level: "Basic", title: "Can I practise without a cloud account?", tags: ["practice"],
      answer: "Yes. Every Kubernetes task here was run on **kind** (Kubernetes in Docker) on one computer, and it costs nothing. For OpenShift, **OpenShift Local** runs a single-node cluster on a laptop (it needs a free Red Hat account and plenty of memory). The OpenShift items in this workbook were reviewed against the Red Hat docs, not run, and each one says so." }),
    qa("w04", { level: "Basic", title: "Which Kubernetes version should I learn?", tags: ["versions"], sources: [S.releases, S.kindRelease], volatile: true,
      answer: "Learn on a **supported** version and know which one you used. The tasks here ran on Kubernetes **v1.37.0** (kind v0.33.0's default node image) on 2026-12-22. On that date the newest release was 1.38, and 1.36–1.38 were supported, with 1.35 until 2027-02-28. Core objects change slowly; what changes is the list of deprecated and removed APIs, so read it for each version you meet.",
      v: checked("Read against the Kubernetes releases page and the kind v0.33.0 release notes on 2026-12-22.") }),
    qa("w05", { level: "Basic", title: "Which OpenShift version is this workbook about?", tags: ["versions", "openshift"], sources: [S.ocpRelease, S.ocp50], volatile: true,
      answer: "The OpenShift items were reviewed against the Red Hat documentation source for **OCP 4.22** (based on Kubernetes 1.35) and **OpenShift 5.0** (based on Kubernetes 1.36). The cited pages match between the two, except where an item says otherwise. If your employer runs an older 4.x, most items still apply; the deprecated DeploymentConfig and the removed OpenShift SDN tell you what to expect there.",
      v: ocpChecked("the OCP 4.22 and OpenShift 5.0 'about this release' notes.") }),
    qa("w06", { level: "Basic", title: "How much YAML do I need to write from memory?", tags: ["yaml", "interview"],
      answer: "Little. Know the shape of a Deployment, a Service and a pod's `containers` block, and use `kubectl create ... --dry-run=client -o yaml` and `kubectl explain` for the rest ([c09](/prep/k8s-openshift/core-objects#c09)). Interviewers care more that you can read a manifest and spot the mistake than that you type it without help." }),
    qa("w07", { level: "Basic", title: "Should I learn Helm, Kustomize or Argo CD first?", tags: ["tools"],
      answer: "Kubernetes objects first; then **Helm**, because almost all third-party software ships as a chart; then **Argo CD**, which renders Helm and Kustomize from Git. Kustomize is small enough to learn in an afternoon once you know plain YAML ([g08](/prep/k8s-openshift/helm-gitops#g08))." }),
    qa("w08", { level: "Basic", title: "Where do I start if I have one week?", tags: ["plan"],
      answer: "Use the [one-hour plan](/prep/k8s-openshift/one-hour-plan) to set up kind, then do the Troubleshooting tasks t01–t08, the Core objects tasks, and the interview questions i01–i24, aloud. If the role says OpenShift, add [OpenShift essentials](/prep/k8s-openshift/openshift-essentials). The [3-week plan](/prep/k8s-openshift/study-plan) is the full route." }),
  ],
};
