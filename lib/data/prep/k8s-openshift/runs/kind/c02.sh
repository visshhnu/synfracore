kubectl create namespace c02 > /dev/null
kubectl -n c02 create deployment shop --image=nginx:1.29-alpine --replicas=3 > /dev/null
kubectl -n c02 rollout status deployment/shop --timeout=120s | tail -1
kubectl -n c02 set image deployment/shop nginx=nginx:9.99-synfra > /dev/null
kubectl -n c02 rollout status deployment/shop --timeout=25s > /dev/null 2>&1 || echo "rollout stalled after 25 s: the new pods cannot pull their image"
echo "ready pods during the bad rollout: $(kubectl -n c02 get deployment shop -o jsonpath='{.status.readyReplicas}')"
kubectl -n c02 rollout undo deployment/shop > /dev/null
kubectl -n c02 rollout status deployment/shop --timeout=120s | tail -1
kubectl -n c02 get deployment shop -o jsonpath='image now: {.spec.template.spec.containers[0].image}{"\n"}'
kubectl delete namespace c02 --wait=false > /dev/null
