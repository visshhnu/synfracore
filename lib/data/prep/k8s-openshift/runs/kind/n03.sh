kubectl create namespace n03 > /dev/null
kubectl -n n03 create deployment db --image=nginx:1.29-alpine > /dev/null
kubectl -n n03 expose deployment db --port=80 > /dev/null
kubectl -n n03 rollout status deployment/db --timeout=120s | tail -1
try() { kubectl -n n03 run "c$1" --image=busybox:1.37 --labels="app=$2" --restart=Never -q -i --rm -- wget -qO- -T 3 http://db > /dev/null 2>&1 && echo open || echo blocked; }
echo "before any policy, from app=web:   $(try 1 web)"
kubectl -n n03 apply -f - > /dev/null <<'YAML'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-ingress }
spec: { podSelector: {}, policyTypes: [Ingress] }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: db-from-api }
spec:
  podSelector: { matchLabels: { app: db } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: api } } }]
      ports: [{ port: 80, protocol: TCP }]
YAML
sleep 3
echo "after the policies, from app=web:  $(try 2 web)"
echo "after the policies, from app=api:  $(try 3 api)"
kubectl delete namespace n03 --wait=false > /dev/null
