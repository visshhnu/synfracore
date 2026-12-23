# Tekton Cheatsheet

```yaml
# Pipeline — Catalog Tasks git-clone 0.9 and buildah 0.9, installed in this namespace
apiVersion: tekton.dev/v1
kind: Pipeline
metadata:
  name: build-push
spec:
  params:
    - name: repo-url
    - name: image
  workspaces:
    - name: shared-workspace
  tasks:
    - name: fetch-source
      taskRef: { name: git-clone }
      workspaces:
        - name: output
          workspace: shared-workspace
      params:
        - name: url
          value: $(params.repo-url)
    - name: build
      taskRef: { name: buildah }
      runAfter: [fetch-source]
      workspaces:
        - name: source
          workspace: shared-workspace
      params:
        - name: IMAGE
          value: $(params.image)
---
# PipelineRun — start it
apiVersion: tekton.dev/v1
kind: PipelineRun
metadata:
  generateName: build-push-
spec:
  pipelineRef: { name: build-push }
  params:
    - { name: repo-url, value: "https://github.com/org/app.git" }
    - { name: image, value: "registry.example.com/myapp:1.0" }
  workspaces:
    - name: shared-workspace
      volumeClaimTemplate:
        spec:
          accessModes: [ReadWriteOnce]
          resources: { requests: { storage: 1Gi } }
```

Image builds use Buildah. Kaniko was archived upstream on 2025-06-03 and is no longer maintained ([GoogleContainerTools/kaniko](https://github.com/GoogleContainerTools/kaniko), checked 2026-12-23).

```yaml
# OpenShift Pipelines: Red Hat's buildah Task, fetched with the cluster resolver
taskRef:
  resolver: cluster
  params:
    - { name: kind, value: task }
    - { name: name, value: buildah }
    - { name: namespace, value: openshift-pipelines }
```

