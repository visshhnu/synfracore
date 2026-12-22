kubectl create namespace v01 > /dev/null
kubectl get storageclass -o custom-columns=NAME:.metadata.name,PROVISIONER:.provisioner,BINDING:.volumeBindingMode,RECLAIM:.reclaimPolicy
kubectl -n v01 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: orders }
spec:
  accessModes: [ReadWriteOnce]
  resources: { requests: { storage: 1Gi } }
YAML
sleep 3
echo "claim before any pod uses it: $(kubectl -n v01 get pvc orders -o jsonpath='{.status.phase}')"
kubectl -n v01 run writer --image=busybox:1.37 --restart=Never --overrides='{"spec":{"containers":[{"name":"writer","image":"busybox:1.37","command":["sleep","600"],"volumeMounts":[{"name":"d","mountPath":"/data"}]}],"volumes":[{"name":"d","persistentVolumeClaim":{"claimName":"orders"}}]}}' > /dev/null
kubectl -n v01 wait --for=condition=Ready pod/writer --timeout=120s > /dev/null
echo "claim after the pod is scheduled: $(kubectl -n v01 get pvc orders -o jsonpath='{.status.phase}')"
kubectl delete namespace v01 --wait=false > /dev/null
