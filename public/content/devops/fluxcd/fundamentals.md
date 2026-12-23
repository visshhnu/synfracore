# FluxCD

GitOps pull model: GitRepository, Kustomize overlays, HelmRelease and image automation.


## 🔄 What is FluxCD?

FluxCD is a **GitOps operator for Kubernetes**. It continuously watches your Git repository and automatically syncs your Kubernetes cluster to match whatever is in Git. If a Helm values file changes in Git, Flux applies that change to the cluster. If someone manually edits a resource in the cluster, Flux detects the drift and reverts it.


Flux uses a **pull model** — agents running inside the cluster pull the desired state from Git. The cluster initiates contact with Git, not the other way around. No external CI/CD system needs access to the cluster API server.


#### FluxCD vs ArgoCD — key differences
|  | FluxCD | ArgoCD |
|---|---|---|
| UI | `flux` CLI; no web UI in Flux itself (separate projects such as the Headlamp Flux plugin add one) | Web dashboard built in |
| Architecture | Separate controllers (source, kustomize, helm, notification; image controllers optional) | API server, repo server and application controller behind one UI/API |
| Image automation | Flux's own optional image controllers write new image tags back to Git (not installed by default) | Argo CD Image Updater (a separate argoproj-labs project) |
| Kustomize | First-class native support | Supported as a source type |
| Bootstrap | flux bootstrap installs Flux AND stores its config in Git | Manual install + separate app config |
| Multi-tenancy | Namespace-scoped by design | Projects for isolation |


#### The pull model — why it is more secure

Push model (old way): CI/CD pipeline runs `kubectl apply` from outside the cluster. The pipeline needs cluster credentials stored somewhere. Cluster API server must be reachable from the internet or CI system. Pull model (Flux): controllers inside the cluster check Git on the interval you set (for example every minute). The cluster never exposes its API to external systems. Git credentials are stored as K8s secrets inside the cluster. Much smaller attack surface.


## 🚀 Bootstrap and Core Resources


#### Bootstrap — install Flux and store its own config in Git

The bootstrap command does two things at once: installs Flux controllers in the cluster, and commits the Flux configuration to your Git repository. Flux then manages itself — it will update its own controllers when you change the config in Git.


```bash
# Install Flux CLI
brew install fluxcd/tap/flux   # macOS
curl -s https://fluxcd.io/install.sh | sudo bash  # Linux

# Bootstrap to GitHub — installs Flux AND commits config to Git
flux bootstrap github \
--owner=myorg \
--repository=fleet-infra \
--branch=main \
--path=clusters/production \
--personal

# After bootstrap: Flux controllers run in flux-system namespace
# AND the Git repo has a flux-system/ folder with Flux config committed
kubectl get pods -n flux-system
```


#### Core Flux CRDs — the resources you create
| Resource | What it does |
|---|---|
| GitRepository | Defines a Git repo to watch. Source Controller fetches on schedule or webhook. |
| Kustomization | Applies a path from the GitRepository to the cluster. Can use Kustomize or plain YAML. |
| HelmRepository | Defines a Helm chart repo (HTTP or OCI) to watch. |
| HelmRelease | Manages a Helm release — reconciled continuously like a GitOps-managed helm upgrade. |
| ImageRepository | Watches a container registry for new image tags. |
| ImagePolicy | Selects which image tag to use (semver, regex, alphabetical). |
| ImageUpdateAutomation | Commits the new image tag back to Git automatically. |

```yaml
# GitRepository — watch a repo every 1 minute
apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: payment-service
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/company/payment-service
  ref:
    branch: main
---
# Kustomization — apply ./deploy folder from the GitRepository
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: payment-service
  namespace: flux-system
spec:
  interval: 5m
  path: ./deploy
  prune: true          # delete resources removed from Git
  sourceRef:
    kind: GitRepository
    name: payment-service
  targetNamespace: production
```


## 🗂️ Kustomize — Environment Overlays


#### What is Kustomize?

Kustomize lets you customise Kubernetes YAML for different environments without templates or placeholders. You define base manifests once, then create per-environment overlays that patch specific fields. No Go template syntax — just plain Kubernetes YAML with structured patches.


#### Base + overlay directory structure

```text
deploy/
├── base/
│   ├── kustomization.yaml     # lists base resources
│   ├── deployment.yaml        # base: 2 replicas, image tag = latest
│   └── service.yaml
└── overlays/
    ├── dev/
    │   └── kustomization.yaml     # patch: 1 replica, dev namespace
    ├── staging/
    │   └── kustomization.yaml     # patch: 3 replicas, staging namespace
    └── production/
        ├── kustomization.yaml     # patch: 5 replicas, prod namespace
        └── resource-patch.yaml    # higher CPU/memory limits
```


```yaml
# overlays/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: production
resources:            # "bases:" is deprecated; list bases here
- ../../base
images:
- name: myapp
  newTag: v2.1.0      # override image tag for production
patches:              # replaces the deprecated "patchesStrategicMerge:"
- path: resource-patch.yaml   # patch replicas and CPU/memory limits
```

```yaml
# overlays/production/resource-patch.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-api
spec:
  replicas: 5
  template:
    spec:
      containers:
      - name: payment-api
        resources:
          requests: { cpu: "500m", memory: "512Mi" }
          limits:   { cpu: "2", memory: "2Gi" }
```


