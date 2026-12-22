kubectl create namespace t07 > /dev/null
# Stop the kubelet on one worker, with a timer that starts it again 120 s later.
kubectl -n t07 debug node/kp-worker2 -q --profile=sysadmin --image=busybox:1.37 -- chroot /host sh -c 'systemd-run --on-active=120 systemctl start kubelet > /dev/null 2>&1; systemctl stop kubelet' > /dev/null
for i in $(seq 1 40); do [ "$(kubectl get node kp-worker2 -o jsonpath='{.status.conditions[?(@.type=="Ready")].status}')" != True ] && break; sleep 3; done
kubectl get node kp-worker2 --no-headers | awk '{print $1, $2}'
kubectl get node kp-worker2 -o jsonpath='{.status.conditions[?(@.type=="Ready")].reason}: {.status.conditions[?(@.type=="Ready")].message}{"\n"}'
kubectl get node kp-worker2 -o jsonpath='taints added: {.spec.taints[*].key}{"\n"}'
kubectl wait --for=condition=Ready node/kp-worker2 --timeout=240s
kubectl delete namespace t07 --wait=false > /dev/null
