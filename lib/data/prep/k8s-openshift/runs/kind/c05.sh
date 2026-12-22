kubectl create namespace c05 > /dev/null
kubectl -n c05 create configmap app --from-literal=MODE=blue > /dev/null
kubectl -n c05 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: show }
spec:
  containers:
    - name: show
      image: busybox:1.37
      command: ["sleep", "600"]
      env: [{ name: MODE, valueFrom: { configMapKeyRef: { name: app, key: MODE } } }]
      volumeMounts: [{ name: cfg, mountPath: /cfg }]
  volumes: [{ name: cfg, configMap: { name: app } }]
YAML
kubectl -n c05 wait --for=condition=Ready pod/show --timeout=120s > /dev/null
kubectl -n c05 create configmap app --from-literal=MODE=green --dry-run=client -o yaml | kubectl -n c05 apply -f - > /dev/null
for i in $(seq 1 40); do [ "$(kubectl -n c05 exec show -- cat /cfg/MODE)" = green ] && break; sleep 3; done
echo "file: $(kubectl -n c05 exec show -- cat /cfg/MODE)"
echo "env:  $(kubectl -n c05 exec show -- printenv MODE)"
kubectl delete namespace c05 --wait=false > /dev/null
