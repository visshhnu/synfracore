kubectl create namespace s05 > /dev/null
kubectl -n s05 apply -f - > /dev/null <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata: { name: cache }
spec:
  replicas: 3
  selector: { matchLabels: { app: cache } }
  template:
    metadata: { labels: { app: cache } }
    spec:
      affinity:
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            - labelSelector: { matchLabels: { app: cache } }
              topologyKey: kubernetes.io/hostname
      containers: [{ name: c, image: nginx:1.29-alpine }]
YAML
sleep 25
kubectl -n s05 get pods -l app=cache -o custom-columns=STATUS:.status.phase,NODE:.spec.nodeName --no-headers | sort
kubectl -n s05 get events --field-selector reason=FailedScheduling -o jsonpath='{.items[0].message}' | sed 's/ preemption:.*//'; echo
kubectl delete namespace s05 --wait=false > /dev/null
