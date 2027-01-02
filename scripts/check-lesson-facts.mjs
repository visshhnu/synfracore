#!/usr/bin/env node
// check:lesson-facts (LESSON1, 2026-12-22). LAB1 corrected outdated facts in
// the DevOps labs (lib/data/labs/devops.ts, guarded by test:labs). LESSON1
// made the same corrections in the lesson pages for Docker, Jenkins, Helm,
// Terraform and the ELK Stack; LESSON2 (2026-12-22) widened it to every
// DevOps technology. This guard keeps them from coming back.
//
// Scope: every .md file under public/content/{devops,infrastructure}/<tech>/
// for every technology folder there, both the files the content registry
// serves today and the shadowed copies it could serve after a registry
// change.
//
// Ingress NGINX (LESSON2): the community ingress-nginx controller was
// retired in March 2026. Any lesson (all of public/content), lab
// (lib/data/labs) or workbook (lib/data/prep) that names it, or uses its
// annotations or "ingressClassName: nginx", must carry the retirement note
// (it starts with INGRESS_NOTE). Lines about F5's separate NGINX Ingress
// Controller or NGINX Gateway Fabric don't count, nor does a line that
// itself says the controller was retired in March 2026.
//
// Promtail (LESSON3, 2026-12-22): Promtail reached end of life on 2 March
// 2026. Any lesson, lab or workbook file (same scope as the ingress check)
// that names Promtail must carry the end-of-life note (it starts with
// PROMTAIL_NOTE). There is no line-level escape: a file that mentions
// Promtail at all needs the note.
//
// Kubernetes/OpenShift (LESSON4, 2026-12-22): K8S_RULES run on the same
// lesson/lab/workbook files, line by line: API versions no longer served,
// PodSecurityPolicy (removed 1.25) and dockershim (removed 1.24) without
// saying so, in-tree volume plugins, kubectl get endpoints (deprecated
// v1.33+) without EndpointSlice, componentstatuses (deprecated v1.19+),
// /healthz (deprecated v1.16), DeploymentConfig (deprecated OCP 4.14)
// without saying so, `restricted` as the default SCC (restricted-v2 on
// new OCP 4.11+ installs), tekton.dev/v1beta1 and external-secrets.io/v1beta1.
// LESSON5 (2026-12-23): Tekton ClusterTask (removed in Pipelines v1.0.0),
// hub.tekton.dev (shut down 2026-01-08) and the old storage.googleapis.com
// release host.
// LESSON6 (2026-12-23): Kaniko (archived upstream 2025-06-03) unless the
// line says so, Cilium kubeProxyReplacement strict/partial/disabled (removed
// in Cilium 1.15), Kustomize's deprecated bases:/patchesStrategicMerge:/patchesJson6902:
// and the nonexistent `tkn pipelinerun rerun`.
// LESSON7 (2026-12-23): Istio objects on v1alpha3/v1beta1 when Istio serves v1
// (istioScan reads the kind: under each apiVersion, because EnvoyFilter is
// only v1alpha3 and ProxyConfig only v1beta1), istioctl's nonexistent
// "production" profile, and bpftrace kprobes that read named `args`.
//
// LESSON8 (2026-12-23): cloud lessons (public/content/cloud) and workbooks
// (lib/data/prep). CLOUD_RULES, line by line: Azure AD / AAD / "Azure Entra
// ID" names (Microsoft Entra ID since 2023) unless the line says "formerly";
// EKS/AKS Kubernetes versions older than 1.35; the deprecated aws-auth
// ConfigMap and pod-managed identity, Basic SKU public IPs/load balancers,
// the Log Analytics (OMS/MMA) agent, Azure Blueprints, Application Gateway v1,
// Azure NPM (`--network-policy azure`), launch configurations, CloudWatch
// Events, "AWS SSO", Azure Security Center / Azure Defender / Azure Sentinel,
// each unless the line says so; retired or retiring VM sizes (NCv1/NCv3,
// Dv2/DSv2, Dv3/Dsv3/Ev3, Fsv2, B-series v1), previous-generation EC2 types,
// RDS majors on Extended Support listed as current, Terraform provider pins
// below the current major (aws 6, azurerm 5, google 8), Karpenter v1alpha5/v1beta1 or a 0.x chart, old AWS exam codes
// (SOA/SCS/SAP/DVA-C02), retired AZ-500/AZ-204 and retiring AZ-400 without a
// date, the old "750 hours t2.micro" free tier, and the nonexistent
// `az aks upgrade --node-image-upgrade-only`. The Lambda timeout wording is
// LAMBDA_RULES (wider scope, see there). kubenetScan: a file naming
// kubenet must carry KUBENET_NOTE (kubenet retires 31 March 2028).
//
// Each rule is checked line by line; `code: true` rules
// apply only inside ``` fences (prose may name an old flag to explain it).
// A rule's `unless` lets a line that explains the old form pass.
//
// DATA_RULES (LESSON11, 2026-12-28; the PREP14 deprecation scan D1–D25),
// line by line on every lesson, lab, workbook, mock, blog post and interview
// bank: Airflow 2 commands, imports and arguments (webserver, users create,
// AIRFLOW_VERSION=2.x, airflow.operators/sensors/decorators/models imports,
// schedule_interval=, an "old default" catchup); the AWS Data Analytics
// specialty (DAS-C01) and Azure DP-203 named as current; a Strimzi
// `zookeeper:` block and "KRaft default in Kafka 3"; Spark on Java 8/11/17;
// pandas 3 removals (chained inplace, fillna(method=), applymap,
// infer_datetime_format) and the unverified fuzzymatch API; dbt `tests:` in
// dbt files, "dbt Cloud" without the dbt platform name, "dbt Analytics
// Engineer"; BigQuery flat-rate/Flex Slots and $5/TB; the PDE "70%" format
// line; exam-dump sites; unsourced PL-300/DP-900/Oracle SQL prices; QuickSight
// without the AWS Quick Sight name; pinned "Download Python 3.1x" installs.
// dataFileScan: a cloud-data-warehouses lesson naming Synapse must also name
// Microsoft Fabric. Sources: docs/OPERATIONAL-GUIDE.md guard 59 (LESSON11).
//
// certFactScan (LESSON11b, 2026-12-28): on every certification page
// (public/content/**/certification.md), a line that states a pass mark
// ("70% pass", "passing score 700", "700/1000", a "| 70%+ |" cell) or a fee
// ("$200", "Rs.1,800", "₹1,500", "USD 150", "INR 900") must carry a dated
// source on the same line ("read 2026-12-27", "checked 28 December 2026"),
// or the page must carry the "_Last verified: … against official sources._"
// line. A "verify against the official guide" hedge is not a source: say
// "Check the exam format and fee on the official site" instead. Fees on
// security pages are left to check:cert-facts (certFacts.ts). Lines that were
// already there on 2026-12-28 are listed by file + SHA-256 of the trimmed
// line in data/cert-facts-baseline.json (an open backlog, OPS-GUIDE §9): the
// check fails on any hit not in the baseline, and on a baseline entry that no
// longer matches a hit (fixed or edited: delete the entry), so the list only
// shrinks. Not counted: lines inside a code fence with a language tag
// (```bash, ```sql …: shell $1, SQL placeholders), 2-cell domain-weight rows,
// and arithmetic marked "worked example" (built on figures cited elsewhere
// on the page with their date).
//
// HEALTH_RULES (LESSON15, 2026-12-30; the PREP17 deprecation scan D1-D10),
// line by line on the healthcare lessons (public/content/healthcare, not
// mock-exams), the Home Health and HCC & E/M workbooks and the interview
// banks: the "3 key components" method unless the line says it is pre-2021/
// pre-2023 or replaced (AMA CPT E/M changes effective 2023-01-01: hospital
// inpatient/observation, consultations, ED, nursing facility and home E/M
// are levelled by MDM or total time; ED by MDM only); "more HCCs = more
// payment"; FY 2026 named as the current ICD-10-CM year (FY 2027 runs
// 2026-10-01 to 2027-09-30: revisit this rule when FY 2028 starts); an
// unsourced "60-100 charts/day" style benchmark; the 2021 office time
// ranges (10-19 … 60-74 min) as current; "2 stable chronic" as Low MDM;
// history codes said to feed risk adjustment (D9).
// healthFileScan: a file naming 99417 must name G2212 (Medicare's code
// since 2021, CY 2021 PFS final rule), and a file naming HCC three or more
// times must name V28 (the 2024 CMS-HCC model used for PY 2027, CY 2027
// Rate Announcement).
//
// Sources (checked 2026-12-22) are in docs/OPERATIONAL-GUIDE.md, guard 59.
// To change a rule, update the version or source there too.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const ROOTS = ["devops", "infrastructure"].map((r) => join(ROOT, "public/content", r));
const TECHS = [...new Set(ROOTS.flatMap((r) => existsSync(r) ? readdirSync(r, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []))].sort();
const DIRS = ROOTS.flatMap((r) => TECHS.map((t) => join(r, t)));

const INGRESS_NOTE = "**Ingress NGINX retired (March 2026).**";
const INGRESS_RE = /ingress[ _-]?nginx|nginx[ -]ingress|nginx\.ingress\.kubernetes\.io|ingressClassName:\s*["']?nginx\b|kubernetes\.io\/ingress\.class["']?:\s*["']?nginx\b|addons enable ingress\b/i;
const INGRESS_UNLESS = /\bF5\b|Gateway Fabric|kubernetes-ingress\b|retired (in )?March 2026/;
const PROMTAIL_NOTE = "**Promtail end of life (2 March 2026).**";
/** Lines naming Promtail in a text that lacks the end-of-life note. */
function promtailScan(text) {
  if (text.includes(PROMTAIL_NOTE)) return [];
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { if (/promtail/i.test(l)) out.push({ line: i + 1, why: "Promtail (end of life 2 March 2026) without the end-of-life note" }); });
  return out;
}
const KUBENET_NOTE = "**kubenet retires 31 March 2028.**";
/** Lines naming kubenet in a text that lacks the retirement note. */
function kubenetScan(text) {
  if (text.includes(KUBENET_NOTE)) return [];
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { if (/kubenet/i.test(l) && !/retire/i.test(l)) out.push({ line: i + 1, why: "kubenet (AKS support ends 31 March 2028) without the retirement note" }); });
  return out;
}
/** Lines naming ingress-nginx in a text that lacks the retirement note. */
function ingressScan(text) {
  if (text.includes(INGRESS_NOTE)) return [];
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { if (INGRESS_RE.test(l) && !INGRESS_UNLESS.test(l)) out.push({ line: i + 1, why: "ingress-nginx (retired March 2026) without the retirement note" }); });
  return out;
}

