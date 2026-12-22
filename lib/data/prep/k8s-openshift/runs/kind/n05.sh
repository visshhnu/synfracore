kubectl create namespace n05 > /dev/null
for v in v1 v2; do
  kubectl -n n05 create deployment shop-$v --image=registry.k8s.io/e2e-test-images/agnhost:2.53 -- /agnhost netexec --http-port=8080 > /dev/null
  kubectl -n n05 expose deployment shop-$v --port=80 --target-port=8080 > /dev/null
done
kubectl -n n05 apply -f - > /dev/null <<'YAML'
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: web }
spec:
  gatewayClassName: eg
  listeners: [{ name: http, protocol: HTTP, port: 80 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: shop }
spec:
  parentRefs: [{ name: web }]
  rules:
    - backendRefs:
        - { name: shop-v1, port: 80, weight: 90 }
        - { name: shop-v2, port: 80, weight: 10 }
YAML
kubectl -n n05 rollout status deployment/shop-v1 deployment/shop-v2 --timeout=120s > /dev/null
kubectl -n n05 wait --for=condition=Programmed gateway/web --timeout=180s
gw=$(kubectl -n n05 get gateway web -o jsonpath='{.status.addresses[0].value}')
kubectl -n n05 run c --image=busybox:1.37 --restart=Never -q -i --rm -- sh -c "
  for i in \$(seq 1 200); do wget -qO- -T 5 http://$gw/hostname; echo; done | cut -d- -f1,2 | sort | uniq -c"
kubectl delete namespace n05 --wait=false > /dev/null
