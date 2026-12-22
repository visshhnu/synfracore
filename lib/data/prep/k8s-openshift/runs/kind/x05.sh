kubectl create namespace x05 > /dev/null
kubectl label namespace x05 policy=pinned-images > /dev/null
kubectl apply -f - > /dev/null <<'YAML'
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: no-latest-tag }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - { apiGroups: ["apps"], apiVersions: ["v1"], operations: ["CREATE", "UPDATE"], resources: ["deployments"] }
  validations:
    - expression: "object.spec.template.spec.containers.all(c, c.image.contains(':') && !c.image.endsWith(':latest'))"
      message: "use a pinned image tag, not latest or no tag"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: no-latest-tag }
spec:
  policyName: no-latest-tag
  validationActions: [Deny]
  matchResources:
    namespaceSelector: { matchLabels: { policy: pinned-images } }
YAML
sleep 3
kubectl -n x05 create deployment a --image=nginx:latest 2>&1 | grep -o "ValidatingAdmissionPolicy .*"
kubectl -n x05 create deployment b --image=nginx:1.29-alpine
kubectl delete validatingadmissionpolicybinding no-latest-tag > /dev/null
kubectl delete validatingadmissionpolicy no-latest-tag > /dev/null
kubectl delete namespace x05 --wait=false > /dev/null
