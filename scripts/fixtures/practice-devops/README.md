# PRAC1 C3 — DevOps practice-set fixtures

Evidence for the questions added in PRAC1 C3 (2026-12-31) to
`docker-dca-practice`, `rhcsa-ex200-practice`, `prometheus-pca-practice` and
`argo-capa-practice`. Each question's `v` note in the question source names
the fixture (and step) that checked it, or says "reviewed" when it could not
be run. These scripts are **not** wired into `predeploy`; they need the
external tools below, run by hand in a Linux/WSL shell.

## Tools (downloaded 2026-12-31 into `~/c3tools/bin`, SHA-256 checked against each project's published checksum file)

| Tool | Version |
|---|---|
| prometheus, promtool | 3.17.0 |
| alertmanager, amtool | 0.35.1 |
| argo (Argo Workflows CLI) | 4.1.8 |
| kubectl-argo-rollouts | 1.11.0 |
| argocd | 3.6.7 |
| kubeconform (+ CRDs-catalog schemas) | 0.8.0 |
| docker CLI (static) | 29.10.2 |
| docker compose plugin | v5.8.1 |

No Docker engine, Podman or sudo was available, so Docker runtime behaviour
is "reviewed" from the Docker docs (docker/docs @ 5103ce13, 2026-12-23); only
CLI `--help` output and `docker compose config` were run.

## Folders

- `prometheus/` — `promtool check config|rules`, `promtool test rules tests.yml`
  (34 assertions), `promtool check metrics` (`good.prom` / `bad.prom`),
  `amtool config routes test` against `alertmanager.yml`. Run `run.sh`,
  `run2.sh`, `am.sh` from inside the folder.
- `argo/` — `argo lint` (DAG, outputs, WorkflowTemplate, CronWorkflow; the
  old `schedule` field and a bad dependency must fail), `kubectl-argo-rollouts
  lint` (canary, blue-green), `argocd admin settings rbac can` with `rbac.csv`,
  kubeconform for Application / ApplicationSet / AppProject / Sensor.
- `docker/` — `docker compose config` on `stack.yaml` (warns that
  `deploy.placement` / `deploy.update_config` need Swarm), kubeconform on
  `k8s.yaml` (6/6 valid) and `k8s-badport.yaml` (schema passes; the
  NodePort range rule is the API server's, so that answer is reviewed).
  `db_password.txt` is a dummy value, not a secret.
- `rhcsa/` — docs.redhat.com refused automated fetches (HTTP 403) on
  2026-12-31 and was not worked around. `setup.sh` downloads the AlmaLinux 10
  (RHEL 10-compatible) container rootfs from AlmaLinux/container-images
  commit 319b1c76 (`almalinux-10-default-amd64.tar.xz`, SHA-256
  `b76846f5516cf8b711db6bae3a247245a82e1ea09fcf2f9b10f99b1f3a449b02`,
  AlmaLinux 10.3) and installs the sysadmin packages inside an unprivileged
  user namespace (`unshare -r` + `chroot`). `t1run.sh` … `t6run.sh` copy
  `t1.sh` … `t6.sh` into the rootfs and run them: shell redirection, grep,
  links, tar/gzip/bzip2, chmod/umask, script arguments and tests; useradd /
  usermod / chage / gpasswd / visudo; offline `systemctl set-default|enable|
  mask`; `systemd-analyze calendar`; `crontab -T`; parted / mkfs.xfs /
  mkfs.ext4 / mkfs.vfat / mkswap / blkid on disk-image files; `nmcli
  --offline`; `firewall-offline-cmd`; `semanage port|fcontext|boolean` +
  `matchpathcon`; a local dnf repo built with createrepo_c. `t4run.sh` also
  runs the directory-execute-bit check as a normal user. Anything that needs
  a booted system (LVM on real disks, SELinux relabel, GRUB, NFS/autofs
  mounts, renice below 0) is "reviewed" from the packages' man pages.
