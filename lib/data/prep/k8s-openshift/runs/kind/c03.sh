kubectl create namespace c03 > /dev/null
kubectl -n c03 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Service
metadata: { name: db }
spec:
  clusterIP: None
  selector: { app: db }
  ports: [{ port: 80 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: db }
spec:
  serviceName: db
  replicas: 3
  selector: { matchLabels: { app: db } }
  template:
    metadata: { labels: { app: db } }
    spec:
      containers: [{ name: db, image: nginx:1.29-alpine }]
YAML
kubectl -n c03 rollout status statefulset/db --timeout=180s | tail -1
kubectl -n c03 get pods -l app=db -o name
kubectl -n c03 run dnsq --image=busybox:1.37 --restart=Never -q -i --rm -- nslookup db-1.db.c03.svc.cluster.local 2>/dev/null | grep -E '^Name:' | sort -u
kubectl delete namespace c03 --wait=false > /dev/null
