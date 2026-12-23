# Troubleshooting: the same model with a memory limit smaller than the model
# needs. The server starts and passes its probes; the first request loads
# the model and the kernel kills the container.
kubectl apply -n ai -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata:
  name: ollama-small
  labels: {app: ollama-small}
spec:
  containers:
  - name: ollama
    image: ollama/ollama:0.40.25
    imagePullPolicy: IfNotPresent
    resources:
      requests: {cpu: 500m, memory: 256Mi}
      limits: {memory: 384Mi}
    volumeMounts:
    - {name: models, mountPath: /root/.ollama}
  volumes:
  - name: models
    hostPath: {path: /var/lib/ollama-models, type: DirectoryOrCreate}
YAML
kubectl -n ai wait pod/ollama-small --for=condition=Ready --timeout=3m > /dev/null && echo "pod Ready before the first request"
kubectl -n ai port-forward pod/ollama-small 11435:11434 > /dev/null 2>&1 &
sleep 3
curl -s -m 120 localhost:11435/api/generate -d '{"model": "qwen3.5:0.8b", "prompt": "hi", "stream": false}' > /dev/null; echo "request ended (curl exit $?)"
kill %1 2> /dev/null
sleep 10
kubectl -n ai get pod ollama-small -o jsonpath='restarts: {.status.containerStatuses[0].restartCount}{"\n"}last state: {.status.containerStatuses[0].lastState.terminated.reason} (exit code {.status.containerStatuses[0].lastState.terminated.exitCode}){"\n"}'
kubectl -n ai delete pod ollama-small --wait=false > /dev/null
