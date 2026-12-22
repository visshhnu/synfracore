kubectl create namespace x03 > /dev/null
kubectl label namespace x03 pod-security.kubernetes.io/enforce=restricted > /dev/null
kubectl -n x03 run root-shell --image=busybox:1.37 -- sleep 600 2>&1 | fold -w 120 -s
kubectl delete namespace x03 --wait=false > /dev/null
