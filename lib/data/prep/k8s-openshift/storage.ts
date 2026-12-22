// Kubernetes & OpenShift workbook: "Storage". Task code and outputs come from
// the run records (runs/kind/<id>.sh, runs/kind-records.json).
import type { PrepSection } from "../types";
import { S, checked, glossary, onceTask, qa } from "./sources";

export const storage: PrepSection = {
  slug: "storage",
  title: "Storage",
  intro: "Claims, classes and the volumes that do (and do not) outlive a pod. kind ships a local-path provisioner as its default StorageClass, so claims bind without a cloud disk.",
  countLabel: "4 tasks, 4 questions",
  items: [
    onceTask("v01", {
      level: "Intermediate", title: "Why is my new claim Pending? (WaitForFirstConsumer)", tags: ["pvc", "storageclass"],
      sources: [S.sc, S.localPath], reviewedAgainst: "the Kubernetes storage classes page",
      why: "With `volumeBindingMode: WaitForFirstConsumer`, a claim stays Pending until a pod uses it, so the volume is created where the pod lands. That Pending is normal, not a fault.",
      task: "Print the StorageClasses, create a claim, and check its phase before and after a pod uses it.",
    }),
    onceTask("v02", {
      level: "Basic", title: "PVC versus emptyDir after the pod is replaced", tags: ["pvc", "emptydir"],
      sources: [S.volumes, S.pv], reviewedAgainst: "the Kubernetes volumes page",
      why: "An emptyDir lives and dies with the pod. A PersistentVolumeClaim outlives it. Choosing the wrong one loses data on the first restart of a pod.",
      task: "Write one file to a PVC and one to an emptyDir. Delete the pod and read both from the replacement pod.",
    }),
    onceTask("v03", {
      level: "Intermediate", title: "volumeClaimTemplates: one claim per replica, kept on scale-down", tags: ["statefulset", "pvc"],
      sources: [S.sts], reviewedAgainst: "the Kubernetes StatefulSets page",
      why: "Each StatefulSet replica gets its own claim named `<template>-<set>-<ordinal>`. Scaling down keeps the claims by default, so data is still there when you scale back up.",
      mistake: ["Expecting scale-down to free the disks.", "The claims stay (the default `persistentVolumeClaimRetentionPolicy` is Retain). Delete them on purpose when the data is no longer needed."],
      task: "Run a 2-replica StatefulSet with a claim template. Scale to 1 and count the claims.",
    }),
    onceTask("v04", {
      level: "Basic", title: "Two containers share an emptyDir; one may only read", tags: ["emptydir", "sidecar"],
      sources: [S.volumes], reviewedAgainst: "the Kubernetes volumes page",
      why: "A shared emptyDir is how a sidecar reads what the app writes (logs, generated config). `readOnly: true` on the reader's mount keeps it honest.",
      task: "Run a writer and a read-only reader that share an in-memory emptyDir. Show the reader sees the file and cannot write.",
    }),
    qa("v05", {
      level: "Intermediate", title: "Reclaim policies: Delete, Retain, and the deprecated Recycle", tags: ["pv", "reclaim-policy"],
      sources: [S.pv],
      answer: "When a claim is deleted, its bound PersistentVolume follows the **reclaim policy**. **Delete** (the usual default for dynamic provisioning) removes the PV and the real disk. **Retain** keeps both; an admin cleans up or reuses the data by hand. **Recycle** (a basic `rm -rf` of the volume) is deprecated; use dynamic provisioning instead. For production databases, a StorageClass with `reclaimPolicy: Retain` prevents one `kubectl delete pvc` from destroying the data.",
      v: checked("Read against the Kubernetes persistent volumes page on 2026-12-22."),
    }),
    qa("v06", {
      level: "Advanced", title: "What happened to the in-tree cloud volume plugins?", tags: ["csi", "in-tree"],
      sources: [S.volTypes], volatile: true,
      answer: "Storage drivers used to be compiled into Kubernetes (\"in-tree\"). They moved to **CSI drivers** that each vendor ships separately, and the in-tree code was removed: `awsElasticBlockStore` and `azureDisk` in v1.27, `gcePersistentDisk` in v1.28, `azureFile` and `vsphereVolume` in v1.30, `cephfs` and `rbd` in v1.31, `portworxVolume` in v1.36 (`cinder` and `glusterfs` earlier, in v1.26). Old manifests with those keys must use a CSI StorageClass instead. Before removal, **CSI migration** sent existing in-tree volumes through the matching CSI driver, which therefore must be installed.",
      v: checked("Read against the Kubernetes volume types reference on 2026-12-22."),
    }),
    qa("v07", {
      level: "Advanced", title: "Volume snapshots: what do you need?", tags: ["snapshots", "csi"],
      sources: [S.snapshots],
      answer: "Three things that a plain cluster does not have: a **CSI driver** that supports snapshots, the snapshot **CRDs** (VolumeSnapshot, VolumeSnapshotContent, VolumeSnapshotClass), and the **snapshot controller**. Then a VolumeSnapshot of a PVC is one object, and a new PVC can name it as its `dataSource` to restore. A snapshot is not a backup until it lives somewhere other than the same storage system.",
      v: checked("Read against the Kubernetes volume snapshots page on 2026-12-22."),
    }),
    glossary("v08", {
      level: "Basic", title: "Storage words and access modes", tags: ["glossary", "access-modes"],
      sources: [S.pv, S.sc],
      terms: [
        { term: "PersistentVolume (PV)", meaning: "A piece of storage in the cluster, created by an admin or a provisioner." },
        { term: "PersistentVolumeClaim (PVC)", meaning: "A pod's request for storage; it binds to one PV." },
        { term: "StorageClass", meaning: "How to create volumes on demand: provisioner, parameters, reclaim policy, binding mode." },
        { term: "ReadWriteOnce (RWO)", meaning: "Mounted read-write by one **node** (several pods on that node can share it)." },
        { term: "ReadWriteOncePod (RWOP)", meaning: "Mounted read-write by one **pod** only. Stable since v1.29, CSI volumes only." },
        { term: "ReadOnlyMany / ReadWriteMany", meaning: "Read-only or read-write by many nodes (needs storage that supports it, such as NFS or CephFS)." },
        { term: "CSI driver", meaning: "The plug-in that talks to a storage system; vendors ship it outside Kubernetes." },
      ],
    }),
  ],
};
