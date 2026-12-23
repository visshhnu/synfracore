# Tekton — FAQ

## Do I need a separate CI server running somewhere to use Tekton?

No — this is Tekton's core architectural distinction from Jenkins/GitLab CI's server model. Every Tekton execution is a real Kubernetes pod, scheduled by the standard Kubernetes scheduler on whatever cluster you already have. There's no separate CI server process to install, secure, or maintain beyond the Tekton controllers themselves.

## Why did my Pipeline run successfully but produce empty or wrong output from a later Task?

Check the `Workspace` bindings first — since each Task runs as a genuinely separate pod with no shared filesystem by default, a Task that should have received another Task's output (via a shared `Workspace`) will run "successfully" against empty or unintended data if the binding is missing or points to the wrong volume. Tekton doesn't validate that Workspace content is semantically correct, only that the volume mount itself succeeds.

## How do I share one Task across namespaces now that `ClusterTask` is gone?

A `Task` is namespace-scoped: on its own, only pipelines in its namespace can use it. Tekton used to offer `ClusterTask` for cluster-wide reuse, but it was deprecated in Tekton Pipelines v0.41.0 and removed in v1.0.0 (May 2025); OpenShift Pipelines removed it in 1.17, and a pipeline that still says `kind: ClusterTask` fails there. The replacement is the **cluster resolver**: keep the shared Tasks as ordinary `Task`s in one namespace, and fetch them from any other namespace with `resolver: cluster`:

```yaml
# A shared Task, kept in its own namespace
apiVersion: tekton.dev/v1
kind: Task
metadata:
  name: say-hello
  namespace: tekton-tasks
spec:
  params:
  - name: who
    type: string
  steps:
  - name: say
    image: alpine:3.23
    script: |
      echo "Hello from a shared Task, $(params.who)"
---
# A Pipeline in another namespace fetches it with the cluster resolver
apiVersion: tekton.dev/v1
kind: Pipeline
metadata:
  name: greet
  namespace: team-a
spec:
  tasks:
  - name: hello
    taskRef:
      resolver: cluster
      params:
      - name: kind
        value: task
      - name: name
        value: say-hello
      - name: namespace
        value: tekton-tasks
    params:
    - name: who
      value: team-a
```

The cluster resolver is on by default (`enable-cluster-resolver: "true"` in the `resolvers-feature-flags` ConfigMap, namespace `tekton-pipelines-resolvers`). An admin can limit the namespaces it may read with `allowed-namespaces` or `blocked-namespaces` in the `cluster-resolver-config` ConfigMap. The governance trade-off is the same as before: a change to the shared Task reaches every pipeline that fetches it, so review it more carefully than a single team's own Task.

**Run by the SynfraCore team on 2026-12-23** on Tekton Pipelines v1.19.0 (kind v0.33.0, Kubernetes v1.37.0): a PipelineRun of `greet` in `team-a` succeeded and printed `Hello from a shared Task, team-a`; that release has no `ClusterTask` resource at all. Sources (checked 2026-12-23): [Tekton: cluster resolver](https://tekton.dev/docs/pipelines/cluster-resolver/), [Tekton Pipelines v1.0.0 release notes](https://github.com/tektoncd/pipeline/releases/tag/v1.0.0) ("remove clustertask support"), [Tekton: deprecations](https://github.com/tektoncd/pipeline/blob/main/docs/deprecations.md) (deprecated in v0.41.0).

## Why would I use `matrix` instead of just writing three separate Task entries for three test configurations?

`matrix` avoids duplicating the same Task definition three times with only a parameter value changed — one Task definition, fanned into N parallel `TaskRuns` automatically. This matters for maintainability (fixing a bug in the Task logic only requires editing it once) but be aware it also multiplies resource consumption by the same factor — expanding a matrix is a real capacity-planning decision, not just a YAML convenience.

## Do I need to write my own Tasks for common operations like cloning a repo or building an image?

No — the Tekton Catalog provides community-maintained, reusable Tasks for common operations (`git-clone`, `buildah` for image builds, and many others; Kaniko was archived upstream on 2025-06-03), applied to your cluster like any other Task (put shared ones in one namespace and fetch them with the cluster resolver, as above). Writing custom Tasks is for genuinely bespoke operations your specific pipeline needs that the Catalog doesn't already cover.

## What does a `finally:` task actually guarantee that a regular task at the end of the Pipeline doesn't?

A regular Task only runs if its dependencies (implicit or via `runAfter:`) succeed — if an earlier Task in the Pipeline fails, later regular Tasks are skipped. A `finally:` Task is guaranteed to run regardless of whether the Pipeline succeeded or failed overall, which is the actual requirement for reliable cleanup or failure-notification logic — a regular Task can't provide that guarantee.

## Is Tekton Chains required to use Tekton at all, or is it a separate, optional add-on?

It's a separate, optional component focused specifically on supply-chain provenance and signing — core Tekton (Tasks, Pipelines, Triggers) functions completely independently of Chains. Chains matters specifically if supply-chain security (verifiable proof of what produced a given build artifact) is a real requirement for your use case; plenty of legitimate Tekton usage never installs it at all.

## Why does Tekton need the Affinity Assistant for Workspace-sharing pods specifically?

Because a `ReadWriteOnce` volume (the common backing for a shared `Workspace`) can only be mounted by one node at a time — if Tasks sharing that Workspace get scheduled onto different nodes by the default Kubernetes scheduler, the volume mount fails for whichever pod is on the "wrong" node. The Affinity Assistant manages pod co-scheduling automatically so Workspace-sharing Tasks land on the same node, which becomes a real, tunable performance/scheduling consideration specifically in a busy, multi-tenant cluster.
