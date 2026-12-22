kubectl create namespace o01 > /dev/null
kubectl -n o01 create deployment pay --image=nginx:1.29-alpine --replicas=2 > /dev/null
kubectl -n o01 create poddisruptionbudget pay --selector=app=pay --min-available=2 > /dev/null
kubectl -n o01 rollout status deployment/pay --timeout=120s | tail -1
node=$(kubectl -n o01 get pods -l app=pay -o jsonpath='{.items[0].spec.nodeName}')
kubectl cordon "$node"
kubectl drain "$node" --ignore-daemonsets --delete-emptydir-data --pod-selector=app=pay --timeout=20s 2>&1 | grep -oE 'Cannot evict pod as it would violate the pod.s disruption budget' | sort -u
kubectl -n o01 patch poddisruptionbudget pay --type=merge -p '{"spec":{"minAvailable":1}}' > /dev/null
kubectl drain "$node" --ignore-daemonsets --delete-emptydir-data --pod-selector=app=pay --timeout=120s 2>&1 | grep -E 'evicted|drained' | sed 's/pod-[a-z0-9-]*/pod/' | sed 's/pay-[a-z0-9-]*/pay-<pod>/'
kubectl uncordon "$node"
kubectl delete namespace o01 --wait=false > /dev/null
