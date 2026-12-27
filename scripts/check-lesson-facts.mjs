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
// Sources (checked 2026-12-22) are in docs/OPERATIONAL-GUIDE.md, guard 59.
// To change a rule, update the version or source there too.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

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
  { re: /vllm\.entrypoints\.openai\.api_server/, unless: /legacy|older form/i, why: "vLLM's docs start the OpenAI-compatible server with \"vllm serve <model>\"" },
];
/** AI_RULES hits, line by line. */
function aiScan(text) {
  const out = [];
  text.split(/\r?\n/).forEach((l, i) => { for (const r of AI_RULES) if (r.re.test(l) && !r.unless.test(l)) out.push({ line: i + 1, why: r.why }); });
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
    "python -m vllm.entrypoints.openai.api_server --model m", "    return response.content[0].text", "print(msg.content[0]['text'])"];
  const aiGood = ["  gpt-4o, gpt-4o-mini — shut down Jan 14, 2027 (gpt-6-luna)", 'model="gpt-6-luna",  # replaces gpt-4o-mini, which shuts down Jan 14, 2027', "o1 = 0o123     # = 83", "model=OPENAI_MODEL", 'model="gpt-6.3-astra"', 'model="claude-sonnet-5-6"', 'model="claude-haiku-4-5"', "claude-sonnet-4-6",
    "AWS Certified Machine Learning – Specialty (MLS-C01) is retired", "AI-901 (replaced AI-900 on June 30, 2026)", "The TensorFlow Developer Certificate exam is closed", "vllm serve meta-llama/Meta-Llama-3-8B-Instruct", "o3 is a letter-digit pair in prose", "GPT-4 tokenizer", '    return "".join(b.text for b in response.content if b.type == "text")', "read text blocks by type instead of content[0], and leave max_tokens room"];
  for (const s of aiBad) if (aiScan(s).length === 0) fails.push(`self-test: ai not caught: ${s}`);
  for (const s of aiGood) if (aiScan(s).length) fails.push(`self-test: ai false alarm (${aiScan(s)[0].why}): ${s}`);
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
  const kbBad = ["Kubenet: overlay, limited scale", "az aks create ... --network-plugin kubenet"];
  const kbGood = [`> ${KUBENET_NOTE} …\nKubenet: overlay`, "kubenet retires on 31 March 2028", "Azure CNI Overlay"];
  for (const s of kbBad) if (kubenetScan(s).length === 0) fails.push(`self-test: kubenet not caught: ${s}`);
  for (const s of kbGood) if (kubenetScan(s).length) fails.push(`self-test: kubenet false alarm: ${s}`);
  return { fails, n: secBad.length + secGood.length + aiBad.length + aiGood.length + lamBad.length + lamGood.length + cloudBad.length + cloudGood.length + kbBad.length + kbGood.length + bad.length + good.length + ingBad.length + ingGood.length + ptBad.length + ptGood.length + k8sBad.length + k8sGood.length + istioBad.length + istioGood.length };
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
  for (const f of files) for (const p of scan(readFileSync(f, "utf8"))) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  const walkAll = (dir, ext) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walkAll(join(dir, d.name), ext) : ext.test(d.name) ? [join(dir, d.name)] : []);
  const ingressFiles = [...walkAll(join(ROOT, "public/content"), /\.md$/), ...walkAll(join(ROOT, "lib/data/labs"), /\.ts$/), ...walkAll(join(ROOT, "lib/data/prep"), /\.ts$/)];
  for (const f of ingressFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...ingressScan(text), ...promtailScan(text), ...k8sScan(text), ...istioScan(text)]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  const cloudFiles = [...walkAll(join(ROOT, "public/content/cloud"), /\.md$/), ...walkAll(join(ROOT, "lib/data/prep"), /\.ts$/)];
  for (const f of cloudFiles) {
    const text = readFileSync(f, "utf8");
    for (const p of [...cloudScan(text), ...kubenetScan(text)]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  }
  const lambdaFiles = [...walkAll(join(ROOT, "public/content"), /\.md$/), ...["lib/data/labs", "lib/data/prep", "lib/data/practice/sets", "lib/data/interview-bank"].flatMap((d) => walkAll(join(ROOT, d), /\.ts$/)), join(ROOT, "lib/data/blogPosts.ts")].filter((f) => existsSync(f));
  for (const f of lambdaFiles) for (const p of [...lambdaScan(readFileSync(f, "utf8")), ...aiScan(readFileSync(f, "utf8")), ...securityScan(readFileSync(f, "utf8"))]) problems.push(`${rel(f)}:${p.line}: ${p.why}`);
  if (problems.length) {
    console.error(`check:lesson-facts — ${problems.length} problem(s):`);
    for (const p of problems) console.error("  " + p);
    process.exit(1);
  }
  console.log(`check:lesson-facts — ${files.length} DevOps lesson files (${TECHS.length} technologies), ${RULES.length} rules; ingress-nginx, Promtail and ${K8S_RULES.length} Kubernetes/OpenShift checks + the Istio API check on ${ingressFiles.length} lesson/lab/workbook files; ${CLOUD_RULES.length} cloud checks + the kubenet note on ${cloudFiles.length} cloud lesson/workbook files; ${LAMBDA_RULES.length} Lambda-timeout, ${AI_RULES.length} AI model/cert and ${SECURITY_RULES.length} security-name/DMARC/ATT&CK checks on ${lambdaFiles.length} lesson/lab/workbook/mock/blog/interview files; ${n} self-tests: OK`);
}