#### Kustomize vs Helm
|  | Kustomize | Helm |
|---|---|---|
| Approach | Base + patches — plain YAML | Templates with values (Go templating) |
| Packaging | A folder of YAML; built into kubectl (`kubectl apply -k`) | Charts, versioned and published to a chart repository or OCI registry |
| Release tracking | None — each apply just sets the desired state | Each install/upgrade is a release with history and rollback |
| Best for | Your own apps across environments | Third-party software and reusable packages |

Flux handles both: a `Kustomization` applies plain or Kustomize YAML, and a `HelmRelease` installs and upgrades a chart.


## ⎈ HelmRelease — Helm Charts the GitOps Way

A `HelmRepository` tells Flux where charts live; a `HelmRelease` says which chart, which version range and which values. The helm-controller installs it, and upgrades it whenever Git or the chart repository changes. API versions below are the ones Flux v2.10.2 serves (`flux install --export`, checked 2026-12-23).

```yaml
apiVersion: source.toolkit.fluxcd.io/v1
kind: HelmRepository
metadata:
  name: podinfo
  namespace: flux-system
spec:
  interval: 1h                 # how often to re-read the chart index
  url: https://stefanprodan.github.io/podinfo
---
apiVersion: helm.toolkit.fluxcd.io/v2
kind: HelmRelease
metadata:
  name: podinfo
  namespace: flux-system
spec:
  interval: 10m                # re-check for drift and new chart versions
  targetNamespace: production
  install:
    createNamespace: true
  chart:
    spec:
      chart: podinfo
      version: "6.x"           # any 6.x chart; Flux upgrades within this range
      sourceRef:
        kind: HelmRepository
        name: podinfo
  values:                      # same as helm install --set / -f values.yaml
    replicaCount: 2
```

```bash
flux get helmreleases -A          # READY True + "Helm install succeeded"
flux reconcile helmrelease podinfo -n flux-system --with-source   # don't wait for the interval
```


## 🖼️ Image Automation — New Tags Written Back to Git

Image automation closes the loop: a new image in the registry becomes a Git commit, and the normal GitOps sync deploys it. Its controllers are optional, so add them when you bootstrap: `--components-extra=image-reflector-controller,image-automation-controller` (fluxcd.io image-update guide, checked 2026-12-23).

| Resource | Job |
|---|---|
| ImageRepository | Scans a registry for the tags of one image |
| ImagePolicy | Picks the newest tag that matches a rule (semver range, alphabetical or numerical) |
| ImageUpdateAutomation | Rewrites marked lines in Git and pushes a commit |

```yaml
apiVersion: image.toolkit.fluxcd.io/v1
kind: ImageRepository
metadata:
  name: podinfo
  namespace: flux-system
spec:
  image: ghcr.io/stefanprodan/podinfo
  interval: 5m
---
apiVersion: image.toolkit.fluxcd.io/v1
kind: ImagePolicy
metadata:
  name: podinfo
  namespace: flux-system
spec:
  imageRepositoryRef:
    name: podinfo
  policy:
    semver:
      range: ">=6.0.0 <7.0.0"   # newest 6.x release
---
apiVersion: image.toolkit.fluxcd.io/v1
kind: ImageUpdateAutomation
metadata:
  name: flux-system
  namespace: flux-system
spec:
  interval: 30m
  sourceRef:
    kind: GitRepository
    name: flux-system
  git:
    checkout:
      ref:
        branch: main
    commit:
      author:
        name: fluxcdbot
        email: fluxcdbot@users.noreply.github.com
      messageTemplate: "chore: update images"
    push:
      branch: main
  update:
    path: ./clusters/production
    strategy: Setters           # only lines carrying a $imagepolicy marker change
```

The marker is a comment on the line Flux may rewrite, naming `<namespace>:<policy>`:

```yaml
    spec:
      containers:
      - name: podinfo
        image: ghcr.io/stefanprodan/podinfo:6.5.0 # {"$imagepolicy": "flux-system:podinfo"}
```

The SynfraCore team ran the HelmRelease and the ImageRepository + ImagePolicy above on 2026-12-23 on kind, with Flux v2.10.2. The HelmRelease installed podinfo, and the policy picked the newest 6.x tag from ghcr.io. ImageUpdateAutomation needs a Git repository Flux can push to, so it was only checked with a server-side dry run. Run record: `scripts/labs/runs/2026-12-23/lesson7-flux.txt`.


## 🎯 Interview Questions

**Q: Someone ran `kubectl edit` on a Deployment that Flux manages. What happens?**
At the next reconcile (the Kustomization's `interval`), the kustomize-controller applies Git's version again, so the manual change is reverted. Flux uses server-side apply, so it puts back only the fields it manages; fields it never set are left alone. To change the Deployment for good, change Git. To stop Flux for a while, run `flux suspend kustomization <name>`.

**Q: What does `prune: true` do, and when is it dangerous?**
It deletes objects from the cluster when they are removed from Git. It's dangerous when someone moves or renames files in a way that removes objects from the Kustomization's path by accident: Flux will delete them. Review path changes as carefully as deletions.

**Q: Why does Flux need `--components-extra` for image automation?**
The image-reflector and image-automation controllers are not installed by default. They read registries and write to Git, so they need registry and Git push credentials. A cluster that only syncs from Git doesn't need that extra access.
