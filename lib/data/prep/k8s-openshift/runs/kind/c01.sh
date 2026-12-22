kubectl create namespace c01 > /dev/null
kubectl -n c01 create deployment shop --image=nginx:1.29-alpine --replicas=2 > /dev/null
kubectl -n c01 rollout status deployment/shop --timeout=120s | tail -1
pod=$(kubectl -n c01 get pods -l app=shop -o jsonpath='{.items[0].metadata.name}')
kubectl -n c01 get pod "$pod" -o jsonpath='pod owner:        {.metadata.ownerReferences[0].kind}/{.metadata.ownerReferences[0].name}{"\n"}'
rs=$(kubectl -n c01 get pod "$pod" -o jsonpath='{.metadata.ownerReferences[0].name}')
kubectl -n c01 get replicaset "$rs" -o jsonpath='replicaset owner: {.metadata.ownerReferences[0].kind}/{.metadata.ownerReferences[0].name}{"\n"}'
kubectl delete namespace c01 --wait=false > /dev/null
