# Azure Kubernetes Service (AKS) Interview Questions

## Core Concepts

> **kubenet retires 31 March 2028.** Microsoft ends AKS support for kubenet networking on 31 March 2028 and asks clusters to move to Azure CNI Overlay, which also gives pods IPs from a private range outside the VNet but without kubenet's route tables (up to 5,000 nodes, against kubenet's 400). Learn kubenet only to read and migrate older clusters. ([Microsoft Learn: Azure CNI Overlay](https://learn.microsoft.com/en-us/azure/aks/concepts-network-azure-cni-overlay), checked 2026-12-23)

**Q: What is AKS? How does it differ from self-managed Kubernetes?**

AKS is Azure's managed Kubernetes service. Azure manages the control plane (API server, etcd, scheduler) — you only manage and pay for worker nodes.

**AKS vs self-managed:**
- Control plane: Free in AKS (Azure manages), you pay only for VMs running workloads
- Upgrades: One-click or automated cluster upgrades
- Scaling: Node pools with autoscaler, virtual nodes (Azure Container Instances for burst)
- Integrated: Microsoft Entra ID, Azure Monitor, Azure Policy, ACR, Key Vault
- Networking: Azure CNI (full VNet integration) or Kubenet (overlay)

---

**Q: AKS networking — Azure CNI vs Kubenet.**

**Kubenet** (basic):
- Node gets VNet IP, pods get overlay IPs (not routable from outside VNet)
- Cheaper (fewer IPs consumed from VNet)
- Maximum 400 nodes per cluster (Azure CNI Overlay: 5,000), Linux nodes only, and it needs route tables on the subnet
- Use when: pod-to-pod communication stays in cluster

**Azure CNI** (advanced):
- Every pod gets a real VNet IP — directly routable
- No overlay — lower latency, better performance
- Requires more IP address planning (pods × nodes × slots)
- Enables direct pod access from on-premise via VPN/ExpressRoute
- Recommended for production

**Azure CNI Overlay** (newer): Pods use overlay IPs but with Azure CNI features — best of both.

---

**Q: AKS identity and security — Workload Identity.**

**Workload Identity**: AKS equivalent of AWS IRSA. Pods assume Microsoft Entra identities to access Azure resources (Key Vault, Storage, ACR) without storing credentials.

```bash
# Enable workload identity on cluster
az aks update --enable-oidc-issuer --enable-workload-identity   --name myaks --resource-group myrg

# Create managed identity
az identity create --name my-app-identity --resource-group myrg

# Federate with K8s service account
az identity federated-credential create   --name myapp-fedcred   --identity-name my-app-identity   --issuer $(az aks show --name myaks --query "oidcIssuerProfile.issuerUrl" -o tsv)   --subject system:serviceaccount:default:my-service-account   --audiences api://AzureADTokenExchange
```

**Key Vault integration:**
- AKS CSI driver mounts Key Vault secrets as volumes or K8s secrets
- Workload Identity + Key Vault = no credentials stored anywhere

---

**Q: AKS node pools and scaling.**

```bash
# System node pool: runs K8s system pods (DNS, metrics-server)
# User node pool: runs application workloads

# Create cluster with system pool
az aks create --resource-group myRG --name myaks --node-count 3 --node-vm-size Standard_D4s_v5

# Add user node pool (GPU, high memory, spot)
az aks nodepool add --resource-group myRG --cluster-name myaks --name gpupool   --node-count 2 --node-vm-size Standard_NC4as_T4_v3   --mode User --labels workload=gpu

# Enable cluster autoscaler
az aks nodepool update --cluster-name myaks --name agentpool   --enable-cluster-autoscaler --min-count 2 --max-count 10

# Virtual nodes (burst to ACI - Azure Container Instances)
az aks enable-addons --addons virtual-node --cluster-name myaks
```

**Spot node pools**: significantly cheaper than pay-as-you-go *(needs verification — exact discount range against current Azure Spot VM pricing)*. AKS handles eviction gracefully via cordon/drain.

---

**Q: AKS monitoring and upgrades.**

**Monitoring**: Azure Monitor + Container Insights + Prometheus (Azure Managed Prometheus).
```bash
az aks enable-addons --addons monitoring --workspace-resource-id $WORKSPACE_ID
```

**Upgrades:**
```bash
az aks get-upgrades --resource-group myRG --name myaks  # Available versions
az aks upgrade --resource-group myRG --name myaks --node-image-only  # Upgrade node images only (no K8s version change)
```

Blue-green upgrade: Create new node pool with new version → migrate workloads → delete old pool.

## Revision Notes
```
AKS: managed K8s. Azure manages control plane (free). Pay for nodes only.
NETWORKING:
Kubenet: overlay, limited scale (400 nodes), retires 31 March 2028
Azure CNI: real VNet IPs per pod, directly routable, recommended for prod
Azure CNI Overlay: overlay IPs with CNI features

WORKLOAD IDENTITY: Pods → Microsoft Entra identity → Azure resources (no credentials stored)
Similar to AWS IRSA (IAM Roles for Service Accounts)

NODE POOLS: System (K8s components) + User (app workloads)
Autoscaler: --enable-cluster-autoscaler --min/max-count
Spot pools: significantly cheaper *(needs verification — exact discount)*, handle evictions with cordon/drain
Virtual nodes: burst to ACI for sudden scale

MONITORING: Azure Monitor + Container Insights + Managed Prometheus
UPGRADES: az aks upgrade | Blue-green via new node pool
```
