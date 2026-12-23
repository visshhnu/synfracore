// Cloud workbook: "Storage and databases". Task code and outputs come from
// the run records (runs/localstack); RDS is reviewed, not executed.
import type { PrepSection } from "../types";
import { S, awsTask, checked, lsTask, qa } from "./sources";

export const storage: PrepSection = {
  slug: "storage",
  title: "Storage and databases",
  intro: "Object storage classes and tiers, versioning, lifecycle, encryption, public access, pre-signed URLs, a NoSQL conditional write, and the managed relational databases. The S3, KMS and DynamoDB tasks ran on LocalStack; RDS is not in its open-source image, so RDS is reviewed against the AWS docs.",
  countLabel: "7 tasks, 5 questions",
  items: [
    qa("s01", { level: "Intermediate", title: "S3 storage classes: what each is for, and the minimums", tags: ["s3", "storage-classes"], sources: [S.s3Classes],
      answer: "**Standard**: frequently accessed data, no minimum. **Intelligent-Tiering**: unknown or changing access; moves objects between tiers for a small per-object monitoring fee, no retrieval fees (objects under 128 KB are not monitored and stay in the frequent tier). **Standard-IA** and **One Zone-IA**: accessed about once a month, millisecond access, **30-day minimum** and a 128 KB minimum billable size, per-GB retrieval fees; One Zone-IA keeps data in one AZ only. **Glacier Instant Retrieval**: about once a quarter, millisecond access, **90 days**. **Glacier Flexible Retrieval**: about once a year, restore first (minutes to hours), **90 days**. **Glacier Deep Archive**: less than once a year, restore in hours, **180 days**. The trap: moving small or short-lived objects to an IA or Glacier class can cost **more**, because of the minimums.",
      v: checked("Read against the S3 storage classes page (its comparison table) on 2026-12-23.") }),
    qa("s02", { level: "Intermediate", title: "Azure Storage: redundancy and access tiers", tags: ["azure-storage", "redundancy", "tiers"], sources: [S.azRedund, S.azTiers],
      answer: "**Redundancy** (how many copies, where): **LRS** keeps three copies in one data centre; **ZRS** writes synchronously across three availability zones in the region; **GRS** adds an asynchronous copy in a paired secondary region; **GZRS** combines ZRS in the primary with geo-replication; the **RA-** variants (RA-GRS, RA-GZRS) also let you read the secondary during an outage. Microsoft recommends ZRS in the primary region for high availability. **Access tiers** (cost per GB versus cost per access) for blobs: **Hot**, **Cool** (store at least 30 days), **Cold** (at least 90 days), **Archive** (at least 180 days, offline: rehydrate before reading). Deleting or moving a blob early incurs an early-deletion charge, the same trap as S3's minimums.",
      v: checked("Read against Microsoft Learn's Azure Storage redundancy and blob access tiers pages on 2026-12-23.") }),
    lsTask("s03", {
      level: "Intermediate", title: "Versioning: delete, see the delete marker, undelete", tags: ["s3", "versioning"],
      sources: [S.s3Versioning], reviewedAgainst: "the S3 Versioning page",
      why: "With versioning on, a delete doesn't remove data: it adds a delete marker. That protects against accidents and ransomware-style overwrites, and it is also why a versioned bucket's cost keeps growing until a lifecycle rule expires old versions (s04).",
      task: "Enable versioning, upload two versions of report.csv, delete it, count the listed objects, versions and delete markers, then remove the marker and read the file.",
    }),
    lsTask("s04", {
      level: "Intermediate", title: "A lifecycle rule for logs", tags: ["s3", "lifecycle"],
      sources: [S.s3Lifecycle, S.s3Classes], reviewedAgainst: "the S3 lifecycle transitions page",
      task: "For objects under `app/`: move to Standard-IA after 30 days and to Glacier Flexible Retrieval after 90, expire after 365, expire old versions after 30 days, and abort incomplete multipart uploads after 7 days. Print the stored rule.",
      after: [{ md: "The JSON printed by the put call is the newer default `TransitionDefaultMinimumObjectSize: all_storage_classes_128K`: objects smaller than 128 KB are not transitioned by default, so tiny log files stay in Standard instead of paying minimum charges elsewhere. The multipart rule is easy to forget: abandoned upload parts are billed but invisible in a normal listing." }],
    }),
    lsTask("s05", {
      level: "Intermediate", title: "Default encryption with your own KMS key", tags: ["s3", "kms", "encryption"],
      sources: [S.s3Enc, S.bucketKey, S.kmsRot], reviewedAgainst: "the S3 default encryption FAQ",
      why: "Since 5 January 2023 every new object in S3 is encrypted at rest with S3-managed keys (SSE-S3) anyway. A customer-managed KMS key adds a key policy you control, an audit trail of every use in CloudTrail, and the ability to revoke access by disabling the key. S3 Bucket Keys reduce KMS request costs (AWS says by up to 99%).",
      task: "Create a KMS key with alias `alias/reports`, set it as the bucket's default encryption with a Bucket Key, upload an object, and print how the object was encrypted.",
    }),
    lsTask("s06", {
      level: "Basic", title: "Block Public Access on a bucket", tags: ["s3", "block-public-access"],
      sources: [S.s3Bpa, S.s3Ownership], reviewedAgainst: "the S3 Block Public Access page",
      why: "By default, new buckets, access points and objects don't allow public access, but a policy or ACL can still open them; Block Public Access overrides those. Knowing what each setting does matters when someone asks you to \"just make it public\".",
      task: "Turn on all four Block Public Access settings for a bucket and print them.",
      after: [{ md: "**BlockPublicAcls / IgnorePublicAcls** stop new public ACLs and ignore existing ones. **BlockPublicPolicy / RestrictPublicBuckets** reject a public bucket policy and limit access under an existing one to AWS principals and the bucket owner's account. Set them at the account level too. If a website must be public, put CloudFront in front with origin access control instead of opening the bucket. (LocalStack stores these settings; we did not rely on it to enforce them.)" }],
    }),
    lsTask("s07", {
      level: "Intermediate", title: "A pre-signed URL for one object", tags: ["s3", "presigned-url"],
      sources: [S.s3Presign], reviewedAgainst: "the S3 presigned URL page",
      why: "Pre-signed URLs let a browser download (or upload) one object directly, without AWS credentials and without making the bucket public.",
      mistake: ["Signing a URL with a role's temporary credentials and promising a 7-day link.", "A URL can't outlive the credentials that signed it. Up to 7 days only works when signed with an IAM user's long-term keys."],
      task: "Upload an invoice, create a URL valid for 300 seconds, show its expiry parameter, and download it with curl with no AWS credentials set.",
    }),
    lsTask("s08", {
      level: "Intermediate", title: "DynamoDB: no silent overwrite, no double update", tags: ["dynamodb", "conditional-write"],
      sources: [], reviewedAgainst: "the DynamoDB developer guide",
      why: "Retries happen (timeouts, at-least-once queues). A condition expression makes the write safe to retry: the second create fails instead of overwriting, and a status change only applies once.",
      task: "Create an `orders` table, put SO-1001 only if it does not exist (twice), then change its status from NEW to PAID only if it is still NEW.",
      after: [{ md: "The second put fails with `ConditionalCheckFailedException`: in application code you catch exactly that exception and treat it as \"already done\". The CLI's exit code 254 is how a script sees the same failure." }],
    }),
    qa("s09", { level: "Intermediate", title: "RDS Multi-AZ versus read replicas", tags: ["rds", "multi-az", "read-replica"], sources: [S.rdsMaz, S.rdsRr],
      answer: "**Multi-AZ** is for **availability**. A **Multi-AZ DB instance** deployment has one standby in another AZ that takes over on failure but **does not serve reads**. A **Multi-AZ DB cluster** has a writer and **two readable standbys**. **Read replicas** are for **read scaling** (and some DR): RDS copies changes to them **asynchronously**, so they can lag; you can promote one to a standalone database, which is a manual step and a new endpoint. Answer pattern: \"Multi-AZ so a failed AZ doesn't take the database down; read replicas if reports are slowing the primary; a cross-Region replica if we need a DR copy.\"",
      v: checked("Read against the RDS Multi-AZ deployments and read replicas pages on 2026-12-23.") }),
    qa("s10", { level: "Intermediate", title: "RDS backups, snapshots and point-in-time restore", tags: ["rds", "backup", "pitr"], sources: [S.rdsBackup],
      answer: "**Automated backups** take a storage snapshot of the whole instance and keep transaction logs, so you can restore to **any point in time within the retention period** you set. **Manual snapshots** stay until you delete them (use them before risky changes and for long-term copies). A restore always creates a **new** DB instance with a new endpoint: plan how the app switches over. Automated backups don't run when the instance isn't in the available state (for example `storage_full`). Retention limits and the copy-to-another-Region options are on the same page; check them for your engine before you promise an RPO.",
      v: checked("Read against the RDS automated backups page on 2026-12-23 (the retention range itself was not in the fetched text and is not quoted here).") }),
    qa("s11", { level: "Intermediate", title: "Azure SQL Database, Managed Instance or SQL Server on a VM?", tags: ["azure-sql"], sources: [S.azSql, S.azSqlServerless],
      answer: "**Azure SQL Database**: fully managed database (PaaS); best for new apps; has a **serverless** compute tier that autoscales and can **auto-pause** after a configurable idle delay (cheap for dev and spiky use, but the first query after a pause waits for resume). **Azure SQL Managed Instance**: near-complete SQL Server compatibility (SQL Agent, cross-database queries) as PaaS; the usual lift-and-shift target. **SQL Server on Azure VMs**: you manage the OS and SQL Server; for features or versions the PaaS options don't support. AWS comparison: RDS for SQL Server ≈ Managed Instance; SQL Server on EC2 ≈ on a VM.",
      v: checked("Read against Microsoft Learn's Azure SQL IaaS vs PaaS overview and the serverless tier page on 2026-12-23.") }),
    awsTask("s12", {
      level: "Intermediate", title: "Create a production-shaped PostgreSQL instance", tags: ["rds", "postgresql"],
      sources: [S.rdsCli, S.rdsMaz, S.rdsExt], volatile: true,
      page: "AWS CLI reference rds create-db-instance",
      why: "Every flag here is a production default people forget: Multi-AZ, encryption, a Secrets Manager-managed master password (no password in your shell history), private only, backups, and deletion protection.",
      task: "Create a Multi-AZ, encrypted PostgreSQL instance in private subnets, with the master password managed in Secrets Manager, 7-day backups and deletion protection.",
      code: `aws rds create-db-instance --db-instance-identifier orders-prod \\
  --engine postgres --engine-version 17 \\
  --db-instance-class db.m7g.large --allocated-storage 100 --storage-type gp3 \\
  --master-username orders_admin --manage-master-user-password \\
  --multi-az --storage-encrypted --no-publicly-accessible \\
  --db-subnet-group-name orders-private --vpc-security-group-ids "<sg-id>" \\
  --backup-retention-period 7 --deletion-protection
aws rds wait db-instance-available --db-instance-identifier orders-prod
aws rds describe-db-instances --db-instance-identifier orders-prod \\
  --query 'DBInstances[0].[MultiAZ,StorageEncrypted,PubliclyAccessible,MasterUserSecret.SecretStatus]' --output text`,
      expected: "`True True False active` once the instance is available. Check the supported versions for your Region with `aws rds describe-db-engine-versions --engine postgres` before you pick one; PostgreSQL 14–18 were on standard support when this was checked, and older majors only run on paid Extended Support.",
    }),
  ],
};