const RULES = [
  { re: /^\s*version:\s*['"]?[23](\.\d+)?['"]?\s*$/, why: "Compose `version:` line is obsolete (Compose spec)" },
  { re: /docker-compose/, unless: /\bolder\b/i, why: "use `docker compose` and compose.yaml (old name only with \"older\")" },
  { re: /\bnode:(1\d|20|2[135])\b/, why: "Node.js version past its end of life (use node:24)" },
  { re: /\bdynamodb_table\s*=/, why: "DynamoDB state locking is deprecated (use_lockfile = true, Terraform 1.11+)" },
  { re: /charts\.helm\.sh\/stable|helm repo add stable\b/, why: "Helm stable repository is a read-only archive since 2020" },
  { re: /charts\.bitnami\.com|\bbitnami\//, why: "Bitnami images moved to bitnamilegacy in Aug 2025; use another chart" },
  { re: /docker\.elastic\.co\/[\w/-]+:[5-8]\.|artifacts\.elastic\.co\/packages\/[5-8]\.x|elastic-[5-8]\.x\.list/, why: "Elastic Stack before 9.x (current 9.6.0)" },
  { re: /^\s*-\s*type:\s*log\s*$/, why: "Filebeat log input was removed in 9.0 (use filestream with an id)" },
  { re: /api\/index_patterns|\bindex patterns?\b/i, unless: /formerly/i, why: "Kibana index patterns are now data views" },
  { re: /npm (ci|install) [^`\n]*--(only=)?production\b/, why: "npm --production is deprecated (use --omit=dev)" },
  { re: /docker\.sock:\/[^\s:]*(?!:ro)(\s|$|['"\\])/, why: "a read-write host Docker socket mount gives the container control of the host (monitoring agents mount it :ro, as their docs do)" },
  { re: /lts-jdk(8|11|17)\b|openjdk-(8|11|17)-jre|\bopenjdk:\d/, why: "Jenkins no longer supports Java 17 (use 21 or 25); openjdk images are deprecated" },
  { re: /get-helm-3|helm-v3\.\d/, why: "Helm 3 installer; current is Helm 4" },
  { re: /\bdocker:(1\d|2[0-8])(-dind)?\b/, why: "old Docker image (current Engine is 29.x)" },
  { re: /Docker version 2[0-8]\.|Compose version v[1-4]\./, why: "old Docker/Compose version in sample output" },
  { re: /--atomic\b/, code: true, unless: /Helm 3/, why: "Helm 4 renamed --atomic to --rollback-on-failure" },
  { re: /\bhelm\b[^#\n]*--dry-run(?![=\w-])/, code: true, why: "Helm 4: say --dry-run=client or --dry-run=server" },
  { re: /^\s*shared_store:/, code: true, why: "Loki 3.0 removed compactor shared_store (it uses schema_config object_store; set delete_request_store)" },
  { re: /grafana\/(loki-stack|promtail)\b/, unless: /deprecated/i, why: "grafana/loki-stack and grafana/promtail charts are deprecated (use grafana-community/loki and grafana/alloy)" },
  { re: /\babsent\(\s*(rate|count_over_time)\s*\(\s*\{/, why: "LogQL has no absent(); use absent_over_time({...}[5m])" },
  { re: /\|\s*unwrap\s+\w+\s*\|/, why: "LogQL unwrap must end the pipeline inside a range function, e.g. quantile_over_time(0.99, {...} | unwrap x [5m])" },
  { re: /max_streams_per_user/, unless: /per[ -]ingester|max_global_streams_per_user/i, why: "Loki max_streams_per_user is per ingester (default 0, off); the per-tenant cluster-wide cap is max_global_streams_per_user" },
  { re: /maxUnavailable\s*[=:]\s*1\s*,\s*maxSurge\s*[=:]\s*1|default[^.\n]{0,60}max(Unavailable|Surge)\W{1,4}1\b/i, why: "rolling-update default is 25% / 25%" },
];

// LESSON4 (2026-12-22): Kubernetes and OpenShift. These also run on the
// labs (lib/data/labs) and workbooks (lib/data/prep), line by line.
const K8S_RULES = [
  { re: /apiVersion:\s*["']?(extensions\/v1beta1|apps\/v1beta[12]|networking\.k8s\.io\/v1beta1|policy\/v1beta1|batch\/v1beta1|autoscaling\/v2beta[12]|discovery\.k8s\.io\/v1beta1|flowcontrol\.apiserver\.k8s\.io\/v1beta[123]|rbac\.authorization\.k8s\.io\/v1beta1)\b/, unless: /no longer served|removed/i, why: "Kubernetes API version no longer served (deprecation guide; not served on v1.37)" },
  { re: /PodSecurityPolicy|\bPSP\b/, unless: /removed|1\.25/, why: "PodSecurityPolicy was removed in Kubernetes 1.25 (say so; upstream uses Pod Security Admission)" },
  { re: /dockershim/i, unless: /removed|1\.24/, why: "dockershim was removed in Kubernetes 1.24 (say so)" },
  { re: /^\s*-?\s*(awsElasticBlockStore|azureDisk|azureFile|cinder|gcePersistentDisk|vsphereVolume|portworxVolume|cephfs|rbd|glusterfs):/, why: "in-tree volume plugin removed from Kubernetes (use the CSI driver)" },
  { re: /kubectl get (endpoints|ep)\b/, unless: /EndpointSlice/i, why: "v1 Endpoints is deprecated in v1.33+ (use kubectl get endpointslices -l kubernetes.io/service-name=<svc>)" },
  { re: /componentstatuses|kubectl get cs\b/, unless: /deprecated/i, why: "v1 ComponentStatus is deprecated in v1.19+ (use kubectl get --raw='/readyz?verbose')" },
  { re: /--raw[= ]["']?\/healthz/, why: "/healthz is deprecated since v1.16 (use /livez or /readyz)" },
  { re: /DeploymentConfig/, unless: /deprecated|legacy/i, why: "OpenShift DeploymentConfig is deprecated since OCP 4.14 (say so; use Deployment)" },
  { re: /`restricted`[^.\n|]{0,60}\bdefault|\bdefault\b[^.\n|]{0,30}`restricted` SCC|^\|\s*`restricted`\s*\|\s*Default|^restricted\s+→.*default/i, unless: /restricted-v[23]|4\.1[01]|older|before/i, why: "the default SCC for new OCP 4.11+ installs is restricted-v2, not restricted" },
  { re: /apiVersion:\s*["']?tekton\.dev\/v1beta1\b/, why: "Tekton v1beta1 Pipeline/Task/…Run are deprecated since Tekton Pipelines v0.50.0 (use tekton.dev/v1)" },
  { re: /apiVersion:\s*["']?external-secrets\.io\/v1beta1\b/, why: "External Secrets v1beta1 is removed in ESO 3.0 (use external-secrets.io/v1)" },
  // LESSON5 (2026-12-23): Tekton.
  { re: /clustertask/i, unless: /removed|deprecated|gone|no longer|replac/i, why: "Tekton ClusterTask was removed in Tekton Pipelines v1.0.0 (use a Task in a shared namespace + the cluster resolver)" },
  { re: /hub\.tekton\.dev/, unless: /shut down/i, why: "Tekton Hub (hub.tekton.dev) was shut down on 2026-01-08 (use Artifact Hub)" },
  { re: /storage\.googleapis\.com\/tekton-releases/, why: "Tekton releases are published at infra.tekton.dev (the storage.googleapis.com latest paths stopped at old versions)" },
  { re: /\btkn (pipelinerun|taskrun) rerun\b/, why: "tkn has no rerun command (use tkn pipeline start <name> --use-pipelinerun <run>, or --last)" },
  { re: /kaniko/i, unless: /archived/i, why: "Kaniko was archived upstream on 2025-06-03 (build images with Buildah, as OpenShift Pipelines does)" },
  { re: /kubeProxyReplacement[=:]\s*["']?(strict|partial|disabled)\b/i, why: "Cilium removed kubeProxyReplacement strict/partial/disabled in v1.15 (use true or false)" },
  { re: /istioctl install\b.*profile=production\b/, why: "Istio has no \"production\" install profile (istio.io recommends \"default\" for production; 1.32.2 ships ambient, default, demo, empty, minimal, openshift, openshift-ambient, preview, remote, stable)" },
  { re: /\bkprobe:[^{]*\{[^}]*\bargs(->|\.)/, why: "bpftrace kprobes have no named args (read arg0, arg1… and cast; tracepoints have named args)" },
  { re: /^\s*(bases|patchesStrategicMerge|patchesJson6902):/, why: "Kustomize deprecated bases: (v2.1.0) and patchesStrategicMerge:/patchesJson6902: (v5.0.0); use resources: and patches:" },
];
// LESSON8 (2026-12-23): cloud lessons and workbooks. Sources in
// docs/OPERATIONAL-GUIDE.md, guard 59 (LESSON8).
const FORMERLY = /formerly|renamed|was called|previously|old name|kept its old name/i;
const CLOUD_RULES = [
  { re: /\bAzure AD\b|Azure Active Directory|\bAAD\b/, unless: new RegExp(FORMERLY.source + "|Attack and Defense|B2C|AAD_GROUP|aad-|enable-aad", "i"), why: "Azure AD was renamed Microsoft Entra ID in 2023 (say \"Microsoft Entra ID\", or \"formerly Azure AD\")" },
  { re: /Azure Entra ID|AZURE ENTRA/i, why: "the product is \"Microsoft Entra ID\", not \"Azure Entra ID\"" },
  { re: /(--kubernetes-version|--cluster-version|cluster_version\s*=)\s*["']?1\.(1\d|2\d|3[0-4])\b|(--version\s+|\bversion:\s*["'])1\.(1\d|2\d|3[0-4])(?![.\d])/, why: "EKS/AKS Kubernetes version below 1.35 (EKS standard support 1.35–1.37, AKS 1.35–1.37 on 2026-12-23)" },
  { re: /aws-auth/, unless: /deprecated/i, why: "the EKS aws-auth ConfigMap is deprecated (use EKS access entries)" },
  { re: /pod[- ]managed identity|pod-identity\b|aad-pod-identity|enable-pod-identity|\bPod Identity\b(?! (agent|association))/, unless: /deprecated|retired|replac|EKS Pod Identity|IRSA|eks[- ]pod-identity|pod-identity-association|supported only through|older/i, why: "AKS pod-managed identity is deprecated (the add-on was supported through September 2025; use Microsoft Entra Workload ID)" },
  { re: /basic sku|sku basic|--sku basic|basic load balancer|basic public ip/i, unless: /retired/i, why: "Basic SKU public IPs and Basic Load Balancer were retired on 30 September 2025" },
  { re: /\bOMS agent\b|Microsoft Monitoring Agent|\bMMA\b|Log Analytics agent/i, unless: /retired|legacy|replace/i, why: "the Log Analytics agent (MMA/OMS) was retired on 31 August 2024 (use Azure Monitor Agent)" },
  { re: /Azure Blueprints?|assign blueprint|az blueprint/i, unless: /retir/i, why: "Azure Blueprints retires on 31 January 2027 (use deployment stacks and template specs)" },
  { re: /Application Gateway v1|\b(Standard|WAF)_(Small|Medium|Large)\b/, unless: /retired/i, why: "Application Gateway v1 was retired on 28 April 2026 (use v2)" },
  { re: /--network-policy[ =]azure\b/, unless: /retire|2028/i, why: "Azure NPM on Linux nodes ends 30 September 2028 (use --network-dataplane cilium --network-policy cilium)" },
  { re: /launch configuration/i, unless: /legacy|cannot create|October 2024/i, why: "launch configurations are legacy; accounts created on or after 1 October 2024 cannot create them (use launch templates)" },
  { re: /CloudWatch Events/, unless: /EventBridge/, why: "CloudWatch Events is now Amazon EventBridge" },
  { re: /\bAWS SSO\b|AWS Single Sign-On/, unless: FORMERLY, why: "AWS SSO was renamed IAM Identity Center on 26 July 2022" },
  { re: /Azure Security Center|Azure Defender\b|Azure Sentinel/, unless: FORMERLY, why: "now Microsoft Defender for Cloud / Microsoft Sentinel" },
  { re: /\bStandard_NC(6|12|24)(r)?\b|\b(Standard_)?NC\d+r?s_v3\b|\bStandard_D\d+_v2\b|\bStandard_DS\d+_v2\b|\b(Standard_)?[DE]\d+s?_v3\b|\b(Standard_)?F\d+s_v2\b|\bStandard_B\d+m?s\b/, unless: /retire|End of Life/i, why: "retired or retiring Azure VM size (NCv1 and NCv3 retired; Dv2/DSv2 retire 2028-05-01, Fsv2/B v1 2028-11-15, Dv3/Dsv3/Ev3 2029-11-15)" },
  { re: /\b(m1|m2|m3|m4|t1|c1|c3|c4|r3|r4|i2|g3)\.(nano|micro|small|medium|large|\d*xlarge)\b/, unless: /previous generation/i, why: "previous-generation EC2 instance type (use a current generation)" },
  { re: /MySQL 5\.7|MySQL\s+→\s*5\.7|PostgreSQL 1[0-3]\b|PostgreSQL 11-|PostgreSQL\s+→\s*1[0-3]\b/, unless: /Extended Support/i, why: "RDS MySQL 5.7 and PostgreSQL 11–13 are on paid Extended Support only (say so)" },
  { re: /hashicorp\/aws"[^\n]*version\s*=\s*"[~>= ]*[1-5]\./, why: "hashicorp/aws provider pin below the current major (6.x)" },
  { re: /hashicorp\/azurerm"[^\n]*version\s*=\s*"[~>= ]*[1-4]\./, why: "hashicorp/azurerm provider pin below the current major (5.x)" },
  { re: /hashicorp\/google"[^\n]*version\s*=\s*"[~>= ]*[1-7]\./, why: "hashicorp/google provider pin below the current major (8.x)" },
  { re: /\b(SOA|SCS|SAP|DVA)-C02\b/, unless: /formerly|moved from/i, why: "AWS exam code replaced by -C03 (SOA-C03, SCS-C03, SAP-C03, DVA-C03)" },
  { re: /\bAZ-(500|204)\b/, unless: /retired/i, why: "AZ-500 (retired 31 August 2026) and AZ-204 are retired (say so)" },
  { re: /\bAZ-400\b/, unless: /retire/i, why: "AZ-400 retires on 1 February 2027 (say so)" },
  { re: /750 hours[^\n]*t2\.micro|t2\.micro[^\n]*free tier/i, unless: /before the change|before July 2025/i, why: "AWS Free Tier changed in July 2025 (credits and a 6-month Free plan; t3.micro/t4g.micro are free-plan eligible)" },
  { re: /apiVersion:\s*["']?karpenter\.(sh|k8s\.aws)\/v1(alpha|beta)\d|karpenter[^\n]*--version\s+["']?v?0\.\d/, why: "Karpenter v1 (karpenter.sh/v1, karpenter.k8s.aws/v1) replaced v1alpha5/v1beta1 in Karpenter 1.0 (latest 1.15.5 on 2026-12-23)" },
  { re: /--node-image-upgrade-only/, why: "az aks upgrade has no --node-image-upgrade-only (the flag is --node-image-only)" },
];
/** LESSON8 follow-up 2 (owner wording, 2026-12-23): every Lambda timeout line
 * says LAMBDA_TIMEOUT_TEXT. Sources: docs configuration-timeout (Event
 * Functions 1,800 s; Managed Instances async/ESM 5,400 s) and the quotas page
 * (Web Functions request timeout 3–900 s), read 2026-12-23; the Nov 2026
 * announcement checked by the tech lead the same day. Scanned on every
 * lesson, lab, workbook, mock set, blog post and interview bank. */
export const LAMBDA_TIMEOUT_TEXT = "up to 30 minutes (1,800 seconds) for on-demand Event Functions (since Nov 2026); Web Functions stay at 15 minutes; Lambda Managed Instances async/ESM invocations up to 90 minutes";
const LAMBDA_FULL = /^(?=.*Event Function)(?=.*Web Function)(?=.*\b90[- ]?min)/i;
const LAMBDA_RULES = [
  { re: /(lambda|faas)[^\n]*\b15[- ]?min|\b15[- ]?min[^\n]*\b(lambda|faas)|max(imum)? (execution time|timeout)[^\n]*\b15 ?min|\|\s*(max )?timeout\s*\|[^\n]*\b15 ?min|\bTimeout: 900\b[^\n]*\bmax\b|max 15[- ]?min|(lambda|faas)[^\n]*\b900 ?s(ec|\b)/i, unless: new RegExp(LAMBDA_FULL.source + "|token|IAM auth", "i"), why: "bare \"15 minutes max\" for AWS Lambda: say \"" + LAMBDA_TIMEOUT_TEXT + "\"" },
  { re: /(lambda|faas)[^\n]*(\b30[- ]?min|\b1,?800\b)|(\b30[- ]?min|\b1,?800\b)[^\n]*\b(lambda|faas)|\|\s*(max )?timeout\s*\|[^\n]*(\b30 ?min|\b1,?800\b)/i, unless: LAMBDA_FULL, why: "Lambda timeout line without the full wording: say \"" + LAMBDA_TIMEOUT_TEXT + "\"" },
];
/** LESSON9 (2026-12-23): AI model ids that are shut down and AI certifications
 * that are retired. Sources, read 2026-12-23: OpenAI deprecations page
 * (developers.openai.com/api/docs/deprecations: gpt-4o/gpt-4o-mini shut down
 * Jan 14, 2027; o1, o3-mini, o4-mini, gpt-4, gpt-4-turbo, gpt-3.5-turbo Oct 23,
 * 2026; o3 Dec 11, 2026; dall-e-2/3 May 12, 2026), Claude model deprecations
 * (platform.claude.com: Claude 1/2/Instant/3/3.5/3.7, Sonnet 4/4.5, Opus 4/4.1
 * retired), AWS (MLS-C01 last exam March 31, 2026), Microsoft Learn (AI-102
 * retired; AI-900 retired June 30, 2026, replaced by AI-901), tensorflow.org
 * (TensorFlow Developer Certificate exam closed), vLLM docs ("vllm serve").
 * A line passes when it says the item is shut down, retired or replaced.
 * LESSON9b: a Claude reply must not be read as content[0].text (thinking
 * blocks can come first; platform.claude.com thinking docs, 2026-12-23). */
/** LESSON10 (2026-12-27): security names, DMARC and ATT&CK. Sources: Microsoft
 * Learn (Entra ID rename, Sentinel, Defender for Cloud, Defender XDR, SC-200
 * credential name), Google SecOps overview, Elastic docs and certification
 * page (read 2026-12-25); RFC 9989 (May 2026, obsoletes RFC 7489; read
 * 2026-12-25 and 2026-12-27); attack.mitre.org, ATT&CK content v20.2 (15
 * Enterprise tactics, Stealth TA0005 + Defense Impairment TA0112 since v19,
 * T1685.005 Clear Windows Event Logs; read 2026-12-27); NIST SP 800-61 Rev. 3
 * (CSRC, read 2026-12-25); CERT-In Directions 2022 and the PIB DPDP Rules
 * explainer (read 2026-12-25). Scanned on every lesson, lab, workbook, mock
 * set, blog post and interview bank. A line passes when it gives the rename. */
const SECURITY_RULES = [
  { re: /Azure Security Center|Azure Defender\b|Azure Sentinel/, unless: FORMERLY, why: "now Microsoft Defender for Cloud / Microsoft Sentinel" },
  { re: /\bAzure AD\b|Azure Active Directory|\bAAD\b/, unless: new RegExp(FORMERLY.source + "|Attack and Defense|B2C|AAD_GROUP|aad-|enable-aad", "i"), why: "Azure AD was renamed Microsoft Entra ID in 2023 (say \"Microsoft Entra ID\", or \"formerly Azure AD\")" },
  { re: /\bM365 Defender\b|Microsoft 365 Defender/, unless: FORMERLY, why: "Microsoft Learn names the product Microsoft Defender XDR" },
  { re: /\bChronicle\b/, unless: new RegExp(FORMERLY.source + "|SecOps|Security Operations", "i"), why: "Google's SIEM is Google Security Operations (Google SecOps)" },
  { re: /Elastic SIEM/, unless: FORMERLY, why: "Elastic's SIEM is Elastic Security" },
  { re: /Elastic Security Analyst/, why: "Elastic's certification is the Elastic Certified SIEM Analyst" },
  { re: /SC-200 Sentinel Analyst/, why: "SC-200 leads to Microsoft Certified: Security Operations Analyst Associate" },
  { re: /RFC ?7489/, unless: /obsolete|9989/i, why: "RFC 7489 is obsolete: DMARC is RFC 9989 (May 2026), with RFC 9990 (aggregate) and RFC 9991 (failure) reports" },
  { re: /Defen[cs]e Evasion/, unless: /Stealth|Defen[cs]e Impairment|TA0112|split|\bv19\b|formerly|renamed|revoked|replaced/i, why: "ATT&CK split Defense Evasion into Stealth (TA0005) and Defense Impairment (TA0112) since v19 (current v20.2)" },
  { re: /\bT1070\.001\b|\bT1562\.00[18]\b/, unless: /revoked|replaced|older|T1685/i, why: "revoked ATT&CK ID: T1070.001 → T1685.005, T1562.008 → T1685.002, T1562.001 → T1685 (or say it was revoked)" },
  { re: /RBI DPDP/i, why: "the DPDP Act is not an RBI law (the Data Protection Board oversees it)" },
  { re: /DPDP[^\n]*evolving|evolving[^\n]*DPDP/i, why: "the DPDP Rules were notified on 14 Nov 2025 (18-month phase-in): state the rule, not \"evolving\"" },
  { re: /NIST[^\n]*\b(4|four) phases/i, unless: /Rev\. ?[23]/, why: "say which NIST SP 800-61 revision: the four phases are Rev. 2 (withdrawn 3 April 2025); Rev. 3 uses the CSF 2.0 Functions" },
];
const OLD_OK = /Airflow 2|formerly|older|no longer|removed|replaced|deprecated|gone|was called|earlier name|used to/i;
const DATA_RULES = [
  { re: /airflow webserver/, unless: /replaced|Airflow 2|formerly|api-server/, why: "Airflow 3 replaced `airflow webserver` with `airflow api-server` (Upgrading to Airflow 3)" },
  { re: /airflow users create/, unless: /Airflow 2|no longer|Flask AppBuilder|\bFAB\b/, why: "Airflow 3's default auth manager is Simple Auth: `airflow users create` is not part of a default install" },
  { re: /AIRFLOW_VERSION=2\./, why: "pin a current Airflow 3 release (3.4.1 when checked 2026-12-27)" },
  { re: /from airflow\.(operators|sensors)\.|from airflow\.decorators import|from airflow\.models import BaseOperator|from airflow import DAG\b/, unless: /Airflow 2|formerly|airflow\.sdk/, why: "Airflow 3 imports: airflow.sdk (DAG, task, BaseOperator) and airflow.providers.standard for the core operators and sensors" },
  { re: /catchup[^\n]*\b(old|historical|permissive) default/i, unless: /Airflow 3|catchup_by_default/, why: "say which version: Airflow 3's catchup_by_default is False" },
  { re: /schedule_interval\s*=(?!>)/, unless: OLD_OK, why: "Airflow 3 uses schedule= (schedule_interval= is gone)" },
  { re: /AWS Certified Data Analytics|\bDAS-C01\b/, unless: /no longer|retired|older|not listed|formerly/i, why: "AWS no longer lists Data Analytics – Specialty (DAS-C01): name AWS Certified Data Engineer – Associate (DEA-C01)" },
  { re: /Azure Data Engineer Associate|\bDP-203\b/, unless: /retire/i, why: "DP-203 (Azure Data Engineer Associate) retired 31 March 2025: name DP-700 (Fabric Data Engineer Associate) or say it is retired" },
  { re: /^\s+zookeeper:\s*$/, why: "Kafka 4.x has no ZooKeeper: Strimzi runs KRaft, with replicas/roles/storage on KafkaNodePools" },
  { re: /KRaft is (the )?default in Kafka 3/i, why: "Kafka 4.0 removed ZooKeeper: Kafka 4.x runs in KRaft mode only" },
  { re: /Java 8, 11,? (or|and) 17/, unless: /Spark 3|older/, why: "Spark 4.3.0 runs on Java 17/21/25 (spark.apache.org/docs/latest)" },
  { re: /\[['"][^'"\]]+['"]\]\.(fillna|replace|dropna)\(.*inplace\s*=\s*True/, unless: OLD_OK, why: "pandas 3 Copy-on-Write: chained df['col'].method(inplace=True) no longer updates df — assign the result back" },
  { re: /fillna\(\s*method\s*=/, unless: OLD_OK, why: "pandas 3 removed fillna(method=): use ffill()/bfill()" },
  { re: /\.applymap\(/, unless: OLD_OK, why: "pandas 3 removed DataFrame.applymap: use DataFrame.map" },
  { re: /infer_datetime_format\s*=/, unless: OLD_OK, why: "pandas 3 removed read_csv(infer_datetime_format=)" },
  { re: /\bfuzzymatch\b/, why: "the fuzzymatch API was not verified: use difflib.get_close_matches or a library whose API you have checked" },
  { re: /^\s+tests:\s*(\[|$)/, file: /dbt/, why: "current dbt docs name this property data_tests:" },
  { re: /dbt Cloud/, unless: /dbt platform|formerly|now called|earlier name/i, why: "dbt's docs now call the hosted product the dbt platform (say \"formerly dbt Cloud\")" },
  { re: /dbt Analytics Engineer(?!ing)/, why: "name dbt Labs' certification as its page does (getdbt.com/dbt-certification)" },
  { re: /(flat-rate|flat rate)[^\n]*(slot|BigQuery|reservation)|(slot|BigQuery|reservation)[^\n]*(flat-rate|flat rate)|Flex Slots/i, unless: /older|no longer|replaced|formerly|editions/i, why: "BigQuery capacity is sold as editions (Standard, Enterprise, Enterprise Plus) plus on-demand" },
  { re: /\$5 ?\/ ?TB|\$5 per TB/i, unless: OLD_OK, why: "BigQuery on-demand is $6.25 per TiB, first 1 TiB per month free (pricing page, read 2026-12-27)" },
  { re: /50-60 MCQ \| 2 hours \| 70%/, file: /bigquery/, why: "Google publishes no pass mark for Professional Data Engineer (2 hours, $200)" },
  { re: /examtopics/i, unless: /dump|avoid|never|skip/i, why: "exam-dump site: against the no-dump rule (CLAUDE.md)" },
  { re: /(PL-300|DP-900|Oracle (Database )?SQL (Certified )?Associate|1Z0-071)[^\n]*\$\d|\$10\/user\/month/, why: "unsourced exam or licence price: say \"Check the official site\" or cite a dated official page" },
  { re: /QuickSight/, unless: /Quick Sight|formerly/, why: "the AWS page names the product AWS Quick Sight (say \"formerly Amazon QuickSight\")" },
  { re: /Download Python 3\.1[0-3]\b|Should show:? `?Python 3\.1[0-3]\.x/, why: "don't pin an install to an old 3.x: say the latest Python 3 release and check with python --version" },
];
/** DATA_RULES hits, line by line (a rule with `file` applies only to matching paths). */
function dataScan(text, path = "") {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of DATA_RULES) if ((!r.file || r.file.test(path)) && r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why }); });
  return out;
}
/** A cloud-data-warehouses lesson that names Synapse must also name Microsoft Fabric. */
function dataFileScan(text, path) {
  return /cloud-data-warehouses/.test(path) && /Synapse/.test(text) && !/Fabric/.test(text) ? [{ line: 1, why: "names Azure Synapse without Microsoft Fabric (compare both; Microsoft publishes a Synapse → Fabric migration guide)" }] : [];
}
const CERT_PASS = /\b\d{2,3}\s?%\+?\s*(to\s+)?pass(ing)?\b|\bpass(ing)?\s*(mark|score|threshold|grade)?\s*(is|of|:|=|\|)?\s*\d{2,3}\s?(%|\/\s?\d{3,4}\b)|\b\d{3}\s?\/\s?(900|1000)\b/i;
/** A pass mark in the last cell of a table row of 3+ cells ("| CKA | … | 66% |"); 2-cell rows are domain weights. */
const lastCellPass = (l) => { const c = l.trim().startsWith("|") ? l.trim().split("|").slice(1, -1) : []; return c.length >= 3 && /^\s*\d{2}%\+?\s*$/.test(c[c.length - 1]); };
const CODE_FENCE = /^\s*```\s*(bash|sh|shell|zsh|sql|python|py|javascript|js|typescript|ts|yaml|yml|hcl|alloy|logql|promql|json|go|java|c|cpp|dockerfile|ini|toml|powershell|ps1)\b/i;
const CERT_FEE = /(\$|\bUSD\s?|\bRs\.?\s?|₹|\bINR\s?)\d|\b\d[\d,.]*\s?USD\b/;
const CERT_DATED = /\b(read|checked|verified)\b[^\n]*\b20\d\d\b/i;
const LAST_VERIFIED = /^_Last verified: \d{1,2} [A-Z][a-z]{2} \d{4} against official sources\._$/m;
const lineSha = (l) => createHash("sha256").update(l.trim()).digest("hex");
/** Unsourced pass-mark / fee lines on a certification page (path relative to the repo). */
function certFactScan(text, path) {
  if (!/(^|\/)public\/content\/.+\/certification\.md$/.test(path) || LAST_VERIFIED.test(text)) return [];
  const security = /\/content\/security\//.test(path);
  const out = [];
  let fence = null; // null outside a fence; true inside a code fence with a language tag; false inside a plain fence
  text.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*```/.test(l)) { fence = fence === null ? CODE_FENCE.test(l) : null; return; }
    if (fence === true || CERT_DATED.test(l) || /worked example/i.test(l)) return;
    if (CERT_PASS.test(l) || lastCellPass(l) || (!security && CERT_FEE.test(l))) out.push({ line: i + 1, sha: lineSha(l), why: "unsourced pass mark or fee on a certification page: cite the official page with the date read, or say \"Check the exam format and fee on the official site\"" });
  });
  return out;
}
/** SECURITY_RULES hits, line by line. */
function securityScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of SECURITY_RULES) if (r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why }); });
  return out;
}
const AI_GONE = /shut(s)? ?down|shutdown|retir|deprecat|replac|closed|archived|last (day|exam)/i;
const AI_RULES = [
  { re: /\b(gpt-4o(-mini)?|gpt-3\.5-turbo|gpt-4-turbo|o3-mini|o4-mini|dall-e-[23])\b|["'`](o1|o3|gpt-4)["'`]|model\s*[=:]\s*["']?(o1|o3|gpt-4)\b(?![.\w-])/i, unless: AI_GONE, why: "shut-down OpenAI model id: use a current model from developers.openai.com/api/docs/models (gpt-4o/gpt-4o-mini → gpt-6-luna; see the deprecations page)" },
  { re: /\bclaude-(instant|2|3)\b|\bclaude-3-[57]-|\bclaude-(sonnet|opus)-4-(20250514|1|5)\b|\bclaude-instant-/i, unless: AI_GONE, why: "retired Claude model id: use a current id from platform.claude.com/docs/en/about-claude/models/overview" },
  { re: /\bMLS-C01\b|\bML Specialty\b|Machine Learning\s*[–-]\s*Specialty|\bAI-102\b|\bAI-900\b|TensorFlow Developer Certificate/i, unless: AI_GONE, why: "retired AI certification (MLS-C01 last exam Mar 31, 2026; AI-102 retired; AI-900 → AI-901; TensorFlow Developer Certificate closed): say it is retired, or name the current one" },
  { re: /\.content\[0\](\.text\b|\[["']text["']\])/, unless: /instead of|do not|don't/i, why: "Claude reply read as content[0].text: current Claude models can return a thinking block first — join the text blocks by type (platform.claude.com thinking docs, read 2026-12-23)" },
  // LESSON12 (read 2026-12-28): MCP spec 2026-07-28, AutoGen archive, Claude models overview, langchain-community archive.
  { re: /initiali[sz]ation handshake/i, unless: /2025-11-25|earlier|legacy|older|\bno (initiali[sz]ation )?handshake/i, why: "MCP spec revision 2026-07-28 has no initialization handshake: every request carries its protocol version (modelcontextprotocol.io); name the revision if teaching the older initialize flow" },
  { re: /\bAutoGen\b/, unless: /archiv|successor|Agent Framework/i, why: "AutoGen was archived on 20 Nov 2026; Microsoft Agent Framework is its successor (github.com/microsoft/autogen)" },
  { re: /\bClaude\b[^|\n]{0,20}\b200K\b/i, unless: /Haiku 4\.5/i, why: "current Claude models have a 1M-token context; 200K is Haiku 4.5 only (platform.claude.com models overview)" },
  { re: /\b0\s*=\s*deterministic|temperature[ =:]*0`?\s*\(?(for\s+)?deterministic/i, unless: /not deterministic|non-deterministic/i, why: "temperature 0 is the least random setting, not a guarantee of identical output; the Claude API removed temperature in API version 2026-10-21" },
  { re: /langchain_community\.(vectorstores|embeddings)\b/, unless: /archived|moved|was in/i, why: "langchain-community was archived (PyPI, 24 Jun 2026): import vector stores and embeddings from their partner packages (langchain_chroma, langchain_qdrant, langchain_pinecone, langchain_ollama, langchain_huggingface)" },
  { re: /vllm\.entrypoints\.openai\.api_server/, unless: /legacy|older form/i, why: "vLLM's docs start the OpenAI-compatible server with \"vllm serve <model>\"" },
];
/** AI_RULES hits, line by line. */
function aiScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of AI_RULES) if (r.re.test(l) && !r.unless.test(l)) out.push({ line: i + 1, why: r.why }); });
  return out;
}
// LESSON13 (read 2026-12-29): testing tools. mochajs.org reporters + Mocha
// 12.0.3 run ("Could not load reporter \"junit\""); jestjs.io configuration
// (coverageReporters default clover/json/lcov/text) + Jest 30.5.2 run; Grafana
// k6 options reference, thresholds and "Running large tests" + k6 v2.4.0 runs;
// nodejs/docker-node 24/alpine3.25 Dockerfile (no python3 in the image).
const TESTING_RULES = [
  { re: /--reporter[= ]["']?junit\b/, unless: /vitest|playwright|mocha-junit-reporter|jest-junit/i, why: "Mocha has no built-in junit reporter (mochajs.org, read 2026-12-29; Mocha 12.0.3 fails with \"Could not load reporter\"): use --reporter xunit --reporter-option output=<file>, or name the runner that has one (Vitest, Playwright)" },
  { re: /coverage-summary\.json/, unless: /json-summary|(do not|don't|doesn't|does not) write/i, why: "Jest's default coverageReporters (clover, json, lcov, text; jestjs.io configuration, read 2026-12-29) do not write coverage-summary.json: add json-summary to coverageReporters, or gate with coverageThreshold" },
  // LESSON14 (read 2026-12-29): jenkins.io/doc/book/blueocean "Blue Ocean status" and the plugins.jenkins.io/blueocean "Deprecated" banner.
  { re: /\bblue ?ocean\b/i, unless: /deprecat|strategy/i, why: "Blue Ocean is deprecated since July 2026 and gets no further security fixes or functionality updates (jenkins.io/doc/book/blueocean, read 2026-12-29): name Pipeline Graph View (or Pipeline: Stage View) and say Blue Ocean is deprecated" },
  { re: /\bk6 run\b.*(--stage\b|\s-s\s+\d)/, why: "put k6 stages in the script's options next to its thresholds (Grafana k6 options reference and thresholds, read 2026-12-29); --stage still works in k6 v2.4.0 but carries no pass/fail threshold" },
];
/** TESTING_RULES hits, line by line. */
function testingScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of TESTING_RULES) if (r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why }); });
  return out;
}
// LESSON15 (read 2026-12-29/30): AMA CPT E/M code and guideline changes
// effective 2023-01-01; CY 2021/2027 PFS final rules; CY 2027 Rate
// Announcement; CDC/NCHS FY 2027 Official Guidelines and tabular addenda.
const HEALTH_RULES = [
  { re: /\b(3|three)[- ]key[- ]components?\b|\bkey components\b|\b3-component method\b/i, unless: /\b(before|pre-?)\s?20(21|23)\b|\b(from|since) \*{0,2}20(21|23)\b|historical|replaced|no longer|not the|older|only to\b/i, why: "E/M levels are chosen by MDM or total time (office since 2021; hospital inpatient/observation, consultations, ED, nursing facility and home since 2023-01-01; ED by MDM only), not the 3 key components (AMA CPT E/M changes effective 2023-01-01): say the old method is pre-2021/pre-2023" },
  { re: /\bmore HCCs?\b[^\n]{0,60}\b(more|higher)\b[^\n]{0,30}\b(payment|reimbursement|revenue)\b|\bhigher RAF\b[^\n]{0,30}\bhigher payment\b/i, unless: /\b(not|never|don't|doesn't)\b/i, why: "more HCCs do not mean more payment: hierarchies drop the lower HCC in a family and only supported conditions count (2024 CMS-HCC model, V28; CY 2027 Rate Announcement)" },
  { re: /\bcurrent (version|cycle|year|code set)\b[^\n]{0,30}\bFY ?2026\b|\btargets the FY ?2026\b|\breflects? the FY ?2026\b|\bthe current FY ?2026\b|Coding Guide \(FY ?2026\)/i, why: "FY 2027 is the current ICD-10-CM year (October 1, 2026 – September 30, 2027; CDC/NCHS FY 2027 Official Guidelines): name FY 2026 only as the year a change came in" },
  { re: /\b\d{2,3}\s?[-–]\s?\d{2,3}\s*(charts|records|encounters)\s*(\/|per|a)\s*day\b/i, unless: /\bread 20\d\d\b|\(source:/i, approxOk: true, why: "a charts-per-day benchmark needs a named, dated source on the line, or the block's dated label (\"Approx. ranges as of <Mon YYYY>; …\", owner decision 2027-01-01); otherwise say targets vary by employer, setting and chart type" },
  { re: /\b(10-19|20-29|30-39|40-54|15-29|30-44|45-59|60-74) ?min(utes)?\b/, unless: /\b2021 descriptors?\b|\btime range for\b|\bFR doc\b|\bPFS (final|proposed) rule\b|\bwas\b|\bwere\b/i, why: "current CPT office E/M times are minimums that must be met or exceeded (99202 15, 99203 30, 99204 45, 99205 60; 99212 10, 99213 20, 99214 30, 99215 40; CY 2027 PFS final rule), not the 2021 ranges" },
  { re: /\bhistory\b[^\n]{0,160}\b(feeds?|counts?|adds?) (in)?to\b[^\n]{0,40}\brisk[- ]adjustment\b|\bhistory of'? codes matter for reimbursement\b/i, unless: /\b(no|not|never)\b[^\n]{0,20}\b(HCC|payment|weight)/i, why: "a personal history code records a past condition that is no longer present or treated (FY 2027 Official Guidelines I.C.21.c.4); Z85.3 and Z91.81 map to no V28 HCC (CMS 2027 mapping): do not say history codes feed risk adjustment" },
  { re: /\bLow\b[^\n]{0,40}\b2 stable chronic\b/i, unless: /moderate/i, why: "2 or more stable chronic illnesses are Moderate problems in the AMA MDM table (Table 1), not Low" },
];
// LESSON18 (owner decision 2027-01-01): approximate benchmark figures are
// allowed when their block (fenced box or blank-line paragraph) carries the
// dated label "Approx. … as of <Month> <year>" — same label check:overclaims
// reads for pay figures.
const APPROX_LABEL_RE = /\bApprox\.[^\n]{0,60}?\bas of (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (?:19|20)\d{2}\b/;
function labelledLines(lines) {
  const out = new Set(); let blk = [], fence = false;
  const flush = () => { if (blk.length && blk.some((i) => APPROX_LABEL_RE.test(lines[i]))) for (const i of blk) out.add(i); blk = []; };
  lines.forEach((l, i) => {
    const isFence = /^\s*(```|~~~)/.test(l);
    if (!fence && isFence) { flush(); fence = true; blk.push(i); return; }
    if (fence) { blk.push(i); if (isFence && blk.length > 1) { fence = false; flush(); } return; }
    if (l.trim() === "") { flush(); return; }
    blk.push(i);
  });
  flush();
  return out;
}
/** HEALTH_RULES hits, line by line. */
function healthScan(text) {
  const out = [];
  const lines = text.split(/\r?\n/), ok = labelledLines(lines);
  lines.forEach((l, i) => { for (const r of HEALTH_RULES) if (r.re.test(l) && !(r.unless && r.unless.test(l)) && !(r.approxOk && ok.has(i))) out.push({ line: i + 1, why: r.why }); });
  return out;
}
/** File-level: 99417 needs G2212; in a lesson page (.md), three or more HCC mentions need V28. */
function healthFileScan(text, isLesson = true) {
  const out = [];
  const L = text.split(/\r?\n/);
  const first = (re) => L.findIndex((l) => re.test(l)) + 1;
  if (/\b99417\b/.test(text) && !/\bG2212\b/.test(text)) out.push({ line: first(/\b99417\b/), why: "names 99417 without G2212: Medicare uses HCPCS G2212 instead of 99417 since 2021 (99215 + G2212 from 69 min, 99205 + G2212 from 89 min; CY 2021 PFS final rule)" });
  if (isLesson && (text.match(/\bHCCs?\b/g) || []).length >= 3 && !/\bV28\b/.test(text)) out.push({ line: first(/\bHCCs?\b/), why: "an HCC section must name the model: V28, the 2024 CMS-HCC model CMS uses for payment year 2027 (CY 2027 Rate Announcement)" });
  return out;
}
const K6_PERMISSION = /\b(you )?own or have (written )?permission|written permission to test/i;
const K6_NOTES = {
  permission: "k6 example without the rule to load-test only systems you own or have written permission to test",
  thresholds: "k6 script without options.thresholds: a failing check alone never fails the run (k6 v2.4.0 exits 0); a crossed threshold exits non-zero",
  laptop: "k6 at production scale (100+ virtual users or an hour-plus run) without the laptop caveat (k6 \"Running large tests\": about 1-5 MB per VU, leave 20% of the load generator's CPU idle)",
  nodePython: "the official node:<version>-alpine image has no Python (nodejs/docker-node 24/alpine3.25 Dockerfile, read 2026-12-29): use node, or install python3 with apk add",
};
/** Fenced-block checks for one lesson file: k6 examples and node-alpine + python3. */
function testingFileScan(text) {
  const out = [];
  const L = text.split(/\r?\n/);
  const blocks = [];
  let start = -1;
  L.forEach((l, i) => { if (/^\s*```/.test(l)) { if (start < 0) start = i; else { blocks.push({ line: start + 1, body: L.slice(start + 1, i).join("\n") }); start = -1; } } });
  const k6Blocks = blocks.filter((b) => /\bk6 run\b|from ['"]k6\/http['"]/.test(b.body));
  if (k6Blocks.length) {
    if (!K6_PERMISSION.test(text)) out.push({ line: k6Blocks[0].line, why: K6_NOTES.permission });
    for (const b of k6Blocks) if (/from ['"]k6\/http['"]/.test(b.body) && !/\bthresholds\s*:/.test(b.body)) out.push({ line: b.line, why: K6_NOTES.thresholds });
    const big = (b) => [...b.body.matchAll(/--vus\s+(\d+)|\btarget:\s*(\d+)/g)].some((m) => Number(m[1] ?? m[2]) >= 100) || /--duration\s+\d+h\b|duration:\s*['"]\d+h/.test(b.body);
    const first = k6Blocks.find(big) || blocks.find((b) => /\btarget:\s*\d{3,}/.test(b.body) && /\bstages\b/.test(b.body));
    if (first && !/laptop/i.test(text)) out.push({ line: first.line, why: K6_NOTES.laptop });
  }
  for (const b of blocks) if (/\bnode:\d[\w.]*-alpine\b/.test(b.body) && /\|\s*python3?\b|\bpython3? -c\b/.test(b.body) && !/apk add[^\n]*\bpython3?\b|\bFROM python|image:\s*["']?python/.test(b.body)) out.push({ line: b.line, why: K6_NOTES.nodePython });
  return out;
}
/** LAMBDA_RULES hits, line by line. */
function lambdaScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of LAMBDA_RULES) if (r.re.test(l) && !r.unless.test(l)) out.push({ line: i + 1, why: r.why }); });
  return out;
}
/** CLOUD_RULES hits, line by line. */
function cloudScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of CLOUD_RULES) if (r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why }); });
  return out;
}
// LESSON7: Istio API versions. Istio 1.32.2 (released 2026-12-17) serves v1
// for these kinds and stores v1; v1alpha3/v1beta1 are still served but old
// (istio.io "Istio's v1 APIs", 1.22; manifests/charts/base/files/crd-all.gen.yaml).
const ISTIO_V1 = {
  "networking.istio.io": ["DestinationRule", "Gateway", "ServiceEntry", "Sidecar", "VirtualService", "WorkloadEntry", "WorkloadGroup"],
  "security.istio.io": ["AuthorizationPolicy", "PeerAuthentication", "RequestAuthentication"],
  "telemetry.istio.io": ["Telemetry"],
};
/** Old Istio apiVersion where the kind: just below it has v1. */
function istioScan(text) {
  const out = [];
  const L = text.split(/\r?\n/);
  L.forEach((l, i) => {
    const m = l.match(/apiVersion:\s*["']?(networking|security|telemetry)\.istio\.io\/(v1alpha[0-9]|v1beta1)\b/);
    if (!m) return;
    const kindLine = L.slice(i + 1, i + 4).find((x) => /^\s*kind:/.test(x)) || "";
    const kind = kindLine.replace(/^\s*kind:\s*["']?/, "").replace(/["']?\s*(#.*)?$/, "");
    if ((ISTIO_V1[`${m[1]}.istio.io`] || []).includes(kind)) out.push({ line: i + 1, why: `Istio serves ${m[1]}.istio.io/v1 for ${kind} since 1.22 (use v1; ${m[2]} is the old version)` });
  });
  return out;
}

/** K8S_RULES hits, line by line (no code-fence logic). */
function k8sScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of K8S_RULES) if (r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why }); });
  return out;
}

// LESSON19 (2027-01-02; the PREP18 deprecation scan, docs/review/PREP18-deprecation-scan.md).
// Sources read 2027-01-02: Alertmanager configuration docs (match/match_re/
// source_match/target_match deprecated for matchers; no environment-variable
// expansion; *_file secrets), PagerDuty Events API v2 (routing_key), Prometheus
// recording-rule practices (level:metric:operations, _total stripped after
// rate()), the v0.167.0 filterprocessor README (traces.span etc. deprecated for
// trace_conditions), the AWS FIS document history (renamed 2023-11-15), the
// LitmusChaos 3.33.0 installation docs (Helm), the Netflix chaosmonkey README
// (requires Spinnaker), Atlassian's Opsgenie licensing and migration pages (no
// sales since 2025-06-04; users move to Jira Service Management), and the
// Prometheus, Alertmanager, node_exporter and Grafana releases (pin a version).
// Every fixed block was re-run through amtool 0.35.1, promtool 3.17.0 or
// otelcol-contrib 0.167.0 (OPS-GUIDE guard 59, LESSON19).
const SRE_RULES = [
  { re: /^\s*-?\s*(source_|target_)match(_re)?:/, code: true, why: "Alertmanager source_match/target_match(_re) are deprecated: use source_matchers / target_matchers (Alertmanager configuration docs, read 2027-01-02)" },
  { re: /^\s*-?\s*service_key:/, code: true, why: "service_key is the PagerDuty Events API v1 field: use routing_key (or routing_key_file) for Events API v2" },
  { re: /^\s*-?\s*(slack_)?api_url:\s*["']?\$/, code: true, why: "Alertmanager does not expand environment variables in its config: use api_url_file (slack_api_url_file) with the secret in a file" },
  { re: /^\s*-?\s*record:\s*[\w:]*_total:/, code: true, why: "recording-rule name keeps _total after rate(): strip it (level:metric:operations, Prometheus recording-rule practices)" },
  { re: /^\s*-?\s*record:\s*[\w:]*_duration:/, code: true, why: "recording-rule name dropped the metric's unit (keep _seconds, e.g. job:http_request_duration_seconds:p95_rate5m)" },
  { re: /Fault Injection Simulator/, unless: /renamed|formerly|was called/i, why: "AWS renamed Fault Injection Simulator to AWS Fault Injection Service (FIS) on 2023-11-15 (FIS document history)" },
  { re: /litmus-operator[\w.-]*\.ya?ml/, why: "LitmusChaos 3.x installs ChaosCenter with Helm (litmuschaos/litmus chart); the old operator manifest URLs are gone or out of date" },
  { re: /opsgenie/i, unless: /April 5, 2027|5 April 2027|2027-04-05/, why: "Opsgenie: no new sales since 2025-06-04 and support ends April 5, 2027 (Atlassian licensing and migration pages, read 2027-01-02): give the date, or name Jira Service Management" },
  { re: /\b(prom|grafana)\/[a-z-]+:latest\b/, why: "pin a tested image version instead of :latest (e.g. prom/prometheus:v3.17.0, grafana/grafana:13.4.1)" },
  { re: /Chaos Monkey/, unless: /Spinnaker/, why: "Netflix's Chaos Monkey requires Spinnaker (chaosmonkey README): say so, or name LitmusChaos / Chaos Mesh / Gremlin / AWS FIS" },
];
// LESSON19b (2027-01-02): an example app image deployed on :latest (an image:
// field or an --image flag). Kubernetes docs, Images (read 2027-01-02): "avoid
// using the :latest tag when deploying containers in production". Runs on every
// lesson page; vendor tool images and scan/tag commands are not matched.
const APP_IMAGE_RE = /(^\s*-?\s*image:\s*["']?|--image[ =]\s*)([^\s"']*\/)?(myapp|my-app|myreport|batch|batch-app|my-batch-job|processor|private-api|migrate):latest\b/;
const APP_IMAGE_WHY = "example app image deployed on :latest: use a version tag such as myapp:1.4.2 (Kubernetes docs, Images: avoid :latest when deploying)";
function appImageScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { if (APP_IMAGE_RE.test(l)) out.push({ line: i + 1, why: APP_IMAGE_WHY }); });
  return out;
}
/** SRE_RULES hits, line by line. allCode: every line counts as code (TS lab files). */
function sreScan(text, allCode = false) {
  const out = [];
  let inCode = false;
  text.split(/\r?\n/).forEach((l, i) => {
    if (/^\s*```/.test(l)) { inCode = !inCode; return; }
    for (const r of SRE_RULES) {
      if (r.code && !inCode && !allCode) continue;
      if (r.re.test(l) && !(r.unless && r.unless.test(l))) out.push({ line: i + 1, why: r.why });
    }
  });
  return out;
}
const SRE_NOTES = {
  match: "Alertmanager match/match_re are deprecated: use matchers (Alertmanager configuration docs, read 2027-01-02)",
  otelFilter: "filter processor traces.span / metrics.metric / logs.log_record is deprecated (v0.167.0 README): use trace_conditions / metric_conditions / log_conditions with a span./metric./log. prefix",
  otelFence: "an OpenTelemetry Collector config in a bash fence: label it yaml",
};
/** Fenced-block checks: match/match_re in an Alertmanager config, the old filter-processor form, a Collector config in a bash fence. */
function sreFileScan(text) {
  const out = [];
  const L = text.split(/\r?\n/);
  let start = -1;
  L.forEach((l, i) => {
    if (!/^\s*```/.test(l)) return;
    if (start < 0) { start = i; return; }
    const body = L.slice(start + 1, i), lang = L[start].trim().slice(3).trim(), joined = body.join("\n");
    if (/^\s*route:/m.test(joined) && /receiver:/.test(joined)) body.forEach((b, k) => { if (/^\s*-?\s*match(_re)?:/.test(b)) out.push({ line: start + 2 + k, why: SRE_NOTES.match }); });
    if (/^\s*filter(\/[\w-]+)?:\s*$/m.test(joined)) body.forEach((b, k) => { if (/^\s*(traces|metrics|logs):\s*$/.test(b) && /^\s*(span|spanevent|metric|datapoint|log_record):\s*$/.test(body[k + 1] ?? "")) out.push({ line: start + 2 + k, why: SRE_NOTES.otelFilter }); });
    if (/^(bash|sh|shell)$/.test(lang) && /^receivers:/m.test(joined) && /^exporters:/m.test(joined) && /^service:/m.test(joined)) out.push({ line: start + 1, why: SRE_NOTES.otelFence });
    start = -1;
  });
  return out;
}

function scan(text) {
  const out = [];
  let inCode = false;
  text.split(/\r?\n/).forEach((line, i) => {
    if (/^\s*```/.test(line)) { inCode = !inCode; return; }
    for (const r of RULES) {
      if (r.code && !inCode) continue;
      if (r.re.test(line) && !(r.unless && r.unless.test(line))) out.push({ line: i + 1, why: r.why });
    }
  });
  return out;
}

function selfTest() {
  const fence = (s) => "```\n" + s + "\n```";
  const bad = [
    'version: "3.8"', "version: '3'", "docker-compose up -d", "cat > docker-compose.yml << 'EOF'",
    "FROM node:20-alpine", "FROM node:18", "image: node:20.11-alpine3.19", '    dynamodb_table = "locks"',
    "helm repo add stable https://charts.helm.sh/stable", "helm install x bitnami/nginx",
    "repository: https://charts.bitnami.com/bitnami", "image: docker.elastic.co/kibana/kibana:8.12.0",
    "https://artifacts.elastic.co/packages/8.x/apt stable main", "  - type: log",
    "# List index patterns", "curl kibana:5601/api/index_patterns/_find", "RUN npm ci --only=production",
    "args '-v /var/run/docker.sock:/var/run/docker.sock'", "jenkins/jenkins:lts-jdk17", "FROM openjdk:17-jre-slim",
    "curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash", "image: docker:24-dind",
    "docker --version   # Docker version 25.x.x", fence("helm upgrade x ./c --atomic"),
    fence("helm install x ./c --dry-run --debug"), "the default is maxUnavailable=1, maxSurge=1",
    "  -v /var/run/docker.sock:/var/run/docker.sock \\", "      - /var/run/docker.sock:/var/run/docker.sock",
    fence("  shared_store: filesystem"), "  max_streams_per_user: 10000  # tenant cap", "helm install loki grafana/loki-stack", "helm install promtail grafana/promtail",
    '  absent(rate({app="x"}[5m]))', '{app="api"} | json | unwrap duration | rate([5m])',
  ];
  const good = [
    "services:", "compose.yaml — (older name: docker-compose.yml)", "FROM node:24-alpine", "FROM node:24.24-alpine3.25",
    "    use_lockfile   = true", "CHART=oci://ghcr.io/stefanprodan/charts/podinfo", "image: docker.elastic.co/kibana/kibana:9.6.0",
    "  - type: filestream", '# List data views (formerly "index patterns")', '"index_patterns": ["logs-*"],',
    "RUN npm ci --omit=dev", "// No docker.sock mount: sharing the host's socket", "jenkins/jenkins:lts-jdk21",
    "image: docker:29-dind", "Helm 3 called this flag `--atomic`", fence("helm x --rollback-on-failure  # (Helm 3: --atomic)"),
    fence("helm install x ./c --dry-run=client --debug"), "## Is `helm install --dry-run` sufficient?",
    "      maxSurge: 1", "kubectl apply --dry-run=server -f -", "version: 2.1.0  # chart version",
    "  -v /var/run/docker.sock:/var/run/docker.sock:ro \\", "      - /var/run/docker.sock:/var/run/docker.sock:ro",
    "  delete_request_store: filesystem", "  max_global_streams_per_user: 10000", "# (max_streams_per_user is the per-ingester version)", "the old `shared_store` setting is gone", "`grafana/loki-stack` chart is deprecated",
    '  absent_over_time({app="x"}[5m])', 'quantile_over_time(0.99, {app="api"} | json | unwrap duration [5m]) by (endpoint)',
  ];
  const fails = [];
  // LESSON19: SRE line rules and block checks.
  const sreBad = [fence("  - source_match: { alertname: ServiceDown }"), fence("    target_match_re:"), fence("      - service_key: '<key>'"), fence('      - api_url: "$SLACK_WEBHOOK"'), fence("  slack_api_url: $SLACK_WEBHOOK"),
    fence("      - record: job:http_requests_total:rate5m"), fence("      - record: job:http_request_duration:p95_5m"), "| AWS Fault Injection Simulator | EC2 |",
    "kubectl apply -f https://litmuschaos.github.io/litmus/litmus-operator.yaml", "Alerting: PagerDuty / OpsGenie", "Opsgenie (no new sales since June 2025)", "    image: grafana/grafana:latest", "docker run prom/prometheus:latest", "tools (Chaos Monkey, Gremlin)"];
  const sreGood = [fence("  - source_matchers: ['alertname=\"ServiceDown\"']"), fence("      - routing_key_file: /etc/alertmanager/secrets/pd"), fence("      - api_url_file: /etc/alertmanager/secrets/slack"),
    fence("      - record: job:http_requests:rate5m"), fence("      - record: job:http_request_duration_seconds:p95_rate5m"), "AWS Fault Injection Service (FIS), renamed from Fault Injection Simulator",
    "helm install chaos litmuschaos/litmus --namespace=litmus", "Opsgenie (no new sales since June 2025, support ends April 5, 2027; Atlassian is moving users to Jira Service Management)", "Jira Service Management (replaces Opsgenie, whose support ends April 5, 2027)",
    "    image: grafana/grafana:13.4.1", "image: busybox:latest", "Netflix's Chaos Monkey needs Spinnaker", "source_match is deprecated: use source_matchers"];
  const appBad = ["        image: myapp:latest", "  --image gcr.io/$PROJECT/myapp:latest \\", "oc new-app --image=registry.example.com/team/my-app:latest", "          image: myapp/migrate:latest", '    image: "myregistry.azurecr.io/myapp:latest"'];
  const appGood = ["        image: myapp:1.4.2", "trivy image myapp:latest", "docker tag myapp:latest myrepo/myapp:v1", "        image: ghcr.io/actions/actions-runner:latest", '          - image: "!*:latest"', "  image: myapplication:latest"];
  for (const s of appBad) if (appImageScan(s).length === 0) fails.push(`self-test: app image not caught: ${s}`);
  for (const s of appGood) if (appImageScan(s).length) fails.push(`self-test: app image false alarm: ${s}`);
  for (const s of sreBad) if (sreScan(s).length === 0) fails.push(`self-test: sre not caught: ${s}`);
  for (const s of sreGood) if (sreScan(s).length) fails.push(`self-test: sre false alarm (${sreScan(s)[0].why}): ${s}`);
  if (sreScan("    service_key: x", true).length !== 1) fails.push("self-test: sre allCode (lab) service_key not caught");
  const amBlock = (m) => "```yaml\nroute:\n  receiver: a\n  routes:\n    - " + m + "\n      receiver: b\n```";
  const otel = (f) => "```yaml\nprocessors:\n  filter/x:\n" + f + "\n```";
  const sreBlockBad = [amBlock("match: { severity: critical }"), amBlock("match_re:"), otel("    traces:\n      span:\n        - 'attributes[\"a\"] == 1'"), otel("    metrics:\n      metric:\n        - 'name == \"x\"'"),
    "```bash\nreceivers:\n  otlp: {}\nexporters:\n  debug: {}\nservice:\n  pipelines: {}\n```"];
  const sreBlockGood = [amBlock("matchers: ['severity=\"critical\"']"), "```yaml\nhttp:\n  - match:\n    - uri: { prefix: /a }\n    route:\n      - destination: { host: a }\n```", otel("    trace_conditions:\n      - 'span.attributes[\"a\"] == 1'"),
    "```yaml\nreceivers:\n  otlp: {}\nexporters:\n  debug: {}\nservice:\n  pipelines: {}\n```", "```yaml\nservice:\n  pipelines:\n    traces:\n      span: x\n```"];
  for (const s of sreBlockBad) if (sreFileScan(s).length === 0) fails.push(`self-test: sre block not caught: ${s.slice(0, 60)}`);
  for (const s of sreBlockGood) if (sreFileScan(s).length) fails.push(`self-test: sre block false alarm (${sreFileScan(s)[0].why}): ${s.slice(0, 60)}`);
  for (const s of bad) if (scan(s).length === 0) fails.push(`self-test: not caught: ${s}`);
  for (const s of good) if (scan(s).length) fails.push(`self-test: false alarm (${scan(s)[0].why}): ${s}`);
  const ingBad = ["helm install x ingress-nginx/ingress-nginx", "    nginx.ingress.kubernetes.io/limit-rps: \"10\"", "  ingressClassName: nginx", "NGINX Ingress  — canary annotations", "minikube addons enable ingress"];
  const ingGood = ["F5's NGINX Ingress Controller is maintained", "NGINX Gateway Fabric (Gateway API)", "the ingress-nginx controller was retired in March 2026", "  ingressClassName: traefik", `> ${INGRESS_NOTE} …\nhelm install x ingress-nginx/ingress-nginx`];
  for (const s of ingBad) if (ingressScan(s).length === 0) fails.push(`self-test: ingress not caught: ${s}`);
  for (const s of ingGood) if (ingressScan(s).length) fails.push(`self-test: ingress false alarm: ${s}`);
  const ptBad = ["Promtail ships logs", "  promtail:", "helm install promtail grafana/promtail"];
  const ptGood = ["Grafana Alloy ships logs", "Fluent Bit and Fluentd", `> ${PROMTAIL_NOTE} …\nPromtail ships logs`];
  for (const s of ptBad) if (promtailScan(s).length === 0) fails.push(`self-test: promtail not caught: ${s}`);
  for (const s of ptGood) if (promtailScan(s).length) fails.push(`self-test: promtail false alarm: ${s}`);
  const k8sBad = [
    "apiVersion: extensions/v1beta1", "apiVersion: networking.k8s.io/v1beta1", "apiVersion: policy/v1beta1", "apiVersion: batch/v1beta1",
    "apiVersion: autoscaling/v2beta2", "apiVersion: apps/v1beta2", "apiVersion: discovery.k8s.io/v1beta1",
    "SCCs replace PodSecurityPolicy", "use a PSP to block root", "Kubernetes talks to Docker via dockershim",
    "    awsElasticBlockStore:", "  - gcePersistentDisk:", "kubectl get endpoints my-svc", "kubectl get ep web",
    "kubectl get componentstatuses", "kubectl get cs", "kubectl get --raw='/healthz?verbose'",
    "DeploymentConfig = OpenShift's extended Deployment", "| `restricted` | Default for all pods | ❌ |",
    "The default `restricted` SCC prevents running as root", "restricted   → no root, no host access (default for all pods)",
    "apiVersion: tekton.dev/v1beta1", "apiVersion: external-secrets.io/v1beta1",
    "      kind: ClusterTask", "kubectl get clustertask git-clone -o yaml", "- [Tekton Hub (ClusterTasks)](https://hub.tekton.dev/)",
    "kubectl apply -f https://storage.googleapis.com/tekton-releases/pipeline/latest/release.yaml",
    "    image: gcr.io/kaniko-project/executor:latest", "      taskRef: { name: kaniko }", "--set kubeProxyReplacement=strict", "  kubeProxyReplacement: \"partial\"",
    "bases:", "patchesStrategicMerge:", "  patchesJson6902:", "tkn pipelinerun rerun build-deploy-xyz",
    "istioctl install --set profile=production -y", "bpftrace -e 'kprobe:tcp_connect { printf(\"%s\\n\", ntop(args->daddr)); }'",
  ];
  const k8sGood = [
    "apiVersion: apps/v1", "apiVersion: networking.k8s.io/v1", "apiVersion: policy/v1", "apiVersion: autoscaling/v2", "apiVersion: discovery.k8s.io/v1",
    "PodSecurityPolicy was removed in Kubernetes 1.25", "dockershim was removed in 1.24", "    csi:", "    ebs.csi.aws.com",
    "kubectl get endpointslices -l kubernetes.io/service-name=web", "kubectl get endpoints still works (deprecated; use EndpointSlice)",
    "componentstatuses (deprecated since v1.19)", "kubectl get --raw='/readyz?verbose'", "DeploymentConfig (deprecated since OCP 4.14)",
    "DeploymentConfig is legacy", "| `restricted-v2` | Default for new OCP 4.11+ installs | ❌ |", "| `restricted` | Default on clusters installed before 4.11 | ❌ |",
    "apiVersion: tekton.dev/v1", "apiVersion: external-secrets.io/v1", "  restricted: true",
    "ClusterTask was removed in Tekton Pipelines v1.0.0", "Artifact Hub (Tekton Hub, hub.tekton.dev, shut down on 2026-01-08)",
    "kubectl apply -f https://infra.tekton.dev/tekton-releases/pipeline/latest/release.yaml", "    taskRef:\n      resolver: cluster",
    "Kaniko was archived upstream on 2025-06-03", "      taskRef: { name: buildah }", "--set kubeProxyReplacement=true", "resources:", "patches:", "Kustomize's bases field", "tkn pipeline start build-deploy --use-pipelinerun build-deploy-xyz",
    "istioctl install --set profile=default -y", "bpftrace -e 'kprobe:tcp_connect { $sk = (struct sock *)arg0; printf(\"%s\\n\", comm); }'",
    "bpftrace -e 'tracepoint:syscalls:sys_enter_openat { printf(\"%s\\n\", str(args.filename)); }'",
  ];
  const istioBad = ["apiVersion: networking.istio.io/v1alpha3\nkind: VirtualService", "apiVersion: networking.istio.io/v1beta1\nkind: DestinationRule", "apiVersion: security.istio.io/v1beta1\nkind: AuthorizationPolicy", "apiVersion: telemetry.istio.io/v1alpha1\nkind: Telemetry"];
  const istioGood = ["apiVersion: networking.istio.io/v1\nkind: VirtualService", "apiVersion: networking.istio.io/v1alpha3\nkind: EnvoyFilter", "apiVersion: networking.istio.io/v1beta1\nkind: ProxyConfig", "apiVersion: security.istio.io/v1\nkind: PeerAuthentication"];
  for (const s of istioBad) if (istioScan(s).length === 0) fails.push(`self-test: istio not caught: ${s}`);
  for (const s of istioGood) if (istioScan(s).length) fails.push(`self-test: istio false alarm: ${s}`);
  for (const s of k8sBad) if (k8sScan(s).length === 0) fails.push(`self-test: k8s not caught: ${s}`);
  for (const s of k8sGood) if (k8sScan(s).length) fails.push(`self-test: k8s false alarm (${k8sScan(s)[0].why}): ${s}`);
  const cloudBad = [
    "Integrated: Azure AD, Azure Monitor", "IAM (IAM/AAD/IAM)", "# Azure Entra ID — Identity Platform", "  --kubernetes-version 1.29 \\", '  version: "1.29"', "--version 1.34",
    "kubectl -n kube-system get configmap aws-auth -o yaml", "az aks pod-identity add --name x", "standard or basic SKU", "VM Extensions (OMS Agent)",
    "# Assign Blueprint", "sku: WAF_Medium", "--network-plugin azure --network-policy azure", "**Launch Template** (preferred over Launch Configuration)",
    "Triggers: S3, SNS, CloudWatch Events", "# Use AWS SSO for humans", "Azure Defender for Cloud", "--node-vm-size Standard_NC6s_v3", "--size Standard_D4s_v3",
    "--node-vm-size Standard_DS2_v2", "| F | F8s_v2 |", "--size Standard_B1s", "\"m4.large\"", "MySQL 5.7, 8.0", "PostgreSQL 11-16", "MySQL          → 5.7, 8.0", "PostgreSQL     → 13, 14, 15, 16",
    '    aws = { source = "hashicorp/aws", version = "~> 5.0" }', '    azurerm = { source = "hashicorp/azurerm", version = "~> 3.0" }', '    google = { source = "hashicorp/google", version = "~> 5.0" }',
    "AWS SysOps Administrator Associate (SOA-C02)", "- AZ-500 Azure Security", "**AZ-400 Designing", "**Free Tier:** 750 hours/month of t2.micro EC2",
    "az aks upgrade --name x --node-image-upgrade-only", "apiVersion: karpenter.sh/v1beta1", "apiVersion: karpenter.k8s.aws/v1beta1", "helm upgrade --install karpenter oci://public.ecr.aws/karpenter/karpenter --version v0.33.0", "--master --cluster-version 1.29", "  cluster_version = \"1.30\"",
  ];
  const cloudGood = [
    "Microsoft Entra ID (formerly Azure AD)", "IAM (IAM/Microsoft Entra ID/IAM)", "--assignee $AAD_GROUP_OBJECT_ID", "--enable-aad \\", "  --kubernetes-version 1.36 \\", '  version: "1.37"', "--version 2.1.0",
    "EKS access entries (the aws-auth ConfigMap is deprecated)", "EKS Pod Identity (newer): simpler IRSA alternative", "aws eks create-pod-identity-association", "Workload ID replaces pod-managed identity (deprecated 24 Oct 2022)",
    "Standard SKU (Basic retired 30 Sep 2025)", "Azure Monitor Agent (replace legacy MMA)", "Azure Blueprints is retiring", "--network-dataplane cilium --network-policy cilium",
    "launch configurations are legacy", "EventBridge (formerly CloudWatch Events)", "IAM Identity Center (formerly AWS SSO)", "aws sso login", "Microsoft Defender for Cloud",
    "--node-vm-size Standard_NC4as_T4_v3", "--size Standard_D4s_v5", "| F | Fsv2 retires 15 Nov 2028 |", "--size Standard_B2s_v2", "\"m6i.large\"", "MySQL 8.4, 9.7 on standard support (5.7, 8.0: paid Extended Support only)",
    '    aws = { source = "hashicorp/aws", version = "~> 6.0" }', '    azurerm = { source = "hashicorp/azurerm", version = "~> 5.0" }', '    google = { source = "hashicorp/google", version = "~> 8.0" }',
    "AWS Certified CloudOps Engineer – Associate (SOA-C03; formerly SysOps Administrator)", "AZ-500 (retired 31 August 2026)", "AZ-400 (retires 1 February 2027)", "AZ-104 Azure Administrator",
    "The old \"750 hours of t2.micro for 12 months\" offer applies only to accounts created before the change.", "az aks upgrade --name x --node-image-only", "apiVersion: karpenter.sh/v1", "apiVersion: karpenter.k8s.aws/v1", "helm upgrade --install eg oci://docker.io/envoyproxy/gateway-helm --version 1.10.1 \\", "Nitro Sandboxes requires version 1.36",
  ];
  for (const s of cloudBad) if (cloudScan(s).length === 0) fails.push(`self-test: cloud not caught: ${s}`);
  for (const s of cloudGood) if (cloudScan(s).length) fails.push(`self-test: cloud false alarm (${cloudScan(s)[0].why}): ${s}`);
  const lamBad = ["| Max timeout | 15 minutes |", "LAMBDA: serverless, event-driven, max 15min timeout", "      Timeout: 900            # 15 minutes max", "- Avoid long-running tasks: max 15 min — use Step Functions",
    "| Max timeout | 30 minutes (1,800 seconds; 15 minutes before) |", "Lambda max execution time is 900 seconds", "LAMBDA: max 30-minute timeout", "| Timeout | 3 sec | 30 min (1,800 s) |", "Lambda functions run for up to 30 minutes for Event Functions"];
  const lamGood = ["Generate IAM auth token (valid for 15 minutes, cache it).", "      Timeout: 900            # 15 minutes here; the Event Function maximum is 1800",
    `- Lambda: ${LAMBDA_TIMEOUT_TEXT}.`, "| Max timeout | 30 min for on-demand Event Functions (since Nov 2026); Web Functions 15 min; Managed Instances async/ESM 90 min |", "Lambda Step Functions workflow (30 steps)"];
  for (const s of lamBad) if (lambdaScan(s).length === 0) fails.push(`self-test: lambda not caught: ${s}`);
  for (const s of lamGood) if (lambdaScan(s).length) fails.push(`self-test: lambda false alarm (${lambdaScan(s)[0].why}): ${s}`);
  const aiBad = ['    model="gpt-4o-mini",', "# Models: gpt-4o ($2.50/$10), o1 ($15/$60)", "  gpt-3.5-turbo       — legacy, cheapest", 'r = client.chat.completions.create(model="o1", messages=m)', "model: 'gpt-4'", "    model=\"dall-e-3\",",
    'client.messages.create(model="claude-3-5-sonnet-20241022")', "model='claude-sonnet-4-5'", "claude-3-haiku-20240307 is the cheapest", "| **AWS Certified ML Specialty** | AWS | $300 |", "| **Microsoft AI-900** | Microsoft | $165 |", "Azure AI Engineer (AI-102) covers Azure OpenAI", "TensorFlow Developer Certificate: coding exam",
    "python -m vllm.entrypoints.openai.api_server --model m", "    return response.content[0].text", "print(msg.content[0]['text'])",
    "2. Initialization handshake -- agree on protocol version + capabilities", "AutoGen: multi-agent conversations", "Claude: 200K tokens ≈ 150K words", "# Temperature: 0=deterministic, 0.7=balanced",
    "would you want `temperature=0` (deterministic) or", "  Temperature=0 for deterministic structured output", "from langchain_community.vectorstores import Chroma", "from langchain_community.embeddings import OllamaEmbeddings"];
  const aiGood = ["  gpt-4o, gpt-4o-mini — shut down Jan 14, 2027 (gpt-6-luna)", 'model="gpt-6-luna",  # replaces gpt-4o-mini, which shuts down Jan 14, 2027', "o1 = 0o123     # = 83", "model=OPENAI_MODEL", 'model="gpt-6.3-astra"', 'model="claude-sonnet-5-6"', 'model="claude-haiku-4-5"', "claude-sonnet-4-6",
    "AWS Certified Machine Learning – Specialty (MLS-C01) is retired", "AI-901 (replaced AI-900 on June 30, 2026)", "(2025-11-25 and earlier used an initialize handshake instead)", "AutoGen (archived 2026-11-20; successor: Microsoft Agent Framework)", "Claude Haiku 4.5: 200K context", "# Temperature: 0=least random (not guaranteed identical)", "from langchain_chroma import Chroma", "the current revision: no initialisation handshake (each request carries its version)", "the model output is non-deterministic", "The TensorFlow Developer Certificate exam is closed", "vllm serve meta-llama/Meta-Llama-3-8B-Instruct", "o3 is a letter-digit pair in prose", "GPT-4 tokenizer", '    return "".join(b.text for b in response.content if b.type == "text")', "read text blocks by type instead of content[0], and leave max_tokens room"];
  for (const s of aiBad) if (aiScan(s).length === 0) fails.push(`self-test: ai not caught: ${s}`);
  for (const s of aiGood) if (aiScan(s).length) fails.push(`self-test: ai false alarm (${aiScan(s)[0].why}): ${s}`);
  // LESSON13: testing tools (line rules, then fenced-block rules on a whole lesson file).
  const testBad = ['        sh "npm run test:${type} -- --reporter junit --reporter-options output=results/${type}.xml"', "npx mocha --reporter=junit", "cat coverage/coverage-summary.json | jq .total.lines.pct",
    "k6 run --stage 2m:100,5m:500,2m:0 load-test.js", "k6 run -s 30s:10 script.js",
    "Blue Ocean              — modern pipeline visualization UI", "- [ ] Blue Ocean UI configured", "Start with the Stage View or Blue Ocean's timeline", "Pipeline | Git | Docker Pipeline | Kubernetes | BlueOcean"];
  const testGood = ["npx mocha --reporter xunit --reporter-option output=results/unit.xml", "npx vitest run --reporter=junit --outputFile=results/unit.xml", "npx playwright test --reporter=junit",
    "jest --reporters=default --reporters=jest-junit", "// (Mocha has no built-in \"junit\" reporter; Vitest: --reporter=junit --outputFile=x.xml)", "coverageReporters: ['json-summary'] writes coverage/coverage-summary.json",
    "Jest's default reporters do not write `coverage/coverage-summary.json`", "k6 run --vus 5 --duration 30s load-test.js", "k6 run -e BASE_URL=http://localhost:3000 load-test.js", "stages: [{ duration: '2m', target: 100 }]",
    "Pipeline Graph View     — stage-by-stage pipeline visualization (replaces Blue Ocean, deprecated since July 2026)", "Pipeline Graph View (Blue Ocean: deprecated)", "A Blue Ocean strategy creates uncontested market space"];
  for (const s of testBad) if (testingScan(s).length === 0) fails.push(`self-test: testing not caught: ${s}`);
  for (const s of testGood) if (testingScan(s).length) fails.push(`self-test: testing false alarm (${testingScan(s)[0].why}): ${s}`);
  const k6script = (opts) => "```javascript\nimport http from 'k6/http';\n" + opts + "\nexport default function () { http.get('http://localhost:3000/'); }\n```\n";
  const own = "Only load-test a system you own or have written permission to test.\n";
  const thr = "export const options = { thresholds: { http_req_failed: ['rate<0.01'] } };";
  const fileBad = [
    ["no permission note", k6script(thr), "permission"],
    ["script without thresholds", own + k6script("export const options = { vus: 5 };"), "thresholds"],
    ["500 VUs without the laptop caveat", own + "```bash\nk6 run --vus 500 --duration 10m load-test.js\n```\n", "laptop"],
    ["4h soak without the laptop caveat", own + k6script("export const options = { stages: [{ duration: '4h', target: 20 }], thresholds: { http_req_failed: ['rate<0.01'] } };"), "laptop"],
    ["node alpine piping to python3", "```groovy\nagent { docker { image 'node:24-alpine' } }\nsh 'cat x.json | python3 -c \"print(1)\"'\n```\n", "Python"],
  ];
  for (const [name, text, needle] of fileBad) if (!testingFileScan(text).some((p) => p.why.includes(needle))) fails.push(`self-test: testing file not caught: ${name}`);
  const fileGood = [
    ["full example", own + k6script("export const options = { stages: [{ duration: '3m', target: 500 }], thresholds: { http_req_failed: ['rate<0.01'] } };") + "500 VUs is not a laptop number.\n"],
    ["smoke only", own + "```bash\nk6 run --vus 5 --duration 30s load-test.js\n```\n"],
    ["no k6 at all", "```bash\nnpm test\n```\n"],
    ["multi-stage: a python image next to node alpine", "```dockerfile\nFROM python:3.12-slim\nCMD [\"python3\", \"app.py\"]\nFROM node:24-alpine AS builder\n```\n"],
    ["node alpine that installs python3", "```dockerfile\nFROM node:24-alpine\nRUN apk add --no-cache python3 make g++\n```\n"],
  ];
  for (const [name, text] of fileGood) if (testingFileScan(text).length) fails.push(`self-test: testing file false alarm (${testingFileScan(text)[0].why}): ${name}`);
  const secBad = ["| SIEM | Splunk, Azure Sentinel, Elastic SIEM |", "- Threat detection (AWS GuardDuty, Azure Defender, GCP SCC)", "  SigninLogs: Azure AD authentication", "  Microsoft: M365 Defender, Azure Activity",
    "Chronicle (Google):", "Elastic SIEM (on ELK Stack):", "| **Elastic Security Analyst** | Elastic |", "| **SC-200 Sentinel Analyst** | Microsoft |", "DMARC is defined in RFC 7489.",
    "TA0005  Defense Evasion", "T7 — Defense Evasion         ← Hiding from detection", "Defense Evasion     | Log Clearing (T1070.001) |", "Disable cloud logs (T1562.008)",
    "GDPR (72 hours), HIPAA (60 days), RBI DPDP Act (India)", "| DPDP Act | India | Evolving — Data Protection Board oversight |", "## NIST IR Framework — 4 Phases"];
  const secGood = ["| SIEM | Splunk, Microsoft Sentinel, Elastic Security |", "Microsoft Defender for Cloud (formerly Azure Defender)", "Microsoft Entra ID (formerly Azure AD)", "Microsoft Defender XDR",
    "Google Security Operations (Google SecOps), formerly Chronicle", "Elastic Security", "| **Elastic Certified SIEM Analyst** | Elastic Security |", "Microsoft Certified: Security Operations Analyst Associate (exam SC-200)",
    "RFC 9989 (May 2026) obsoletes RFC 7489", "RFC 7489 (2015, now obsolete)", "TA0005  Stealth (since v19 (current v20.2))", "the split of Defense Evasion in v19", "Older rules carry T1070.001, which ATT&CK has revoked and replaced.",
    "T1685.005 Clear Windows Event Logs (was T1070.001)", "Mapped under Defense Impairment; older content says Defense Evasion", "the DPDP Act 2023 (Data Protection Board)", "## NIST IR lifecycle — 4 phases (SP 800-61 Rev. 2)", "Active Directory"];
  for (const s of secBad) if (securityScan(s).length === 0) fails.push(`self-test: security not caught: ${s}`);
  for (const s of secGood) if (securityScan(s).length) fails.push(`self-test: security false alarm (${securityScan(s)[0].why}): ${s}`);
  const dataBad = ["airflow webserver --port 8080 &", "airflow users create --username admin --role Admin", "AIRFLOW_VERSION=2.9.0", "from airflow.operators.python import PythonOperator", "from airflow.sensors.filesystem import FileSensor", "from airflow.decorators import task", "from airflow.models import BaseOperator", "from airflow import DAG",
    "catchup left at an old default", '    schedule_interval="0 8 * * 1",', "(AWS Certified Data Analytics, Google's Professional Data Engineer)", "- **AWS SAA-C03 / DAS-C01**", "Azure Data Engineer Associate covers Spark", "  zookeeper:", "KRaft is default in Kafka 3.x.", "java -version   # needs Java 8, 11, or 17",
    "df['sales'].fillna(df['sales'].median(), inplace=True)", "df.fillna(method='ffill')", "df.applymap(func)", "pd.read_csv(f, infer_datetime_format=True)", "import fuzzymatch", "dbt Cloud is the managed offering", "- dbt Analytics Engineer",
    "-- 3. Reservations: buy flat-rate slots instead of on-demand", "  Flex Slots: short-term slot commitment", "Pay per query ($5/TB, first 1TB/month free)", "- **ExamTopics PL-300** — community practice questions", "| **PL-300: Power BI Data Analyst** | Microsoft | $165 |", "Pro  → Share with others ($10/user/month)", "(even a simple QuickSight view)", "click Download Python 3.11, run the installer"];
  const dataBadDbt = "        tests: [unique, not_null]";
  const dataGood = ["`airflow webserver` was replaced by `airflow api-server`", "airflow api-server --port 8080 &", "the Airflow 2 step `airflow users create` is no longer part of a default install", "AIRFLOW_VERSION=3.4.1", "from airflow.providers.standard.operators.python import PythonOperator", "from airflow.sdk import DAG, task, BaseOperator", '["`from airflow import DAG`", "`from airflow.sdk import DAG`"]',
    "catchup (the default before Airflow 3; Airflow 3's catchup_by_default is False)", "schedule_interval => INTERVAL '1 hour'", '# Airflow 3: `schedule=` (`schedule_interval=` is gone)', "the older DAS-C01 is no longer listed by AWS", "AWS Certified Data Engineer – Associate (DEA-C01)", "DP-203 (Azure Data Engineer Associate) retired on 31 March 2025", "  kafka:", "Kafka 4.x runs in KRaft mode only",
    "Spark 4.3.0 runs on Java 17, 21 or 25; older Spark 3.x ran on Java 8/11/17", "df['sales'] = df['sales'].fillna(df['sales'].median())", "df.ffill()   # pandas 3 removed fillna(method='ffill')", "df.map(func)", "pd.read_csv(f, parse_dates=True)", "import difflib", "dbt Cloud (the dbt platform) vs. dbt Core", "the dbt platform's own scheduler (formerly dbt Cloud)", "dbt Labs' certification exam",
    "capacity with BigQuery editions; older material calls this flat-rate or Flex Slots", "on-demand $6.25 per TiB, first 1 TiB per month free", "*Format*: 2 hours | $200 USD", "(TutorialsDojo, Whizlabs; skip exam-dump sites)", "| **PL-300: Power BI Data Analyst** | Microsoft | Check the official site |", "AWS Quick Sight — formerly Amazon QuickSight", "click the Download button for the latest Python 3 release", "brew install python@3.12"];
  for (const s of dataBad) if (dataScan(s).length === 0) fails.push(`self-test: data not caught: ${s}`);
  if (dataScan("*Format*: 50-60 MCQ | 2 hours | 70%+ | $200 USD", "public/content/cloud/bigquery/certification.md").length === 0) fails.push("self-test: data not caught: PDE format line");
  if (dataScan(dataBadDbt, "public/content/data/dbt/fundamentals.md").length === 0) fails.push("self-test: data not caught: dbt tests: key");
  if (dataScan(dataBadDbt, "public/content/devops/github-actions/fundamentals.md").length) fails.push("self-test: data false alarm: tests: key outside dbt files");
  if (dataScan("        data_tests: [unique, not_null]", "public/content/data/dbt/fundamentals.md").length) fails.push("self-test: data false alarm: data_tests:");
  for (const s of dataGood) if (dataScan(s).length) fails.push(`self-test: data false alarm (${dataScan(s)[0].why}): ${s}`);
  if (dataFileScan("| Synapse | Azure |", "public/content/data/cloud-data-warehouses/overview.md").length === 0) fails.push("self-test: data not caught: Synapse without Fabric");
  if (dataFileScan("| Synapse | Azure |\n| Microsoft Fabric | Azure |", "public/content/data/cloud-data-warehouses/overview.md").length) fails.push("self-test: data false alarm: Synapse with Fabric");
  if (dataFileScan("| Synapse | Azure |", "public/content/data/power-bi/overview.md").length) fails.push("self-test: data false alarm: Synapse outside cloud-data-warehouses");
  const cp = "public/content/cloud/gke/certification.md";
  const certBad = ["*Format*: 50-60 MCQ | 2 hours | 70%+ | $200 USD *(verify against the current official exam guide)*", "| **GATE CS** | IIT/IISc | Rs.1,800 | MCQ + NAT, 3 hrs |", "EXAM FORMAT: 57 MCQ, 60 min, 70% pass, $70.50, no hands-on", "Passing score: 700/1000", "| CKA | 66% | $445 |", "Fee: ₹1,500 per attempt", "Cost: USD 150", "| Passing Score | 70% |", "| **ICA** | Istio | 2 hours | 68% |", "| **AIF-C01** | AWS | 100 USD |", "1 theory quiz, 75% passing grade required on each"];
  if (certFactScan("```bash\necho $1 costs $5\n```", cp).length) fails.push("self-test: cert-fact false alarm in a bash fence");
  if (certFactScan("```\nCPC: $399, 70% to pass\n```", cp).length === 0) fails.push("self-test: cert-fact not caught in a plain cheat-sheet fence");
  const certGood = ["| Traffic Management | 35% | routing, retries |", "| Troubleshooting | 30% |", "- **Sonnet 5.6:** 50,000 × ($2 + $10) = **$180 a day** (worked example)", "*Format*: Check the exam format and fee on the official site.", "*Format*: 2 hours | $200 USD (Google Cloud certification page, read 2026-12-27).", "| **GATE CS** | IIT/IISc | Check the exam format and fee on the official site | MCQ + NAT, 3 hrs |", "Score 70% on the practice set before booking", "Spend 2 hours a day for 3 weeks"];
  for (const s of certBad) if (certFactScan(s, cp).length === 0) fails.push(`self-test: cert-fact not caught: ${s}`);
  for (const s of certGood) if (certFactScan(s, cp).length) fails.push(`self-test: cert-fact false alarm: ${s}`);
  if (certFactScan("Passing score: 700/1000", "public/content/cloud/gke/notes.md").length) fails.push("self-test: cert-fact false alarm outside certification pages");
  if (certFactScan("_Last verified: 3 Dec 2026 against official sources._\nPassing score: 700/1000", cp).length) fails.push("self-test: cert-fact false alarm on a Last-verified page");
  if (certFactScan("| Security+ | $425 |", "public/content/security/soc/certification.md").length) fails.push("self-test: cert-fact false alarm: security fee (check:cert-facts owns it)");
  if (certFactScan("| Security+ | 75% to pass |", "public/content/security/soc/certification.md").length === 0) fails.push("self-test: cert-fact not caught: security pass mark");
  const hBad = ["  Still uses 3-key-component method (history, exam, MDM)", "New patient needed all 3 key components (history, exam, MDM)", "  Time does not drive level in ED (MDM only — pre-2021 3-component method)".replace("pre-2021 ", ""), "More HCCs documented = higher risk score = more Medicare payment.", "Higher RAF = Higher payment to health plan", "The current version is FY 2026 (effective October 1, 2025).", "*Note: this course targets the FY2026 guideline cycle.*", "# ICD-10-CM — Complete Coding Guide (FY2026)", "PRODUCTIVITY: outpatient 60-100 charts/day", "| 99215 | Established | High complexity | 40-54 min |", "    99202/99212: 15-29 minutes", "| **Low** | 2 stable chronic | Limited | Low |", "A 'history of' code documents a resolved condition. That's exactly why it still feeds into comorbidity and risk-adjustment logic.", "How would you explain why 'history of' codes matter for reimbursement and risk adjustment?"];
  const hGood = ["Before 2021, a new patient needed all 3 key components (history, exam, MDM)", "  The 3-key-component method (history, exam, MDM) applies only to", "More codes do not mean more payment: a code with no HCC adds nothing.", "E11.A was added in FY 2026; it did not exist in earlier fiscal years.", "The current version is FY 2027 (October 1, 2026 – September 30, 2027).", "PRODUCTIVITY: targets vary by employer, setting and chart type", "'I've been averaging around 20 charts a day at my current accuracy level.'", "| 99215 | Established | High | 40 min |", "says \"the time range for CPT code 99215 is 40-54 minutes\"", "the 2021 descriptors gave ranges such as 40-54 min", "| **Moderate** | 2 stable chronic illnesses | Moderate | Moderate |", "Z85.3 and Z91.81 map to no HCC, so a history code adds nothing to risk adjustment."];
  hBad.push("PRODUCTIVITY: outpatient 60-100 charts/day\n\nNOTE: Approx. ranges as of Jan 2027; varies by city, company and experience.", "```\nPRODUCTIVITY: outpatient 60-100 charts/day\nNOTE: Approx. ranges, undated\n```");
  hGood.push("```\nPRODUCTIVITY: outpatient 60-100 charts/day | inpatient 15-25 records/day\nNOTE: Approx. ranges as of Jan 2027; varies by city, company and experience.\n```");
  for (const s of hBad) if (healthScan(s).length === 0) fails.push(`self-test: health not caught: ${s}`);
  for (const s of hGood) if (healthScan(s).length) fails.push(`self-test: health false alarm (${healthScan(s)[0].why}): ${s}`);
  const hfBad = ["PROLONGED SERVICES (99417): each additional 15 minutes", "HCC one\nHCC two\nHCCs three"];
  const hfGood = ["99417 for other payers; Medicare uses G2212", "HCC one\nHCC two\nHCCs three (V28)", "one HCC mention"];
  if (healthFileScan("HCC one\nHCC two\nHCCs three", false).length) fails.push("self-test: health file false alarm: HCC/V28 rule on a workbook .ts file");
  if (healthScan("From **2023**, hospital care also levels by MDM or time; any lesson that still teaches 3 key components is out of date").length) fails.push("self-test: health false alarm: from 2023");
  for (const s of hfBad) if (healthFileScan(s).length === 0) fails.push(`self-test: health file not caught: ${s}`);
  for (const s of hfGood) if (healthFileScan(s).length) fails.push(`self-test: health file false alarm: ${s}`);
  const kbBad = ["Kubenet: overlay, limited scale", "az aks create ... --network-plugin kubenet"];
  const kbGood = [`> ${KUBENET_NOTE} …\nKubenet: overlay`, "kubenet retires on 31 March 2028", "Azure CNI Overlay"];
  for (const s of kbBad) if (kubenetScan(s).length === 0) fails.push(`self-test: kubenet not caught: ${s}`);
  for (const s of kbGood) if (kubenetScan(s).length) fails.push(`self-test: kubenet false alarm: ${s}`);
  return { fails, n: dataBad.length + certBad.length + certGood.length + 6 + dataGood.length + 7 + secBad.length + secGood.length + aiBad.length + aiGood.length + lamBad.length + lamGood.length + cloudBad.length + cloudGood.length + kbBad.length + kbGood.length + hBad.length + hGood.length + hfBad.length + hfGood.length + 2 + bad.length + good.length + ingBad.length + ingGood.length + ptBad.length + ptGood.length + k8sBad.length + k8sGood.length + istioBad.length + istioGood.length + testBad.length + testGood.length + fileBad.length + fileGood.length + sreBad.length + sreGood.length + 1 + sreBlockBad.length + sreBlockGood.length + appBad.length + appGood.length };
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith(".md") ? [join(dir, d.name)] : []);
}

