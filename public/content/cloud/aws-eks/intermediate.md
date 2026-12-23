# AWS EKS — Intermediate

## Karpenter (Node Auto-Provisioning)

```bash
# Karpenter — faster, smarter node scaling than Cluster Autoscaler
# Provisions nodes in seconds, right-sizes them for actual pod requests

# Install Karpenter (v1.15.5 was the latest release on 2026-12-23; the
# Karpenter docs install it in kube-system and name the interruption
# queue after the cluster)
export KARPENTER_VERSION="1.15.5"
helm upgrade --install karpenter oci://public.ecr.aws/karpenter/karpenter \
    --version "${KARPENTER_VERSION}" \
    --namespace kube-system --create-namespace \
    --set "settings.clusterName=${CLUSTER_NAME}" \
    --set "settings.interruptionQueue=${CLUSTER_NAME}" \
    --set controller.resources.requests.cpu=1 \
    --set controller.resources.requests.memory=1Gi \
    --wait
```

```yaml
# NodePool — what kind of nodes Karpenter may create (karpenter.sh/v1,
# the API since Karpenter 1.0; v1alpha5 and v1beta1 are the old ones)
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: default
spec:
  template:
    spec:
      nodeClassRef:          # v1 needs group, kind and name
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
      expireAfter: 720h      # Recycle nodes every 30 days (moved here in v1)
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: kubernetes.io/arch
          operator: In
          values: ["amd64", "arm64"]  # Graviton support
        - key: node.kubernetes.io/instance-type
          operator: In
          values: ["m5.large","m5.xlarge","m5.2xlarge","m6g.large","m6g.xlarge"]

  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized  # v1 name (was WhenUnderutilized)
    consolidateAfter: 30s

  limits:
    cpu: 1000           # Max CPUs in this pool
    memory: 4000Gi

---
apiVersion: karpenter.k8s.aws/v1
kind: EC2NodeClass
metadata:
  name: default
spec:
  amiSelectorTerms:     # v1 picks the AMI by alias (amiFamily alone is not enough)
    - alias: al2023@latest   # Amazon Linux 2023
  role: KarpenterNodeRole
  subnetSelectorTerms:
    - tags:
        karpenter.sh/discovery: my-cluster
  securityGroupSelectorTerms:
    - tags:
        karpenter.sh/discovery: my-cluster
  blockDeviceMappings:
    - deviceName: /dev/xvda
      ebs:
        volumeSize: 50Gi
        volumeType: gp3
        encrypted: true
```

## EKS Pod Identity

```bash
# EKS Pod Identity — simpler than IRSA (no OIDC provider needed)
# Available for Kubernetes 1.24+

# Enable Pod Identity agent add-on
aws eks create-addon \
    --cluster-name prod-cluster \
    --addon-name eks-pod-identity-agent

# Create IAM role and Pod Identity association
aws iam create-role \
    --role-name my-app-role \
    --assume-role-policy-document '{
        "Version": "2012-10-17",
        "Statement": [{
            "Effect": "Allow",
            "Principal": {"Service": "pods.eks.amazonaws.com"},
            "Action": ["sts:AssumeRole", "sts:TagSession"]
        }]
    }'

# Associate with service account
aws eks create-pod-identity-association \
    --cluster-name prod-cluster \
    --namespace production \
    --service-account my-app-sa \
    --role-arn arn:aws:iam::123:role/my-app-role

# Pod automatically gets credentials — no annotations needed!
# SDK picks up credentials from EKS Pod Identity endpoint
```

## EBS CSI Driver

```yaml
# Dynamic volume provisioning with EBS
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ebs-gp3
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  encrypted: "true"
  kmsKeyId: arn:aws:kms:us-east-1:123:key/my-key
volumeBindingMode: WaitForFirstConsumer  # Wait for pod scheduling to pick AZ
reclaimPolicy: Retain
allowVolumeExpansion: true

---
# Volume snapshot (for backup)
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: postgres-snapshot
spec:
  volumeSnapshotClassName: csi-aws-vsc
  source:
    persistentVolumeClaimName: postgres-data

---
# Restore from snapshot
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-restored
spec:
  dataSource:
    name: postgres-snapshot
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 50Gi
```
