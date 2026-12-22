kubectl create namespace s06 > /dev/null
kubectl -n s06 apply -f - > /dev/null <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 4
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: DoNotSchedule
          nodeTaintsPolicy: Honor   # skip nodes whose taints these pods do not tolerate
          labelSelector: { matchLabels: { app: api } }
      containers: [{ name: c, image: nginx:1.29-alpine }]
YAML
kubectl -n s06 rollout status deployment/api --timeout=120s | tail -1
kubectl -n s06 get pods -l app=api -o jsonpath='{range .items[*]}{.spec.nodeName}{"\n"}{end}' | sort | uniq -c
kubectl delete namespace s06 --wait=false > /dev/null