{
  const { fails, n } = selfTest();
  const files = DIRS.flatMap(walk);
  const problems = [...fails];
  const rel = (f) => relative(ROOT, f).replace(/\\/g, "/");
  for (const f of files) { const t = readFileSync(f, "utf8"); for (const p of [...scan(t), ...sreScan(t), ...sreFileScan(t)]) problems.push(`${rel(f)}:${p.line}: ${p.why}`); }
  const walkAll = (dir, ext) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walkAll(join(dir, d.name), ext) : ext.test(d.name) ? [join(dir, d.name)] : []);
  const ingressFiles = [...walkAll(join(ROOT, "public/content"), /\.md$/), ...walkAll(join(ROOT, "lib/data/labs"), /\.ts$/), ...walkAll(join(ROOT, "lib/data/prep"), /\.ts$/)];
  for (const f of ingressFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...ingressScan(text), ...promtailScan(text), ...k8sScan(text), ...istioScan(text)]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  // LESSON19b: example app images on :latest, on every lesson page.
  const appImageFiles = walkAll(join(ROOT, "public/content"), /\.md$/);
  for (const f of appImageFiles) for (const p of appImageScan(readFileSync(f, "utf8"))) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  const cloudFiles = [...walkAll(join(ROOT, "public/content/cloud"), /\.md$/), ...walkAll(join(ROOT, "lib/data/prep"), /\.ts$/)];
  for (const f of cloudFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...cloudScan(text), ...kubenetScan(text)]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  const lambdaFiles = [...walkAll(join(ROOT, "public/content"), /\.md$/), ...["lib/data/labs", "lib/data/prep", "lib/data/practice/sets", "lib/data/interview-bank"].flatMap((d) => walkAll(join(ROOT, d), /\.ts$/)), join(ROOT, "lib/data/blogPosts.ts")].filter((f) => existsSync(f));
  for (const f of lambdaFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...lambdaScan(text), ...aiScan(text), ...testingScan(text), ...(f.endsWith(".md") ? testingFileScan(text) : []), ...securityScan(text), ...dataScan(text, rel(f)), ...dataFileScan(text, rel(f))]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  const healthFiles = [...walkAll(join(ROOT, "public/content/healthcare"), /\.md$/).filter((f) => !/[\\/]mock-exams[\\/]/.test(f)), ...["lib/data/prep/home-health", "lib/data/prep/hcc-em", "lib/data/interview-bank"].flatMap((d) => walkAll(join(ROOT, d), /\.ts$/))];
  for (const f of healthFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...healthScan(text), ...healthFileScan(text, f.endsWith(".md"))]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  const certFiles = walkAll(join(ROOT, "public/content"), /^certification\.md$/);
  const baseline = JSON.parse(readFileSync(join(ROOT, "data/cert-facts-baseline.json"), "utf8"));
  const baseKey = new Set(baseline.map((e) => `${e.file}#${e.sha256}`));
  const seen = new Set();
  let certHits = 0;
  for (const f of certFiles) for (const p of certFactScan(readFileSync(f, "utf8"), rel(f))) {
    certHits++;
    const k = `${rel(f)}#${p.sha}`;
    seen.add(k);
    if (!baseKey.has(k)) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  for (const k of baseKey) if (!seen.has(k)) problems.push(`data/cert-facts-baseline.json: stale entry ${k} (the line was fixed or edited): delete it`);
  if (problems.length) {
    console.error(`check:lesson-facts — ${problems.length} problem(s):`);
    for (const p of problems) console.error("  " + p);
    process.exit(1);
  }
  console.log(`check:lesson-facts — ${files.length} DevOps lesson files (${TECHS.length} technologies), ${RULES.length} rules + ${SRE_RULES.length} SRE/observability rules and 3 block checks (LESSON19); the app-image :latest check on ${appImageFiles.length} lesson files (LESSON19b); ingress-nginx, Promtail and ${K8S_RULES.length} Kubernetes/OpenShift checks + the Istio API check on ${ingressFiles.length} lesson/lab/workbook files; ${CLOUD_RULES.length} cloud checks + the kubenet note on ${cloudFiles.length} cloud lesson/workbook files; ${LAMBDA_RULES.length} Lambda-timeout, ${AI_RULES.length} AI model/cert, ${TESTING_RULES.length} testing-tool (+4 k6/node-alpine block checks on lessons) and ${SECURITY_RULES.length} security-name/DMARC/ATT&CK and ${DATA_RULES.length + 1} data-lesson (LESSON11) checks on ${lambdaFiles.length} lesson/lab/workbook/mock/blog/interview files; ${HEALTH_RULES.length} healthcare E/M/HCC/FY checks + the 99417/G2212 and HCC/V28 file checks on ${healthFiles.length} healthcare lesson/workbook/interview files (LESSON15); unsourced pass marks/fees on ${certFiles.length} certification pages (${baseline.length ? `${baseline.length} baselined, open backlog` : "strict, no baseline"}); ${n} self-tests: OK`);
}
