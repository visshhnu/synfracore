kubectl create namespace t04 > /dev/null
kubectl -n t04 create configmap shop-config --from-literal=CURRENCY=INR > /dev/null
kubectl -n t04 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: shop }
spec:
  containers:
    - name: shop
      image: busybox:1.37
      command: ["sleep", "600"]
      env: [{ name: TAX_RATE, valueFrom: { configMapKeyRef: { name: shop-config, key: TAX_RATE } } }]
YAML
sleep 8
kubectl -n t04 get pod shop --no-headers | awk '{print "status:", $3}'
kubectl -n t04 get pod shop -o jsonpath='message: {.status.containerStatuses[0].state.waiting.message}{"\n"}'
kubectl -n t04 create configmap shop-config --from-literal=CURRENCY=INR --from-literal=TAX_RATE=18 --dry-run=client -o yaml | kubectl -n t04 apply -f - > /dev/null
kubectl -n t04 wait --for=condition=Ready pod/shop --timeout=120s
kubectl delete namespace t04 --wait=false > /dev/null
