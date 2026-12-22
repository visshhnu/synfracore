kubectl create namespace c08 > /dev/null
kubectl -n c08 create deployment shop --image=nginx:1.29-alpine --replicas=2 > /dev/null
kubectl -n c08 rollout status deployment/shop --timeout=120s | tail -1
kubectl -n c08 delete deployment shop --cascade=orphan
sleep 2
echo "deployments: $(kubectl -n c08 get deployments --no-headers 2>/dev/null | wc -l)"
echo "replicasets: $(kubectl -n c08 get replicasets --no-headers | wc -l)"
echo "pods running: $(kubectl -n c08 get pods --field-selector=status.phase=Running --no-headers | wc -l)"
kubectl delete namespace c08 --wait=false > /dev/null
