kubectl create namespace s02 > /dev/null
kubectl -n s02 run big --image=busybox:1.37 --restart=Never --overrides='{"spec":{"containers":[{"name":"big","image":"busybox:1.37","command":["sleep","600"],"resources":{"requests":{"cpu":"64"}}}]}}' > /dev/null
sleep 5
kubectl -n s02 get pod big --no-headers | awk '{print $1, $3}'
kubectl -n s02 events --for pod/big --types=Warning | grep -o 'FailedScheduling.*' | sed 's/ preemption:.*//'
kubectl delete namespace s02 --wait=false > /dev/null
