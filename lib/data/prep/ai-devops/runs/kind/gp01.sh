# Ask for a GPU on a cluster that has none. Nothing fails loudly: the pod
# just stays Pending, and the scheduler's event says why.
kubectl apply -n ai -f - <<'YAML'
apiVersion: v1
kind: Pod
metadata:
  name: train-gpu
spec:
  containers:
  - name: train
    image: busybox:1.37
    command: ["sh", "-c", "echo training; sleep 5"]
    resources:
      limits: {nvidia.com/gpu: 1}
YAML
sleep 10
kubectl -n ai get pod train-gpu --no-headers -o custom-columns=POD:.metadata.name,STATUS:.status.phase
kubectl -n ai get events --field-selector involvedObject.name=train-gpu,reason=FailedScheduling -o jsonpath='{.items[0].message}{"\n"}'
echo "GPU capacity per node:"
kubectl get nodes -o custom-columns='NODE:.metadata.name,GPU:.status.allocatable.nvidia\.com/gpu' --no-headers
kubectl -n ai delete pod train-gpu --wait=false > /dev/null
