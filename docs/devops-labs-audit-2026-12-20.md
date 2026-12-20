# DevOps labs audit (2026-12-20, Phase 9) and fixes (LAB1)

**Status: all items in A and B are fixed (LAB1, 2026-12-20).** The tables in
A, B and C below are the original report, kept as history. Guard:
`test:labs`.

## LAB1 result

The "needs verification" items were settled by running the labs and by the
official pages linked under each lab. 20 of the 23 labs now carry a run record.
Not run: ansible-lab-1, prom-lab-1, net-lab-1 (unchanged in LAB1).

Corrections to the report:

- elk-lab-1, port 5044: true. Instead of publishing the port, Filebeat now
  joins the Compose network, which also works on Docker Desktop.
- tf-lab-2: `use_lockfile` replaces `dynamodb_table`. Tested against a local
  S3 mock (moto), not AWS.
- Kubernetes sample output shows v1.37.0, the version that was run. 1.38.0
  came out on 2026-12-16; 1.37 is still supported.

More defects, found only by running the labs, also fixed:

| Lab | Defect |
|---|---|
| argocd-lab-1 | The install needs `--server-side`. A rollback also needs two deployments in the history; the lab made one |
| nginx-lab-1 | The rate-limit test sent too few requests to ever show 429. The test paths returned 404. Without `zone`, every request went to app1 |
| docker-lab-3 | `nginx.conf` was mounted but never created. "Zero-downtime update" was not true for Compose |
| elk-lab-1 | Logstash 8+ uses new field names, so the 5xx query found nothing. No log file to ship on a fresh computer |
| grafana-lab-1 | The alert used a data source uid and a folder that did not exist. The dashboard import sent no dashboard |
| jenkins-lab-1 | The whole pipeline ran in the Node image, which has no docker command. `cleanWs` needs a plugin that was never installed |
| helm-lab-1 | Said `helm upgrade --set` keeps earlier values. It does not without `--reuse-values` |
| helm-lab-2 | The dependency was never downloaded. The template dropped the port name the Service uses |
| git-lab-1 | `--amend` renamed the wrong commit, and one step added a file that did not exist |
| tf-lab-1 | Said the file is updated; Terraform replaces it |
| all labs | 36 lines lost their `\` line break, so long commands showed on one line |

---

# Original report

Scope: the 23 labs in `lib/data/labs/devops.ts`, read line by line. Nothing in
the labs was changed. Every lab now carries the label "Simulated output — run
it yourself to see real results" (component change, all academies). There are
no OpenShift labs in `lib/data/labs/`, so there was nothing to label there.

"Checked" = read in an official page or run on 2026-12-20. "(needs
verification)" = my reading of the code, not confirmed by a run or a page.

## A. A step fails or teaches something wrong (fix first)

| Lab | Step | Problem | Evidence |
|---|---|---|---|
| tf-lab-2 Modules and Remote State | tf2-1 | `variable "port" { type = number; default = 8080 }` is not valid HCL. `terraform init` stops with "The ";" character is not valid". | Run on Terraform v1.17.3 |
| elk-lab-1 Ship Logs to ELK | e1-3 | The Filebeat `log` input is deprecated since 7.16 and disabled in 9.0; use `filestream`. | Checked: Elastic Filebeat docs |
| elk-lab-1 | e1-1, e1-3 | Filebeat sends to `localhost:5044`, but the Compose file never publishes port 5044 from Logstash. | By reading (needs verification) |
| jenkins-lab-1 CI Pipeline | j1-1 | The text says the official image "includes all tools" and that mounting the Docker socket is "Docker-in-Docker". The image has no Docker CLI, so `docker.build()` in j1-2 cannot work. Sharing the host's socket is not Docker-in-Docker; it gives the container control of the host's Docker. | `command -v docker` in `jenkins/jenkins:lts-jdk21`: not found |
| jenkins-lab-1 | j1-3 | Says secrets "never appear in logs (Jenkins masks them)". The Jenkins docs say masking only reduces the risk of accidental exposure. | Checked: Jenkins, Using a Jenkinsfile |
| argocd-lab-1 GitOps | a1-3, a1-4 | The app is created with automated sync, then `argocd app rollback` is used. The docs say a rollback cannot be performed with automated sync enabled. The text also says a rollback moves Git back; it does not change Git. | Checked: Argo CD, Automated Sync |
| grafana-lab-1 Dashboard | g1-4 | The JSON contains `mode="idle"` with unescaped quotes inside a string, so the request body is not valid JSON. | By reading (needs verification) |
| nginx-lab-1 Reverse Proxy | n1-4 | The step tests `https://localhost`, but the config has no `listen 443 ssl` block, the `ssl/` folder is never created, and the certificate is not mounted. | By reading (needs verification) |
| k8s-lab-3 Rolling Updates | k3-2 | Says the default is `maxUnavailable=1, maxSurge=1`. The default is 25% and 25%. | Checked: Kubernetes, Deployments |
| git-lab-1 Git Fundamentals | g1-3 | Says the merge "creates a merge commit". `main` has no new commits there, so Git does a fast-forward and no merge commit appears. | Same situation as workbook task g01 (run on every build) |

