kubectl create namespace t01 > /dev/null
kubectl -n t01 create deployment cart --image=busybox:1.37 -- sh -c 'echo "cart: cannot reach redis-cart:6379" >&2; exit 1' > /dev/null
# Wait until it has crashed at least twice.
for i in $(seq 1 40); do
  n=$(kubectl -n t01 get pods -l app=cart -o jsonpath='{.items[0].status.containerStatuses[0].restartCount}')
  [ "${n:-0}" -ge 2 ] && break
  sleep 3
done
pod=$(kubectl -n t01 get pods -l app=cart -o name)
kubectl -n t01 get "$pod" -o jsonpath='restarts: {.status.containerStatuses[0].restartCount}, last exit code: {.status.containerStatuses[0].lastState.terminated.exitCode}{"\n"}'
echo "kubectl logs:"; kubectl -n t01 logs "$pod"
echo "kubectl logs --previous:"; kubectl -n t01 logs "$pod" --previous 2>&1 | sed -E 's#containerd://[0-9a-f]+#containerd://<id>#'
kubectl delete namespace t01 --wait=false > /dev/null
