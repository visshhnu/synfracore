kubectl create namespace s08 > /dev/null
kubectl -n s08 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: app }
spec:
  containers: [{ name: app, image: busybox:1.37, command: ["sleep", "600"],
    resources: { requests: { cpu: 100m }, limits: { cpu: 100m } } }]
YAML
kubectl -n s08 wait --for=condition=Ready pod/app --timeout=120s > /dev/null
kubectl -n s08 patch pod app --subresource resize --patch '{"spec":{"containers":[{"name":"app","resources":{"requests":{"cpu":"200m"},"limits":{"cpu":"200m"}}}]}}' > /dev/null
for i in $(seq 1 20); do [ "$(kubectl -n s08 get pod app -o jsonpath='{.status.containerStatuses[0].resources.limits.cpu}')" = 200m ] && break; sleep 2; done
kubectl -n s08 get pod app -o jsonpath='spec cpu: {.spec.containers[0].resources.limits.cpu}, running with: {.status.containerStatuses[0].resources.limits.cpu}, restarts: {.status.containerStatuses[0].restartCount}{"\n"}'
kubectl delete namespace s08 --wait=false > /dev/null
