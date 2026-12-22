kubectl create namespace s07 > /dev/null
kubectl -n s07 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: LimitRange
metadata: { name: defaults }
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 64Mi }
      default: { cpu: 200m, memory: 128Mi }
---
apiVersion: v1
kind: ResourceQuota
metadata: { name: team }
spec:
  hard: { pods: "2", requests.cpu: "1" }
YAML
kubectl -n s07 run one --image=busybox:1.37 -- sleep 600 > /dev/null
kubectl -n s07 get pod one -o jsonpath='filled in by the LimitRange: {.spec.containers[0].resources}{"\n"}'
kubectl -n s07 run two --image=busybox:1.37 -- sleep 600 > /dev/null
kubectl -n s07 run three --image=busybox:1.37 -- sleep 600 2>&1 | cut -c1-150
kubectl -n s07 get resourcequota team -o jsonpath='quota used: {.status.used}{"\n"}'
kubectl delete namespace s07 --wait=false > /dev/null