## B. Outdated, still works or works with a warning

| Lab | Step | Problem | Evidence |
|---|---|---|---|
| docker-lab-3, grafana-lab-1, elk-lab-1 | Compose files | `version: '3.8'` is obsolete and prints a warning. | Checked: Compose file reference |
| docker-lab-3 | tools | Lists `docker-compose`; the steps use `docker compose`. | By reading |
| docker-lab-2, jenkins-lab-1 | Dockerfile, agent | Node 20 reached end of life on 2026-04-30. Use 24 or 26. | Checked: Node.js release schedule |
| docker-lab-1 | d1-1 | Sample output shows Docker 24.x; the current Engine is 29.x. | Checked: Docker release notes |
| docker-lab-1 | d1-2 | "~5MB vs ~140MB for full nginx": 5 MB is about plain Alpine, not `nginx:alpine`. | `nginx:1.29-alpine` shows 93.5 MB on disk, 26.9 MB content (Docker 29.2.1) |
| k8s-lab-1 | k1-1 | Sample output shows Kubernetes v1.28.0. Supported today: 1.38, 1.37, 1.36. | Checked: Kubernetes releases |
| tf-lab-2 | tf2-3 | `dynamodb_table` locking is deprecated; use `use_lockfile = true`. | Checked: Terraform S3 backend |
| tf-lab-1 | tf1-1 | `timestamp()` in the content makes every plan show a change. This hides the idea that a second apply changes nothing. | By reading (needs verification) |
| helm-lab-1 | h1-1 | Adds the old `stable` repository, a read-only archive since 2020. | Checked: Helm blog, chart repo deprecation |
| helm-lab-1, helm-lab-2 | Bitnami charts | The free Bitnami image catalogue changed in August 2025 (most images moved to `bitnamilegacy`). The chart may fail to pull its images. | Checked: bitnami/containers issue 83267; the install itself (needs verification) |
| helm-lab-2 | h2-4 | Says `--dry-run` contacts the API server. In Helm 4 you choose `--dry-run=client` or `--dry-run=server`. | Checked: Helm install reference |
| elk-lab-1 | e1-1 | Version 8.11; check the current Elastic release. | (needs verification) |
| elk-lab-1 | e1-4 | Kibana "index patterns" are now called data views. | Checked: Elastic docs |

## C. No problem found

k8s-lab-2, linux-lab-1, linux-lab-2, ansible-lab-1, py-lab-1, sh-lab-1,
prom-lab-1, net-lab-1. Read line by line against the same standards, not run.
Two small notes: sh-lab-1 step 2 calls `die`, which is defined only in step 1;
linux-lab-1 describes `chmod +s` as the SUID bit, but without `u` it sets SUID
and SGID.

## Suggested order

Group A is about one batch of text changes in one file. Group B can follow in
the same batch. Both need the four-source comparison from CLAUDE.md §4 first.
