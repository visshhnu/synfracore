kubectl create namespace t02 > /dev/null
kubectl -n t02 create deployment report --image=nginx:9.99-synfra > /dev/null
sleep 30
kubectl -n t02 get pods -l app=report --no-headers | awk '{print $3}'
kubectl -n t02 events --types=Warning | awk 'NR > 1' | grep -o 'Failed to pull image "[^"]*": rpc error: code = NotFound' | head -1
kubectl -n t02 set image deployment/report nginx=nginx:1.29-alpine > /dev/null
kubectl -n t02 rollout status deployment/report --timeout=120s | tail -1
kubectl delete namespace t02 --wait=false > /dev/null
