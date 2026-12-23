// Cloud workbook: "Troubleshooting scenarios". Three tasks have stored runs
// (runs/moto, runs/localstack); the rest are scenarios answered with a method.
import type { PrepSection } from "../types";
import { S, azTask, checked, lsTask, motoTask, qa } from "./sources";

export const troubleshooting: PrepSection = {
  slug: "troubleshooting",
  title: "Troubleshooting scenarios",
  intro: "Fifteen \"it doesn't work\" questions. Interviewers grade the method more than the answer: say what you check first, why, and what result would send you where. Three have stored runs; the rest are scenarios, with the checks in the order you would do them.",
  countLabel: "4 tasks, 11 scenarios",
  items: [
    qa("t01", { level: "Intermediate", title: "A new EC2 instance in a \"public\" subnet can't reach the internet", tags: ["vpc", "connectivity"], sources: [S.subnetSize, S.sg, S.nacl],
      answer: "Walk the packet out and back. 1. **Public IP?** The instance needs a public IPv4 address or an Elastic IP (the subnet's auto-assign setting may be off). 2. **Route table** of *that subnet*: is there `0.0.0.0/0 → igw-…`? A subnet without an explicit association uses the main table, which often has only `local`. 3. **Internet gateway** attached to this VPC. 4. **Security group** outbound (default allows all; someone may have removed it). 5. **NACL** on the subnet, both directions, including inbound ephemeral ports for the replies. 6. **The OS**: is the service listening, is a local firewall on? VPC Reachability Analyzer can check 1–5 for you without sending traffic.",
      v: checked("Route, security group and NACL behaviour read against the Amazon VPC pages cited on 2026-12-23.") }),
    qa("t02", { level: "Intermediate", title: "Private instances can't download updates", tags: ["nat", "connectivity"], sources: [S.nat],
      answer: "Private subnets need a **NAT gateway** path: is there a NAT gateway in a **public** subnet of the same AZ, in state `available`, with an Elastic IP? Does the **private** subnet's route table send `0.0.0.0/0` to it (task n08)? Is the NAT gateway's own subnet really public (route to the internet gateway)? Then security groups and NACLs as in t01. If the updates come from S3 (Amazon Linux repositories, many package mirrors do), a **gateway endpoint** both fixes it and removes NAT data charges; check the endpoint policy doesn't block the repository bucket." }),
    qa("t03", { level: "Intermediate", title: "\"Connection timed out\" versus \"connection refused\"", tags: ["connectivity", "method"],
      answer: "They point to different layers. **Timed out**: packets are being dropped on the way, which in the cloud means a **security group, NACL, NSG, route or firewall**: nothing answered. **Refused**: the packet reached the host and the host said no, so the **network path is fine** and the problem is the application (not listening, wrong port, bound to 127.0.0.1 only). **Name not resolved**: DNS (private zone, endpoint DNS, resolver rules). Saying this distinction early in an answer saves ten minutes of the interview." }),
    motoTask("t04", {
      level: "Intermediate", title: "AccessDenied: find the cause in three steps", tags: ["iam", "access-denied"],
      sources: [S.evalDeny, S.eval, S.motoAuth], reviewedAgainst: "the IAM policy evaluation logic page",
      why: "Half of AccessDenied tickets are the wrong identity (an old profile, the instance role instead of the user, a different account). The other half are policies whose Resource doesn't match what the action acts on.",
      task: "User `dev` gets AccessDenied reading `daily.csv` from `synfracore-exports`. Show who the CLI is calling as, reproduce the exact failure, and read the policy to find the fix.",
      after: [{ md: "**The fix:** `s3:GetObject` acts on **objects**, so the Resource must be `arn:aws:s3:::synfracore-exports/*`; the bucket ARN alone only matches bucket-level actions such as `s3:ListBucket`. In a real account, CloudTrail shows the denied call, and the IAM policy simulator or the error message's \"because no identity-based policy allows…\" hint narrows it further." }],
    }),
    lsTask("t05", {
      level: "Intermediate", title: "A Lambda function \"returns 200\" but nothing happened", tags: ["lambda", "timeout"],
      sources: [S.lambdaLimits], reviewedAgainst: "the Lambda developer guide",
      why: "`aws lambda invoke` reports the invocation, not the function: a timed-out function still gives HTTP 200, with the error in `FunctionError` and the payload. Scripts and pipelines that only check the exit code miss it.",
      task: "Deploy a function that sleeps 5 seconds with a 2-second timeout, invoke it, and show where the failure really is.",
      after: [{ md: "Fix in order: find what is slow (a downstream call without its own timeout, a cold VPC path, a big dependency load); give every outbound call a timeout shorter than the function's; then raise the function timeout only if the work is really that long (the maximum is 30 minutes). For async invocations, configure a dead-letter queue or an on-failure destination so failures are kept." }],
    }),
    lsTask("t06", {
      level: "Basic", title: "\"The queue does not exist\" (but it does)", tags: ["region", "sqs"],
      sources: [S.regions], reviewedAgainst: "the AWS CLI configuration docs",
      why: "Wrong Region is the most common \"resource not found\" cause: the CLI profile, an SDK default or a pipeline variable points somewhere else.",
      task: "Create a queue in ap-south-1, look it up from me-central-1, then from ap-south-1.",
      after: [{ md: "Check `aws configure get region`, `AWS_REGION`/`AWS_DEFAULT_REGION`, and the Region in the ARN or URL of what you are looking for. The same applies to the account: `aws sts get-caller-identity` first." }],
    }),
    qa("t07", { level: "Intermediate", title: "An S3 bucket policy denies even the admin", tags: ["s3", "bucket-policy"], sources: [S.evalDeny, S.s3Bpa],
      answer: "An **explicit Deny** in a bucket policy beats any Allow, including the admin's. Common causes: a condition such as `aws:SourceVpce` or `aws:SourceIp` that blocks everyone outside the endpoint (including the console), or `aws:SecureTransport` misused. Fix it from a principal the Deny exempts; if none, the **account root user** can still delete the bucket policy. In an organisation, also check SCPs and RCPs (they can deny regardless of the bucket policy), and the KMS key policy if objects are SSE-KMS: no `kms:Decrypt`, no read, with an AccessDenied that looks like an S3 problem." }),
    qa("t08", { level: "Intermediate", title: "AKS pods are stuck in ImagePullBackOff from ACR", tags: ["aks", "acr"], sources: [S.acrPrivate, S.acrAks],
      answer: "`kubectl describe pod` shows the pull error. **401/unauthorized**: the kubelet identity lacks **AcrPull** on the registry: `az aks check-acr` validates it and `az aks update --attach-acr` grants it (sv09); ABAC-enabled registries need a manual repository role instead. **Not found**: wrong image name or tag (case matters), or a different registry. **Timeout / DNS**: a private registry needs a private endpoint and its `privatelink.azurecr.io` zone linked to the cluster's VNet, and a firewall must allow the registry's endpoints. Kubernetes pod errors in general are in the [Kubernetes workbook](/prep/k8s-openshift/troubleshooting).",
      v: checked("ACR integration read against Microsoft Learn \"Authenticate with ACR from AKS\" on 2026-12-23, and the privatelink.azurecr.io zone against Microsoft Learn's ACR private link page.") }),
    azTask("t09", {
      level: "Intermediate", title: "Which NSG rule blocks this VM? IP flow verify", tags: ["nsg", "network-watcher"],
      sources: [S.ipFlowCli, S.ipFlow],
      page: "\"Diagnose a virtual machine network traffic filter problem using the Azure CLI\"",
      task: "A VM at 10.40.1.4 can't reach 10.40.2.10 on port 5432. Ask Network Watcher whether outbound TCP is allowed, and by which rule.",
      code: `az network watcher test-ip-flow --direction outbound --protocol TCP \\
  --local 10.40.1.4:60000 --remote 10.40.2.10:5432 \\
  --vm vm-app-01 --nic vm-app-01-nic --resource-group rg-shop-dev-cin --out table`,
      expected: "One row with `Access` (Allow or Deny) and the `RuleName` that decided it, for example a custom deny or `DefaultRule_DenyAllOutBound`. If it is allowed here, repeat with `--direction inbound` on the target VM (local and remote swapped): both sides' NSGs must allow. Then check routes with `az network nic show-effective-route-table`.",
    }),
    qa("t10", { level: "Intermediate", title: "Route 53 failover never happens (or always happens)", tags: ["route53", "health-check"], sources: [S.r53Private, S.r53hc],
      answer: "**Never fails over**: the primary record has no health check attached, or \"evaluate target health\" is off for an alias, or the health check checks something that stays up (a static page) while the app is down. **Always failing**: the health checkers can't reach the endpoint: Route 53 health checkers come from the internet, so security groups or firewalls must allow their address ranges, and a private endpoint can't be checked directly (use a CloudWatch alarm-based health check instead). Also remember the record's TTL: clients keep old answers until it expires.",
      v: checked("Read against the Route 53 DNS failover pages on 2026-12-23, including the CloudWatch alarm-based health check for private endpoints (\"Configuring failover in a private hosted zone\").") }),
    qa("t11", { level: "Intermediate", title: "A Lambda function in a VPC times out calling an external API", tags: ["lambda", "vpc"], sources: [S.lambdaVpc],
      answer: "Classic cause: the function was attached to the VPC and now has no internet path. It needs private subnets with a route to a **NAT gateway** (sv10). Check: which subnets the function uses (all of them private, with NAT routes?), the function's security group outbound rules, and DNS. If the call is to an AWS service, use a VPC endpoint instead. Also check the function's own timeout is longer than the API call's timeout, or you'll see timeouts that hide the real error." }),
    qa("t12", { level: "Intermediate", title: "Terraform says the state is locked", tags: ["terraform", "state-lock"], sources: [S.tfUnlock, S.tfS3],
      answer: "First make sure nobody (and no pipeline) is running: the lock message shows **who** holds it and **when**. If a run crashed or was cancelled, the lock stays. Remove it with `terraform force-unlock <LOCK_ID>` using the ID from the message; Terraform only removes a lock that matches. Never force-unlock a lock held by a running apply: two writers can corrupt state. With the S3 backend and `use_lockfile`, the lock is a `.tflock` object next to the state; with DynamoDB locking (deprecated), it's an item in the table.",
      v: checked("Read against the Terraform force-unlock and S3 backend pages on 2026-12-23.") }),
    qa("t13", { level: "Advanced", title: "The storage account has a private endpoint, but the app still goes public", tags: ["private-endpoint", "dns"], sources: [S.peDns, S.pe],
      answer: "It's DNS. From a VM in the app's VNet run `nslookup <account>.blob.core.windows.net`: it must return the **private IP** through the `privatelink.blob.core.windows.net` CNAME. If it returns a public address: the private DNS zone isn't linked to this VNet, the A record is missing, or the VNet uses custom DNS servers that don't forward to Azure DNS (168.63.129.16) or a Private DNS Resolver. On-premises clients need conditional forwarding to that resolver. Once it resolves privately, turn off public network access on the account so a regression fails loudly instead of silently going public.",
      v: checked("Read against Microsoft Learn's private endpoint DNS page on 2026-12-23; the 168.63.129.16 address was not in the fetched text (needs verification if you quote it).") }),
    qa("t14", { level: "Intermediate", title: "The Auto Scaling group keeps replacing healthy-looking instances", tags: ["auto-scaling", "health-check"], sources: [S.asgGrace, S.asgElbHc],
      answer: "With **ELB health checks** on, an instance that fails the target group's check is replaced. A loop usually means: the **grace period** is shorter than boot plus app start (0 seconds if the group was created with the CLI or IaC and nobody set it), the health check path returns non-200 (a redirect to /login, a dependency check that fails when the database is slow), or the security group blocks the load balancer's health check port. Look at the Auto Scaling activity history (the reason for each termination) and the target group's health reason codes, then fix the path or the grace period, not the symptom.",
      v: checked("Read against the EC2 Auto Scaling health check grace period and ELB health check pages on 2026-12-23.") }),
    qa("t15", { level: "Intermediate", title: "The bill doubled this month", tags: ["cost", "investigation"], sources: [S.budgets, S.tagging],
      answer: "Work from the bill down. 1. **Cost Explorer** (or Azure Cost analysis): group by service, then by usage type, then by linked account / resource group, for this month versus last. 2. The usual suspects: **NAT gateway and data transfer** (a new chatty service, cross-AZ traffic, a backup going to the internet), a **forgotten test** (GPU instances, a large RDS instance), **log ingestion** (debug logging left on), **S3 requests** from a loop. 3. Find the owner with tags (or CloudTrail / Activity Log for who created it). 4. Fix, then prevent: budgets with forecast alerts (co04), anomaly detection, mandatory tags, and schedules for non-production." }),
  ],
};
