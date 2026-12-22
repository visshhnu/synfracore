# Azure AKS -- Portfolio Projects

---

## Project 1: Production AKS with Workload Identity

**Level:** Intermediate | **Time:** 2-3 days | **GitHub:** `aks-production`

Production AKS cluster with Workload Identity, KEDA autoscaling, and Azure Monitor.

```bash
# Create cluster with all modern features
az aks create \
  --resource-group prod-rg --name prod-aks \
  --node-count 3 --node-vm-size Standard_D4s_v5 \
  --enable-oidc-issuer \
  --enable-workload-identity \
  --enable-cluster-autoscaler --min-count 1 --max-count 10 \
  --enable-addons monitoring \
  --auto-upgrade-channel rapid

# Set up Workload Identity for a pod to access Azure Key Vault
OIDC=$(az aks show -g prod-rg -n prod-aks --query oidcIssuerProfile.issuerUrl -o tsv)
az identity create --name app-identity --resource-group prod-rg
az identity federated-credential create --name k8s-binding \
  --identity-name app-identity --resource-group prod-rg \
  --issuer $OIDC \
  --subject "system:serviceaccount:default:app-sa" \
  --audiences api://AzureADTokenExchange

# Grant Key Vault access
az keyvault set-policy --name prod-vault \
  --object-id $(az identity show --name app-identity -g prod-rg --query principalId -o tsv) \
  --secret-permissions get list
```

**Steps:** Terraform for cluster, Workload Identity setup, KEDA for queue-based scaling, cost monitoring

---

## Project 2: Blue-Green Deployment on AKS

**Level:** Advanced | **Time:** 3 days | **GitHub:** `aks-blue-green`

Zero-downtime blue-green deployments with automatic health validation and instant rollback.

```yaml
# Traffic split: 90% blue, 10% green (canary phase)
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs:
  - name: app-gateway             # a Gateway from your implementation, e.g. Application Gateway for Containers
  hostnames: ["api.example.com"]
  rules:
  - backendRefs:
    - name: blue-service
      port: 80
      weight: 90
    - name: green-service
      port: 80
      weight: 10
```

Gateway API weights replace the old ingress-nginx canary annotations (that controller was retired in March 2026). Checked with `kubectl apply --dry-run=server` against the Gateway API v1.7.1 CRDs (2026-12-22).

**Steps:** Deploy blue, deploy green (no traffic), canary 10%, validate metrics, full cutover or rollback

---

## Portfolio Checklist
- [ ] Workload Identity (no service account key files)
- [ ] Cluster Autoscaler tested with load
- [ ] Azure Monitor integrated
- [ ] Blue-green switch demonstrably zero-downtime
