kubectl create namespace s03 > /dev/null
kubectl taint node kp-worker2 dedicated=batch:NoSchedule > /dev/null
kubectl -n s03 create deployment web --image=nginx:1.29-alpine --replicas=4 > /dev/null
kubectl -n s03 rollout status deployment/web --timeout=120s | tail -1
echo "web pods per node:"; kubectl -n s03 get pods -l app=web -o jsonpath='{range .items[*]}{.spec.nodeName}{"\n"}{end}' | sort | uniq -c
kubectl -n s03 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: batch }
spec:
  nodeSelector: { kubernetes.io/hostname: kp-worker2 }
  tolerations: [{ key: dedicated, operator: Equal, value: batch, effect: NoSchedule }]
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"] }]
YAML
kubectl -n s03 wait --for=condition=Ready pod/batch --timeout=120s > /dev/null
kubectl -n s03 get pod batch -o jsonpath='batch pod runs on: {.spec.nodeName}{"\n"}'
kubectl taint node kp-worker2 dedicated=batch:NoSchedule- > /dev/null
kubectl delete namespace s03 --wait=false > /dev/null
