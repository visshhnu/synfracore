kubectl create namespace x04 > /dev/null
kubectl label namespace x04 pod-security.kubernetes.io/enforce=restricted > /dev/null
kubectl -n x04 apply -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata: { name: hardened }
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: app
      image: busybox:1.37
      command: ["sleep", "600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: [ALL] }
YAML
kubectl -n x04 wait --for=condition=Ready pod/hardened --timeout=120s > /dev/null
kubectl -n x04 exec hardened -- sh -c 'echo "uid: $(id -u)"; touch /x 2>&1 | sed "s/^/write to root fs: /"'
kubectl delete namespace x04 --wait=false > /dev/null
