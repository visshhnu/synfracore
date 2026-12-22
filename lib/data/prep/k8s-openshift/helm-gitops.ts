// Kubernetes & OpenShift workbook: "Helm & GitOps". Helm tasks come from kind
// run records; the Argo CD manifest is reviewed, not executed. GitOps basics
// (Application, blue-green, canary) are in the DevOps workbook and linked.
import type { PrepSection } from "../types";
import { S, checked, onceTask, qa, reviewed, reviewedTask } from "./sources";

export const helmGitops: PrepSection = {
  slug: "helm-gitops",
  title: "Helm & GitOps",
  intro: "Package with Helm, deliver with Argo CD. The Helm tasks ran with Helm v4. The GitOps basics (an Argo CD Application, blue-green, canary) are in the [DevOps workbook's GitOps section](/prep/devops/gitops); this section adds what platform interviews ask next. Step-by-step: [Helm labs](/academies/devops/helm/labs).",
  countLabel: "4 tasks, 4 questions",
  items: [
    onceTask("g01", {
      level: "Basic", title: "Create, lint and render a chart without a cluster", tags: ["helm", "template"],
      sources: [S.helmIntro], reviewedAgainst: "the Helm docs",
      why: "`helm template` shows exactly what would be applied. It is the fastest way to check a values change, and it is how GitOps tools render charts.",
      task: "Create a starter chart, lint it, and render it twice: once with 3 replicas, once with a different image tag.",
      after: [{ md: "The `Pod` with the `busybox` image is the starter chart's test hook (`templates/tests/`), run only by `helm test`." }],
    }),
    onceTask("g02", {
      level: "Intermediate", title: "A failed upgrade that rolls itself back", tags: ["helm", "upgrade", "rollback"],
      sources: [S.helmUpgrade, S.helmRollback, S.helmOverview], reviewedAgainst: "the Helm upgrade and rollback docs", volatile: true,
      why: "With `--wait` and `--rollback-on-failure` (Helm v4's name for v3's `--atomic`), a release whose pods never become ready goes back to the last good revision by itself.",
      mistake: ["Running `helm upgrade` without `--wait`.", "Helm reports success as soon as the objects are accepted, even if every new pod then fails."],
      task: "Install a chart, upgrade it to a missing image tag with `--wait --rollback-on-failure`, then read the release history and the values in use.",
    }),
    onceTask("g03", {
      level: "Intermediate", title: "Which value wins? -f files and --set", tags: ["helm", "values"],
      sources: [S.helmValues], reviewedAgainst: "the Helm values files docs",
      why: "Values merge in order: the chart's `values.yaml`, then each `-f` file left to right, then `--set`. The last one wins, key by key.",
      task: "Render a chart with two values files and a `--set`, and see which `replicaCount` and port end up in the output.",
    }),
    reviewedTask("g04", {
      level: "Intermediate", title: "An Argo CD Application with automated sync, prune and self-heal", tags: ["argocd", "gitops"],
      sources: [S.argoApp, S.argoSync],
      task: "Write an Application that deploys the `shop` chart from Git into `shop-prod`, deletes what was removed from Git, and undoes manual changes.",
      solution: [{ label: "Solution (Argo CD Application)", lang: "yaml", code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example.com/synfracore/shop-deploy.git
    targetRevision: main
    path: charts/shop
    helm:
      valueFiles: [values-prod.yaml]
  destination:
    server: https://kubernetes.default.svc
    namespace: shop-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions: [CreateNamespace=true]` }],
      expected: "The app shows **Synced** and **Healthy**. A `kubectl scale` by hand is reverted at the next reconcile (self-heal); a file deleted from Git removes its object (prune).",
      v: reviewed("an Argo CD installation", "Reviewed against the Argo CD declarative setup and automated sync docs on 2026-12-22, not executed (Argo CD was not installed on the practice cluster)."),
    }),
    qa("g05", {
      level: "Intermediate", title: "Helm hooks versus Argo CD sync phases and waves", tags: ["helm", "argocd", "hooks"],
      sources: [S.helmHooks, S.argoWaves],
      answer: "**Helm hooks** run objects at points in a release: `pre-install`, `post-install`, `pre-upgrade`, `post-upgrade` and others (for example a database migration Job as `pre-upgrade`). `helm.sh/hook-delete-policy` decides when the hook object is cleaned up.\n\n**Argo CD** has its own **phases**: `PreSync`, `Sync`, `PostSync` (and `SyncFail`). A failing PreSync hook stops the sync. **Sync waves** (`argocd.argoproj.io/sync-wave`, an integer) order objects inside a phase, lowest first. When Argo CD renders a Helm chart, it maps Helm hook annotations onto its own phases.",
      v: checked("Read against the Helm chart hooks and Argo CD sync phases and waves docs on 2026-12-22."),
    }),
    qa("g06", {
      level: "Advanced", title: "One Application per cluster or per team: ApplicationSet", tags: ["argocd", "applicationset"],
      sources: [S.argoAppSet],
      answer: "An **ApplicationSet** generates many Applications from one template. **Generators** supply the parameters: a **List** (fixed values), **Cluster** (every cluster Argo CD knows), **Git** (one app per folder or file), **Matrix** and **Merge** (combine generators), **Pull Request** (preview environments) and more. Typical use: one ApplicationSet with a Git directory generator gives every team folder its own Application, without hand-written YAML per team.",
      v: checked("Read against the Argo CD ApplicationSet generators docs on 2026-12-22."),
    }),
    qa("g07", {
      level: "Intermediate", title: "Helm charts in an OCI registry", tags: ["helm", "oci"],
      sources: [S.helmOci],
      answer: "Charts can live in any OCI registry, next to images: `helm push shop-1.4.0.tgz oci://registry.example.com/charts`, then `helm install web oci://registry.example.com/charts/shop --version 1.4.0`. Use the same registry access controls and scanning as for images. This workbook's setup installed Envoy Gateway this way, from `oci://docker.io/envoyproxy/gateway-helm`.",
      v: checked("Read against the Helm OCI registries page on 2026-12-22."),
    }),
    qa("g08", {
      level: "Scenario", title: "Helm or Kustomize or both?", tags: ["helm", "kustomize"],
      sources: [S.helmIntro],
      answer: "**Helm** packages and versions an app with templates and values, which suits software you ship to many users or clusters. **Kustomize** (built into `kubectl apply -k`) patches plain YAML per environment without templates, which suits your own services. Both are common. A reasonable answer: \"Vendor software comes in as a Helm chart, pinned by version. Our own services use Kustomize overlays. Argo CD renders both from Git.\"",
      v: checked("Read against the Helm docs on 2026-12-22."),
    }),
  ],
};
