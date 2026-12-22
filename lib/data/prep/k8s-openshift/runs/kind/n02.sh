kubectl create namespace n02 > /dev/null
kubectl create namespace n02-other > /dev/null
kubectl -n n02-other create deployment billing --image=nginx:1.29-alpine > /dev/null
kubectl -n n02-other expose deployment billing --port=80 > /dev/null
kubectl -n n02-other rollout status deployment/billing --timeout=120s | tail -1
kubectl -n n02 run c --image=busybox:1.37 --restart=Never -q -i --rm -- sh -c '
  grep ^search /etc/resolv.conf
  for n in billing billing.n02-other billing.n02-other.svc.cluster.local; do
    if wget -q -O /dev/null -T 3 "http://$n"; then echo "$n -> answers"; else echo "$n -> no answer"; fi
  done'
kubectl delete namespace n02 n02-other --wait=false > /dev/null
