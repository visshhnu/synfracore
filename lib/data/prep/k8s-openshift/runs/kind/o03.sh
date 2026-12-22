kubectl create namespace o03 > /dev/null
# A node debug pod that waits, so we can run commands on the node's own files.
kubectl -n o03 debug node/kp-control-plane -q --profile=sysadmin --image=busybox:1.37 -- sleep 300 > /dev/null
pod=$(kubectl -n o03 get pods -o name | head -1)
kubectl -n o03 wait --for=condition=Ready "$pod" --timeout=120s > /dev/null
kubectl -n o03 exec "$pod" -- chroot /host kubeadm certs check-expiration 2>/dev/null | grep -E '^(CERTIFICATE|admin.conf|apiserver |ca )' | tr -s ' '
kubectl delete namespace o03 --wait=false > /dev/null
