kubectl create namespace t06 > /dev/null
kubectl -n t06 run app --image=registry.k8s.io/pause:3.10 > /dev/null
kubectl -n t06 wait --for=condition=Ready pod/app --timeout=120s > /dev/null
kubectl -n t06 exec app -- sh -c 'echo hi' 2>&1 | grep -o 'exec: "sh".*' | cut -c1-60
# An ephemeral debug container that shares the app container's processes.
kubectl -n t06 debug app -q --image=busybox:1.37 --target=app --container=dbg -- sleep 300 > /dev/null
kubectl -n t06 wait --for=jsonpath='{.status.ephemeralContainerStatuses[0].state.running}' pod/app --timeout=120s > /dev/null 2>&1 || sleep 10
kubectl -n t06 exec app -c dbg -- sh -c 'ps -o pid,comm | head -3; echo "resolver: $(grep ^nameserver /etc/resolv.conf)"'
kubectl -n t06 get pod app -o jsonpath='ephemeral containers: {.spec.ephemeralContainers[*].name}{"\n"}'
kubectl delete namespace t06 --wait=false > /dev/null
