# Dynamic Resource Allocation (resource.k8s.io/v1): a pod asks for "one device
# of class gpu.example.com" through a ResourceClaimTemplate. No driver on this
# cluster publishes such devices, so the claim can't be allocated.
kubectl get --raw /apis/resource.k8s.io/v1 | jq -r '[.resources[].name | select(contains("/") | not)] | "resource.k8s.io/v1 serves: " + join(", ")'
kubectl apply -f - <<'YAML'
apiVersion: resource.k8s.io/v1
kind: DeviceClass
metadata:
  name: gpu.example.com
spec:
  selectors:
  - cel:
      expression: device.driver == "gpu.example.com"
YAML
kubectl apply -n ai -f - <<'YAML'
apiVersion: resource.k8s.io/v1
kind: ResourceClaimTemplate
metadata:
  name: one-gpu
spec:
  spec:
    devices:
      requests:
      - name: gpu
        exactly:
          deviceClassName: gpu.example.com
---
apiVersion: v1
kind: Pod
metadata:
  name: infer-dra
spec:
  resourceClaims:
  - name: gpu
    resourceClaimTemplateName: one-gpu
  containers:
  - name: infer
    image: busybox:1.37
    command: ["sh", "-c", "sleep 30"]
    resources:
      claims:
      - name: gpu
YAML
sleep 10
echo "ResourceSlices published by drivers: $(kubectl get resourceslices -o name | wc -l)"
kubectl -n ai get resourceclaims -o custom-columns=CLAIM:.metadata.name,STATE:.status.allocation --no-headers | sed 's/infer-dra-gpu-[a-z0-9]*/infer-dra-gpu-<id>/; s/<none>/not allocated/'
kubectl -n ai get pod infer-dra --no-headers -o custom-columns=POD:.metadata.name,STATUS:.status.phase
kubectl -n ai get events --field-selector involvedObject.name=infer-dra,reason=FailedScheduling -o jsonpath='{.items[0].message}{"\n"}'
kubectl -n ai delete pod infer-dra --wait=false > /dev/null
