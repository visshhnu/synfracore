kubectl create namespace n01 > /dev/null
kubectl -n n01 create deployment shop --image=nginx:1.29-alpine --replicas=2 > /dev/null
kubectl -n n01 expose deployment shop --port=80 > /dev/null
kubectl -n n01 create service nodeport shop-np --tcp=80:80 > /dev/null
kubectl -n n01 set selector service/shop-np app=shop > /dev/null
kubectl -n n01 rollout status deployment/shop --timeout=120s | tail -1
kubectl -n n01 get services -o custom-columns=NAME:.metadata.name,TYPE:.spec.type,PORTS:.spec.ports[0].port,NODEPORT:.spec.ports[0].nodePort --sort-by=.metadata.name
echo "pod IPs behind shop: $(kubectl -n n01 get endpointslices -l kubernetes.io/service-name=shop -o jsonpath='{.items[*].endpoints[*].addresses[0]}' | wc -w)"
node=$(kubectl get node kp-worker -o jsonpath='{.status.addresses[?(@.type=="InternalIP")].address}')
port=$(kubectl -n n01 get service shop-np -o jsonpath='{.spec.ports[0].nodePort}')
kubectl -n n01 run c --image=busybox:1.37 --restart=Never -- wget -qO- -T 5 "http://$node:$port" > /dev/null
kubectl -n n01 wait --for=jsonpath='{.status.phase}'=Succeeded pod/c --timeout=60s > /dev/null
kubectl -n n01 logs c | grep -o '<title>.*</title>'
kubectl delete namespace n01 --wait=false > /dev/null
