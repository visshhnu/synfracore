kubectl create namespace x02 > /dev/null
kubectl -n x02 create serviceaccount app > /dev/null
echo "token Secrets created for the new ServiceAccount: $(kubectl -n x02 get secrets --no-headers 2>/dev/null | wc -l)"
kubectl -n x02 apply -f - > /dev/null <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: with-token }
spec:
  serviceAccountName: app
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"] }]
---
apiVersion: v1
kind: Pod
metadata: { name: no-token }
spec:
  serviceAccountName: app
  automountServiceAccountToken: false
  containers: [{ name: c, image: busybox:1.37, command: ["sleep", "600"] }]
YAML
kubectl -n x02 wait --for=condition=Ready pod/with-token pod/no-token --timeout=120s > /dev/null
for p in with-token no-token; do
  printf '%-11s %s\n' "$p:" "$(kubectl -n x02 exec $p -- sh -c 'ls /var/run/secrets/kubernetes.io/serviceaccount 2>/dev/null | tr "\n" " " || true')"
done
kubectl -n x02 get pod with-token -o jsonpath='token source: {.spec.volumes[0].projected.sources[0].serviceAccountToken}{"\n"}'
kubectl delete namespace x02 --wait=false > /dev/null
