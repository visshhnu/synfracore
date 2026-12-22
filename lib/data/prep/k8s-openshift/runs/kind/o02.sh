# Inside the etcd static pod on the control-plane node (kubeadm layout).
kubectl -n kube-system exec etcd-kp-control-plane -- etcdctl \
  --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /var/lib/etcd/practice-snapshot.db 2>&1 | grep -o 'Snapshot saved at.*'
kubectl -n kube-system exec etcd-kp-control-plane -- etcdutl snapshot status /var/lib/etcd/practice-snapshot.db -w table | head -5
kubectl -n kube-system exec etcd-kp-control-plane -- etcdutl version | head -1
# The etcd image has no shell or rm: delete the practice file from the node.
kubectl create namespace o02 > /dev/null
kubectl -n o02 debug node/kp-control-plane -q --profile=sysadmin --image=busybox:1.37 -- sleep 300 > /dev/null
pod=$(kubectl -n o02 get pods -o name | head -1)
kubectl -n o02 wait --for=condition=Ready "$pod" --timeout=120s > /dev/null
kubectl -n o02 exec "$pod" -- chroot /host rm /var/lib/etcd/practice-snapshot.db && echo "practice snapshot removed from the node"
kubectl delete namespace o02 --wait=false > /dev/null
