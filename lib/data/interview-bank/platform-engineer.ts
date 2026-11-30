import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/devops/{platform-
// engineering,backstage,kubernetes,argocd,terraform,helm}/*, public/content/
// infrastructure/helm/* (the registry's alias target for devops/helm),
// public/content/security/devsecops/*, public/content/cloud/cost-
// optimization/*, and public/content/ai/{llmops,ai-agents}/* for the ai-era
// topic. No text copied verbatim from any source; every answer is original
// wording built around the same underlying facts. Evergreen by design: no
// hard-coded version numbers, dates, or salary figures.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── idp-golden-paths (6: 2 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-idp-001",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "fresher",
    question: "What's an Internal Developer Platform, and how is it actually different from just writing good infrastructure documentation?",
    answer:
      "An Internal Developer Platform is a self-service layer — APIs, templates, a portal — that lets product teams provision infrastructure and deploy applications without needing to become infrastructure experts themselves. Documentation, by contrast, still requires the reader to manually carry out every step correctly, every single time they need to do it, with nothing stopping a step being skipped, done out of order, or done slightly wrong under time pressure. A platform doesn't just describe the right way to do something — it makes the right way the only path actually taken by default, because following it is genuinely easier than doing it manually, which is the real difference between information being available and a process actually being adopted in practice.",
    lookFor: [
      "defines an IDP as a self-service layer, not a documentation set",
      "explains documentation still requires manual, correct execution every single time, with room for error",
      "connects 'making the right way the easy way' to actual adoption, not just availability of information",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "fundamentals" },
  },
  {
    id: "platform-engineer-idp-002",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "fresher",
    question: "What is a 'golden path' in platform engineering, and why does calling it a path matter more than calling it a standard?",
    answer:
      "A golden path is a pre-built, opinionated template or workflow for a common task — standing up a new service, deploying to production — that bakes in an organization's actual security, observability, and reliability defaults rather than leaving each team to assemble them from scratch. Calling the same thing a 'standard' implies a rule someone has to remember and consciously choose to follow, with real room to quietly deviate from it under deadline pressure. Calling it a path implies something closer to the literal route most developers end up taking by default, specifically because it's genuinely the easiest option available, not because it's documented somewhere as the preferred one. That distinction is the whole point — a standard depends on discipline, a path depends on it actually being the easier choice.",
    lookFor: [
      "defines a golden path as a pre-built template embedding real security/observability/reliability defaults",
      "distinguishes 'a path taken by default because it's easier' from 'a standard someone has to remember to follow'",
      "connects real adoption to ease of use, not just documentation or availability",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "intermediate" },
  },
  {
    id: "platform-engineer-idp-003",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "mid",
    question: "A platform team ships a golden path for deploying a new service, but adoption after three months is close to zero. What would you actually investigate before concluding developers just don't want to use it?",
    answer:
      "First check whether the golden path is genuinely faster and easier end to end than whatever existing manual process it's competing against — a golden path existing on paper doesn't automatically mean it beats the status quo developers already know well; if it's not a clear, real improvement, there's no actual reason for anyone to switch regardless of how well it was built. Second, check whether it was actually promoted and onboarded with real teams, or simply published and assumed to be discovered — a genuinely good golden path that nobody was walked through adopting can sit unused for the same reason a great feature nobody announced goes unnoticed. Third, look for one specific missing capability that silently pushes teams back to their old process the moment they hit it — a single real gap in an otherwise solid golden path is often enough to make people quietly abandon it rather than work around it and report back.",
    lookFor: [
      "checks whether the golden path is genuinely easier than the status quo it's competing against, not assumed better by default",
      "checks whether it was actually communicated and onboarded, not just published and left to be discovered",
      "looks for a specific missing capability causing silent fallback to the old process, rather than assuming general disinterest",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "troubleshooting" },
  },
  {
    id: "platform-engineer-idp-004",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "mid",
    question: "Platform Engineering and DevOps culture both aim at faster, safer delivery. What's the actual organizational difference between them?",
    answer:
      "DevOps, as a culture and set of practices, generally describes product teams owning their own deployments end to end — the same people who write a service are also responsible for shipping and running it. Platform Engineering introduces a distinct team whose job is explicitly to build the infrastructure layer that other teams then consume, treating that infrastructure as a real internal product with its own actual users, rather than every single product team independently reinventing its own deployment tooling from scratch. One reasonable way to understand Platform Engineering is as a practical response to DevOps at real organizational scale — 'every team fully owns everything' works fine with a handful of teams, but stops scaling cleanly once there are dozens of teams each separately solving the exact same underlying infrastructure problems.",
    lookFor: [
      "explains DevOps as team-level ownership of deployment end to end",
      "explains Platform Engineering as a distinct team building infrastructure as a product for other teams to consume",
      "frames Platform Engineering as a response to DevOps not scaling cleanly once there are many teams, not a replacement for it",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "overview" },
  },
  {
    id: "platform-engineer-idp-005",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "mid",
    question: "What does it actually mean to treat developers as 'internal customers' on a platform team, and what's the practical risk of not doing so?",
    answer:
      "It means designing the golden path and the platform's self-service APIs around what genuinely reduces developers' day-to-day friction, and actually listening to their real usage patterns and complaints — the same discipline a product team applies to paying external customers, rather than building what the platform team assumes should be useful and moving on. The practical risk of skipping this is building infrastructure that's technically correct by every internal measure but genuinely painful to actually use day to day. Developers experiencing that pain don't file a calm ticket and wait — they quietly route around the platform with their own shadow infrastructure or manual workarounds, which defeats the entire point of having built it, even though the platform technically exists and technically works exactly as designed.",
    lookFor: [
      "explains treating developers as customers means designing around their real friction and actual feedback, not assumed needs",
      "names the concrete risk — a technically-correct but genuinely painful-to-use platform",
      "connects that risk to developers routing around the platform with shadow workarounds, defeating its purpose",
    ],
    lesson: { academy: "devops", technology: "backstage", section: "fundamentals" },
  },
  {
    id: "platform-engineer-idp-006",
    role: "platform-engineer",
    topic: "idp-golden-paths",
    level: "senior",
    question: "How would you actually decide whether a given capability belongs centralized on the platform, offered as self-service, versus left for individual product teams to build for themselves?",
    answer:
      "The deciding signal is genuine commonality — whether many teams actually need roughly the same thing, which makes a strong case for centralizing it once, versus teams' real requirements genuinely diverging from each other, which makes a weak case, since a single shared version would end up either too rigid for teams with different needs or too complicated trying to cover every variant at once. Centralizing something that's actually divergent across teams produces a platform feature nobody's fully satisfied with, that the platform team is now committed to maintaining indefinitely on everyone's behalf. Leaving something that's genuinely common for every team to independently reinvent produces duplicated effort and inconsistent quality across the organization for no real benefit. The practical test is looking honestly at how many teams would adopt a shared version exactly as built, versus how many would immediately need meaningfully different behavior that a shared version can't reasonably accommodate.",
    lookFor: [
      "names genuine commonality across teams' actual needs as the deciding signal, not simply 'is this infrastructure-shaped'",
      "explains the cost of wrongly centralizing something genuinely divergent — a rigid or overly complex shared feature",
      "explains the cost of wrongly leaving something genuinely common decentralized — duplicated effort and inconsistent quality",
    ],
    followUp: "A capability looks common today but you suspect teams' needs will diverge within a year. Does that change your answer?",
    lesson: { academy: "devops", technology: "platform-engineering", section: "advanced" },
  },

  // ───────────────────────── k8s-multi-tenancy (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-k8s-mt-001",
    role: "platform-engineer",
    topic: "k8s-multi-tenancy",
    level: "fresher",
    question: "What does 'multi-tenancy' actually mean on a shared Kubernetes cluster, and what's the simplest mechanism for keeping tenants apart?",
    answer:
      "Multi-tenancy means several teams or workloads genuinely share the same underlying cluster and nodes while still being kept logically separate from each other — rather than each team getting its own fully dedicated cluster. The simplest separation mechanism is the namespace: each tenant gets its own namespace, and RBAC rules then scope what a tenant's identities are actually allowed to do strictly within their own namespace. In practice this means one team's workloads, configuration, and secrets aren't visible to or modifiable by another team's identities by default, even though the actual compute underneath — the nodes themselves — is genuinely shared infrastructure running everyone's workloads side by side.",
    lookFor: [
      "defines multi-tenancy as logical separation on genuinely shared underlying infrastructure",
      "names the namespace as the basic separation unit, not a dedicated cluster per tenant",
      "connects RBAC scoping to namespaces as what actually enforces the separation between tenants",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "fundamentals" },
  },
  {
    id: "platform-engineer-k8s-mt-002",
    role: "platform-engineer",
    topic: "k8s-multi-tenancy",
    level: "mid",
    question: "Namespaces alone don't stop one tenant's workload from starving another tenant's workload of CPU or memory on a shared cluster. What else is actually needed?",
    answer:
      "A quota mechanism that caps total resource consumption per namespace, paired with a per-container default/maximum limit mechanism applied within it, are both needed together — the quota bounds how much the entire namespace can consume in total, and the per-container limits catch individual pods that don't specify their own resource settings, so neither one left alone fully closes the gap. Without both in place, a namespace boundary is purely organizational — it separates who owns what on paper, but one tenant's workload can still consume unbounded capacity on the shared nodes underneath and degrade every other tenant's workload running on those same nodes, regardless of which namespace anything nominally belongs to.",
    lookFor: [
      "names a namespace-level resource quota and a per-container default/max limit mechanism specifically, not just 'set some limits'",
      "explains namespaces alone provide no actual resource isolation between tenants",
      "connects the gap to one tenant being able to degrade other tenants sharing the same underlying nodes",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "intermediate" },
  },
  {
    id: "platform-engineer-k8s-mt-003",
    role: "platform-engineer",
    topic: "k8s-multi-tenancy",
    level: "mid",
    question: "A platform team wants tenants to be unable to even see that other teams' namespaces exist via the Kubernetes API, not just unable to modify anything inside them. Is RBAC alone sufficient for this?",
    answer:
      "RBAC can cleanly deny write and modify actions, but a tenant whose role happens to include any cluster-scoped list or get permission can still potentially discover that other namespaces exist — and depending on exactly how the role is scoped, possibly some surface-level metadata about them — even with zero permission to actually touch any resource inside them. Genuine namespace-level invisibility typically requires deliberately namespace-scoped RBAC roles rather than roles granting any cluster-wide listing, and for a genuinely strict isolation requirement, it's worth questioning whether a shared cluster is even the right model at all versus fully separate clusters per tenant. 'Cannot modify' and 'cannot discover it exists' are two genuinely different guarantees that have to be designed for separately — one doesn't imply the other by default.",
    lookFor: [
      "explains RBAC denying write access doesn't automatically prevent discovering that other namespaces exist",
      "distinguishes 'cannot modify' from 'cannot discover it exists' as two separate guarantees needing separate design",
      "raises that genuinely strict isolation might need namespace-scoped (not cluster-scoped) roles, or even separate clusters",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "troubleshooting" },
  },
  {
    id: "platform-engineer-k8s-mt-004",
    role: "platform-engineer",
    topic: "k8s-multi-tenancy",
    level: "senior",
    question: "Two tenants share a cluster. Both need their workloads to reach the public internet, but tenant A's compliance requirement explicitly forbids any network path at all from their namespace to tenant B's. How do you actually guarantee this, rather than just configure it and assume it holds?",
    answer:
      "A default-deny network policy with explicit, narrow allow rules per namespace is the right mechanism, but it isn't by itself a guarantee — enforcement depends entirely on the cluster's networking plugin actually implementing that policy type correctly, and not every plugin does, with some implementing only a partial subset. Confirming the specific cluster's networking layer genuinely enforces the policy as written is part of the real guarantee, not something to assume just because the policy applies cleanly without an error. Beyond that, the actual verification is testing it directly — attempting the forbidden connection from inside tenant A's namespace once the policy is live and confirming the attempt is genuinely blocked, rather than trusting that syntactically correct policy YAML implies correct live behavior. A policy that's valid but silently unenforced by the underlying network layer provides exactly zero real isolation despite looking fully configured on paper.",
    lookFor: [
      "names a default-deny network policy with explicit allows as the mechanism, but explicitly not sufficient as a guarantee by itself",
      "explains this depends on the cluster's networking plugin actually enforcing that policy type, which isn't universal",
      "insists on directly testing that the forbidden connection is actually blocked, not trusting the policy's existence",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "advanced" },
  },

  // ───────────────────────── gitops (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "platform-engineer-gitops-001",
    role: "platform-engineer",
    topic: "gitops",
    level: "fresher",
    question: "What problem does a GitOps controller actually solve that a CI pipeline running a direct cluster-apply step doesn't?",
    answer:
      "A CI system that applies manifests directly to a cluster needs standing, long-lived credentials with real cluster access stored somewhere inside the CI platform itself — a genuine, persistent attack surface sitting outside the cluster entirely. It also means tracing exactly who changed what, and when, depends on CI build logs, which can be rotated out, deleted, or simply not retained long enough to investigate something after the fact. A GitOps controller inverts this model: it runs inside the cluster itself and pulls the desired state from Git, so no external system ever needs direct write access to the cluster at all, and every applied change traces back to an immutable, permanently-retained Git commit instead of a log entry that might already be gone by the time anyone goes looking for it.",
    lookFor: [
      "explains the real risk of a CI system holding standing, long-lived cluster credentials",
      "explains build-log-based audit trails can be rotated out or deleted before anyone needs them",
      "explains the pull-based model removes the need for any external system to hold direct cluster access at all",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "fundamentals" },
  },
  {
    id: "platform-engineer-gitops-002",
    role: "platform-engineer",
    topic: "gitops",
    level: "fresher",
    question: "What's the real difference between a GitOps application reporting 'in sync with Git' and reporting 'healthy,' and why does conflating the two cause real problems?",
    answer:
      "Being in sync with Git answers whether the live cluster's actual state matches what's declared in Git — purely about whether the latest manifests were applied. Being healthy answers a completely separate question: whether the deployed workload is actually functioning correctly right now. An application can genuinely be fully in sync and still unhealthy at the same moment — everything in the manifest got applied faithfully, exactly as committed, yet the pods it produced keep failing and restarting because the manifest itself specifies something broken from the start, such as an image reference pointing nowhere real. Treating 'in sync' as equivalent to 'deployment succeeded' misses this distinction entirely, because being in sync only confirms that the apply operation itself went through, not that anything useful or functioning actually came out of it on the other side.",
    lookFor: [
      "explains 'in sync' means cluster state matches Git, 'healthy' means the workload is actually functioning",
      "gives a concrete scenario where the two genuinely diverge — in sync but unhealthy",
      "explains why conflating the two is a real, common mistake, not just a theoretical distinction",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "overview" },
  },
  {
    id: "platform-engineer-gitops-003",
    role: "platform-engineer",
    topic: "gitops",
    level: "mid",
    question: "Someone runs a manual edit directly against a Kubernetes resource that a GitOps controller manages. What actually happens, and why might a platform team deliberately configure the controller not to auto-revert it?",
    answer:
      "The GitOps controller continuously compares the live cluster state against Git and flags the manual change as drift, marking that application out of sync. Whether it then automatically reverts the change depends entirely on whether self-healing is enabled for that application — if it is, the manual edit gets silently overwritten the next time the controller reconciles; if it's turned off, the drift stays visible in the tool's own status but is left alone until someone explicitly triggers a sync. Some platform teams deliberately leave self-healing off for production specifically so that an urgent manual fix applied during a live incident doesn't get silently wiped out before the team has also had a chance to land the equivalent, permanent fix properly back in Git.",
    lookFor: [
      "explains the controller detects the manual change as drift and marks the application out of sync",
      "explains self-healing determines whether the change gets automatically reverted or just flagged and left alone",
      "gives the real reason some teams leave self-healing off — protecting an emergency manual fix until Git catches up",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "intermediate" },
  },
  {
    id: "platform-engineer-gitops-004",
    role: "platform-engineer",
    topic: "gitops",
    level: "mid",
    question: "A team removes a Deployment from their Git-tracked manifests, expecting it to disappear from the cluster on the next sync — but it's still running. What's actually going on?",
    answer:
      "Without an explicit pruning option enabled, most GitOps controllers only add and update resources that are currently present in Git — removing something from Git doesn't, by itself, trigger that resource's deletion from the live cluster, because the controller's default reconciliation behavior is additive toward what IS declared, not a removal of whatever ISN'T. With pruning explicitly enabled, a resource that's no longer present in Git genuinely does get deleted on the next sync — which is exactly why pruning tends to be handled carefully in production: it performs a real, irreversible deletion operation, not simply 'the controller stops paying attention to this resource' the way someone might reasonably assume removing a line from a file would behave.",
    lookFor: [
      "explains without pruning explicitly enabled, removing something from Git doesn't delete it from the cluster",
      "explains the default reconciliation behavior is additive toward what's declared, not removal of what's absent",
      "explains pruning performs an actual, irreversible deletion, which is why it's treated carefully",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "troubleshooting" },
  },
  {
    id: "platform-engineer-gitops-005",
    role: "platform-engineer",
    topic: "gitops",
    level: "senior",
    question: "You run one shared GitOps controller instance serving 20 different teams. What actually stops one team's application definition from targeting another team's cluster namespace, by mistake or on purpose?",
    answer:
      "Without an explicit scoping mechanism in place, every application defined on a shared instance effectively defaults to the same broad reach as the controller's own service account — nothing structurally stops one team's application definition from naming a completely different team's namespace as its destination, whether by a genuine mistake or deliberate misuse. The actual mechanism is a project-level construct that scopes what a specific group of applications is collectively allowed to do — which Git repositories they may source manifests from, which cluster and namespace destinations they may actually deploy into, which resource kinds they're permitted to create at all — mapped explicitly to each team through their real SSO identity. Without that scoping deliberately configured per team, a 'shared instance' in practice means every team implicitly has the same reach as the platform operator running it, not a real enforced boundary between teams.",
    lookFor: [
      "explains without explicit scoping, every application defaults to the same broad access as the controller's own service account",
      "names a project-level scoping construct — repos, destinations, resource kinds, mapped to teams via SSO — as the actual mechanism",
      "explains this needs deliberate per-team configuration, not something assumed by default on a shared instance",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "advanced" },
  },
  {
    id: "platform-engineer-gitops-006",
    role: "platform-engineer",
    topic: "gitops",
    level: "senior",
    question: "You need to roll out the same application definition to 50 new clusters as they come online, with only the cluster URL and a couple of parameters actually differing between them. Hand-writing 50 separate manifests clearly doesn't scale — what's the right approach, and why not just script the manifest generation yourself?",
    answer:
      "A generator-driven templating mechanism that automatically produces each cluster's application definition from a single shared template fits this specifically because the applications are structurally identical with only a handful of parameters varying — exactly the scenario that kind of generator is designed for, in contrast to 50 hand-maintained manifests that would inevitably drift the moment the shared template needs even one change. Writing a custom script to generate the 50 manifests yourself technically works once, but it sits entirely outside the GitOps tool's own reconciliation loop — the tool has no awareness of or responsibility for that generation step, so a cluster added or removed later still depends on someone remembering to re-run the custom script by hand, rather than the platform's own built-in mechanism picking the change up automatically as part of its normal, ongoing reconciliation.",
    lookFor: [
      "identifies a generator/template-based mechanism as the right fit specifically because the applications are structurally identical with few varying parameters",
      "explains why a hand-rolled script sits outside the GitOps tool's reconciliation loop and still needs manual re-running",
      "connects this to future clusters being picked up automatically rather than depending on someone remembering a manual step",
    ],
    lesson: { academy: "devops", technology: "argocd", section: "real-world-scenarios" },
  },

  // ───────────────────────── iac-at-scale (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-iac-001",
    role: "platform-engineer",
    topic: "iac-at-scale",
    level: "fresher",
    question: "A team manages their entire infrastructure through one giant Terraform configuration with a single state file. What's the actual operational risk here, beyond just 'it's hard to read'?",
    answer:
      "A single shared state file means every apply operation contends for the same lock, so two engineers working on genuinely unrelated parts of the infrastructure still can't apply at the same time — one is forced to wait on the other even though their changes don't overlap at all. It also means a mistake anywhere in that one plan, even a small typo in a single resource, blocks the apply for the entire infrastructure at once, not just the one piece that's actually broken. And a catastrophic state corruption event puts every single managed resource at risk simultaneously, instead of being contained to a smaller, isolated blast radius. Splitting into smaller, purpose-scoped state files — by environment, by logical component — trades away some convenience in cross-referencing resources for genuinely independent applies and a meaningfully smaller blast radius whenever something does go wrong.",
    lookFor: [
      "explains a single shared state file serializes all applies behind one lock, even for genuinely unrelated changes",
      "explains one mistake anywhere in the plan blocks the entire apply, not just the affected resource",
      "names splitting into smaller, purpose-scoped state files as the actual fix, trading convenience for a smaller blast radius",
    ],
    lesson: { academy: "devops", technology: "terraform", section: "intermediate" },
  },
  {
    id: "platform-engineer-iac-002",
    role: "platform-engineer",
    topic: "iac-at-scale",
    level: "fresher",
    question: "Why do most teams managing Kubernetes applications at scale with Helm end up using templates with environment-specific values overrides, rather than maintaining a complete separate set of YAML files per environment?",
    answer:
      "Hand-maintaining a full, independent set of manifests for every environment means any shared change — adding a label, adjusting a common setting — has to be manually repeated and kept perfectly in sync across every single environment's own copy, and that discipline reliably drifts the first time someone updates one file under time pressure and genuinely forgets another. A chart paired with environment-specific values files keeps the actual manifest templates in exactly one place, with only the settings that genuinely differ between environments — replica count, resource limits, an environment name — expressed separately per environment. A shared change then happens exactly once, in the shared template, and every environment's next deploy picks it up automatically on its own, rather than requiring someone to track down and manually repeat the same edit across every environment's separate file.",
    lookFor: [
      "explains hand-maintained per-environment manifests drift because shared changes have to be manually repeated everywhere",
      "explains a chart with per-environment values files keeps the shared template change in exactly one place",
      "connects this to a shared change applying automatically on the next deploy, instead of needing manual propagation across files",
    ],
    lesson: { academy: "devops", technology: "helm", section: "fundamentals" },
  },
  {
    id: "platform-engineer-iac-003",
    role: "platform-engineer",
    topic: "iac-at-scale",
    level: "mid",
    question: "A `terraform apply` across several hundred resources fails partway through because one unrelated resource hit a transient cloud API error. What actually happens to the resources that had already applied successfully before that failure, and what's the correct next step?",
    answer:
      "Resources that already applied successfully before the failure stay applied and are already recorded in state — Terraform doesn't roll back everything that succeeded earlier in the same run just because a later, unrelated resource failed, since there's no single all-or-nothing transaction wrapping the entire operation the way a database transaction would guarantee. The correct next step is simply re-running the apply: Terraform recalculates the plan against the now-current state, recognizes the already-applied resources already match what's desired and need no further action, and attempts only the resources that genuinely failed the first time — assuming the transient error has actually cleared in the meantime, which is worth briefly confirming rather than immediately retrying and risking the exact same failure again.",
    lookFor: [
      "explains successfully applied resources aren't rolled back by a later failure in the same run — there's no single wrapping transaction",
      "explains the correct next step is simply re-running apply, which only re-attempts what genuinely failed",
      "notes briefly confirming the transient error has actually cleared, rather than blindly retrying immediately",
    ],
    lesson: { academy: "devops", technology: "terraform", section: "advanced" },
  },
  {
    id: "platform-engineer-iac-004",
    role: "platform-engineer",
    topic: "iac-at-scale",
    level: "senior",
    question: "Your organization has 200 Terraform-managed service repositories, each with its own near-identical but independently hand-copied provider and backend configuration. A new security requirement now needs a tag-enforcement policy added across every one of them. What's actually wrong with the current setup that made this expensive, and how do you stop the next requirement from being equally expensive?",
    answer:
      "The real problem isn't this one specific change — it's that 200 independently copy-pasted configuration blocks have no shared source of truth at all, so any future organization-wide requirement, whether it's this tag policy, the next compliance rule, or a provider version bump, means touching all 200 repositories again, each one a separate change with its own real risk of being missed or implemented slightly differently from the rest. The structural fix is a shared module, or a shared configuration block that every repository actually references rather than copies — once that exists, the next organization-wide change happens exactly once, inside the shared module, and every consuming repository picks it up on its next version bump instead of triggering another full manual sweep across all 200. Rolling out this specific tag policy is itself the natural opportunity to finally build that shared module, rather than treating it as another one-off 200-repository edit and leaving the exact same expensive pattern waiting for the next requirement.",
    lookFor: [
      "identifies the root problem as 200 independently copied configurations with no shared source of truth, not just this one change being annoying",
      "proposes a shared module or referenced (not copied) configuration as the structural fix",
      "explains future organization-wide changes then happen once centrally, instead of requiring another full manual sweep",
    ],
    followUp: "How would you roll out the shared module to all 200 repos without breaking several of them at once?",
    lesson: { academy: "devops", technology: "terraform", section: "troubleshooting" },
  },

  // ───────────────────────── policy-as-code (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-policy-001",
    role: "platform-engineer",
    topic: "policy-as-code",
    level: "fresher",
    question: "What does 'policy as code' actually mean in a Kubernetes or platform context, and how is it different from writing the same rule into a wiki page for people to follow?",
    answer:
      "Policy as code means expressing an actual rule — no privileged containers, every pod must set resource limits, images must come from an approved registry — as a machine-enforced check that automatically runs against every resource as it's created or updated, rejecting anything that violates the rule, rather than a rule someone simply has to remember and consciously apply. A wiki page describing the identical rule depends entirely on every engineer remembering it and applying it correctly every single time they deploy something, with absolutely nothing structurally stopping a violation from reaching the cluster if someone forgets, is new to the team, or is simply in a hurry. A policy engine enforces the rule structurally and consistently, on every single attempt, completely independent of who's doing the deploying or how careful they happened to be that day.",
    lookFor: [
      "defines policy as code as a machine-enforced, automatically-run check, not a documented human-followed rule",
      "contrasts this with a wiki rule relying entirely on human memory with zero structural enforcement",
      "explains the policy engine enforces consistently regardless of who's deploying or how careful they are",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "fundamentals" },
  },
  {
    id: "platform-engineer-policy-002",
    role: "platform-engineer",
    topic: "policy-as-code",
    level: "mid",
    question: "A platform team wants to block any Pod specification that requests privileged mode, cluster-wide, for every team, with no case-by-case exceptions negotiated informally. What's the actual mechanism, and why is this meaningfully better than relying on code review?",
    answer:
      "An admission-control policy engine intercepts every resource creation and update request at the Kubernetes API server itself and rejects anything violating a defined policy before it's ever actually created — this is structurally different from a code-review convention because it applies uniformly to every creation path, whether that's a manual command-line apply, a CI pipeline, a GitOps sync, or anyone else with direct cluster access, not only the changes that happen to go through a reviewed pull request first. A human reviewer can genuinely miss a violation, can be entirely bypassed by someone with direct cluster access, or simply isn't in the loop for every single deployment path an organization actually has. An admission-control policy, once correctly configured, structurally can't be accidentally skipped the way a human review step sometimes is.",
    lookFor: [
      "names an admission-control policy engine intercepting at the API server level as the actual mechanism",
      "explains this covers every creation path, not only changes that happen to go through a reviewed pull request",
      "explains a human review step can be bypassed or missed in a way admission control structurally can't",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "intermediate" },
  },
  {
    id: "platform-engineer-policy-003",
    role: "platform-engineer",
    topic: "policy-as-code",
    level: "mid",
    question: "A policy-as-code rule that's been running in production for months suddenly starts blocking a legitimate, previously-working deployment. How do you actually debug this without just disabling the policy entirely to unblock the team?",
    answer:
      "Start from the policy engine's own actual rejection message rather than guessing — most engines report specifically which rule and which exact field triggered the denial, which immediately narrows the investigation instead of re-reading the entire policy set from scratch trying to spot the issue by eye. From there, check which of two things actually changed: either the deployment's own manifest changed in some way that now trips a rule it previously passed cleanly, or the policy itself was recently updated — a new rule added, an existing one tightened — without every existing, already-working deployment pattern being re-checked against the new version first. Disabling the policy entirely to unblock this one team removes the protection it provides for every other team at the same time, not just for this specific case — a scoped, temporary exception for this one deployment while the real underlying mismatch gets properly fixed is the safer way to unblock it, not a blanket disable affecting everyone.",
    lookFor: [
      "starts from the policy engine's actual rejection reason rather than guessing from scratch",
      "checks whether the deployment itself changed or the policy itself changed, as the two distinct possible causes",
      "proposes a scoped, temporary exception for the specific case rather than disabling the policy entirely for everyone",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "overview" },
  },
  {
    id: "platform-engineer-policy-004",
    role: "platform-engineer",
    topic: "policy-as-code",
    level: "senior",
    question: "You need to roll out a new, stricter admission-control policy across every namespace in a shared production cluster used by 30 different teams. What's the actually safe rollout sequence, given that getting this wrong could simultaneously block legitimate deployments organization-wide?",
    answer:
      "The key tool most policy engines provide for exactly this situation is a dry-run or audit mode — deploying the new rule in a mode that logs exactly what it would have rejected, without actually rejecting anything yet, run against real live traffic for a genuinely representative period so the actual blast radius of the new rule (how many existing deployments across how many teams would actually be affected) gets measured with real data rather than guessed at in the abstract beforehand. Only once that audit period shows an acceptably small, well-understood set of would-be violations — ideally close to zero, or with a clear remediation plan already in place for the ones that are found — does switching the policy from audit mode into actually-enforcing mode make sense. Even then, a staged rollout across a smaller subset of namespaces first, rather than flipping enforcement on for all 30 teams simultaneously in one single step, is the materially safer sequence.",
    lookFor: [
      "names dry-run/audit mode as the key mechanism for measuring real impact before enforcing anything",
      "explains running the audit against real live traffic over a representative period, rather than estimating impact in the abstract",
      "proposes a staged rollout to a subset of namespaces first, rather than enforcing cluster-wide for all 30 teams at once",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "advanced" },
  },

  // ───────────────────────── supply-chain-security (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-supply-001",
    role: "platform-engineer",
    topic: "supply-chain-security",
    level: "fresher",
    question: "What's a Software Bill of Materials, and what specific question does it let you answer quickly that would otherwise be genuinely hard to answer at all?",
    answer:
      "A Software Bill of Materials is a machine-readable inventory of every component, library, and dependency — along with its specific version — that makes up a given piece of software, generated automatically as part of the normal build process rather than compiled by hand after the fact. The specific question it answers quickly is the one that comes up the moment a serious new vulnerability is disclosed in some widely-used library: does any of our deployed software actually contain this specific library, and at which version. Without a Bill of Materials already generated and kept current, answering that for even a single service means manually digging through its full dependency tree by hand, and across dozens of services that's genuinely impractical to do quickly at all — which is precisely the situation a major, widely-publicized dependency vulnerability creates for an unprepared organization.",
    lookFor: [
      "defines a Bill of Materials as a machine-readable, automatically-generated dependency inventory, not a manually compiled list",
      "names the specific fast question it enables — does any of our software contain a newly-disclosed vulnerable component",
      "contrasts this with the genuinely impractical manual alternative across many services",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "fundamentals" },
  },
  {
    id: "platform-engineer-supply-002",
    role: "platform-engineer",
    topic: "supply-chain-security",
    level: "fresher",
    question: "What's the actual difference between static and dynamic application security testing, and why do most mature security programs run both rather than picking whichever seems better?",
    answer:
      "Static analysis examines an application's own source code directly, without ever actually running it, catching patterns like a SQL-injection-prone query or a hardcoded credential early — often right in the editor or at commit time, well before the code ever actually executes anywhere. Dynamic analysis instead tests the real, running application from the outside, the way an actual attacker would probe a live system, catching genuinely runtime-only issues like a misconfiguration or an authentication bypass that only manifest once the system is actually live, with nothing visible in the static source code itself revealing the problem. Neither approach is strictly 'better' in any general sense, because they genuinely catch different categories of issue from each other — running only one leaves the other category of vulnerability completely uncovered, which is exactly why mature security programs run both together rather than treating them as interchangeable alternatives to choose between.",
    lookFor: [
      "explains static analysis examines source code without running it",
      "explains dynamic analysis tests the actual live running application the way an attacker would",
      "explains why both are run together — they catch genuinely different categories of issue, not overlapping redundant ones",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "intermediate" },
  },
  {
    id: "platform-engineer-supply-003",
    role: "platform-engineer",
    topic: "supply-chain-security",
    level: "mid",
    question: "A dependency scanner flags a known vulnerability in a library your service uses, but the specific vulnerable code path inside that library is never actually invoked by how your application uses it. Do you still need to fix it, and how do you actually decide?",
    answer:
      "A scanner matching purely on version number has no way of knowing whether your specific usage ever actually invokes the vulnerable function or code path inside that library — it's flagging that a known-vulnerable version is present at all, not confirming the vulnerability is genuinely exploitable through the way your code actually calls it. That said, 'not reachable today' is a claim about the current state of the code, not a permanent guarantee for all future time — a later change to how the library gets called, or an update to some transitive dependency, could quietly make a previously-unreachable path reachable without anyone circling back to re-check this specific earlier judgment call. The practical approach is documenting the reachability analysis and the resulting decision explicitly, rather than silently suppressing the finding and moving on, and still prioritizing an upgrade whenever a safe, low-risk opportunity comes up, instead of treating 'not currently reachable' as a permanently closed matter that never needs revisiting.",
    lookFor: [
      "explains a scanner flags presence of a vulnerable version, not confirmed exploitability through the specific actual usage",
      "notes 'not reachable today' isn't a permanent guarantee, since code and dependencies change over time",
      "proposes documenting the decision explicitly rather than silently suppressing the finding and never revisiting it",
    ],
    lesson: { academy: "security", technology: "devsecops", section: "cheatsheets" },
  },
  {
    id: "platform-engineer-supply-004",
    role: "platform-engineer",
    topic: "supply-chain-security",
    level: "senior",
    question: "'Supply chain security' became a major industry-wide topic after a well-known incident where a build system itself was compromised. What's the actual structural difference between that kind of attack and a more familiar 'we had an unpatched vulnerable dependency' incident, and why does it need genuinely different defenses?",
    answer:
      "An unpatched, known vulnerability is a disclosed, identifiable weakness in otherwise entirely legitimate code that simply wasn't updated in time — the defense there is mostly about patching cadence and ongoing vulnerability scanning, since the problem is fully visible to anyone who actually looks for it with the right tooling. A build-system compromise is categorically different in kind: an attacker injects malicious code directly into the legitimate build pipeline itself, so the resulting published software was never a known-vulnerable version sitting around waiting to be patched at all — it was tampered with at the source, and every customer who installed the official-looking, seemingly correct update received genuinely malicious code with no vulnerability identifier or scanner ever flagging it, because nothing about the published artifact looks wrong from the outside at all. The defenses that actually address this are different in kind, not simply more thorough versions of the same idea: cryptographically signing builds, verifying build provenance end to end, and keeping build environments genuinely separated so a compromised build system can't silently inject code into what gets shipped — none of which a patching-and-scanning program alone addresses, since patching implicitly assumes the thing being patched to is itself trustworthy in the first place.",
    lookFor: [
      "explains an unpatched vulnerability is a disclosed, identifiable weakness addressed by patching cadence and scanning",
      "explains a build-system compromise injects malicious code into the legitimate build itself, invisible to vulnerability scanners",
      "names build signing and provenance verification, plus separated build environments, as defenses different in kind from patching",
    ],
    followUp: "How would you actually verify your own build pipeline isn't vulnerable to the same kind of compromise?",
    lesson: { academy: "security", technology: "devsecops", section: "intermediate" },
  },

  // ───────────────────────── dx-metrics (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-dx-001",
    role: "platform-engineer",
    topic: "dx-metrics",
    level: "fresher",
    question: "A platform team wants to measure its own success with a single number. Why is that usually a mistake, and what would a small, honest set of metrics actually look like instead?",
    answer:
      "A single number can always be gamed, or can look good while masking a real underlying problem — a platform could report high 'adoption' simply because using it is mandated organization-wide, while actual developer satisfaction and real productivity quietly suffer underneath that number, and one metric alone would never surface that tension at all. A small, honest set typically balances real delivery metrics (deployment frequency, lead time, change failure rate), genuine adoption specifically where teams have a real choice in the matter rather than a mandate, and actual developer sentiment captured through direct survey data rather than inferred purely from usage statistics. Together, these catch exactly the kind of tension a single number hides, like high mandated adoption quietly masking genuinely low satisfaction underneath it.",
    lookFor: [
      "explains a single metric can be gamed or mask a real underlying problem",
      "names a small balanced set — delivery metrics, genuine adoption, and developer sentiment together, not just one category",
      "explains why the combination catches a tension a single number would hide",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "overview" },
  },
  {
    id: "platform-engineer-dx-002",
    role: "platform-engineer",
    topic: "dx-metrics",
    level: "fresher",
    question: "Why is 'time to a new team's first successful deploy' considered a genuinely useful platform metric, rather than just a vanity number?",
    answer:
      "It's a direct, concrete proxy for exactly how much real friction the platform actually removes versus how much it still leaves for a brand-new team to figure out entirely on their own — a long time-to-first-deploy almost always means something specific is still manual, undocumented, or genuinely confusing somewhere in the onboarding path, which is precisely the kind of friction a platform exists to eliminate in the first place. It's genuinely useful rather than a vanity metric specifically because it's hard to improve in a way that doesn't also reflect a real improvement underneath — meaningfully shortening it generally requires actually fixing a real obstacle somewhere in onboarding, not simply reporting a more favorable number through some unrelated, cosmetic change.",
    lookFor: [
      "explains this metric is a concrete proxy for real onboarding friction, not an abstract satisfaction score",
      "connects a long time-to-first-deploy to something specific still being manual or confusing in onboarding",
      "explains why it's hard to improve without a genuine underlying fix, unlike a more easily gamed metric",
    ],
    lesson: { academy: "devops", technology: "backstage", section: "overview" },
  },
  {
    id: "platform-engineer-dx-003",
    role: "platform-engineer",
    topic: "dx-metrics",
    level: "mid",
    question: "A developer portal's catalog shows 40 services with an assigned owning team, but when an incident hits one of them, nobody actually responds — the listed team moved on months ago. What does this reveal about catalog data, and what would actually prevent it?",
    answer:
      "It reveals that catalog metadata correctness isn't something you finish once during setup — it's an ongoing process that quietly decays the moment real organizational reality, team reorgs, service hand-offs, moves faster than anyone remembers to go back and update the file describing ownership. A catalog entry that was accurate on the day it was created and never touched again is exactly the stale-data trap: it looks fully authoritative, with a confidently filled-in owner field, while actually being completely useless at the one moment it matters most — during a live incident. The real prevention is keeping ownership data living in the same place and updated through the same process as the code it describes, right alongside that code in the same repository, changed in the same pull requests whenever a hand-off actually happens — plus periodically and automatically surfacing entries that look stale, rather than silently trusting a filled-in field as proof of current accuracy.",
    lookFor: [
      "explains catalog metadata correctness is an ongoing process, not a one-time setup task completed once",
      "identifies the specific failure mode — stale data that still looks authoritative, exactly when it matters most",
      "proposes keeping ownership data co-located and updated alongside the code, plus actively surfacing stale entries",
    ],
    lesson: { academy: "devops", technology: "backstage", section: "real-world-scenarios" },
  },
  {
    id: "platform-engineer-dx-004",
    role: "platform-engineer",
    topic: "dx-metrics",
    level: "senior",
    question: "Leadership wants to use standard delivery metrics — deployment frequency, lead time, mean time to recovery, change failure rate — to directly rank different product teams against each other. What's the actual flaw in using them this way?",
    answer:
      "These metrics are genuinely useful for one team tracking its own trend over time — are we getting faster, is our failure rate actually improving — but they're a genuinely poor basis for ranking entirely different teams against each other, because different teams operate under meaningfully different constraints the raw numbers don't account for at all. A team maintaining a legacy monolith with an inherently slow, inherently risky deploy process isn't doing worse engineering than a team on a brand-new microservice with a trivially simple deploy — they're facing a structurally harder problem the metric has no way to adjust for. Ranking teams on the raw numbers also creates a real, predictable incentive to game those numbers in ways that don't reflect genuine improvement at all — splitting large, meaningful deploys into many trivial ones purely to inflate a deployment-frequency count is a concrete example — rather than rewarding teams for actually solving the hard problems they're genuinely facing, which was the whole point of tracking these metrics in the first place.",
    lookFor: [
      "explains these metrics are useful for one team's own trend over time, not for ranking different teams against each other",
      "explains different teams face genuinely different structural constraints the raw numbers don't account for",
      "names a concrete gaming risk — e.g. artificially splitting deploys — that ranking would directly incentivize",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "advanced" },
  },

  // ───────────────────────── cost-guardrails (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-cost-001",
    role: "platform-engineer",
    topic: "cost-guardrails",
    level: "fresher",
    question: "What's the practical difference between a 'cost guardrail' and simply reviewing the cloud bill at the end of the month?",
    answer:
      "Reviewing the bill after it arrives tells you exactly what already happened — the actual spending already occurred, and the only options left at that point are explaining it after the fact or trying to prevent the exact same pattern from repeating next month. A guardrail instead acts at or before the actual spending decision itself — a budget alert that fires the moment spend crosses a defined threshold mid-month, a provisioning policy that blocks creating an oversized instance type without an explicit sign-off, a tagging requirement enforced right at resource-creation time so cost can actually be attributed correctly later on. The real practical difference is prevention and early warning versus pure after-the-fact discovery — by the time a monthly bill reveals a genuine problem, roughly an entire month of that exact spending pattern has already happened and simply can't be recovered.",
    lookFor: [
      "explains a bill review is purely after the fact, with the spending already locked in by the time it's seen",
      "explains a guardrail acts at or before the spending decision itself, not purely after it's already happened",
      "gives a concrete example of a guardrail mechanism — a budget alert, a provisioning policy, or enforced tagging",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "fundamentals" },
  },
  {
    id: "platform-engineer-cost-002",
    role: "platform-engineer",
    topic: "cost-guardrails",
    level: "mid",
    question: "A platform team wants every team to right-size its workloads before approving any committed-use discount purchase. Why does this specific ordering actually matter?",
    answer:
      "A committed-use discount locks in a payment commitment for a specific capacity level across an entire committed term — if that commitment is sized against a currently over-provisioned baseline, the organization ends up paying a discounted rate on genuinely wasted capacity for the full length of that commitment, which is cheaper waste than paying full price, but it's still real waste, and genuinely harder to walk back once it's locked in than an on-demand resource that could simply be resized or shut down immediately whenever someone notices it's oversized. Right-sizing first establishes what capacity is actually needed in reality; committing to that properly-sized baseline afterward means the discount applies to real, justified, ongoing usage rather than locking in and discounting a number that was already wrong before the commitment was ever made.",
    lookFor: [
      "explains a committed-use discount locks in a capacity level for a committed term, so sizing it against waste just discounts waste",
      "explains committing before right-sizing is genuinely harder to walk back than simply resizing an on-demand resource",
      "concludes right-sizing must happen first, with the ordering mattering specifically because of the lock-in",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "intermediate" },
  },
  {
    id: "platform-engineer-cost-003",
    role: "platform-engineer",
    topic: "cost-guardrails",
    level: "mid",
    question: "Enforced resource tagging for cost attribution sounds simple on paper, but most organizations struggle to actually achieve reliable tag coverage in practice. What's the real-world reason this tends to fail, and what structurally fixes it?",
    answer:
      "The real-world failure mode is almost never that anyone forgot tagging exists as a requirement — it's that tagging is left voluntary and manual at the moment of resource creation, so it depends entirely on every single engineer remembering to apply the correct tags, correctly, every single time, across every possible tool they might use to create a resource — a console, a CLI command, an old script someone wrote years ago and forgot about. That kind of manual discipline reliably degrades at real organizational scale, no matter how clearly the requirement is documented or how often it's repeated in onboarding. The structural fix is enforcing tag requirements right at the point of creation rather than hoping for voluntary compliance — a policy that actually blocks a resource from being created at all if required tags are missing, rather than a guideline documented somewhere and only checked occasionally during a periodic audit, by which point untagged resources have often already accumulated for months.",
    lookFor: [
      "explains the real failure mode is voluntary, manual tagging depending on consistent human discipline at scale, not ignorance",
      "explains why documentation and guidelines alone reliably degrade over time regardless of how clearly they're communicated",
      "names enforcement at the point of creation as the actual structural fix, not periodic auditing after the fact",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "advanced" },
  },
  {
    id: "platform-engineer-cost-004",
    role: "platform-engineer",
    topic: "cost-guardrails",
    level: "senior",
    question: "A cost guardrail blocking 'oversized' instance provisioning has been live for six months. A data science team now has a genuinely legitimate, one-time need for a large instance for a training job, and the guardrail is blocking it. How do you design the exception process so this doesn't become the moment the whole guardrail gets permanently disabled out of frustration?",
    answer:
      "A guardrail with no exception path at all for genuinely legitimate cases tends to get bypassed wholesale the very first time it blocks something real and urgent — if the only two options available in the moment are 'follow the rigid rule anyway' or 'someone with enough authority just disables the policy entirely,' the second option reliably wins under real time pressure, and the guardrail's protection disappears for every single team, not just for this one legitimate case. The better design builds a scoped, explicitly time-bound exception mechanism in from the very start — a named approver, a documented business justification, an automatic expiry date on the exception itself — that lets this one legitimate case through cleanly without touching the policy for anyone else at all. Designing that exception path before the first real conflict ever happens, rather than improvising one under pressure during an actual urgent request, is what keeps a guardrail durable over time instead of becoming the thing everyone eventually learns to quietly route around.",
    lookFor: [
      "explains a rigid guardrail with no exception path tends to get disabled entirely the first time it blocks something genuinely legitimate",
      "proposes a scoped, time-bound exception mechanism — named approver, justification, automatic expiry — rather than a blanket override",
      "stresses designing the exception path before the first real conflict happens, not improvising one under pressure",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "overview" },
  },

  // ───────────────────────── ai-era (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "platform-engineer-ai-era-001",
    role: "platform-engineer",
    topic: "ai-era",
    level: "fresher",
    question: "Your platform team is considering offering 'AI coding assistant access' as an official platform capability, the same way you'd offer a standard CI pipeline template. What makes this a genuinely platform-shaped problem rather than just a procurement decision?",
    answer:
      "Treating this as pure procurement — buy a license, hand out seats to everyone who asks — misses that a platform team's actual job is standardizing how a capability gets consumed safely and consistently across every team, not merely making it technically available to whoever wants it. The genuinely platform-shaped parts here look exactly like any other capability the team already owns: a consistent way to configure exactly what the assistant can access on a per-repository basis, a shared policy defining what kind of changes it's allowed to propose versus ever merge on its own, and real observability into what it's actually doing across the whole organization over time. None of that comes for free simply from purchasing licenses, and all of it looks exactly like the same golden-path problem the platform team already solves for CI/CD pipelines or infrastructure provisioning.",
    lookFor: [
      "explains why this is more than a procurement decision — standardized, safe, consistent access, not just availability",
      "names concrete platform-shaped pieces — per-repository access configuration, a shared policy for allowed actions, observability into behavior",
      "connects this to the same golden-path pattern the platform team already applies to other capabilities",
    ],
    lesson: { academy: "ai", technology: "ai-agents", section: "fundamentals" },
  },
  {
    id: "platform-engineer-ai-era-002",
    role: "platform-engineer",
    topic: "ai-era",
    level: "fresher",
    question: "What specific guardrail would you want in place before letting an AI coding agent open pull requests against a repository your platform team doesn't tightly control on a day-to-day basis?",
    answer:
      "The specific guardrail is tightly scoping exactly what the agent's own credentials can actually do, entirely independent of how good its generated code happens to look on any given day — an agent that can open pull requests doesn't need standing credentials capable of merging them or deploying straight to production, and keeping that access deliberately narrow limits the real damage any single bad or manipulated pull request from it could cause, regardless of how convincing it reads during review. This matters specifically because an agent can generate a genuinely large volume of plausible-looking changes very quickly, in a way a slower human contributor typically wouldn't — the credential scoping is what actually bounds the real blast radius if something slips past a human reviewer, rather than relying entirely on review quality holding up perfectly every single time at that volume.",
    lookFor: [
      "focuses specifically on scoping the agent's own credentials tightly, not just on reviewing its output quality",
      "explains why standing merge or deploy access isn't needed just because the agent can open pull requests",
      "connects the volume an agent can generate to needing a genuinely bounded blast radius, not relying solely on review always holding up",
    ],
    lesson: { academy: "ai", technology: "ai-agents", section: "intermediate" },
  },
  {
    id: "platform-engineer-ai-era-003",
    role: "platform-engineer",
    topic: "ai-era",
    level: "mid",
    question: "A team wants to run a GPU-backed LLM inference workload on the same shared Kubernetes platform currently used for ordinary web services. What does the platform team actually need to change to support this safely, beyond simply allowing it onto the cluster?",
    answer:
      "GPU-equipped nodes need to sit in their own distinctly labeled and tainted node pool, so ordinary web-service workloads don't accidentally get scheduled onto expensive GPU capacity they have no actual need for, and so the LLM workload is explicitly tolerated to land only where real GPU capacity actually exists. Beyond just scheduling, the platform's existing cost-guardrail and capacity-planning assumptions — built around typical web-service patterns like modest CPU and memory use plus fast horizontal autoscaling — simply don't transfer over directly, because GPU capacity is usually meaningfully scarcer and far more expensive per unit than general-purpose compute, and inference workloads often have genuinely different startup and model-loading characteristics compared to a typical web service. That means the platform's existing guardrails need a deliberate, explicit extension specifically for this workload type, rather than assuming the general-purpose rules already built for web services quietly cover it too.",
    lookFor: [
      "names dedicated, tainted GPU node pools with explicit tolerations as the actual scheduling mechanism",
      "explains the platform's existing cost-guardrail and capacity-planning assumptions don't transfer directly from typical web-service patterns",
      "frames this as needing a deliberate extension of existing platform rules, not just flipping on a permission switch",
    ],
    lesson: { academy: "ai", technology: "llmops", section: "intermediate" },
  },
  {
    id: "platform-engineer-ai-era-004",
    role: "platform-engineer",
    topic: "ai-era",
    level: "senior",
    question: "Your platform's existing golden path for new services assumes everything is stateless, horizontally scalable, and cheap per replica — the pattern most web services genuinely fit. An AI product team now wants to onboard an LLM-serving workload through that exact same golden path. What specifically breaks, and how would you actually adapt the golden path rather than just carving out a one-off exception for this one team?",
    answer:
      "Several of the golden path's built-in assumptions genuinely don't hold here. Autoscaling tuned for fast, cheap horizontal scale-out doesn't fit a workload where each individual replica is expensive and genuinely slow to actually become ready, since loading model weights takes real, meaningful time unlike starting a typical lightweight container. Cost dashboards and guardrails calibrated around typical per-replica costs will misread this workload's economics entirely, likely triggering false alarms or, just as plausibly, failing to flag genuinely wasteful idle GPU time because the existing thresholds were never calibrated for this specific cost profile in the first place. And standard health checks designed around a simple HTTP service may not meaningfully capture whether a model is actually serving correctly versus merely technically running and responding to pings. The right response is extending the golden path itself with an explicit LLM-serving variant — its own autoscaling profile, its own cost-guardrail thresholds, its own health-check pattern — rather than quietly carving out a one-off exception for this single team, since the very next AI workload onboarding will hit exactly the same mismatches if the golden path itself was never actually updated to account for this workload shape.",
    lookFor: [
      "identifies specific broken assumptions — autoscaling tuned for cheap fast scale-out, cost guardrails calibrated for typical per-replica cost, health checks not capturing correctness",
      "proposes extending the golden path with an explicit LLM-serving variant, not a one-off exception for this one team",
      "explains why a one-off exception doesn't actually help the next team that hits the same mismatch",
    ],
    followUp: "How would you decide which parts of the golden path are genuinely reusable for this workload versus needing a fully separate path?",
    lesson: { academy: "ai", technology: "llmops", section: "advanced" },
  },
];
