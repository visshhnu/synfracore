# Kueue: a team gets a quota, and jobs wait for it instead of piling onto the
# cluster. Two 2-CPU jobs against a 3-CPU quota: one runs, one waits.
kubectl apply --server-side -f https://github.com/kubernetes-sigs/kueue/releases/download/v0.21.2/manifests.yaml > /dev/null
kubectl wait deploy/kueue-controller-manager -n kueue-system --for=condition=available --timeout=5m > /dev/null && echo "kueue v0.21.2 controller available"
sleep 15  # let the webhooks start answering
kubectl create namespace team-ml
kubectl apply -f - <<'YAML'
apiVersion: kueue.x-k8s.io/v1beta2
kind: ResourceFlavor
metadata:
  name: default-flavor
---
apiVersion: kueue.x-k8s.io/v1beta2
kind: ClusterQueue
metadata:
  name: ml-cluster-queue
spec:
  namespaceSelector: {}
  resourceGroups:
  - coveredResources: ["cpu", "memory"]
    flavors:
    - name: default-flavor
      resources:
      - {name: cpu, nominalQuota: 3}
      - {name: memory, nominalQuota: 4Gi}
---
apiVersion: kueue.x-k8s.io/v1beta2
kind: LocalQueue
metadata:
  name: team-ml-queue
  namespace: team-ml
spec:
  clusterQueue: ml-cluster-queue
YAML
for n in 1 2; do
kubectl apply -n team-ml -f - <<YAML
apiVersion: batch/v1
kind: Job
metadata:
  name: train-$n
  labels:
    kueue.x-k8s.io/queue-name: team-ml-queue
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
      - name: train
        image: busybox:1.37
        command: ["sh", "-c", "echo epoch 1; sleep 60"]
        resources:
          requests: {cpu: "2", memory: 1Gi}
YAML
done
sleep 20
kubectl -n team-ml get workloads -o custom-columns='WORKLOAD:.metadata.ownerReferences[0].name,ADMITTED:.status.conditions[?(@.type=="Admitted")].status,QUOTA_RESERVED:.status.conditions[?(@.type=="QuotaReserved")].status' --no-headers | sort
kubectl -n team-ml get jobs -o custom-columns=JOB:.metadata.name,SUSPENDED:.spec.suspend --no-headers
kubectl -n team-ml get workloads -o json | jq -r '.items[] | select(([.status.conditions[]? | select(.type=="QuotaReserved" and .status=="False")] | length) > 0) | "waiting: \(.metadata.ownerReferences[0].name): \([.status.conditions[] | select(.type=="QuotaReserved")][0].message)"'
