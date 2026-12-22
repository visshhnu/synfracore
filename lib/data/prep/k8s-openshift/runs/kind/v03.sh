kubectl create namespace v03 > /dev/null
kubectl -n v03 apply -f - > /dev/null <<'YAML'
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: queue }
spec:
  serviceName: queue
  replicas: 2
  selector: { matchLabels: { app: queue } }
  template:
    metadata: { labels: { app: queue } }
    spec:
      containers:
        - name: q
          image: busybox:1.37
          command: ["sh", "-c", "hostname > /data/owner; sleep 3600"]
          volumeMounts: [{ name: data, mountPath: /data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }
YAML
kubectl -n v03 rollout status statefulset/queue --timeout=180s | tail -1
kubectl -n v03 get pvc -o custom-columns=CLAIM:.metadata.name,STATUS:.status.phase --sort-by=.metadata.name
kubectl -n v03 scale statefulset queue --replicas=1 > /dev/null; sleep 5
echo "claims after scaling to 1: $(kubectl -n v03 get pvc --no-headers | wc -l)"
kubectl delete namespace v03 --wait=false > /dev/null
