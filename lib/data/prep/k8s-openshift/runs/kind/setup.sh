# One-time setup for the Gateway API tasks: Envoy Gateway (it installs the
# Gateway API CRDs) and a GatewayClass whose proxy gets a ClusterIP Service,
# because kind has no cloud load balancer.
helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm --version 1.10.1 \
  -n envoy-gateway-system --create-namespace --wait --timeout 300s > /dev/null
kubectl apply -f - > /dev/null <<'YAML'
apiVersion: gateway.envoyproxy.io/v1alpha1
kind: EnvoyProxy
metadata: { name: clusterip, namespace: envoy-gateway-system }
spec:
  provider:
    type: Kubernetes
    kubernetes:
      envoyService: { type: ClusterIP }
---
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata: { name: eg }
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
  parametersRef: { group: gateway.envoyproxy.io, kind: EnvoyProxy, name: clusterip, namespace: envoy-gateway-system }
YAML
kubectl wait --for=condition=Accepted gatewayclass/eg --timeout=120s
helm list -n envoy-gateway-system -o json | sed 's/.*"app_version":"\([^"]*\)".*/Envoy Gateway \1/'
kubectl get crd gateways.gateway.networking.k8s.io -o jsonpath='Gateway API CRDs {.metadata.annotations.gateway\.networking\.k8s\.io/bundle-version}{"\n"}'
