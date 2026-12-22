kubectl create namespace t03 > /dev/null
kubectl -n t03 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: api }
spec:
  restartPolicy: Never
  containers:
    - name: api
      image: busybox:1.37
      command: ["sh", "-c", "tail /dev/zero"]
      resources: { requests: { memory: 32Mi }, limits: { memory: 32Mi } }
YAML
kubectl -n t03 wait --for=jsonpath='{.status.phase}'=Failed pod/api --timeout=120s > /dev/null
kubectl -n t03 get pod api -o jsonpath='reason: {.status.containerStatuses[0].state.terminated.reason}, exit code: {.status.containerStatuses[0].state.terminated.exitCode}, memory limit: {.spec.containers[0].resources.limits.memory}{"\n"}'
kubectl delete namespace t03 --wait=false > /dev/null
