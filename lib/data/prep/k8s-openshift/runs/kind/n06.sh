kubectl create namespace n06 > /dev/null
kubectl -n n06 create deployment admin --image=nginx:1.29-alpine > /dev/null
kubectl -n n06 expose deployment admin --port=80 > /dev/null
kubectl -n n06 rollout status deployment/admin --timeout=120s | tail -1
kubectl -n n06 port-forward service/admin 8080:80 > /tmp/pf.log 2>&1 &
pf=$!
for i in $(seq 1 20); do grep -q Forwarding /tmp/pf.log && break; sleep 1; done
head -1 /tmp/pf.log
curl -s http://127.0.0.1:8080 | grep -o '<title>.*</title>'
kill $pf
kubectl delete namespace n06 --wait=false > /dev/null
