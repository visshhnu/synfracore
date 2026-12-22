// Kubernetes & OpenShift workbook: "Security". Task code and outputs come from
// the run records (runs/kind/<id>.sh, runs/kind-records.json).
import type { PrepSection } from "../types";
import { S, checked, glossary, onceTask, qa } from "./sources";

export const security: PrepSection = {
  slug: "security",
  title: "Security",
  intro: "Who may do what (RBAC), what a pod may be (Pod Security), and what the API server refuses (admission policy). OpenShift's own layer, security context constraints, is in [OpenShift essentials](/prep/k8s-openshift/openshift-essentials).",
  countLabel: "6 tasks, 6 questions",
  items: [
    onceTask("x01", {
      level: "Intermediate", title: "A Role for deployments only, and checking it with can-i", tags: ["rbac", "serviceaccount"],
      sources: [S.rbac], reviewedAgainst: "the Kubernetes RBAC page",
      why: "A CI pipeline should update its own Deployments and nothing else. `kubectl auth can-i --as` proves it without running the pipeline.",
      mistake: ["Binding CI to `cluster-admin` because \"it is only CI\".", "A leaked CI token then owns the cluster. Give a namespaced Role with the verbs it needs."],
      task: "Give the `deployer` ServiceAccount a Role that can update Deployments in its namespace. Ask four can-i questions as that account.",
    }),
    onceTask("x02", {
      level: "Advanced", title: "No more token Secrets: projected tokens and automount off", tags: ["serviceaccount", "tokens"],
      sources: [S.sa], reviewedAgainst: "the Kubernetes service accounts page",
      why: "Since v1.24 a new ServiceAccount gets no long-lived token Secret. Pods get a short-lived **projected** token that the kubelet rotates. A pod that never calls the API should not get one at all.",
      task: "Create a ServiceAccount and count its token Secrets. Run one pod with the default token mount and one with `automountServiceAccountToken: false`, and compare.",
    }),
    onceTask("x03", {
      level: "Intermediate", title: "Pod Security Admission rejects a root pod", tags: ["psa", "pod-security"],
      sources: [S.psa, S.pss], reviewedAgainst: "the Kubernetes Pod Security Admission page",
      why: "Pod Security Admission is built into the API server (stable since v1.25). A namespace label chooses the level: `privileged`, `baseline` or `restricted`.",
      task: "Label a namespace `pod-security.kubernetes.io/enforce=restricted` and try to run a plain busybox pod.",
    }),
    onceTask("x04", {
      level: "Intermediate", title: "A hardened pod that passes `restricted`", tags: ["securitycontext", "pod-security"],
      sources: [S.pss, S.secCtx], reviewedAgainst: "the Kubernetes Pod Security Standards page",
      why: "The error in the previous task is a checklist. Four settings satisfy it: non-root user, seccomp RuntimeDefault, no privilege escalation, all capabilities dropped. A read-only root filesystem is not required, but it is good practice.",
      task: "Write a pod that the `restricted` level admits. Show its user ID and that it cannot write to its root filesystem.",
    }),
    onceTask("x05", {
      level: "Advanced", title: "ValidatingAdmissionPolicy: refuse the `latest` tag", tags: ["admission", "vap", "cel"],
      sources: [S.vap], reviewedAgainst: "the Kubernetes ValidatingAdmissionPolicy page",
      why: "ValidatingAdmissionPolicy (stable since v1.30) writes rules in CEL inside the API server, with no webhook to run or keep available.",
      task: "Write a policy, bound to labelled namespaces, that denies Deployments whose images use `:latest` or no tag. Try one bad and one good Deployment.",
    }),
    onceTask("x06", {
      level: "Basic", title: "List everything an account may do", tags: ["rbac", "audit"],
      sources: [S.rbac], reviewedAgainst: "the Kubernetes RBAC page",
      why: "In an access review, `kubectl auth can-i --list --as=…` answers \"what can this account do here?\" in one command.",
      task: "Give a CI account read access to pods and their logs, then list its rights.",
    }),
    qa("x07", {
      level: "Intermediate", title: "PodSecurityPolicy was removed in 1.25: what replaced it?", tags: ["psp", "psa"],
      sources: [S.psp, S.psa],
      answer: "PodSecurityPolicy was **removed in v1.25**. Its replacement is **Pod Security Admission**: three fixed levels set per namespace by labels, in three modes (`enforce` rejects, `audit` logs, `warn` warns the user). For rules beyond those levels, use ValidatingAdmissionPolicy or a policy engine such as Kyverno or OPA Gatekeeper. A good rollout: `warn` and `audit` at `restricted` first, read the warnings, then `enforce`.",
      v: checked("Read against the Kubernetes PodSecurityPolicy (removed in 1.25) and Pod Security Admission pages on 2026-12-22."),
    }),
    qa("x08", {
      level: "Advanced", title: "Secrets from a vault with External Secrets", tags: ["secrets", "external-secrets"],
      sources: [S.eso, S.secret], volatile: true,
      answer: "The External Secrets Operator reads a value from a store (Vault, AWS Secrets Manager, Azure Key Vault and others) and writes an ordinary Kubernetes Secret. A **SecretStore** or **ClusterSecretStore** says how to reach the store; an **ExternalSecret** says which keys to copy and how often. Use `apiVersion: external-secrets.io/v1`: the `v1beta1` version is no longer served by current releases. Git holds only the ExternalSecret, never the value.",
      v: checked("Read against the External Secrets Operator API docs on 2026-12-22."),
    }),
    qa("x09", {
      level: "Intermediate", title: "Image security in one answer", tags: ["images", "supply-chain"],
      sources: [S.images],
      answer: "1. **Pin** images by tag, and in production by digest (`image@sha256:…`), so the same name always means the same bytes.\n2. **Scan** images in CI and fail on serious, fixable findings.\n3. Use **small base images** with fewer packages to attack.\n4. Pull from your **own registry** with `imagePullSecrets`, not from anywhere on the internet.\n5. **Enforce** it at admission (the `latest` policy in x05 is a start). Signing and verifying images is the next step.",
      v: checked("Read against the Kubernetes images page on 2026-12-22."),
    }),
    qa("x10", {
      level: "Advanced", title: "Which RBAC rights are as good as cluster-admin?", tags: ["rbac", "escalation"],
      sources: [S.rbac],
      answer: "Watch for rights that let someone grant themselves more: **`escalate`** and **`bind`** on roles, **`impersonate`** on users, groups or service accounts, **creating pods** in a namespace (a pod can mount any Secret and use any ServiceAccount there), **reading Secrets** (they may hold tokens), and **`create` on `serviceaccounts/token`**. In a review, look for these first, then for wildcards (`*`).",
      v: checked("Read against the Kubernetes RBAC page (privilege escalation prevention) on 2026-12-22."),
    }),
    qa("x11", {
      level: "Intermediate", title: "Role or ClusterRole, RoleBinding or ClusterRoleBinding?", tags: ["rbac"],
      sources: [S.rbac],
      answer: "A **Role** lists rights inside one namespace; a **ClusterRole** lists rights that can apply anywhere, or to cluster-wide objects such as nodes. The **binding** decides the scope: a **RoleBinding** grants a Role *or a ClusterRole* in its own namespace only; a **ClusterRoleBinding** grants a ClusterRole in every namespace. A common pattern: one ClusterRole `app-deployer`, bound per namespace with RoleBindings.",
      v: checked("Read against the Kubernetes RBAC page on 2026-12-22."),
    }),
    glossary("x12", {
      level: "Basic", title: "Security words", tags: ["glossary"],
      sources: [S.rbac, S.psa, S.vap],
      terms: [
        { term: "Subject", meaning: "Who: a user, a group or a ServiceAccount." },
        { term: "Verb", meaning: "What: get, list, watch, create, update, patch, delete." },
        { term: "ServiceAccount", meaning: "An identity for pods and automation, inside one namespace." },
        { term: "Pod Security Standards", meaning: "Three levels: privileged (anything), baseline (blocks known escalations), restricted (hardened)." },
        { term: "securityContext", meaning: "Pod or container settings: user, group, capabilities, seccomp, read-only root." },
        { term: "Admission", meaning: "Checks after authentication and authorisation, before an object is stored." },
        { term: "CEL", meaning: "Common Expression Language, used by ValidatingAdmissionPolicy." },
      ],
    }),
  ],
};
