kubectl create namespace v02 > /dev/null
kubectl -n v02 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: data }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 1Gi } }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: notes }
spec:
  replicas: 1
  selector: { matchLabels: { app: notes } }
  template:
    metadata: { labels: { app: notes } }
    spec:
      containers:
        - name: notes
          image: busybox:1.37
          command: ["sleep", "3600"]
          volumeMounts: [{ name: data, mountPath: /data }, { name: scratch, mountPath: /scratch }]
      volumes:
        - { name: data, persistentVolumeClaim: { claimName: data } }
        - { name: scratch, emptyDir: {} }
YAML
kubectl -n v02 rollout status deployment/notes --timeout=120s | tail -1
pod=$(kubectl -n v02 get pods -l app=notes -o jsonpath='{.items[0].metadata.name}')
kubectl -n v02 exec "$pod" -- sh -c 'echo order-1042 > /data/last.txt; echo temp > /scratch/tmp.txt'
kubectl -n v02 delete pod "$pod" --wait=true > /dev/null
kubectl -n v02 rollout status deployment/notes --timeout=120s | tail -1
pod=$(kubectl -n v02 get pods -l app=notes -o jsonpath='{.items[0].metadata.name}')
echo "PVC file after the new pod:      $(kubectl -n v02 exec "$pod" -- cat /data/last.txt)"
echo "emptyDir file after the new pod: $(kubectl -n v02 exec "$pod" -- sh -c 'cat /scratch/tmp.txt 2>/dev/null || echo gone')"
kubectl delete namespace v02 --wait=false > /dev/null
