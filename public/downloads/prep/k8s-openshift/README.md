# Kubernetes & OpenShift workbook: cluster snapshot

Three text files, captured from a throwaway kind cluster (Kubernetes v1.37.0,
kind v0.33.0, one control-plane node and two workers) on 2026-12-22. The
`shop-prod` namespace is fictional and was broken on purpose: one healthy app
and four failing ones (crash loop, out of memory, bad image tag, a CPU request
no node can satisfy).

- `pods.txt`: `kubectl get pods -A -o wide`
- `events.txt`: `kubectl get events -n shop-prod --sort-by=.lastTimestamp`
- `nodes.txt`: `kubectl get nodes -o wide`

Use them for the snapshot tasks in the Troubleshooting section. You need only
a bash shell (Git Bash, WSL, Linux or macOS), no cluster.
