# Helm Learning Roadmap

**Goal**: From kubectl apply to templated, versioned Kubernetes deployments

## Learning Phases

### Phase 1: Helm Basics (1 week)

- What Helm is and why: templates + values
- helm install/upgrade/rollback/uninstall
- Chart structure: Chart.yaml, templates/, values.yaml
- Using public charts: Artifact Hub

### Phase 2: Chart Development (2 weeks)

- helm create: starter chart
- Go template syntax: {{ .Values }}, {{ if }}, {{ range }}
- Named templates: _helpers.tpl
- Built-in objects: .Release, .Chart, .Capabilities

### Phase 3: Advanced Templating (2 weeks)

- Hooks: pre-install, post-upgrade, pre-delete
- Chart tests with helm test
- Dependencies: Chart.yaml dependencies, conditions, tags
- Schema validation: values.schema.json

### Phase 4: Distribution (1 week)

- OCI registries for charts
- Chart Releaser for GitHub-hosted repos
- Versioning: SemVer for charts
- Private chart repositories

### Phase 5: Production (1 week)

- Helmfile: manage multiple charts
- ArgoCD + Helm for GitOps
- Secret management: Helm Secrets plugin
- Diff plugin for pre-upgrade preview

## Job Roles This Enables

- Platform Engineer
- DevOps Engineer
- Kubernetes Administrator

## Target Certifications

- CKAD covers Helm deployment tasks
- No dedicated CNCF "Helm Certified" credential exists. The Linux Foundation does offer a smaller **SkillCred** (not a full certification) called "Developing Helm Charts" (SC104) — a 45-minute proctored exam, $79, non-expiring. `(needs verification — SkillCred details and pricing change on the Linux Foundation's side; confirm current values at training.linuxfoundation.org before treating this as current)`

## How to Use This Roadmap

1. Work through phases in order — each builds on the previous
2. Complete the labs section for each phase before moving on
3. Build a project after each phase to cement learning
4. Use the interview section to test understanding regularly
5. Track progress: revisit earlier sections as concepts compound

## Prerequisites

See `prerequisites.md` in this section for what you should know before starting.

## Revision Notes
```
Total time: 10-15 weeks (part-time)
Daily practice more effective than weekend marathons
Build real things — theory alone not enough for these tools
Join communities: CNCF Slack, relevant subreddits, Discord servers
```

:::simple
**One-line idea:** Helm itself doesn't have its own big certification — you learn it on the way to a Kubernetes one.

**Everyday comparison:** Like learning to use a specific wrench as part of getting your mechanic's license, rather than getting a separate "wrench license."

| Question | Answer (verified Dec 2026) |
|---|---|
| Is there a full "Helm Certified" exam? | No dedicated CNCF certification exists |
| Is there anything official at all? | A smaller Linux Foundation SkillCred: "Developing Helm Charts" (SC104) |
| Where does Helm get tested seriously? | Inside CKAD (Kubernetes Application Developer) |
| What should most learners target? | CKAD — it's the widely-recognized credential that includes Helm tasks |

**Try it in 2 minutes:** A job posting asks for "Helm certified." Is there one specific exam that phrase points to?

**Answer:** Not clearly — there's no single widely-recognized "Helm Certified" exam. Ask the employer whether they mean CKAD (most likely) or the smaller SkillCred.

**Memory line:** No big Helm cert — Helm rides inside CKAD.
:::
