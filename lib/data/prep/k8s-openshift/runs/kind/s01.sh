kubectl create namespace s01 > /dev/null
kubectl -n s01 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: guaranteed }
spec:
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"],
    resources: { requests: { cpu: 100m, memory: 64Mi }, limits: { cpu: 100m, memory: 64Mi } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: burstable }
spec:
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"],
    resources: { requests: { cpu: 50m, memory: 32Mi }, limits: { memory: 64Mi } } }]
---
apiVersion: v1
kind: Pod
metadata: { name: besteffort }
spec:
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"] }]
YAML
kubectl -n s01 get pods -o custom-columns=POD:.metadata.name,QOS:.status.qosClass --sort-by=.metadata.name
kubectl delete namespace s01 --wait=false > /dev/null
