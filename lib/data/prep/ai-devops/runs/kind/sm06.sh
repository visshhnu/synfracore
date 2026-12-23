# Serve a model on Kubernetes: Ollama with resource requests, a startup probe
# for the server and a readiness probe that waits for the MODEL, so traffic
# only arrives once the model is on disk. (CPU only; model files on a
# hostPath so later tasks reuse them.)
kubectl create namespace ai
kubectl apply -n ai -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ollama
spec:
  replicas: 1
  selector:
    matchLabels: {app: ollama}
  template:
    metadata:
      labels: {app: ollama}
    spec:
      containers:
      - name: ollama
        image: ollama/ollama:0.40.25
        imagePullPolicy: IfNotPresent
        command: ["sh", "-c", "ollama serve & until ollama list >/dev/null 2>&1; do sleep 1; done; ollama pull qwen3.5:0.8b; wait"]
        ports:
        - containerPort: 11434
        resources:
          requests: {cpu: "1", memory: 2Gi}
          limits: {memory: 3Gi}
        startupProbe:
          httpGet: {path: /api/version, port: 11434}
          periodSeconds: 2
          failureThreshold: 30
        readinessProbe:
          exec:
            command: ["sh", "-c", "ollama list | grep -q 'qwen3.5:0.8b'"]
          periodSeconds: 5
        volumeMounts:
        - {name: models, mountPath: /root/.ollama}
      volumes:
      - name: models
        hostPath: {path: /var/lib/ollama-models, type: DirectoryOrCreate}
---
apiVersion: v1
kind: Service
metadata:
  name: ollama
spec:
  selector: {app: ollama}
  ports:
  - port: 11434
YAML
kubectl -n ai rollout status deploy/ollama --timeout=15m
kubectl -n ai get pods -l app=ollama -o custom-columns=POD:.metadata.name,READY:.status.containerStatuses[0].ready,RESTARTS:.status.containerStatuses[0].restartCount --no-headers | sed 's/ollama-[a-z0-9]*-[a-z0-9]*/ollama-<pod>/'
echo "readiness failures while the model was downloading: $(kubectl -n ai get events --field-selector reason=Unhealthy -o json | jq '[.items[].count // 1] | add // 0')"
kubectl -n ai port-forward svc/ollama 11434:11434 > /dev/null 2>&1 &
sleep 3
curl -s localhost:11434/api/generate -d '{"model": "qwen3.5:0.8b", "prompt": "Reply with the single word: ready", "think": false, "stream": false, "options": {"seed": 42}}' | jq -r '"model answer: \(.response)"'
kill %1
