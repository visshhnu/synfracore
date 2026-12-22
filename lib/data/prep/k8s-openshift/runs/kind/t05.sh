kubectl create namespace t05 > /dev/null
kubectl -n t05 apply -f - > /dev/null <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.29-alpine
          readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 2 }
YAML
kubectl -n t05 expose deployment web --port=80 > /dev/null
sleep 20
kubectl -n t05 get pods -l app=web --no-headers | awk '{print "ready:", $2, "status:", $3, "restarts:", $4}'
kubectl -n t05 get endpointslices -l kubernetes.io/service-name=web -o jsonpath='endpoint ready: {.items[0].endpoints[0].conditions.ready}{"\n"}'
kubectl -n t05 events --types=Warning | grep -o 'Readiness probe failed: .*connection refused' | head -1 | sed -E 's#[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+#<pod-ip>#g'
kubectl -n t05 patch deployment web --type=json -p='[{"op":"replace","path":"/spec/template/spec/containers/0/readinessProbe/httpGet/port","value":80}]' > /dev/null
kubectl -n t05 rollout status deployment/web --timeout=120s | tail -1
kubectl delete namespace t05 --wait=false > /dev/null
