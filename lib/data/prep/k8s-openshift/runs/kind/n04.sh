kubectl create namespace n04 > /dev/null
for app in shop blog; do
  kubectl -n n04 create deployment $app --image=registry.k8s.io/e2e-test-images/agnhost:2.53 -- /agnhost netexec --http-port=8080 > /dev/null
  kubectl -n n04 expose deployment $app --port=80 --target-port=8080 > /dev/null
done
kubectl -n n04 apply -f - > /dev/null <<'YAML'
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
  hostnames: ["shop.synfracore.test"]
  rules: [{ backendRefs: [{ name: shop, port: 80 }] }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: blog }
spec:
  parentRefs: [{ name: web }]
  hostnames: ["blog.synfracore.test"]
  rules: [{ backendRefs: [{ name: blog, port: 80 }] }]
YAML
kubectl -n n04 rollout status deployment/shop deployment/blog --timeout=120s > /dev/null
kubectl -n n04 wait --for=condition=Programmed gateway/web --timeout=180s
gw=$(kubectl -n n04 get gateway web -o jsonpath='{.status.addresses[0].value}')
kubectl -n n04 run c --image=busybox:1.37 --restart=Never -q -i --rm -- sh -c "
  for h in shop blog; do echo \"\$h.synfracore.test -> \$(wget -qO- -T 5 --header \"Host: \$h.synfracore.test\" http://$gw/hostname | cut -d- -f1)\"; done"
kubectl -n n04 get httproute -o custom-columns=ROUTE:.metadata.name,HOST:.spec.hostnames[0],ACCEPTED:.status.parents[0].conditions[0].status
kubectl delete namespace n04 --wait=false > /dev/null
