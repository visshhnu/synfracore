// Cloud workbook: "Compute". Task code and outputs come from the run records
// (runs/localstack); Auto Scaling and Azure CLI are reviewed, not executed.
import type { PrepSection } from "../types";
import { S, awsTask, azTask, checked, lsTask, qa } from "./sources";

export const compute: PrepSection = {
  slug: "compute",
  title: "Compute",
  intro: "Virtual machines, the names of their sizes, launch templates, scaling groups, load balancers and Spot capacity, in both clouds. LocalStack runs EC2 as an API emulator (no real VM boots); Auto Scaling and Elastic Load Balancing are not in its open-source image, so those items are reviewed against the AWS docs.",
  countLabel: "4 tasks, 8 questions",
  items: [
    qa("c01", { level: "Basic", title: "Read an EC2 instance type name", tags: ["ec2", "instance-types"], sources: [S.ec2Names, S.ec2Types],
      answer: "`c7gn.4xlarge`: the first letter is the **series** (`c` compute optimised; `m` general purpose; `r` memory; `t` burstable; `g`/`p` accelerated), the number is the **generation** (7), the letters after it are **options** (`g` AWS Graviton, `n` extra networking; elsewhere `a` AMD, `i` Intel, `d` local NVMe disk), and after the dot comes the **size** (`small` … `4xlarge` …, or `metal`). Newer generations usually give better price-performance, so \"why m4?\" in an old template is a fair interview question: M4 is a previous-generation type.",
      v: checked("Read against the EC2 instance type naming and instance types pages on 2026-12-23.") }),
    qa("c02", { level: "Basic", title: "Read an Azure VM size name", tags: ["azure-vm", "sizes"], sources: [S.azVmNames, S.bsv2, S.vmRetire], volatile: true,
      answer: "Azure's pattern is **family + subfamily + vCPUs + constrained vCPUs + additive features + accelerator + version**. `Standard_D4as_v5`: D family (general purpose), 4 vCPUs, `a` AMD, `s` premium-storage capable, version 5. `Standard_B2s_v2`: B family (burstable), 2 vCPUs, `s`, version 2. Old sizes retire on announced dates (several v1/v2/v3 series are on Microsoft's retirement list), so check the lifecycle page before you copy a size from an old tutorial.",
      v: checked("Read against Microsoft Learn's VM naming conventions, Bsv2 series and size retirement pages on 2026-12-23.") }),
    lsTask("c03", {
      level: "Intermediate", title: "Current AMI from SSM, and a launch template that requires IMDSv2", tags: ["ec2", "ami", "launch-template", "imds"],
      sources: [S.lt, S.imds], reviewedAgainst: "the launch templates page",
      why: "AMI IDs differ per Region and change with every patch release. Reading the public SSM parameter always gets the current one, and putting IMDSv2 in the template makes it the default for every instance launched from it.",
      task: "Read the current Amazon Linux 2023 x86_64 AMI from the public SSM parameter and create a `t3.micro` launch template that requires IMDSv2. Print the template's version, type and token setting.",
    }),
    lsTask("c04", {
      level: "Basic", title: "Launch from the template, tag, stop", tags: ["ec2", "tags"],
      sources: [S.lt], reviewedAgainst: "the EC2 user guide",
      why: "Tags at launch (`--tag-specifications`) mean no instance ever exists untagged; tagging afterwards leaves a gap that cost reports and cleanup scripts fall into.",
      task: "Launch one instance from the `web` template with Name and env tags, wait until it runs, stop it, and list instances with tag env=dev before and after.",
      after: [{ md: "Stopping keeps the EBS volume (you still pay for the storage) and frees the compute; terminating deletes the instance and, by default, its root volume." }],
    }),
    awsTask("c05", {
      level: "Intermediate", title: "An Auto Scaling group across two AZs with target tracking", tags: ["auto-scaling", "target-tracking"],
      sources: [S.asgCli, S.asgTt, S.asgElbHc, S.launchConf],
      page: "AWS CLI reference create-auto-scaling-group and \"Target tracking scaling policies\"",
      why: "Target tracking is the policy to start with: you name a metric and a target (average CPU 50%), and Auto Scaling adds and removes instances to hold it.",
      task: "Create an Auto Scaling group from the `web` launch template over two private subnets (min 2, max 6), behind a load balancer target group, with ELB health checks and a CPU target of 50%.",
      code: `aws autoscaling create-auto-scaling-group --auto-scaling-group-name web-asg \\
  --launch-template LaunchTemplateName=web,Version='$Latest' \\
  --min-size 2 --max-size 6 --desired-capacity 2 \\
  --vpc-zone-identifier "subnet-app-a,subnet-app-b" \\
  --target-group-arns "<target-group-arn>" \\
  --health-check-type ELB --health-check-grace-period 300
aws autoscaling put-scaling-policy --auto-scaling-group-name web-asg --policy-name cpu-50 \\
  --policy-type TargetTrackingScaling \\
  --target-tracking-configuration '{"PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"},"TargetValue":50}'
aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names web-asg \\
  --query 'AutoScalingGroups[0].[MinSize,MaxSize,HealthCheckType,length(Instances)]' --output text`,
      expected: "`2 6 ELB 2` once both instances are in service. New accounts must use launch templates: accounts created on or after 1 October 2024 can't create launch configurations.",
    }),
    qa("c06", { level: "Intermediate", title: "Auto Scaling health checks and the grace period", tags: ["auto-scaling", "health-check"], sources: [S.asgHealth, S.asgElbHc, S.asgGrace],
      answer: "By default an Auto Scaling group replaces instances only when **EC2 status checks** fail (the VM is unreachable). Turn on **ELB health checks** and it also replaces instances the load balancer reports **unhealthy** (the app is down even though the VM is up). The **health check grace period** stops it judging an instance that is still booting: 300 seconds by default when you create the group in the console, 0 when you create it with the CLI, SDK or CloudFormation, so set it explicitly. Too short a grace period with ELB checks gives a loop of instances killed before they finish starting ([t14](/prep/cloud/troubleshooting)).",
      v: checked("Read against the EC2 Auto Scaling health checks, ELB health checks and health check grace period pages on 2026-12-23.") }),
    qa("c07", { level: "Intermediate", title: "ALB, NLB or GWLB?", tags: ["load-balancer", "elb"], sources: [S.gwlb, S.elb],
      answer: "**Application Load Balancer**: HTTP/HTTPS (layer 7), routes by host, path, headers; terminates TLS; integrates with WAF and Cognito/OIDC; cross-zone load balancing is always on. **Network Load Balancer**: TCP/UDP/TLS (layer 4), very high throughput and low latency, static IPs per AZ, keeps the client source IP; cross-zone is off by default. **Gateway Load Balancer**: puts third-party firewalls and inspection appliances in the traffic path transparently. Answer pattern: web apps and APIs → ALB; non-HTTP protocols, fixed IPs, or extreme scale → NLB; inline security appliances → GWLB.",
      v: checked("The cross-zone defaults were read against \"How Elastic Load Balancing works\" on 2026-12-23; the Gateway Load Balancer's role against its own introduction page.") }),
    qa("c08", { level: "Intermediate", title: "Spot capacity: the notice and what to run on it", tags: ["spot", "cost"], sources: [S.spotNotice, S.spot, S.azSpot],
      answer: "Spot (AWS) and Spot VMs (Azure) are spare capacity at a large discount that the provider can take back. **AWS** emits an interruption notice **two minutes** before it stops or terminates a Spot Instance (and may send an earlier rebalance recommendation). **Azure** evicts Spot VMs with **30 seconds' notice**, with an eviction policy of **Deallocate (the default) or Delete**. So run **stateless, interruptible, retryable** work on Spot: batch jobs, CI runners, rendering, stateless web nodes mixed with on-demand ones in the same group. Never the only copy of a database.",
      v: checked("Read against the EC2 Spot interruption notices page and Microsoft Learn \"Azure Spot Virtual Machines\" on 2026-12-23.") }),
    azTask("c09", {
      level: "Basic", title: "Azure CLI: create a Linux VM with a managed identity", tags: ["azure-cli", "azure-vm"],
      sources: [S.vmCli, S.azImages, S.bsv2],
      page: "\"Quickstart: create a Linux virtual machine with the Azure CLI\" and \"Find Azure Marketplace image information\"",
      task: "Create a resource group in Central India and an Ubuntu VM of size Standard_B2s_v2 with SSH keys, a system-assigned identity and a Standard public IP. Then show its size and power state.",
      code: `az group create --name rg-web-dev-cin --location centralindia
az vm create --resource-group rg-web-dev-cin --name vm-web-01 \\
  --image Ubuntu2204 --size Standard_B2s_v2 \\
  --admin-username azureuser --generate-ssh-keys \\
  --assign-identity --public-ip-sku Standard
az vm show --resource-group rg-web-dev-cin --name vm-web-01 --show-details \\
  --query "{size:hardwareProfile.vmSize, state:powerState}" -o table
az group delete --name rg-web-dev-cin --yes --no-wait   # when you are done`,
      expected: "`Standard_B2s_v2  VM running`. `Ubuntu2204` is one of the CLI's image aliases; `az vm image list --output table` shows the aliases your CLI version knows. `az vm deallocate` stops paying for compute; `az vm stop` alone does not deallocate.",
    }),
    qa("c10", { level: "Intermediate", title: "VM Scale Sets: Flexible or Uniform orchestration?", tags: ["vmss"], sources: [S.vmss],
      answer: "**Flexible** orchestration is Microsoft's recommended mode: VMs are ordinary VM resources (identical or mixed sizes) spread across zones or fault domains, up to 1,000 VMs, managed with the normal VM APIs. **Uniform** is the older mode for large fleets of identical instances managed only as a set. AWS comparison: a Flexible scale set behaves much like an Auto Scaling group with a launch template.",
      v: checked("Read against Microsoft Learn's scale set orchestration modes page on 2026-12-23.") }),
    qa("c11", { level: "Intermediate", title: "Azure Load Balancer, Application Gateway, Front Door, Traffic Manager", tags: ["azure-load-balancing"], sources: [S.azLb],
      answer: "Two questions decide it: **regional or global**, **HTTP or not**. **Azure Load Balancer**: regional, layer 4 (TCP/UDP). **Application Gateway**: regional, layer 7 proxy with a web application firewall, the usual way into web servers in private networks. **Front Door**: global layer 7 entry point (anycast, edge TLS, caching, WAF). **Traffic Manager**: global DNS-based routing, any protocol. (**Application Gateway for Containers** is the layer-7 option for Kubernetes.) A typical public web app: Front Door → Application Gateway or straight to the app → VMs or AKS; AWS's closest picture is CloudFront → ALB.",
      v: checked("Read against Microsoft Learn's load-balancing options guide on 2026-12-23.") }),
    qa("c12", { level: "Basic", title: "Golden images, user data and configuration management", tags: ["ami", "user-data", "immutable"],
      answer: "Three ways to get software onto a VM: **bake** a golden image (an AMI or an Azure Compute Gallery image built by a pipeline with Packer or EC2 Image Builder), **bootstrap** at first start with user data / cloud-init / Custom Script Extension, or **configure** afterwards with Ansible or similar. The modern pattern is mostly bake plus a small bootstrap: instances start fast and identical, and a change means a new image and a rolling replacement (immutable infrastructure), not SSH-ing in to patch. Configuration management stays useful for long-lived servers you can't replace." }),
  ],
};
