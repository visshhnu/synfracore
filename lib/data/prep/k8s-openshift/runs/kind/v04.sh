kubectl create namespace v04 > /dev/null
kubectl -n v04 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: web }
spec:
  containers:
    - name: writer
      image: busybox:1.37
      command: ["sh", "-c", "while true; do date -u +%H:%M:%S > /shared/now.txt; sleep 1; done"]
      volumeMounts: [{ name: shared, mountPath: /shared }]
    - name: reader
      image: busybox:1.37
      command: ["sleep", "600"]
      volumeMounts: [{ name: shared, mountPath: /shared, readOnly: true }]
  volumes: [{ name: shared, emptyDir: { medium: Memory, sizeLimit: 16Mi } }]
YAML
kubectl -n v04 wait --for=condition=Ready pod/web --timeout=120s > /dev/null
sleep 2
kubectl -n v04 exec web -c reader -- sh -c 'test -s /shared/now.txt && echo "reader sees the writer file"; touch /shared/x 2>&1 | sed "s/.*/reader write: &/"'
kubectl delete namespace v04 --wait=false > /dev/null
