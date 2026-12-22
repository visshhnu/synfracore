kubectl create namespace s04 > /dev/null
kubectl label node kp-worker disk=ssd > /dev/null
kubectl -n s04 apply -f - > /dev/null <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata: { name: search }
spec:
  replicas: 3
  selector: { matchLabels: { app: search } }
  template:
    metadata: { labels: { app: search } }
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions: [{ key: disk, operator: In, values: [ssd] }]
      containers: [{ name: c, image: nginx:1.29-alpine }]
YAML
kubectl -n s04 rollout status deployment/search --timeout=120s | tail -1
kubectl -n s04 get pods -l app=search -o jsonpath='{range .items[*]}{.spec.nodeName}{"\n"}{end}' | sort | uniq -c
kubectl label node kp-worker disk- > /dev/null
kubectl delete namespace s04 --wait=false > /dev/null
