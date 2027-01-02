// Senior platform workbook: Azure <-> AWS <-> OpenShift mapping. Names are
// read against the providers' docs (dates in sources.ts); concepts, not
// commands. One free-tier-safe lab plan with a billing alarm step first.
import type { PrepSection } from "../types";
import { L, S, checked, note } from "./sources";

const T = ["cloud", "mapping"];
const v = checked("Service names read against the AWS, Microsoft Learn and Red Hat pages cited, on 2027-01-02. Names and features change: check the page before an interview.");
const map = (rows: string[][], say: string) => [
  { table: { columns: ["Need", "AWS", "Azure", "OpenShift (self-managed)"], rows } },
  { md: `**How to say it.** ${say}` },
];

export const cloudMapping: PrepSection = {
  slug: "cloud-mapping",
  title: "Azure ↔ AWS ↔ OpenShift mapping",
  intro: `Senior candidates are often strong on one cloud and asked about another. The ideas are the same; the names differ. Each table maps one need across AWS, Azure and self-managed OpenShift, with one line on how to answer when you know only one side. Managed OpenShift also exists on both clouds (ROSA on AWS, Azure Red Hat OpenShift). Deeper cloud practice is in the ${L("/prep/cloud", "Cloud workbook")}.`,
  items: [
    note("cm01", { level: "Intermediate", title: "Running containers: the cluster itself", tags: [...T, "kubernetes"], volatile: true, v,
      body: map([
        ["Managed Kubernetes", "Amazon EKS", "Azure Kubernetes Service (AKS)", "OpenShift Container Platform (you run the control plane)"],
        ["Managed OpenShift", "Red Hat OpenShift Service on AWS (ROSA)", "Azure Red Hat OpenShift (ARO)", "—"],
        ["Who runs the control plane", "AWS", "Azure", "Your platform team"],
        ["Worker nodes", "Node groups (EC2)", "Node pools (VM scale sets)", "Machine sets (on the underlying infrastructure)"],
      ], "\"On managed clusters the provider runs the control plane and upgrades it; on self-managed OpenShift that is my team's job, including etcd backups and certificate rotation.\""),
      sources: [S.eks, S.aks, S.rosa, S.aro] }),
    note("cm02", { level: "Advanced", title: "Identity: people and pods", tags: [...T, "identity", "iam"], volatile: true, v,
      body: map([
        ["People", "IAM Identity Center / IAM", "Microsoft Entra ID", "An identity provider configured in OpenShift OAuth (for example LDAP or OIDC)"],
        ["A pod calling the cloud API", "EKS Pod Identity or IAM roles for service accounts", "AKS workload identity (Entra ID)", "A service account, plus the cloud's workload identity if the cluster runs on a cloud"],
        ["Permissions inside the cluster", "Kubernetes RBAC", "Kubernetes RBAC (optionally tied to Entra ID)", "OpenShift RBAC (roles, role bindings, groups)"],
      ], "\"The pattern is the same everywhere: no long-lived keys in pods; the cloud lets a pod's service account take a narrow role.\""),
      sources: [S.eksPodIdentity, S.aksWorkloadIdentity, S.ocpAuth] }),
    note("cm03", { level: "Intermediate", title: "Networks and traffic in", tags: [...T, "networking"], volatile: true, v,
      body: map([
        ["Private network", "VPC, subnets", "Virtual network (VNet), subnets", "The cluster network (OVN-Kubernetes) on top of your data-centre network"],
        ["Firewall rules", "Security groups, network ACLs", "Network security groups", "Network policies (in the cluster) and your own firewalls"],
        ["HTTP traffic in", "Application Load Balancer (with the load balancer controller)", "Application Gateway, or a load balancer plus an ingress controller", "Routes through the OpenShift router (Ingress is supported too)"],
      ], "\"A route is OpenShift's answer to an Ingress: the router is the load balancer I run, where the clouds sell one.\""),
      sources: [S.azureServices, S.ocpRoutes, S.ocpNetSec] }),
    note("cm04", { level: "Intermediate", title: "Storage", tags: [...T, "storage"], volatile: true, v,
      body: map([
        ["Block disk for a pod", "Amazon EBS via the EBS CSI driver", "Azure Disk via its CSI driver", "A storage class backed by your storage (or OpenShift Data Foundation)"],
        ["Shared file storage", "Amazon EFS", "Azure Files", "A ReadWriteMany storage class"],
        ["Object storage", "Amazon S3", "Azure Blob Storage", "An S3-compatible store (for example in OpenShift Data Foundation)"],
      ], "\"The pod only ever sees a PersistentVolumeClaim; the storage class decides which disk it gets, so the app's YAML does not change between clouds.\""),
      sources: [S.azureServices, S.ocpStorage, S.k8sPv] }),
    note("cm05", { level: "Intermediate", title: "Images and secrets", tags: [...T, "registry", "secrets"], volatile: true, v,
      body: map([
        ["Container registry", "Amazon ECR", "Azure Container Registry", "The internal image registry, or an external one such as Quay"],
        ["Secret store", "AWS Secrets Manager", "Azure Key Vault", "Kubernetes Secrets, often synced from an external vault"],
        ["Encryption keys", "AWS KMS", "Azure Key Vault (keys)", "etcd encryption, plus the keys of your storage"],
      ], "\"In every case the secret's source of truth sits outside Git, and the cluster gets only what each namespace needs.\""),
      sources: [S.azureServices, S.ocpImages] }),
    note("cm06", { level: "Intermediate", title: "Monitoring and logs", tags: [...T, "observability"], volatile: true, v,
      body: map([
        ["Metrics", "Amazon CloudWatch (and Amazon Managed Service for Prometheus)", "Azure Monitor (and its managed Prometheus)", "The built-in monitoring stack (Prometheus, Alertmanager)"],
        ["Logs", "CloudWatch Logs", "Azure Monitor Logs (Log Analytics)", "The logging operator, shipping to a store you choose"],
      ], "\"All three speak Prometheus for metrics now, so dashboards and alert rules move between them more easily than logs do.\""),
      sources: [S.azureServices, S.ocpMonitoring] }),
    note("cm07", { level: "Intermediate", title: "Infrastructure as code and delivery", tags: [...T, "iac", "gitops"], volatile: true, v,
      body: map([
        ["Provider-native IaC", "AWS CloudFormation", "Bicep / ARM templates", "—"],
        ["Cross-cloud IaC", "Terraform", "Terraform", "Terraform for the infrastructure under the cluster"],
        ["GitOps into the cluster", "Argo CD or Flux on EKS", "Argo CD or Flux on AKS (or its GitOps extension)", "OpenShift GitOps (based on Argo CD)"],
        ["CI", "AWS CodePipeline, or any CI", "Azure Pipelines, or any CI", "OpenShift Pipelines (Tekton), or any CI"],
      ], "\"I keep the delivery path tool-agnostic: Terraform for infrastructure, Git as the source of truth, and the cluster pulls changes, whichever cloud it is on.\""),
      sources: [S.azureServices, S.tfState, S.argoDeclarative] }),
    note("cm08", { level: "Intermediate", title: "A free-tier-safe cloud lab plan, billing alarm first", tags: [...T, "lab", "billing"], volatile: true, v,
      body: [
        { md: "If you practise on a real cloud account, set the money guard **before** you create anything. Free tiers have limits and some services are never free; a forgotten cluster or NAT gateway can bill every hour." },
        { md: "**Step 1: the alarm.** AWS: create a monthly cost budget with an email alert at a small amount (AWS Budgets), or a CloudWatch billing alarm on estimated charges. Azure: create a budget on the subscription with an email alert (Cost Management, Budgets). Use a low amount you would not mind losing." },
        { md: "**Step 2: the plan.** Use only services the provider's free page lists for your account type, in one region, and write down everything you create. Prefer the Developer Sandbox for OpenShift practice: it needs no card at all." },
        { md: "**Step 3: tear down the same day.** Delete by the list from step 2, then check the billing page the next day. A managed Kubernetes cluster is usually not free: if you try one, create it, do the exercise, and delete it in the same session." },
        { md: "This plan is reviewed against the providers' budget and free-tier pages; nothing in this workbook was run on a paid cloud account." },
      ],
      sources: [S.awsBudgets, S.awsBillingAlarm, S.azureBudgets, S.awsFree, S.azureFree, S.sandboxFaq] }),
  ],
};
