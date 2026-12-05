export type Technology = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  // Optional, absent = "full" (default). "full" covers both genuinely
  // complete technologies AND ones that are simply incomplete/not yet
  // reviewed — this field is a rendering gate, not an audit-status tracker,
  // so it deliberately does NOT distinguish those two cases. Only set to
  // "guide" when a technology has been confirmed (not assumed) to be a
  // narrow-scope overview/PYQ/strategy page rather than a full curriculum
  // track — see lib/data/navigation.ts's GUIDE_EXCLUDED_SECTIONS for what
  // that suppresses. Confirmed guide-shaped examples during the 2026-07-29
  // audit: exams/gate, exams/ssc-exam, exams/banking-exam, exams/jee-advanced
  // (all named "... Overview & PYQ" / "... Guide & PYQ" / "... Exam Prep &
  // PYQ" and registered with only overview/fundamentals/pyq content — no
  // full curriculum was ever intended). Do NOT set this on a technology just
  // because it's missing roadmap/projects/certification — most of the ~60
  // technologies missing those three are either templated/unfinished
  // content (a real gap, not a scope decision) or, like
  // law/constitutional-law, genuinely-written but not confirmed narrow in
  // scope either — those stay unset ("full") until a human decides,
  // tracked in the classification-pass backlog, not in this field.
  contentScope?: "full" | "guide";
};

export type Domain = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  technologies: Technology[];
};

export type Academy = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  description: string;
  domains: Domain[];
  technologies?: Technology[]; // flat list for backwards compat
};

// ─────────────────────────────────────────────────────────
// ACADEMY 1: DevOps & Platform Engineering
// ─────────────────────────────────────────────────────────
const devopsAcademy: Academy = {
  slug: "devops",
  title: "DevOps & Platform Engineering",
  subtitle: "Infrastructure · CI/CD · Containers · IaC",
  icon: "⚙️",
  color: "#3B82F6",
  description: "Master modern infrastructure from Linux fundamentals to Kubernetes at scale. CI/CD pipelines, IaC, GitOps, monitoring — everything a platform engineer needs.",
  domains: [
    {
      slug: "os-linux",
      name: "OS & Linux",
      icon: "🐧",
      description: "Operating system fundamentals for DevOps engineers",
      color: "#F59E0B",
      technologies: [
        { slug: "linux", name: "Linux", icon: "🐧", description: "Master Linux — the foundation of every server, container, and cloud instance", level: "Beginner", tags: ["OS", "Shell", "Admin"] },
        { slug: "networking", name: "Networking", icon: "🌐", description: "TCP/IP, DNS, VPNs, firewalls, and cloud networking fundamentals", level: "Beginner", tags: ["TCP/IP", "DNS", "Security"] },
        { slug: "shell-scripting", name: "Shell Scripting", icon: "💻", description: "Automate everything with Bash — the universal automation language of DevOps", level: "Intermediate", tags: ["Bash", "Automation"] },
      ],
    },
    {
      slug: "containers",
      name: "Containers & Orchestration",
      icon: "🐳",
      description: "Docker, Kubernetes, and the container ecosystem",
      color: "#06B6D4",
      technologies: [
        { slug: "docker", name: "Docker", icon: "🐳", description: "Containerisation, Docker Compose, multi-stage builds, and best practices", level: "Intermediate", tags: ["Containers", "OCI", "Images"] },
        { slug: "kubernetes", name: "Kubernetes", icon: "☸️", description: "Container orchestration — Pods, Deployments, Services, networking, and production ops", level: "Advanced", tags: ["Orchestration", "CNCF", "K8s"] },
        { slug: "helm", name: "Helm", icon: "⛵", description: "Kubernetes package manager — chart development, templates, and values management", level: "Advanced", tags: ["K8s", "Charts", "Packaging"] },
        { slug: "istio", name: "Service Mesh — Istio", icon: "🕸️", description: "Service mesh — traffic management, mTLS, observability, and canary rollouts with Istio", level: "Advanced", tags: ["Istio", "Service Mesh", "K8s"] },
        // Registered 2026-08-07 — content already existed on disk (overview/fundamentals/interview/cheatsheets,
        // dated 2026-06-26) but was never wired into this registry; see docs/audit/07-roadmap-final.md's
        // "11-guide DevOps expansion" correction.
        { slug: "ebpf", name: "eBPF & Cilium", icon: "🐝", description: "Linux kernel programmability — next-gen networking, observability, and security with Cilium", level: "Advanced", tags: ["eBPF", "Cilium", "Kernel"] },
        { slug: "harbor", name: "Harbor / Nexus / Artifactory", icon: "📦", description: "Artifact and container registries — store, scan, sign, and replicate images and packages", level: "Intermediate", tags: ["Registry", "Containers", "Security"] },
        { slug: "keda", name: "KEDA", icon: "📈", description: "Event-driven autoscaling for Kubernetes — scale on Kafka lag, queue depth, cron, and custom metrics", level: "Intermediate", tags: ["Autoscaling", "Kubernetes", "Events"] },
      ],
    },
    {
      slug: "cicd",
      name: "CI/CD & GitOps",
      icon: "🔄",
      description: "Automated pipelines and GitOps delivery",
      color: "#8B5CF6",
      technologies: [
        { slug: "cicd", name: "CI/CD Pipelines", icon: "🔄", description: "CI/CD fundamentals — pipeline stages, build/test/deploy automation, tool comparison (Jenkins, GitHub Actions, GitLab CI)", level: "Beginner", tags: ["CI/CD", "Pipelines", "Automation"] },
        { slug: "git", name: "Git & GitHub", icon: "🔀", description: "Version control, branching strategies, PRs, and collaborative workflows", level: "Beginner", tags: ["VCS", "Branching", "Collaboration"] },
        { slug: "jenkins", name: "Jenkins", icon: "🤖", description: "CI/CD pipelines, declarative Jenkinsfiles, shared libraries, and Kubernetes agents", level: "Intermediate", tags: ["CI/CD", "Pipelines", "Automation"] },
        { slug: "argocd", name: "ArgoCD", icon: "🔄", description: "GitOps continuous delivery — App of Apps, sync waves, multi-cluster management", level: "Advanced", tags: ["GitOps", "CD", "Kubernetes"] },
        // Registered 2026-08-26 — content existed on disk and in the content
        // registry (lib/content/index.ts) but was never wired into this
        // navigation file, same pattern as the earlier law/law orphan.
        { slug: "argo-rollouts", name: "Argo Rollouts", icon: "🐦", description: "Progressive delivery — canary and blue-green rollouts with automated, metric-driven analysis and rollback", level: "Advanced", tags: ["Progressive Delivery", "Canary", "GitOps", "Kubernetes"] },
        // Registered 2026-08-07 — see ebpf/harbor/keda note above; same provenance.
        { slug: "gitlab-ci", name: "GitLab CI/CD", icon: "🦊", description: "All-in-one DevSecOps platform — SCM + CI/CD + Registry + Security scanning", level: "Intermediate", tags: ["CI/CD", "GitLab", "DevSecOps"] },
        { slug: "fluxcd", name: "FluxCD", icon: "🔁", description: "Pure GitOps — no UI, CRD-driven, multi-tenancy", level: "Advanced", tags: ["GitOps", "CRD", "Kubernetes"] },
        { slug: "tekton", name: "Tekton", icon: "⛓️", description: "Cloud-native CI/CD on Kubernetes — Tasks, Pipelines, Triggers", level: "Advanced", tags: ["CI/CD", "Kubernetes", "Cloud-native"] },
        { slug: "github-actions", name: "GitHub Actions", icon: "🐙", description: "Cloud-native CI/CD — YAML workflows, reusable actions, matrix builds", level: "Intermediate", tags: ["CI/CD", "YAML", "GitHub"] },
      ],
    },
    {
      slug: "iac",
      name: "Infrastructure as Code",
      icon: "🏗️",
      description: "Provision and manage infrastructure with code",
      color: "#7C3AED",
      technologies: [
        { slug: "terraform", name: "Terraform", icon: "🏗️", description: "HashiCorp Terraform — modules, state, workspaces, and production patterns", level: "Intermediate", tags: ["IaC", "HashiCorp", "Provisioning"] },
        { slug: "ansible", name: "Ansible", icon: "🎭", description: "Agentless configuration management — playbooks, roles, vault, and rolling updates", level: "Intermediate", tags: ["Config Mgmt", "Automation", "Agentless"] },
      ],
    },
    {
      slug: "monitoring",
      name: "Monitoring & Observability",
      icon: "📊",
      description: "Metrics, logs, traces, and alerting",
      color: "#EC4899",
      technologies: [
        { slug: "prometheus", name: "Prometheus", icon: "🔥", description: "Metrics collection, PromQL, alerting rules, and recording rules", level: "Intermediate", tags: ["Metrics", "CNCF", "PromQL"] },
        { slug: "grafana", name: "Grafana", icon: "📊", description: "Dashboards, visualization, alerts, and unified observability", level: "Intermediate", tags: ["Dashboards", "Visualization", "Alerts"] },
        // GAP-1 (new 2026-11-30): closes the interview-bank sre-engineer
        // role's gap — the bank linked an "slo-error-budgets" lesson before
        // this technology or its content existed.
        { slug: "slo-error-budgets", name: "SLOs & Error Budgets", icon: "🎯", description: "Service level objectives, error budgets, and multi-window burn-rate alerting — the math behind reliability targets", level: "Advanced", tags: ["SLO", "SRE", "Error Budget"] },
        // GAP-1 (new 2026-11-30): closes the interview-bank sre-engineer
        // role's gap — the bank linked an "opentelemetry" lesson before
        // this technology or its content existed.
        { slug: "opentelemetry", name: "OpenTelemetry", icon: "📡", description: "Vendor-neutral traces, metrics, and logs — the OTel SDK, Collector, and semantic conventions", level: "Advanced", tags: ["OpenTelemetry", "Observability", "CNCF"] },
        { slug: "elk-stack", name: "ELK Stack", icon: "🔍", description: "Elasticsearch, Logstash, Kibana — centralized log management and analytics", level: "Advanced", tags: ["Logging", "Search", "Kibana"] },
        { slug: "ha-dr", name: "HA & Disaster Recovery", icon: "🛟", description: "High availability and disaster recovery — RTO/RPO, multi-AZ/region failover, backup strategy", level: "Advanced", tags: ["HA", "DR", "Resilience"] },
        { slug: "incident", name: "Incident Management", icon: "🚨", description: "Incident response process — severity levels, on-call, postmortems, communication during outages", level: "Intermediate", tags: ["Incident", "On-Call", "SRE"] },
        { slug: "chaos-engineering", name: "Chaos Engineering", icon: "🌀", description: "Deliberately injecting failure to test resilience — chaos experiments, blast radius, game days", level: "Advanced", tags: ["Chaos", "Resilience", "SRE"] },
        { slug: "capacity-planning", name: "Capacity Planning", icon: "📐", description: "Forecasting resource needs — load testing, scaling thresholds, cost-aware headroom planning", level: "Advanced", tags: ["Capacity", "Scaling", "SRE"] },
        { slug: "automation", name: "SRE Automation", icon: "🤖", description: "Automating operational toil away — runbooks as code, auto-remediation, self-healing systems", level: "Advanced", tags: ["Automation", "Toil", "SRE"] },
        { slug: "kafka", name: "Apache Kafka", icon: "📨", description: "Distributed event streaming — topics, partitions, consumer groups, exactly-once semantics", level: "Advanced", tags: ["Kafka", "Streaming", "Events"] },
        // Registered 2026-08-07 — see containers domain's ebpf/harbor/keda note above; same provenance.
        { slug: "platform-engineering", name: "Platform Engineering vs SRE vs DevOps", icon: "🧩", description: "Three roles clarified — what each actually does, how they differ, and how to answer it in interviews", level: "Intermediate", tags: ["Platform Engineering", "SRE", "Career"] },
        { slug: "backstage", name: "Backstage", icon: "🎭", description: "The open platform for building developer portals — Software Catalog, Software Templates, TechDocs, and plugins", level: "Advanced", tags: ["Backstage", "Internal Developer Platform", "IDP", "CNCF"] },
        // Registered 2026-08-09 — held back from the 2026-08-07 batch pending
        // resolution of the infrastructure/{datadog,loki}/* alias-shadow
        // conflict (see docs/audit/07-roadmap-final.md's "8 of 10 guides
        // merged" entry). Resolved this batch: unique Advanced/Certification
        // content ported into devops/{datadog,loki} in house style, registry
        // unshadowed for the sections that now have real devops/* content
        // (STALE_ALIAS_FIX_KEYS in scripts/generate-content-registry.mjs),
        // intentionally left aliased for devops/loki/intermediate and both
        // technologies' cheatsheets where the existing infrastructure/*
        // version is still the better one.
        { slug: "datadog", name: "Datadog", icon: "🐶", description: "Enterprise observability — metrics, logs, APM, and synthetic monitoring in one platform", level: "Intermediate", tags: ["Observability", "APM", "Monitoring"] },
        { slug: "loki", name: "Loki + OpenTelemetry", icon: "📜", description: "Label-based log aggregation paired with unified observability signals via OpenTelemetry", level: "Intermediate", tags: ["Logging", "OpenTelemetry", "Observability"] },
        // Registered 2026-08-09 — the 11th and final guide of the DevOps
        // expansion batch (see docs/audit/07-roadmap-final.md). Unlike the
        // other 10, this was written from zero (no prior content existed on
        // disk or in the registry) rather than ported/registered from an
        // already-written file — all 7 tabs authored this batch, sourced
        // from the originally-identified learn.synfracore.com/monitoring/
        // splunk.html material plus verified current Splunk documentation.
        { slug: "splunk", name: "Splunk", icon: "🔎", description: "Enterprise log analytics and SIEM — SPL, indexing architecture, and security correlation at scale", level: "Advanced", tags: ["SIEM", "SPL", "Log Analytics"] },
      ],
    },
    {
      slug: "automation",
      name: "Scripting & Automation",
      icon: "🐍",
      description: "Python and scripting for DevOps automation",
      color: "#10B981",
      technologies: [
        { slug: "python", name: "Python", icon: "🐍", description: "Python for DevOps — boto3, subprocess, click CLIs, Kubernetes client, automation", level: "Beginner", tags: ["Scripting", "boto3", "Automation"] },
        { slug: "nginx", name: "Nginx", icon: "⚡", description: "Web server, reverse proxy, load balancer — config, SSL termination, performance", level: "Intermediate", tags: ["Web Server", "Proxy", "Load Balancer"] },
      ],
    },
    {
      slug: "openshift",
      name: "OpenShift & Enterprise K8s",
      icon: "🔴",
      description: "Red Hat OpenShift — enterprise Kubernetes with SCCs, Routes, Operators, and built-in monitoring",
      color: "#EE0000",
      technologies: [
        { slug: "openshift", name: "OpenShift (OCP)", icon: "🔴", description: "Enterprise Kubernetes — SCCs, Routes, Operators, OLM, KubeVirt, Tekton, live migration, and GitOps at scale", level: "Advanced", tags: ["OCP", "Enterprise K8s", "Red Hat", "Telecom"] },
      ],
    },
    {
      slug: "security-secrets",
      name: "Security & Secrets Management",
      icon: "🔐",
      description: "Secrets management, encryption as a service, and DevSecOps scanning tools",
      color: "#DC2626",
      technologies: [
        { slug: "vault", name: "HashiCorp Vault", icon: "🔐", description: "Secrets management — dynamic secrets, PKI, encryption as a service, and identity-based access control", level: "Advanced", tags: ["Vault", "Secrets", "PKI", "HashiCorp"] },
        { slug: "trivy", name: "Trivy", icon: "🔍", description: "All-in-one vulnerability, misconfiguration, and secret scanner — images, IaC, Kubernetes clusters, and SBOM", level: "Intermediate", tags: ["Trivy", "DevSecOps", "Vulnerability Scanning", "SBOM"] },
        { slug: "sonarqube", name: "SonarQube", icon: "🧹", description: "Continuous code quality and security analysis — bugs, vulnerabilities, code smells, and Quality Gates", level: "Intermediate", tags: ["SonarQube", "Static Analysis", "Code Quality", "DevSecOps"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 2: Cloud Platforms
// ─────────────────────────────────────────────────────────
const cloudAcademy: Academy = {
  slug: "cloud",
  title: "Cloud Platforms",
  subtitle: "AWS · Azure · GCP",
  icon: "☁️",
  color: "#F59E0B",
  description: "Deep-dive into AWS, Azure, and GCP. Learn every major service, architecture patterns, cost optimisation, security, and multi-cloud strategy.",
  domains: [
    {
      slug: "aws",
      name: "Amazon Web Services (AWS)",
      icon: "🟠",
      description: "The world's leading cloud platform — 200+ services",
      color: "#F59E0B",
      technologies: [
        { slug: "aws", name: "AWS Core Services Overview", icon: "🟠", description: "Broad AWS overview — compute, storage, networking, and databases together, not just one service", level: "Beginner", tags: ["AWS", "Overview", "Core Services"] },
        { slug: "aws-iam", name: "IAM", icon: "🔐", description: "Identity and Access Management — users, roles, policies, OIDC, SCP", level: "Beginner", tags: ["Security", "Identity", "RBAC"] },
        { slug: "aws-ec2", name: "EC2", icon: "🖥️", description: "Virtual machines, auto-scaling, launch templates, spot instances", level: "Beginner", tags: ["Compute", "VMs", "Auto-Scaling"] },
        { slug: "aws-vpc", name: "VPC", icon: "🕸️", description: "Virtual Private Cloud — subnets, routing, NAT, security groups, endpoints", level: "Intermediate", tags: ["Networking", "Security", "Subnets"] },
        { slug: "aws-s3", name: "S3", icon: "🗄️", description: "Object storage — policies, versioning, lifecycle, events, CloudFront", level: "Beginner", tags: ["Storage", "Object Store", "CDN"] },
        { slug: "aws-rds", name: "RDS & Aurora", icon: "🗃️", description: "Managed relational databases — MySQL, PostgreSQL, Aurora Serverless", level: "Intermediate", tags: ["Database", "MySQL", "PostgreSQL"] },
        { slug: "aws-lambda", name: "Lambda", icon: "λ", description: "Serverless functions — triggers, SAM, cold starts, layers, power tuning", level: "Intermediate", tags: ["Serverless", "FaaS", "Event-driven"] },
        { slug: "aws-eks", name: "EKS", icon: "☸️", description: "Managed Kubernetes — node groups, Fargate, IRSA, ALB controller", level: "Advanced", tags: ["Kubernetes", "Managed", "IRSA"] },
        { slug: "cloudformation", name: "CloudFormation", icon: "📋", description: "AWS native IaC — stacks, templates, change sets, nested stacks", level: "Advanced", tags: ["IaC", "Templates", "CDK"] },
        { slug: "route53", name: "Route53", icon: "🌍", description: "DNS — routing policies, health checks, failover, latency routing", level: "Intermediate", tags: ["DNS", "Routing", "HA"] },
      ],
    },
    {
      slug: "azure",
      name: "Microsoft Azure",
      icon: "🔵",
      description: "Microsoft's enterprise cloud platform",
      color: "#3B82F6",
      technologies: [
        { slug: "azure", name: "Azure Core Services Overview", icon: "🔵", description: "Broad Azure overview — compute, networking, identity, and databases together, not just VMs", level: "Beginner", tags: ["Azure", "Overview", "Core Services"] },
        { slug: "azure-entra", name: "Entra ID", icon: "🛡️", description: "Azure AD — SSO, MFA, RBAC, conditional access, managed identity", level: "Intermediate", tags: ["Identity", "SSO", "RBAC"] },
        { slug: "azure-vms", name: "Virtual Machines", icon: "💻", description: "Azure VMs, scale sets, availability zones, spot VMs, Bastion", level: "Beginner", tags: ["Compute", "VMs", "Scale Sets"] },
        { slug: "azure-vnets", name: "VNets", icon: "🕸️", description: "Virtual Networks, peering, NSGs, private endpoints, ExpressRoute", level: "Intermediate", tags: ["Networking", "NSG", "Peering"] },
        { slug: "azure-aks", name: "AKS", icon: "☸️", description: "Azure Kubernetes Service — node pools, workload identity, upgrades", level: "Advanced", tags: ["Kubernetes", "Managed", "Workload Identity"] },
        { slug: "azure-devops", name: "Azure DevOps", icon: "🔄", description: "Pipelines, Boards, Repos, Artifacts, Test Plans — full CI/CD", level: "Intermediate", tags: ["CI/CD", "Pipelines", "Boards"] },
      ],
    },
    {
      slug: "gcp",
      name: "Google Cloud Platform (GCP)",
      icon: "🟢",
      description: "Google's cloud — best for data, ML, and Kubernetes",
      color: "#10B981",
      technologies: [
        { slug: "gke", name: "GKE", icon: "☸️", description: "Google Kubernetes Engine — Autopilot, node pools, workload identity", level: "Advanced", tags: ["Kubernetes", "Google", "Autopilot"] },
        { slug: "bigquery", name: "BigQuery", icon: "📊", description: "Serverless data warehouse — SQL at petabyte scale, ML integration", level: "Intermediate", tags: ["Data Warehouse", "Analytics", "SQL"] },
        { slug: "cloud-run", name: "Cloud Run", icon: "🚀", description: "Fully managed serverless containers — scale to zero, auto-scale", level: "Intermediate", tags: ["Serverless", "Containers", "FaaS"] },
      ],
    },
    {
      slug: "cloud-strategy",
      name: "Cloud Strategy & Architecture",
      icon: "🏛️",
      description: "Multi-cloud, FinOps, security, and enterprise architecture",
      color: "#6366F1",
      technologies: [
              { slug: "cloud-fundamentals", name: "Cloud Fundamentals", icon: "☁️", description: "What cloud computing actually is — IaaS/PaaS/SaaS, shared responsibility, regions/AZs, core service categories", level: "Beginner", tags: ["Cloud", "Fundamentals", "IaaS"] },
              { slug: "multi-cloud", name: "Multi-Cloud Strategy", icon: "🌐", description: "Multi-cloud and hybrid-cloud strategy — portability, vendor lock-in tradeoffs, workload placement", level: "Advanced", tags: ["Multi-Cloud", "Strategy", "Hybrid"] },
              { slug: "architecture-patterns", name: "Architecture Patterns", icon: "🏛️", description: "Multi-cloud architecture patterns: multi-AZ, hub-and-spoke, strangler fig, CQRS, saga, serverless event-driven", level: "Advanced", tags: ["Architecture", "Patterns", "Multi-Cloud", "Design"] },
      { slug: "networking-security", name: "Cloud Networking & Security", icon: "🔒", description: "VPC/VNet design, security groups, NACLs, NSGs, Zero Trust, WAF, encryption at rest and in transit", level: "Intermediate", tags: ["VPC", "Security Groups", "NSG", "Zero Trust", "Encryption"] },
      { slug: "cloud-security", name: "Cloud Security", icon: "🔒", description: "CSPM, IAM best practices, encryption, compliance, guardrails", level: "Advanced", tags: ["Security", "CSPM", "Compliance"] },
        { slug: "cost-optimization", name: "Cost Optimization", icon: "💰", description: "FinOps — rightsizing, reservations, savings plans, spot, tagging", level: "Intermediate", tags: ["FinOps", "Cost", "Reserved"] },
        { slug: "landing-zones", name: "Landing Zones", icon: "🏢", description: "Enterprise foundations — multi-account, governance, account vending", level: "Advanced", tags: ["Enterprise", "Governance", "Multi-Account"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 3: Databases
// ─────────────────────────────────────────────────────────
const databasesAcademy: Academy = {
  slug: "databases",
  title: "Databases",
  subtitle: "Relational · NoSQL · Cache · Search",
  icon: "🗄️",
  color: "#8B5CF6",
  description: "Every database a modern engineer needs — from ACID-compliant relational databases to globally distributed NoSQL, in-memory caches, and search engines.",
  domains: [
    {
      slug: "relational",
      name: "Relational Databases",
      icon: "📋",
      description: "ACID-compliant structured data storage",
      color: "#3B82F6",
      technologies: [
        { slug: "postgresql", name: "PostgreSQL", icon: "🐘", description: "Advanced open-source RDBMS — MVCC, JSON, extensions, replication", level: "Intermediate", tags: ["SQL", "ACID", "MVCC"] },
        { slug: "mysql", name: "MySQL", icon: "🐬", description: "World's most popular open-source relational database — InnoDB, replication", level: "Beginner", tags: ["SQL", "InnoDB", "Replication"] },
        { slug: "sql", name: "SQL Mastery", icon: "📊", description: "SQL from basics to advanced — window functions, CTEs, query optimisation", level: "Beginner", tags: ["SQL", "Queries", "Analytics"] },
        { slug: "oracle", name: "Oracle Database", icon: "🔴", description: "Oracle DB — PL/SQL, performance tuning, RAC, Data Guard, enterprise features", level: "Advanced", tags: ["Oracle", "PL/SQL", "Enterprise"] },
        { slug: "database-design", name: "Database Design", icon: "🧮", description: "Schema design, normalization, ER modelling, indexing strategy — designing databases that scale", level: "Intermediate", tags: ["Schema", "Normalization", "Design"] },
        { slug: "performance-tuning", name: "Performance Tuning", icon: "⚙️", description: "Query optimisation, indexing, execution plans, connection pooling, and diagnosing slow queries", level: "Advanced", tags: ["Performance", "Indexing", "Query Plans"] },
      ],
    },
    {
      slug: "nosql",
      name: "NoSQL Databases",
      icon: "🍃",
      description: "Flexible, scalable non-relational databases",
      color: "#10B981",
      technologies: [
        { slug: "mongodb", name: "MongoDB", icon: "🍃", description: "Document database — schema design, aggregation pipeline, Atlas, indexing", level: "Intermediate", tags: ["Document", "NoSQL", "Atlas"] },
        { slug: "cassandra", name: "Cassandra", icon: "👁️", description: "Wide-column distributed database — CQL, consistency levels, partitioning", level: "Advanced", tags: ["Wide-column", "Distributed", "CQL"] },
        { slug: "dynamodb", name: "DynamoDB", icon: "⚡", description: "AWS managed NoSQL — partition keys, GSI, streams, DAX caching", level: "Intermediate", tags: ["AWS", "Serverless", "NoSQL"] },
        { slug: "cloud-databases", name: "Cloud Databases", icon: "☁️", description: "Managed cloud databases across providers — RDS/Aurora, DynamoDB, Cosmos DB, Cloud SQL/Spanner compared", level: "Intermediate", tags: ["Cloud", "Managed DB", "Multi-Cloud"] },
      ],
    },
    {
      slug: "cache",
      name: "In-Memory & Cache",
      icon: "⚡",
      description: "High-performance in-memory data stores",
      color: "#F59E0B",
      technologies: [
        { slug: "redis", name: "Redis", icon: "⚡", description: "In-memory store — caching, pub/sub, rate limiting, distributed locks, Cluster", level: "Intermediate", tags: ["Cache", "Pub/Sub", "In-memory"] },
      ],
    },
    {
      slug: "search",
      name: "Search & Analytics",
      icon: "🔍",
      description: "Full-text search and analytical databases",
      color: "#EC4899",
      technologies: [
        { slug: "elasticsearch", name: "Elasticsearch", icon: "🔍", description: "Distributed search — mappings, queries, aggregations, ELK integration", level: "Advanced", tags: ["Search", "Full-text", "ELK"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 4: AI & ML Engineering
// ─────────────────────────────────────────────────────────
const aiAcademy: Academy = {
  slug: "ai",
  title: "AI & ML Engineering",
  subtitle: "LLMs · RAG · Agents · MLOps",
  icon: "🤖",
  color: "#EC4899",
  description: "From AI fundamentals to production LLM systems. Master the complete AI engineering stack — LangChain, RAG, Agents, LLMOps, and beyond.",
  domains: [
    {
      slug: "foundations",
      name: "AI Foundations",
      icon: "🧠",
      description: "Core concepts every AI engineer must know",
      color: "#8B5CF6",
      technologies: [
        { slug: "ai-fundamentals", name: "AI Fundamentals", icon: "🧠", description: "ML concepts, neural networks, model types — from zero to AI-ready", level: "Beginner", tags: ["ML", "Neural Networks", "Concepts"] },
        { slug: "python-for-ai", name: "Python Foundations for AI", icon: "🐍", description: "Python for AI/ML work — data types, functions, OOP, working with JSON/APIs, intro to numpy. Not infra scripting.", level: "Beginner", tags: ["Python", "AI", "Foundations"] },
        { slug: "prompt-engineering", name: "Prompt Engineering", icon: "✍️", description: "Zero-shot, few-shot, CoT, ReAct, system prompts — master LLM communication", level: "Beginner", tags: ["Prompts", "LLMs", "Techniques"] },
        // Phase-C3: using AI tools safely and well at work, for non-engineer
        // roles (MIS, medical coding, HR, support, teaching, govt-exam prep,
        // sales) — not an AI-engineering technology, deliberately placed in
        // Foundations since it's the entry point for non-tech AI use.
        { slug: "ai-at-work", name: "AI at Work", icon: "🧑‍💼", description: "Using AI tools safely and well in non-tech jobs — asking well, checking the answer, protecting data, and owning the result", level: "Beginner", tags: ["AI at Work", "Prompting", "Data Privacy"] },
        // Phase-C4: the last missing foundation for the AI Engineer path —
        // supervised/unsupervised learning, train/test/overfitting, and the
        // metrics (precision/recall/F1/RMSE) every classic-ML and LLM-eval
        // conversation assumes. Every worked number verified by
        // scripts/test-stats-ml.mjs.
        { slug: "machine-learning", name: "Machine Learning Fundamentals", icon: "🧮", description: "Supervised/unsupervised learning, train/test split, overfitting, regression, classification metrics, and how classic ML relates to LLMs", level: "Beginner", tags: ["Machine Learning", "scikit-learn", "Metrics"] },
      ],
    },
    {
      slug: "llm-apps",
      name: "LLM Application Development",
      icon: "⚡",
      description: "Build production LLM-powered applications",
      color: "#EC4899",
      technologies: [
        { slug: "llm-engineering", name: "LLM Engineering", icon: "🧩", description: "The discipline of building production LLM applications — model selection, context management, evaluation, cost control", level: "Intermediate", tags: ["LLM", "Engineering", "Production"] },
        { slug: "langchain", name: "LangChain", icon: "🔗", description: "LLM framework — chains, LCEL, memory, tools, structured output", level: "Intermediate", tags: ["LLMs", "Framework", "LCEL"] },
        { slug: "rag", name: "RAG Systems", icon: "📚", description: "Retrieval Augmented Generation — chunking, embeddings, vector DBs, evaluation", level: "Intermediate", tags: ["RAG", "Embeddings", "Vector DB"] },
        { slug: "ai-agents", name: "AI Agents", icon: "🤖", description: "Autonomous agents — ReAct, tool use, multi-agent, memory systems, production", level: "Advanced", tags: ["Agents", "ReAct", "Tool Use"] },
        // GAP-1 (new 2026-11-30): closes the interview-bank ai-engineer
        // role's gap — the bank linked an "mcp" lesson before this
        // technology or its content existed.
        { slug: "mcp", name: "Model Context Protocol (MCP)", icon: "🔌", description: "The open protocol for connecting LLM applications to tools and data — hosts, clients, servers, and the permission model", level: "Advanced", tags: ["MCP", "Agents", "Protocol"] },
      ],
    },
    {
      slug: "mlops",
      name: "MLOps & Production AI",
      icon: "🚀",
      description: "Deploy, monitor, and maintain AI systems",
      color: "#F59E0B",
      technologies: [
        { slug: "llmops", name: "LLMOps", icon: "⚙️", description: "Production LLM ops — prompt versioning, caching, evaluation, guardrails, cost", level: "Advanced", tags: ["LLMOps", "Production", "Monitoring"] },
        { slug: "openai", name: "OpenAI API", icon: "🌟", description: "OpenAI platform — Responses API, structured outputs, tool calling, embeddings", level: "Intermediate", tags: ["OpenAI", "GPT-4", "API"] },
        // GAP-1 (new 2026-11-30): closes the interview-bank ai-engineer
        // role's gap — the bank linked an "ai-evals" lesson before this
        // technology or its content existed.
        { slug: "ai-evals", name: "AI Evals", icon: "📊", description: "Evaluating LLM systems properly — golden sets, LLM-as-judge, regression detection, and why vibes aren't a metric", level: "Advanced", tags: ["Evals", "LLMOps", "Testing"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 5: Data Analytics & BI
// ─────────────────────────────────────────────────────────
const dataAcademy: Academy = {
  slug: "data",
  title: "Data Analytics & BI",
  subtitle: "SQL · Python · BI · Engineering",
  icon: "📊",
  color: "#10B981",
  description: "Transform raw data into actionable insights. From Excel basics to advanced analytics, Power BI dashboards, and Python data engineering.",
  domains: [
    {
      slug: "analysis",
      name: "Data Analysis",
      icon: "📈",
      description: "Analyse and interpret data effectively",
      color: "#10B981",
      technologies: [
        { slug: "excel", name: "Excel & Advanced Excel", icon: "📗", description: "Excel from basics to advanced — VLOOKUP, pivot tables, Power Query, VBA", level: "Beginner", tags: ["Excel", "Pivot", "Power Query"] },
        { slug: "pandas", name: "Pandas & Python Analytics", icon: "🐼", description: "Data manipulation, cleaning, analysis, and visualisation with Python", level: "Intermediate", tags: ["Pandas", "Python", "EDA"] },
        // Phase-C4: the last missing foundation for the Data Analyst path —
        // descriptive stats, distributions, correlation/regression, and
        // hypothesis/A-B testing, every worked number verified by
        // scripts/test-stats-ml.mjs against scripts/fixtures/stats-ml-examples.json.
        { slug: "statistics", name: "Statistics for Analysts", icon: "📐", description: "Descriptive stats, distributions, sampling, confidence intervals, correlation/regression, and A/B testing — every worked number verified", level: "Beginner", tags: ["Statistics", "A/B Testing", "Regression"] },
      ],
    },
    {
      slug: "bi",
      name: "Business Intelligence",
      icon: "📊",
      description: "BI tools, dashboards, and reporting",
      color: "#F59E0B",
      technologies: [
        { slug: "power-bi", name: "Power BI", icon: "📊", description: "Microsoft BI — DAX, data modelling, star schema, RLS, publish", level: "Intermediate", tags: ["Power BI", "DAX", "Dashboards"] },
        { slug: "tableau", name: "Tableau", icon: "🎨", description: "Tableau Desktop and Server — calculated fields, LOD expressions, dashboards", level: "Intermediate", tags: ["Tableau", "Viz", "Dashboards"] },
        { slug: "data-visualization", name: "Data Visualization", icon: "📈", description: "Visualization principles — choosing the right chart, avoiding misleading graphs, storytelling with data", level: "Intermediate", tags: ["Visualization", "Charts", "Storytelling"] },
        { slug: "dashboarding", name: "Dashboarding", icon: "📋", description: "Designing effective dashboards — KPI selection, layout, drill-downs, refresh strategy across BI tools", level: "Intermediate", tags: ["Dashboards", "KPI", "BI"] },
      ],
    },
    {
      slug: "engineering",
      name: "Data Engineering",
      icon: "🏗️",
      description: "Pipelines, warehouses, and big data",
      color: "#8B5CF6",
      technologies: [
        { slug: "sql", name: "SQL Mastery", icon: "💾", description: "SQL from SELECT to window functions, CTEs, performance tuning", level: "Beginner", tags: ["SQL", "Analytics", "Joins"] },
        { slug: "dbt", name: "dbt", icon: "🔧", description: "Analytics engineering with dbt — models, tests, macros, incremental builds, documentation", level: "Intermediate", tags: ["dbt", "Analytics Engineering", "SQL"] },
        { slug: "airflow", name: "Apache Airflow", icon: "🌬️", description: "Workflow orchestration — DAGs, operators, scheduling, sensors, production pipeline patterns", level: "Intermediate", tags: ["Airflow", "Orchestration", "Pipelines"] },
        { slug: "spark", name: "Apache Spark", icon: "⚡", description: "Distributed data processing — RDDs, DataFrames, partitioning, cluster tuning basics", level: "Advanced", tags: ["Spark", "Big Data", "Distributed"] },
        { slug: "cloud-data-warehouses", name: "Cloud Data Warehouses", icon: "🏬", description: "Cloud data warehousing across vendors — BigQuery, Redshift, Synapse, Snowflake compared, not one vendor only", level: "Intermediate", tags: ["Data Warehouse", "BigQuery", "Redshift", "Snowflake"] },
      ],
    },
    {
      slug: "mis-bridge",
      name: "MIS Bridge Path",
      icon: "🌉",
      description: "An alternate route into Excel, SQL, NumPy, Pandas, and Power BI, framed for Excel-fluent MIS professionals transitioning to Python/SQL — not a replacement for the dedicated Excel/Pandas/Power BI/SQL technologies above, which cover each tool in more depth on its own terms.",
      color: "#0EA5E9",
      technologies: [
        { slug: "mis-overview", name: "MIS & Data Analytics — Start Here", icon: "🧭", description: "Orientation for this bridge path — how Excel, SQL, NumPy, Pandas, and Power BI fit together as one stack, and why an MIS-background learner would take this route instead of the standalone technologies", level: "Beginner", tags: ["MIS", "Bridge Path", "Orientation"] },
        { slug: "python-mis", name: "Python for MIS Professionals", icon: "🐍", description: "Python and SQL taught by mapping directly onto Excel intuition — VLOOKUP/XLOOKUP to pandas merge, pivot tables to groupby, for an Excel-fluent learner transitioning to code", level: "Intermediate", tags: ["MIS", "Python", "Excel-to-Python"] },
        { slug: "python-mis-advanced", name: "Python for MIS Professionals — Advanced", icon: "🚀", description: "Automation workflows for MIS professionals — scheduled reporting scripts, SQLAlchemy, Plotly dashboards, and a full Windows Task Scheduler automation pipeline", level: "Advanced", tags: ["MIS", "Automation", "SQLAlchemy"] },
        { slug: "mis-executive", name: "Senior MIS Executive", icon: "🧮", description: "Interview-focused MIS track — Excel formulas, SQL, Power BI, reconciliation, and a downloadable practice dataset with real data-quality issues, built around the Senior MIS Executive interview bank", level: "Advanced", tags: ["MIS", "Excel", "SQL", "Interview Prep"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 6: Cybersecurity
// ─────────────────────────────────────────────────────────
const securityAcademy: Academy = {
  slug: "security",
  title: "Cybersecurity",
  subtitle: "SOC · Ethical Hacking · DevSecOps",
  icon: "🛡️",
  color: "#EF4444",
  description: "From security fundamentals to offensive and defensive operations. SOC analysis, penetration testing, SIEM mastery, and DevSecOps practices.",
  domains: [
    {
      slug: "fundamentals",
      name: "Security Fundamentals",
      icon: "🔐",
      description: "Core security concepts every engineer must know",
      color: "#EF4444",
      technologies: [
        { slug: "security-fundamentals", name: "Security Fundamentals", icon: "🔐", description: "CIA triad, threat modelling, STRIDE, defence in depth, cryptography", level: "Beginner", tags: ["CIA", "Threats", "Crypto"] },
        { slug: "network-security", name: "Network Security", icon: "🌐", description: "Firewalls, IDS/IPS, VPN, TLS, network segmentation, zero trust", level: "Intermediate", tags: ["Firewalls", "IDS", "TLS"] },
      ],
    },
    {
      slug: "offensive",
      name: "Offensive Security",
      icon: "⚔️",
      description: "Ethical hacking and penetration testing",
      color: "#F59E0B",
      technologies: [
        { slug: "ethical-hacking", name: "Ethical Hacking", icon: "🎯", description: "Recon, scanning, exploitation, privilege escalation, reporting — OSCP prep", level: "Advanced", tags: ["Pen Test", "OSCP", "Exploitation"] },
        { slug: "pen-testing", name: "Penetration Testing", icon: "🔓", description: "Structured pen testing methodology — scoping, rules of engagement, reporting, remediation verification", level: "Advanced", tags: ["Pen Test", "Methodology", "Reporting"] },
      ],
    },
    {
      slug: "defensive",
      name: "Defensive Security & SOC",
      icon: "🛡️",
      description: "SOC operations, SIEM, and incident response",
      color: "#8B5CF6",
      technologies: [
        { slug: "soc", name: "SOC Operations", icon: "👁️", description: "SOC tiers, MITRE ATT&CK, alert triage, incident response playbooks", level: "Intermediate", tags: ["SOC", "MITRE", "Incident Response"] },
        { slug: "siem", name: "SIEM", icon: "📡", description: "Splunk, Microsoft Sentinel — KQL, SIEM rules, threat hunting", level: "Intermediate", tags: ["SIEM", "Splunk", "Sentinel"] },
        { slug: "cloud-security", name: "Cloud Security", icon: "🔐", description: "Securing cloud workloads — CSPM, IAM hardening, encryption, shared-responsibility, compliance guardrails", level: "Advanced", tags: ["Cloud Security", "CSPM", "Compliance"] },
        { slug: "incident-response", name: "Incident Response", icon: "🚑", description: "IR lifecycle — preparation, detection, containment, eradication, recovery, and post-incident review", level: "Advanced", tags: ["Incident Response", "IR", "Forensics"] },
        // Registered 2026-08-26 — content existed on disk and in the content
        // registry (lib/content/index.ts) but was never wired into this
        // navigation file, same pattern as the earlier law/law orphan.
        { slug: "devsecops", name: "DevSecOps", icon: "🔗", description: "Shift-left security pipeline integration — pre-commit scanning through runtime defense, tying Vault, Trivy, SonarQube, OPA/Kyverno, and Falco into one workflow", level: "Advanced", tags: ["DevSecOps", "Shift-Left", "Pipeline Security", "OPA"] },
        // GAP-1 (new 2026-11-30): closes the interview-bank ai-engineer
        // role's gap — the bank linked an "ai-security" lesson before this
        // technology or its content existed.
        { slug: "ai-security", name: "AI Security", icon: "🛡️", description: "Securing LLM applications — prompt injection, agent permission scoping, data exfiltration through tool use, and the OWASP LLM risk categories", level: "Advanced", tags: ["AI Security", "Prompt Injection", "Agents"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 7: Healthcare Coding
// ─────────────────────────────────────────────────────────
const healthcareAcademy: Academy = {
  slug: "healthcare",
  title: "Health & Hospitality",
  subtitle: "Medical Coding · Home Health · Hospitality",
  icon: "🏥",
  color: "#F43F5E",
  description: "Complete health and hospitality education — from professional medical coding and billing to home health care, patient management, and hospitality industry skills.",
  domains: [
    {
      slug: "medical-coding",
      name: "Medical Coding & Billing",
      icon: "🩺",
      description: "Professional medical coding — ICD-10, CPT, HCPCS, billing, compliance",
      color: "#F43F5E",
      technologies: [
        { slug: "anatomy-physiology", name: "Anatomy & Physiology", icon: "🫀", description: "Body systems fundamentals for coders — skeletal, muscular, cardiovascular, respiratory, and more — the prerequisite for medical terminology", level: "Beginner", tags: ["Anatomy", "Physiology", "Body Systems"] },
        { slug: "medical-terminology", name: "Medical Terminology", icon: "🔤", description: "The word-building system of medicine — prefixes, roots, suffixes — read and decode any medical term", level: "Beginner", tags: ["Terminology", "Word Roots", "Prefixes"] },
        { slug: "medical-coding", name: "Medical Coding Overview", icon: "🏥", description: "Introduction to medical coding — ICD-10-CM, CPT, HCPCS, career path, CPC certification overview", level: "Beginner", tags: ["Medical Coding", "CPC", "ICD-10", "Overview"] },
      { slug: "icd-10-cm", name: "ICD-10-CM", icon: "📋", description: "International Classification of Diseases — structure, guidelines, sequencing, POA, HCC", level: "Beginner", tags: ["ICD-10", "Diagnosis", "CMS"] },
        { slug: "cpt", name: "CPT Codes", icon: "🔬", description: "Current Procedural Terminology — E/M, surgery, global package, modifiers, NCCI", level: "Intermediate", tags: ["CPT", "E/M", "Surgery"] },
        { slug: "hcpcs", name: "HCPCS Level II", icon: "💊", description: "HCPCS — DME, drugs, ambulance, ABN, coverage determinations, modifiers", level: "Intermediate", tags: ["HCPCS", "DME", "Medicare"] },
        { slug: "coding-guidelines", name: "Coding Guidelines", icon: "📖", description: "OGCR, inpatient vs outpatient, UHDDS, uncertain diagnoses, sequencing rules", level: "Intermediate", tags: ["Guidelines", "OGCR", "HCC"] },
        { slug: "ccs", name: "CCS — Inpatient/Outpatient Coding", icon: "🏥", description: "Certified Coding Specialist (AHIMA) — ICD-10-PCS structure and root operations, UHDDS principal diagnosis, POA indicators, DRG/CC-MCC impact, inpatient + outpatient dual-setting coding", level: "Advanced", tags: ["CCS", "ICD-10-PCS", "Inpatient", "AHIMA"] },
        { slug: "mock-exams", name: "Mock Exams & CPC Prep", icon: "📝", description: "CPC, CCS, CCA exam practice — case studies, timed tests, detailed explanations", level: "Advanced", tags: ["CPC", "CCS", "Certification"] },
      ],
    },
    {
      slug: "home-health",
      name: "Home Health & Patient Care",
      icon: "🏠",
      description: "Home health coding, OASIS, patient care documentation",
      color: "#8B5CF6",
      technologies: [
        { slug: "home-health-coding", name: "Home Health Coding", icon: "🏠", description: "OASIS assessments, PDGM payment model, HIPPS codes, primary diagnosis selection for home health", level: "Intermediate", tags: ["Home Health", "OASIS", "PDGM"] },
        { slug: "patient-documentation", name: "Patient Documentation", icon: "📄", description: "Clinical documentation improvement, CDI, physician query process, SOAP notes, medical record compliance", level: "Intermediate", tags: ["CDI", "Documentation", "Queries"] },
        { slug: "bchhc-prep", name: "BCHHC Certification Prep", icon: "🏆", description: "Board Certified Home Health Coder exam prep — OASIS, PDGM, ICD-10-CM coding scenarios, timed mock exams", level: "Advanced", tags: ["BCHHC", "Certification", "Home Health", "OASIS", "PDGM"] },
      ],
    },
    {
      slug: "hospitality",
      name: "Hospitality & Healthcare Management",
      icon: "🤝",
      description: "Healthcare administration and hospitality management",
      color: "#10B981",
      technologies: [
        { slug: "healthcare-admin", name: "Healthcare Administration", icon: "🏢", description: "Revenue cycle management, denial management, AR follow-up, compliance basics", level: "Beginner", tags: ["Revenue Cycle", "RCM", "Compliance"] },
      ],
    },
  ],
  technologies: [],
};


// ─────────────────────────────────────────────────────────
// ACADEMY 8: Human Essentials
// ─────────────────────────────────────────────────────────
const essentialsAcademy: Academy = {
  slug: "essentials",
  title: "Human Essentials",
  subtitle: "Health · Wellness · Life Skills",
  icon: "🌱",
  color: "#10B981",
  description: "Essential knowledge every human needs — gut health, hygiene, nutrition, mental wellness, home health care, and life skills that schools never taught.",
  domains: [
    {
      slug: "health-wellness",
      name: "Health & Wellness",
      icon: "💚",
      description: "Gut health, nutrition, hygiene, and preventive care",
      color: "#10B981",
      technologies: [
        { slug: "human-essentials", name: "Human Essentials", icon: "🌱", description: "Foundational life skills — health habits, sleep, routines, wellness frameworks for daily life", level: "Beginner", tags: ["Life Skills", "Wellness", "Habits", "Routines"] },
      { slug: "gut-health", name: "Gut Health", icon: "🦠", description: "Microbiome, digestion, probiotics, gut-brain connection, and foods for a healthy gut", level: "Beginner", tags: ["Gut", "Microbiome", "Nutrition"] },
        { slug: "hygiene", name: "Hygiene & Sanitation", icon: "🧼", description: "Personal hygiene, sanitation practices, infection prevention, and daily health routines", level: "Beginner", tags: ["Hygiene", "Prevention", "Daily Health"] },
        { slug: "nutrition", name: "Nutrition Basics", icon: "🥗", description: "Macronutrients, micronutrients, meal planning, reading labels, and balanced diet fundamentals", level: "Beginner", tags: ["Nutrition", "Diet", "Wellness"] },
        { slug: "mental-health", name: "Mental Wellness", icon: "🧠", description: "Stress management, mindfulness, sleep health, and building emotional resilience", level: "Beginner", tags: ["Mental Health", "Mindfulness", "Sleep"] },
        { slug: "sleep-health", name: "Sleep & Morning Routine", icon: "😴", description: "Sleep cycles, sleep hygiene, and building a consistent morning routine for energy and focus", level: "Beginner", tags: ["Sleep", "Routine", "Recovery"] },
        { slug: "daily-movement", name: "Daily Movement", icon: "🏃", description: "Building a sustainable daily movement habit — walking, mobility, strength basics for non-athletes", level: "Beginner", tags: ["Movement", "Exercise", "Habits"] },
      ],
    },
    {
      slug: "life-skills",
      name: "Life Skills",
      icon: "🎯",
      description: "Practical skills for everyday life",
      color: "#3B82F6",
      technologies: [
        { slug: "personal-finance", name: "Personal Finance", icon: "💰", description: "Budgeting, saving, investing basics, credit scores, and financial planning for everyone", level: "Beginner", tags: ["Finance", "Budgeting", "Savings"] },
        { slug: "digital-safety", name: "Digital Safety & Privacy", icon: "🔒", description: "Passwords, 2FA, phishing prevention, UPI fraud protection, device security — India-specific cyber safety guide", level: "Beginner", tags: ["Cybersecurity", "Privacy", "2FA", "UPI Safety"] },
      { slug: "first-aid", name: "First Aid & Emergency", icon: "🚑", description: "CPR, first aid basics, emergency response, and home health management", level: "Beginner", tags: ["First Aid", "CPR", "Emergency"] },
      ],
    },
  ],
  technologies: [],
};


// ─────────────────────────────────────────────────────────
// ACADEMY 9: School & College (Phase 2 - Placeholder)
// ─────────────────────────────────────────────────────────
const educationAcademy: Academy = {
  slug: "education",
  title: "School & College",
  subtitle: "Class 6-12 · Engineering · Placement",
  icon: "🎓",
  color: "#3B82F6",
  description: "School and college curriculum — CBSE/ICSE board subjects, engineering core courses, and placement prep, taught in full below. For chapter-wise board and competitive-exam content organized by subject and year, see /learn — a separate, complementary system covering the same subjects in a different structure.",
  domains: [
    {
      slug: "school",
      name: "School (Class 6–12)",
      icon: "🏫",
      description: "CBSE, ICSE and State Board curriculum",
      color: "#10B981",
      technologies: [
        { slug: "maths", name: "Mathematics", icon: "📐", description: "Algebra, geometry, calculus, statistics — from basics to board exam level", level: "Beginner", tags: ["CBSE", "ICSE", "Maths"] },
        { slug: "science", name: "Science", icon: "🔬", description: "Physics, Chemistry, Biology — concepts, experiments, and numerical problems", level: "Beginner", tags: ["Physics", "Chemistry", "Biology"] },
        { slug: "cs-school", name: "Computer Science", icon: "💻", description: "Python basics, data structures intro, web fundamentals for school students", level: "Beginner", tags: ["Python", "CS", "Coding"] },
      ],
    },
    {
      slug: "college",
      name: "College & Engineering",
      icon: "🏛️",
      description: "Core CS subjects and engineering fundamentals",
      color: "#3B82F6",
      technologies: [
        { slug: "dsa", name: "Data Structures & Algorithms", icon: "🌲", description: "Arrays, linked lists, trees, graphs, sorting, dynamic programming — placement ready", level: "Intermediate", tags: ["DSA", "Placement", "LeetCode"] },
        { slug: "os", name: "Operating Systems", icon: "⚙️", description: "Processes, memory management, file systems, synchronization — GATE and placement prep", level: "Intermediate", tags: ["OS", "GATE", "Processes"] },
        { slug: "dbms", name: "DBMS", icon: "🗄️", description: "Relational algebra, SQL, normalization, transactions, GATE questions", level: "Intermediate", tags: ["DBMS", "SQL", "GATE"] },
        { slug: "cn", name: "Computer Networks", icon: "🌐", description: "OSI model, TCP/IP, routing, protocols, network security — GATE and interview prep", level: "Intermediate", tags: ["Networks", "GATE", "Protocols"] },
        { slug: "system-design", name: "System Design", icon: "🏗️", description: "LLD and HLD for tech interviews — design patterns, scalability, real systems", level: "Advanced", tags: ["System Design", "Interviews", "LLD/HLD"] },
        { slug: "placement-prep", name: "Placement Preparation", icon: "💼", description: "Aptitude, reasoning, coding rounds, HR interviews — campus placement complete prep", level: "Beginner", tags: ["Placement", "Aptitude", "HR"] },
        // IP-5 Wave A (new 2026-11-30): placement-prep only brushed past HR
        // in passing (a single "Tell me about yourself" template, one STAR
        // worked example). This is its own full track — the STAR method in
        // depth, multiple self-introduction frameworks, and the behavioral
        // question families (strengths/weaknesses, gaps, failure, conflict,
        // salary-discussion approach) every HR round draws from, regardless
        // of discipline — not just campus placement.
        { slug: "hr-interview", name: "HR & Behavioural Interviews", icon: "🗣️", description: "The STAR method, self-introduction, strengths and weaknesses, career gaps, failure and conflict questions, and how to approach salary discussions — the behavioral round every interview process includes", level: "Beginner", tags: ["HR", "Behavioural", "STAR Method"] },
        { slug: "java", name: "Java Programming", icon: "☕", description: "Java from scratch to advanced — OOP, collections, multithreading, Spring Boot, DSA in Java", level: "Intermediate", tags: ["Java", "OOP", "Spring"] },
        { slug: "c-programming", name: "C Programming", icon: "🔧", description: "C language fundamentals — pointers, memory management, data structures, system programming", level: "Beginner", tags: ["C", "Pointers", "Systems"] },
        { slug: "cpp", name: "C++ Programming", icon: "⚡", description: "Modern C++ — STL, OOP, templates, memory management, competitive programming", level: "Intermediate", tags: ["C++", "STL", "OOP"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// ACADEMY 10: Competitive Exams
// ─────────────────────────────────────────────────────────
const examsAcademy: Academy = {
  slug: "exams",
  title: "Competitive Exams",
  subtitle: "GATE · JEE · NEET · Banking · UPSC",
  icon: "📝",
  color: "#8B5CF6",
  description: "JEE, NEET, GATE, Banking, SSC, and civil-services exam preparation, taught in full below. For chapter-wise board and competitive-exam content organized by subject and year instead, see /learn — a separate, complementary system covering many of the same subjects in a different structure.",
  domains: [
    {
      slug: "engineering-exams",
      name: "Engineering Entrance",
      icon: "⚗️",
      description: "JEE Main & Advanced, BITSAT, and state engineering exams",
      color: "#F59E0B",
      technologies: [
        { slug: "neet-biology", name: "NEET Biology", icon: "🧬", description: "Botany and Zoology — cell biology, genetics, ecology, human physiology for NEET", level: "Advanced", tags: ["NEET", "Biology", "Medical"] },
        { slug: "neet-physics", name: "NEET Physics", icon: "⚡", description: "Physics for NEET — mechanics, thermodynamics, optics, modern physics with NCERT focus", level: "Advanced", tags: ["NEET", "Physics", "Medical"] },
        { slug: "neet-chemistry", name: "NEET Chemistry", icon: "🧪", description: "NEET Chemistry — organic, inorganic, physical with NCERT-based questions", level: "Advanced", tags: ["NEET", "Chemistry", "Medical"] },
        { slug: "jee-maths", name: "JEE Mathematics", icon: "📐", description: "Calculus, algebra, coordinate geometry, probability — JEE Main and Advanced", level: "Advanced", tags: ["JEE", "Maths", "IIT"] },
        { slug: "jee-physics", name: "JEE Physics", icon: "⚡", description: "Mechanics, electrostatics, optics, modern physics — JEE complete coverage", level: "Advanced", tags: ["JEE", "Physics", "IIT"] },
        { slug: "jee-chemistry", name: "JEE Chemistry", icon: "🧪", description: "Organic, inorganic, physical chemistry for JEE Main and Advanced", level: "Advanced", tags: ["JEE", "Chemistry", "IIT"] },
        { slug: "jee-advanced", name: "JEE Advanced & JoSAA Counselling", icon: "🎓", description: "JEE Advanced exam structure, topic weightage vs JEE Main, and the full JoSAA seat-allocation process", level: "Advanced", tags: ["JEE Advanced", "IIT", "JoSAA"] },
        { slug: "neet-mocktests", name: "NEET Mock Tests & Revision", icon: "📝", description: "NEET mock test strategy, time management, and structured revision planning", level: "Advanced", tags: ["NEET", "Mock Tests", "Revision"] },
        { slug: "jee-main", name: "JEE Main Exam Guide", icon: "🧮", description: "JEE Main exam structure, NTA normalisation, JEE Main vs Advanced, application process", level: "Intermediate", tags: ["JEE Main", "NTA", "Engineering"] },
      ],
    },
    {
      slug: "gate",
      name: "GATE",
      icon: "🎯",
      description: "Graduate Aptitude Test in Engineering",
      color: "#8B5CF6",
      technologies: [
        { slug: "gate", name: "GATE Overview & PYQ", icon: "🎓", description: "GATE exam overview, previous year questions, strategy, and score vs rank analysis for all branches", level: "Intermediate", tags: ["GATE", "PYQ", "PSU", "M.Tech"] },
      { slug: "gate-cse", name: "GATE CSE", icon: "💻", description: "DSA, OS, DBMS, CN, Algorithms, Compiler Design, Theory of Computation", level: "Advanced", tags: ["GATE", "CSE", "M.Tech"] },
        { slug: "gate-ece", name: "GATE ECE", icon: "📡", description: "Signals, Networks, Electronics, Communications, Electromagnetics", level: "Advanced", tags: ["GATE", "ECE", "M.Tech"] },
      ],
    },
    {
      slug: "banking-ssc",
      name: "Banking & SSC",
      icon: "🏦",
      description: "SBI PO, IBPS, SSC CGL, RRB, and insurance exams",
      color: "#10B981",
      technologies: [
        { slug: "banking-exam", name: "Banking PO Exam Prep & PYQ", icon: "🏦", description: "Previous year questions and practice for SBI PO, IBPS PO, Clerk, RBI Grade B with exam strategy", level: "Intermediate", tags: ["Banking", "PYQ", "SBI", "IBPS"] },
        { slug: "banking-exams", name: "Banking Exams (SBI/IBPS)", icon: "🏦", description: "Quantitative aptitude, reasoning, English, banking awareness for SBI PO, IBPS PO/Clerk", level: "Beginner", tags: ["Banking", "SBI", "IBPS"] },
        { slug: "quant-aptitude", name: "Quantitative Aptitude", icon: "🔢", description: "Quantitative Aptitude for banking and SSC exams — simplification, DI, percentages, time & work, speed techniques", level: "Beginner", tags: ["Banking", "SSC", "Quant"] },
        { slug: "reasoning-ability", name: "Reasoning Ability", icon: "🧩", description: "Reasoning for banking and SSC exams — puzzles, seating arrangement, syllogism, coding-decoding", level: "Beginner", tags: ["Banking", "SSC", "Reasoning"] },
        { slug: "english-language", name: "English Language", icon: "🔤", description: "English for banking and SSC exams — reading comprehension, cloze test, error spotting, para jumbles", level: "Beginner", tags: ["Banking", "SSC", "English"] },
        { slug: "banking-awareness", name: "General & Banking Awareness", icon: "📰", description: "Banking and general awareness — RBI functions, monetary policy, static GK, current affairs, govt schemes", level: "Beginner", tags: ["Banking", "SSC", "Awareness"] },
        { slug: "ssc-exam", name: "SSC Exam Guide & PYQ", icon: "🏛️", description: "SSC CGL, CHSL, MTS, CPO overview, previous year questions, section strategy, cut-offs", level: "Beginner", tags: ["SSC", "CGL", "CHSL", "PYQ"] },
      { slug: "ssc-cgl", name: "SSC CGL", icon: "📋", description: "Tier I & II — Quant, English, GK, Reasoning for SSC CGL and CHSL", level: "Beginner", tags: ["SSC", "CGL", "Government"] },
        { slug: "rrb-ntpc", name: "RRB NTPC", icon: "🚂", description: "Mathematics, GI & Reasoning, General Awareness for Railway exams", level: "Beginner", tags: ["Railway", "RRB", "Government"] },
      ],
    },
    {
      slug: "civil-services",
      name: "UPSC & Civil Services",
      icon: "🏛️",
      description: "IAS, IPS, IFS and State PSC exams",
      color: "#F43F5E",
      technologies: [
        { slug: "upsc-prelims", name: "UPSC Prelims", icon: "🏛️", description: "GS Paper I & II (CSAT) — History, Geography, Polity, Economy, Science, Current Affairs", level: "Advanced", tags: ["UPSC", "IAS", "CSE"] },
        { slug: "state-psc", name: "State PSC Guide & PYQ", icon: "🏛️", description: "State PSC exams guide — TNPSC, KPSC, MPSC, APPSC, TSPSC — pattern, syllabus, previous year questions", level: "Intermediate", tags: ["State PSC", "TNPSC", "KPSC", "PYQ"] },
      { slug: "upsc-mains", name: "UPSC Mains", icon: "✍️", description: "Essay, GS Papers I-IV, Optional subject strategy and answer writing", level: "Advanced", tags: ["UPSC", "IAS", "Mains"] },
      { slug: "upsc-ethics", name: "Essay + Ethics (GS4)", icon: "🖋️", description: "Essay writing strategy and GS Paper IV Ethics, Integrity & Aptitude — case studies and model answers", level: "Advanced", tags: ["UPSC", "Ethics", "Essay"] },
      { slug: "upsc-interview", name: "UPSC Interview / Personality Test", icon: "🎤", description: "UPSC Personality Test — DAF-based questioning, mock panel prep, do's and don'ts for the interview stage", level: "Advanced", tags: ["UPSC", "Interview", "Personality Test"] },
        { slug: "upsc-geography", name: "UPSC Geography Optional", icon: "🗺️", description: "Geography optional subject — Physical, Human, Indian Geography, plus Paper I/II syllabus, sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "Geography"] },
        { slug: "upsc-psir", name: "UPSC PSIR Optional", icon: "🏛️", description: "Political Science & International Relations optional subject — Political Theory, Indian Government/Politics, Comparative Politics, International Relations, sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "PSIR"] },
        { slug: "upsc-sociology", name: "UPSC Sociology Optional", icon: "👥", description: "Sociology optional subject — Sociological Theory, Research Methods, Indian Society (structure, change, social movements), sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "Sociology"] },
        { slug: "upsc-history", name: "UPSC History Optional", icon: "📜", description: "History optional subject — Ancient/Medieval/Modern Indian History, World History, sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "History"] },
        { slug: "upsc-public-administration", name: "UPSC Public Administration Optional", icon: "🏢", description: "Public Administration optional subject — Administrative Theory, Indian Administration, Public Policy, Comparative & Development Administration, sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "Public Administration"] },
        { slug: "upsc-anthropology", name: "UPSC Anthropology Optional", icon: "🧬", description: "Anthropology optional subject — Social-Cultural Anthropology, Physical Anthropology, Indian Anthropology (tribal communities, social change), sourced from the current official UPSC syllabus", level: "Advanced", tags: ["UPSC", "Optional", "Anthropology"] },
      ],
    },
  ],
  technologies: [],
};

// ─────────────────────────────────────────────────────────
// EXPORTED DATA
// ─────────────────────────────────────────────────────────

// ── NEW PHASE 3 ACADEMIES ──────────────────────────────
const lawAcademy: Academy = {
  slug: "law", title: "Law & Legal Studies", subtitle: "CLAT · Judiciary · Legal Reasoning · Constitution",
  icon: "⚖️", color: "#6366F1",
  description: "Legal fundamentals, Indian Constitution, IPC, contract law, CLAT preparation, and judiciary exam prep.",
  domains: [{ slug: "legal-studies", name: "Legal Studies", icon: "📜", description: "Core law subjects", color: "#6366F1",
    technologies: [
      { slug: "legal-fundamentals", name: "Legal Fundamentals", icon: "📜", description: "Indian legal system, sources of law, court hierarchy, key acts", level: "Beginner", tags: ["Law", "IPC", "Constitution"] },
      { slug: "constitutional-law", name: "Constitutional Law", icon: "🏛️", description: "Preamble, Fundamental Rights, DPSP, Amendment, federalism", level: "Intermediate", tags: ["Constitution", "FRs", "UPSC"] },
      { slug: "clat-prep", name: "CLAT Preparation", icon: "🎯", description: "Legal reasoning, logical reasoning, English, GK for CLAT/AILET", level: "Intermediate", tags: ["CLAT", "AILET", "NLU"] },
      { slug: "aibe-bar-exam", name: "AIBE & Bar Exam Prep", icon: "⚖️", description: "All India Bar Examination — syllabus, 100 MCQ strategy, open book tactics, enrollment to practice guide", level: "Intermediate", tags: ["AIBE", "Bar Exam", "BCI", "Advocate"] },
      { slug: "judiciary-exams", name: "Judiciary Exams (Civil Judge/HJS)", icon: "🏛️", description: "Civil Judge and Higher Judicial Service exams — 3-stage pattern, judgment writing, viva preparation", level: "Advanced", tags: ["Judiciary", "Civil Judge", "HJS", "PCS J"] },
      { slug: "consumer-protection", name: "Consumer Protection", icon: "🛡️", description: "Consumer Protection Act 2019, three-tier redressal, product liability, CCPA, e-commerce", level: "Beginner", tags: ["Consumer Law", "COPRA", "NCDRC"] },
      { slug: "civil-law-procedure", name: "Civil Law (CPC, Contract, TP)", icon: "📜", description: "Code of Civil Procedure, Indian Contract Act, and Transfer of Property Act — core substantive civil law", level: "Intermediate", tags: ["CPC", "Contract Act", "Civil Law"] },
      { slug: "legal-career-growth", name: "Legal Career Growth", icon: "📈", description: "From junior advocate to independent practice — court procedure, drafting, choosing a specialisation, building a client base", level: "Intermediate", tags: ["Career", "Practice", "Specialisation"] },
      { slug: "law", name: "Practical Legal & Compliance Literacy", icon: "💼", description: "Everyday legal awareness for working professionals — employment rights, contracts, consumer forums, data protection, and cyber law", level: "Beginner", tags: ["Employment Law", "Compliance", "Data Protection", "Contracts"] },
    ]
  }],
  technologies: [],
};

const agricultureAcademy: Academy = {
  slug: "agriculture", title: "Agriculture & Organic Farming", subtitle: "Farming · Soil Science · Organic · Agri-Business",
  icon: "🌾", color: "#22C55E",
  description: "Organic farming principles, soil science, horticulture, agri-business, and ICAR/IBPS AFO/NABARD exam preparation.",
  domains: [{ slug: "farming", name: "Farming & Agriculture", icon: "🌱", description: "Core agriculture subjects", color: "#22C55E",
    technologies: [
      { slug: "organic-farming", name: "Organic Farming", icon: "🌿", description: "Organic principles, certification (PGS, India Organic), natural inputs, soil biology", level: "Beginner", tags: ["Organic", "Sustainable", "Certification"] },
      { slug: "soil-science", name: "Soil Science", icon: "🌍", description: "Soil types, texture, structure, pH, nutrients, conservation, land management", level: "Intermediate", tags: ["Soil", "Fertility", "Conservation"] },
      { slug: "horticulture", name: "Horticulture", icon: "🍎", description: "Fruit crops, vegetable crops, floriculture, post-harvest management", level: "Intermediate", tags: ["Horticulture", "Crops", "Post-Harvest"] },
      { slug: "icar-ibps-afo", name: "ICAR JRF / IBPS AFO Exam Prep", icon: "🌾", description: "ICAR JRF, IBPS AFO, NABARD Grade A/B — syllabus, crop production, government schemes, MSP, PM-KISAN", level: "Intermediate", tags: ["ICAR", "IBPS AFO", "NABARD", "Exam"] },
      { slug: "crop-science", name: "Crop Science & IPM", icon: "🌾", description: "Agronomy, major crop varieties, plant pathology, integrated pest management, fertiliser management", level: "Intermediate", tags: ["Agronomy", "Crop Production", "IPM", "Plant Pathology"] },
      { slug: "agri-business", name: "Agri-Business", icon: "📊", description: "Farm economics, APMC, agri-marketing, FPOs, NABARD schemes, food processing", level: "Advanced", tags: ["Agri-Business", "NABARD", "FPO"] },
    ]
  }],
  technologies: [],
};

const financeAcademy: Academy = {
  slug: "finance", title: "Finance & Commerce", subtitle: "CA/CS/CMA · GST · Taxation · Accounting · Investments",
  icon: "💹", color: "#F59E0B",
  description: "Financial accounting, GST, direct taxation, financial markets, and CA/CS/CMA foundation preparation.",
  domains: [{ slug: "finance-core", name: "Finance & Accounting", icon: "💰", description: "Core finance subjects", color: "#F59E0B",
    technologies: [
      { slug: "accounting-basics", name: "Financial Accounting", icon: "📒", description: "Journal entries, ledger, trial balance, final accounts, ratio analysis", level: "Beginner", tags: ["Accounting", "CA Foundation", "B.Com"] },
      { slug: "gst-taxation", name: "GST & Indirect Tax", icon: "🧾", description: "GST framework, GSTR filing, ITC, composition scheme, place of supply", level: "Intermediate", tags: ["GST", "Tax", "GSTR"] },
      { slug: "direct-tax", name: "Direct Tax & Income Tax", icon: "💳", description: "Income tax heads, deductions, TDS, ITR filing, advance tax", level: "Intermediate", tags: ["Income Tax", "TDS", "ITR"] },
      { slug: "financial-markets", name: "Financial Markets", icon: "📈", description: "Equity, debt, mutual funds, SEBI regulations, derivatives basics", level: "Advanced", tags: ["SEBI", "Stocks", "Mutual Funds"] },
      { slug: "ca-cs-foundation", name: "CA/CS/CMA Foundation", icon: "🏅", description: "ICAI/ICSI/ICMAI foundation syllabus — accounts, law, maths, economics", level: "Beginner", tags: ["CA", "CS", "CMA"] },
      { slug: "ca-intermediate", name: "CA Intermediate", icon: "🏅", description: "CA Intermediate — Accounting Standards, Taxation, Audit, Corporate Law, Cost Accounting, Financial Management", level: "Advanced", tags: ["CA", "ICAI", "Articleship", "Accounting"] },
      { slug: "banking-rbi", name: "Banking & RBI Deep Dive", icon: "🏦", description: "RBI monetary policy, Basel III, credit analysis, NPA management, SARFAESI, banking regulation", level: "Intermediate", tags: ["Banking", "RBI", "Credit", "NPA"] },
      { slug: "sebi-nism", name: "SEBI & Financial Markets", icon: "📈", description: "Capital markets, NISM certifications, mutual funds, equity, derivatives, investor protection", level: "Intermediate", tags: ["SEBI", "NISM", "Mutual Funds", "Capital Markets"] },
      { slug: "ca-articleship", name: "CA Articleship", icon: "📇", description: "Registering for and completing the 3-year CA articleship — ICITSS/AICITSS, principal selection, training structure", level: "Intermediate", tags: ["CA", "Articleship", "ICAI"] },
      { slug: "ca-final", name: "CA Final", icon: "🎓", description: "CA Final Groups I & II — Financial Reporting, SFM, Advanced Auditing, Corporate Law, Direct & Indirect Tax, Cost Management", level: "Advanced", tags: ["CA", "CA Final", "ICAI"] },
      { slug: "credit-analysis", name: "Credit Analysis", icon: "🔍", description: "Credit analysis fundamentals — the 5 Cs of credit, financial ratio analysis for lending, NPA assessment, credit rating basics", level: "Intermediate", tags: ["Credit Analysis", "Lending", "Ratios"] },
    ]
  }],
  technologies: [],
};

const telecomAcademy: Academy = {
  slug: "telecom", title: "Telecom & 5G", subtitle: "5G · Networking · Fiber Optics · Wireless · JTO/JE",
  icon: "📡", color: "#0EA5E9",
  description: "Telecom fundamentals, 5G architecture, fiber optics, wireless technologies, and BSNL JTO/JE exam preparation.",
  domains: [{ slug: "telecom-tech", name: "Telecom Technology", icon: "📶", description: "Core telecom technologies", color: "#0EA5E9",
    technologies: [
      { slug: "telco", name: "Telecom Industry Overview", icon: "📶", description: "Telecom industry structure, OSS/BSS, 4G/5G rollout in India, Jio, Airtel, BSNL ecosystem and career paths", level: "Beginner", tags: ["Telecom", "Industry", "5G", "Jio", "BSNL"] },
      { slug: "telecom-fundamentals", name: "Telecom Fundamentals", icon: "📡", description: "Telecom history, GSM/CDMA, spectrum, switching, signaling protocols", level: "Beginner", tags: ["Telecom", "GSM", "Spectrum"] },
      { slug: "wireless-tech", name: "4G/5G & Wireless", icon: "📶", description: "4G LTE architecture, 5G NR, OFDM, beamforming, NR bands, use cases", level: "Intermediate", tags: ["5G", "LTE", "NR"] },
      { slug: "fiber-optics", name: "Fiber Optics", icon: "💡", description: "Fiber types, DWDM, splicing, FTTH/FTTX, optical network design", level: "Intermediate", tags: ["Fiber", "FTTH", "DWDM"] },
      { slug: "networking-protocols", name: "Telecom Networking", icon: "🌐", description: "TCP/IP for telecom, SIP, VoIP, MPLS, SD-WAN, IMS architecture", level: "Advanced", tags: ["SIP", "VoIP", "MPLS"] },
      { slug: "bsnl-jto-prep", name: "BSNL JTO/JE Exam Prep", icon: "📻", description: "Electronics & Communication fundamentals, 4G/5G architecture, GATE strategy, BSNL direct exam pattern", level: "Intermediate", tags: ["BSNL", "JTO", "JE", "GATE", "ECE"] },
    ]
  }],
  technologies: [],
};

const statePscAcademy: Academy = {
  slug: "state-psc", title: "State PSC Exams", subtitle: "TNPSC · KPSC · MPSC · APPSC · TSPSC",
  icon: "🏛️", color: "#8B5CF6",
  description: "Comprehensive preparation for all major state public service commission exams — Group I, II, III, and IV posts.",
  domains: [{ slug: "state-civil-services", name: "State Civil Services", icon: "🏛️", description: "State PSC exam preparation", color: "#8B5CF6",
    technologies: [
      { slug: "tnpsc", name: "TNPSC Prep", icon: "🏛️", description: "Tamil Nadu PSC — Samacheer Kalvi, Tamil language, state-specific GK, Group I-IV", level: "Beginner", tags: ["TNPSC", "Tamil Nadu", "State PSC"] },
      { slug: "kpsc", name: "KPSC Prep", icon: "🏛️", description: "Karnataka PSC — Kannada language, state history/geography/economy, FDA/SDA/KAS", level: "Beginner", tags: ["KPSC", "Karnataka", "KAS"] },
      { slug: "mpsc", name: "MPSC Prep", icon: "🏛️", description: "Maharashtra PSC — Marathi language, state-specific content, Group A/B posts", level: "Beginner", tags: ["MPSC", "Maharashtra", "MCS"] },
      { slug: "appsc", name: "APPSC Prep", icon: "🏛️", description: "Andhra Pradesh PSC — Telugu medium, AP history/economy, Group I/II/III/IV", level: "Beginner", tags: ["APPSC", "Andhra Pradesh"] },
      { slug: "tspsc", name: "TSPSC Prep", icon: "🏛️", description: "Telangana PSC — Telugu medium, Telangana movement, TS economy, Group I/II/III/IV", level: "Beginner", tags: ["TSPSC", "Telangana"] },
    ]
  }],
  technologies: [],
};

const centralExamsAcademy: Academy = {
  slug: "central-exams", title: "Central Govt Exams", subtitle: "CTET · TET · PSU Technical · NDA · CDS",
  icon: "📋", color: "#EC4899",
  description: "CTET, TET teaching exams, PSU technical recruitment (BHEL, NTPC, ONGC), NDA, and other central government examinations.",
  domains: [{ slug: "central-recruitment", name: "Central Recruitment", icon: "📋", description: "Central government examination preparation", color: "#EC4899",
    technologies: [
      { slug: "ctet-paper1", name: "CTET Paper I", icon: "👶", description: "Primary level (Class I-V) — Child Development, Pedagogy, Language I & II, Maths, EVS", level: "Beginner", tags: ["CTET", "TET", "Teaching"] },
      { slug: "ctet-paper2", name: "CTET Paper II", icon: "📚", description: "Elementary level (Class VI-VIII) — CDP, Languages, Science/Social Studies/Maths", level: "Intermediate", tags: ["CTET", "Elementary", "Teaching"] },
      { slug: "psu-technical", name: "PSU Technical Exams", icon: "🏭", description: "BHEL, NTPC, ONGC, BEL, GAIL — technical + aptitude + HR rounds", level: "Intermediate", tags: ["PSU", "BHEL", "NTPC", "ONGC"] },
      { slug: "nda-prep", name: "NDA Preparation", icon: "🎖️", description: "NDA Maths + GAT — detailed topic-wise preparation with PYQs", level: "Intermediate", tags: ["NDA", "Defence", "UPSC"] },
      { slug: "hal-trainee-prep", name: "HAL Design/Management Trainee Prep", icon: "✈️", description: "HAL (Hindustan Aeronautics Limited) DT/MT exam — General Awareness, English & Reasoning, exam strategy, and interview prep; discipline-specific technical syllabus not covered here — see GATE ECE/CSE, Aerospace, and VLSI", level: "Intermediate", tags: ["HAL", "PSU", "Defence", "Trainee Exam"] },
    ]
  }],
  technologies: [],
};

const professionalCertsAcademy: Academy = {
  slug: "professional-certs", title: "Professional Certifications", subtitle: "PMP · ITIL · Scrum · Six Sigma · HR",
  icon: "🏅", color: "#14B8A6",
  description: "Non-tech professional certifications — PMP, ITIL 4, Scrum Master, Six Sigma, SHRM HR, PRINCE2 project management.",
  domains: [{ slug: "professional-development", name: "Professional Development", icon: "🏅", description: "Industry certifications", color: "#14B8A6",
    technologies: [
      { slug: "pmp", name: "PMP Certification", icon: "📊", description: "Project Management Professional — PMBOK 7, predictive/agile/hybrid, 180-question exam", level: "Advanced", tags: ["PMP", "PMI", "Project Management"] },
      { slug: "itil", name: "ITIL 4 Foundation", icon: "⚙️", description: "IT service management — ITIL 4 SVS, four dimensions, practices, 40-MCQ exam", level: "Beginner", tags: ["ITIL", "ITSM", "Service Management"] },
      { slug: "scrum", name: "Scrum & Agile", icon: "🔄", description: "CSM, PSM I, SAFe — Scrum framework, sprints, roles, ceremonies, Agile manifesto", level: "Beginner", tags: ["Scrum", "Agile", "CSM", "PSM"] },
      { slug: "six-sigma", name: "Six Sigma", icon: "📉", description: "DMAIC methodology, Green Belt, Black Belt — quality management and process improvement", level: "Intermediate", tags: ["Six Sigma", "DMAIC", "Quality"] },
    ]
  }],
  technologies: [],
};

const economicsAcademy: Academy = {
  slug: "economics", title: "Economics", subtitle: "Micro · Macro · Indian Economy · RBI Policy · Budget",
  icon: "📊", color: "#F97316",
  description: "Microeconomics, macroeconomics, Indian economy, RBI monetary policy, budget analysis, and international trade for UPSC, banking exams, and MBA.",
  domains: [{ slug: "economics-core", name: "Economics", icon: "📊", description: "Core economics subjects", color: "#F97316",
    technologies: [
      { slug: "micro-economics", name: "Microeconomics", icon: "🔍", description: "Demand/supply, elasticity, market structures, consumer theory, production", level: "Beginner", tags: ["Microeconomics", "Demand", "Supply"] },
      { slug: "macro-economics", name: "Macroeconomics", icon: "🌐", description: "National income, GDP, inflation, unemployment, fiscal policy, monetary policy", level: "Intermediate", tags: ["Macroeconomics", "GDP", "Inflation"] },
      { slug: "indian-economy", name: "Indian Economy", icon: "📈", description: "Planning, economic reforms 1991, sectors, poverty, inequality, budget, schemes", level: "Intermediate", tags: ["Indian Economy", "Reforms", "Budget"] },
      { slug: "international-trade", name: "International Trade", icon: "🌍", description: "BoP, forex, WTO, trade policy, globalisation, FDI/FII in India", level: "Advanced", tags: ["Trade", "WTO", "BoP", "Forex"] },
      { slug: "budget-analysis", name: "Union Budget & Economic Survey", icon: "📋", description: "Fiscal deficit, capex, GDP measurement, inflation, government schemes — UPSC/Banking", level: "Intermediate", tags: ["Budget", "Fiscal Policy", "GDP", "UPSC"] },
      { slug: "rbi-monetary-policy", name: "RBI & Monetary Policy", icon: "🏦", description: "MPC, repo rate, MCLR, G-Secs, BoP, monetary transmission — UPSC and banking exams", level: "Intermediate", tags: ["RBI", "Monetary Policy", "Inflation", "Banking"] },
    ]
  }],
  technologies: [],
};

// Deliberately NOT a skill-drilling or exam-prep academy like everything
// else here -- this is real, honest guidance on starting and running a
// business, in three sectors chosen specifically for being physical,
// regulated, and capital-intensive (genuinely harder to automate away than
// desk-based knowledge work). Each technology is `contentScope: "guide"`
// (3 tabs: overview/fundamentals/advanced) by deliberate, confirmed design
// choice -- approved 2026-09-17 -- not a content gap to fill in later.
// Financing content here cross-references the government_schemes table
// (docs/government-schemes-schema.sql) and the /schemes Navigator rather
// than hardcoding scheme details in prose, since schemes change faster
// than markdown content should be expected to track (PM-KUSUM's Phase 1/2
// transition and PM E-DRIVE's two-wheeler subsidy expiry, both confirmed
// live during this academy's own scoping research, are exactly why).
const entrepreneurshipAcademy: Academy = {
  slug: "entrepreneurship", title: "Entrepreneurship & Business Ventures", subtitle: "EV · Food Processing · Renewable Energy · Dairy & Agri-Processing · Tourism · Manufacturing/MSME · Real Financing Schemes",
  icon: "🚀", color: "#0D9488",
  description: "Real, honest roadmaps for starting and running a business in sectors resilient to AI disruption — EV, food processing/agri-business, renewable energy, dairy & agri-processing, tourism & hospitality, and manufacturing/MSME supply-chain — grounded in genuine, currently-verified government financing and subsidy schemes, not evergreen assumptions.",
  domains: [{ slug: "ai-resilient-ventures", name: "AI-Resilient Ventures", icon: "🚀", description: "Physical, regulated, capital-intensive businesses", color: "#0D9488",
    technologies: [
      { slug: "ev-business", name: "EV Business", icon: "🔋", description: "Starting and scaling an electric vehicle business in India — manufacturing, dealership, and charging infrastructure, with real financing pathways (PM E-DRIVE, SIDBI)", level: "Intermediate", tags: ["EV", "Entrepreneurship", "PM E-DRIVE"], contentScope: "guide" },
      { slug: "food-processing-business", name: "Food Processing & Agri-Business", icon: "🌾", description: "Starting a food processing or agri-business venture — FSSAI licensing, infrastructure, and real financing (PMFME, PM Kisan SAMPADA Yojana, NABARD)", level: "Intermediate", tags: ["Food Processing", "Agri-Business", "PMFME"], contentScope: "guide" },
      { slug: "renewable-energy-business", name: "Renewable Energy Business", icon: "☀️", description: "Starting a solar/renewable energy business — installation, EPC, agrivoltaics, and real financing (PM-KUSUM, IREDA, SIDBI STAR)", level: "Intermediate", tags: ["Renewable Energy", "Solar", "PM-KUSUM"], contentScope: "guide" },
      { slug: "dairy-agri-processing-business", name: "Dairy & Agri-Processing Business", icon: "🐄", description: "Starting a dairy, meat, or animal-feed processing business — infrastructure, licensing, and real financing via AHIDF's interest subvention and credit guarantee", level: "Intermediate", tags: ["Dairy", "Agri-Processing", "AHIDF"], contentScope: "guide" },
      { slug: "tourism-hospitality-business", name: "Tourism & Hospitality Business", icon: "🏨", description: "Starting a hotel, homestay, or tour-operation business — licensing, real financing (Stand-Up India, CGTMSE, dedicated bank hospitality loans), and state-level tourism subsidies", level: "Intermediate", tags: ["Tourism", "Hospitality", "Stand-Up India"], contentScope: "guide" },
      { slug: "manufacturing-supplier-business", name: "Manufacturing & MSME Supplier Business", icon: "🏭", description: "Becoming a component/ancillary supplier into an existing PLI value chain — not starting a PLI business directly. Public procurement quota + NSIC vendor development as the real Day-1 path, ECMS as a real but capital-intensive second pathway, generic MSME financing for unit setup", level: "Intermediate", tags: ["Manufacturing", "MSME", "PLI Supply Chain", "ECMS"], contentScope: "guide" },
    ]
  }],
  technologies: [],
};

const marketingAcademy: Academy = {
  slug: "marketing", title: "Digital Marketing & Growth", subtitle: "SEO · Ads · Analytics · Content · Email",
  icon: "📣", color: "#DB2777",
  description: "Digital marketing from first principles — SEO, Google and Meta ads, GA4 analytics, and content/social/email marketing, with every metric worked through by hand and every platform fact cited to its official source.",
  domains: [{ slug: "digital-marketing", name: "Digital Marketing", icon: "📣", description: "SEO, paid ads, analytics, and content/social/email marketing", color: "#DB2777",
    technologies: [
      { slug: "seo-fundamentals", name: "SEO Fundamentals", icon: "🔍", description: "How search actually works, keyword research by intent, on-page and technical basics, and reading Google Search Console", level: "Beginner", tags: ["SEO", "Search Console", "Core Web Vitals"] },
      { slug: "paid-ads", name: "Paid Ads (Google & Meta Basics)", icon: "💰", description: "The ad auction, campaign structure, match types, and the metrics that actually matter — CPC, CPM, CTR, conversion rate, CPA, ROAS", level: "Beginner", tags: ["Google Ads", "Meta Ads", "PPC"] },
      { slug: "marketing-analytics", name: "Marketing Analytics & GA4", icon: "📊", description: "GA4 events and sessions, UTM parameters, the marketing funnel, CAC, lifetime value, and attribution basics", level: "Intermediate", tags: ["GA4", "Analytics", "Attribution"] },
      { slug: "content-social-email", name: "Content, Social & Email Marketing", icon: "✍️", description: "Content calendars, organic vs. paid social, consent-based email list building, and A/B testing a subject line", level: "Beginner", tags: ["Content Marketing", "Email Marketing", "Social Media"] },
    ]
  }],
  technologies: [],
};

const aerospaceAcademy: Academy = {
  slug: "aerospace", title: "Aeronautical & Aerospace Engineering", subtitle: "Aerodynamics · Propulsion · Orbital Mechanics · ISRO/GATE",
  icon: "🚀", color: "#1D4ED8",
  description: "Flight and space engineering from first principles — aerodynamics, propulsion, orbital mechanics, spacecraft systems, and India-specific career/exam pathways (ISRO, DRDO, GATE AE/AS).",
  domains: [{ slug: "aerospace-core", name: "Aerospace Engineering", icon: "🚀", description: "Core aerospace subjects, foundations through applied systems", color: "#1D4ED8",
    technologies: [
      { slug: "aerospace-foundations", name: "Aerospace Foundations", icon: "📐", description: "Mechanics, vectors, and calculus as applied to flight and orbital problems — the math/physics on-ramp for everything else in this academy", level: "Beginner", tags: ["Mechanics", "Vectors", "Calculus", "Foundations"] },
      { slug: "aerodynamics", name: "Aerodynamics", icon: "🌬️", description: "Airfoils, lift and drag, subsonic vs. supersonic flow", level: "Beginner", tags: ["Aerodynamics", "Airfoils", "Lift", "Drag"] },
      { slug: "propulsion-systems", name: "Propulsion Systems", icon: "🔥", description: "Jet engines, rocket engines, thrust, specific impulse", level: "Intermediate", tags: ["Propulsion", "Jet Engines", "Rockets", "Thrust"] },
      { slug: "flight-mechanics-structures", name: "Flight Mechanics & Aircraft Structures", icon: "✈️", description: "Stability, control, structural loads, and materials — the connective layer between aerodynamics/propulsion and the space side", level: "Intermediate", tags: ["Flight Mechanics", "Stability", "Structures"] },
      { slug: "orbital-mechanics", name: "Orbital Mechanics & Astrodynamics", icon: "🛰️", description: "Kepler's laws, orbital elements, delta-v, transfer orbits", level: "Advanced", tags: ["Orbital Mechanics", "Astrodynamics", "Kepler", "Delta-v"] },
      { slug: "spacecraft-systems", name: "Spacecraft Systems & Mission Design", icon: "🛸", description: "Satellite subsystems, launch vehicles, real mission design — applied space engineering", level: "Advanced", tags: ["Spacecraft", "Launch Vehicles", "Mission Design"] },
      { slug: "aerospace-careers", name: "Aerospace Careers & Exam Pathways", icon: "🎯", description: "ISRO/DRDO/private space (Skyroot, Agnikul) career paths, GATE AE/AS, ISRO Scientist/Engineer 'SC' exam", level: "Beginner", tags: ["Career", "ISRO", "GATE", "DRDO"] },
    ]
  }],
  technologies: [],
};

const vlsiAcademy: Academy = {
  slug: "vlsi", title: "VLSI & Semiconductor Engineering", subtitle: "Digital Design · Verilog/VHDL · Verification · Physical Design",
  icon: "🔬", color: "#64748B",
  description: "Chip design from digital logic to fabrication — HDL, RTL design, functional verification, physical design, analog/mixed-signal, and India-specific career/exam pathways (GATE EC/VLSI, semiconductor industry).",
  domains: [{ slug: "vlsi-core", name: "VLSI Engineering", icon: "🔬", description: "Core VLSI subjects, digital foundations through fabrication and careers", color: "#64748B",
    technologies: [
      { slug: "digital-logic-fundamentals", name: "Digital Logic & Design Fundamentals", icon: "🔢", description: "Boolean algebra, number systems, combinational and sequential logic — the on-ramp for everything else in this academy", level: "Beginner", tags: ["Digital Logic", "Boolean Algebra", "Sequential Logic", "Foundations"] },
      { slug: "hdl-verilog-vhdl", name: "HDL — Verilog & VHDL", icon: "💻", description: "RTL coding, simulation, testbenches, synthesis basics in Verilog and VHDL", level: "Beginner", tags: ["Verilog", "VHDL", "HDL", "RTL"] },
      { slug: "rtl-digital-design", name: "RTL Design & Computer Architecture", icon: "🧩", description: "FSMs, datapath design, pipelining, timing closure", level: "Intermediate", tags: ["RTL", "FSM", "Pipelining", "Architecture"] },
      { slug: "functional-verification", name: "Functional Verification", icon: "✅", description: "SystemVerilog, UVM, coverage-driven verification, assertions", level: "Intermediate", tags: ["Verification", "SystemVerilog", "UVM", "Coverage"] },
      { slug: "physical-design-fabrication", name: "Physical Design & Fabrication", icon: "🏭", description: "Floorplanning, place-and-route, static timing analysis, DFT, fab process nodes", level: "Advanced", tags: ["Physical Design", "STA", "DFT", "Fabrication"] },
      { slug: "analog-mixed-signal", name: "Analog & Mixed-Signal Design", icon: "📈", description: "Op-amps, ADC/DAC, layout matching, noise — the analog track alongside the digital chain", level: "Advanced", tags: ["Analog", "Mixed-Signal", "ADC", "DAC"] },
      { slug: "vlsi-careers", name: "VLSI Careers & Exam Pathways", icon: "🎯", description: "GATE EC (Electronics & Communication) paper — VLSI is not a separate GATE paper — plus India semiconductor-industry roles (Intel, Qualcomm, AMD, Synopsys, Cadence, India Semiconductor Mission fabs)", level: "Beginner", tags: ["Career", "GATE", "Semiconductor", "India"] },
    ]
  }],
  technologies: [],
};

// Deliberately does NOT duplicate Databases, DevOps, or AI Engineering
// content — a full-stack learner needing the database layer, deployment,
// or AI-assisted-dev-tooling depth is cross-linked to those academies'
// existing technologies (via RELATED_TECHNOLOGIES in
// lib/data/relatedTechnologies.ts) rather than that material being rebuilt
// here. Scoped 2026-09-01 specifically to the two genuinely missing pieces:
// Frontend and Backend/Node.js. 11 technologies total (not 12) — an
// originally-proposed standalone "AI-Assisted Development" technology was
// folded into fullstack-integration as a subsection instead of its own
// page, per the approved scoping decision.
const webDevAcademy: Academy = {
  slug: "web-dev", title: "Web Development", subtitle: "JavaScript · React · Node.js",
  icon: "🌐", color: "#0EA5E9",
  description: "Frontend and backend web development — HTML, CSS, JavaScript, TypeScript, React, and Next.js on the frontend; Node.js, Express, REST API design, and authentication on the backend. Deliberately does not duplicate this platform's existing Databases, DevOps, or AI Engineering academies — cross-linked instead of rebuilt.",
  domains: [
    {
      slug: "frontend", name: "Frontend", icon: "🎨", description: "The browser side — markup, styling, and the JavaScript/TypeScript/React stack that turns them interactive", color: "#0EA5E9",
      technologies: [
        { slug: "html", name: "HTML & Semantic Markup", icon: "📄", description: "The structural language of the web — elements, semantic tags, forms, and accessibility fundamentals", level: "Beginner", tags: ["HTML", "Semantic Markup", "Accessibility", "Forms"] },
        { slug: "css", name: "CSS & Modern Layout", icon: "🎨", description: "Styling and layout — the box model, Flexbox, Grid, responsive design, and modern CSS features", level: "Beginner", tags: ["CSS", "Flexbox", "Grid", "Responsive Design"] },
        { slug: "javascript", name: "JavaScript", icon: "📜", description: "The programming language of the browser — syntax, the DOM, closures, async/await, and the event loop", level: "Beginner", tags: ["JavaScript", "ES6+", "DOM", "Async"] },
        { slug: "typescript", name: "TypeScript", icon: "🔷", description: "JavaScript with a static type system — interfaces, generics, and the type-safety guarantees that scale with codebase size", level: "Intermediate", tags: ["TypeScript", "Type Safety", "Generics", "Interfaces"] },
        { slug: "react", name: "React", icon: "⚛️", description: "Component-based UI development — hooks, state, props, and the rendering model underneath them", level: "Intermediate", tags: ["React", "Hooks", "Components", "State"] },
        { slug: "nextjs", name: "Next.js", icon: "▲", description: "The production React framework — rendering strategies (SSR/SSG/ISR), routing, and full-stack React patterns", level: "Advanced", tags: ["Next.js", "SSR", "React Framework", "Routing"] },
      ],
    },
    {
      slug: "backend", name: "Backend", icon: "⚙️", description: "The server side — a JavaScript/TypeScript runtime, HTTP frameworks, API design, and tying a full application together", color: "#0EA5E9",
      technologies: [
        { slug: "nodejs", name: "Node.js", icon: "💚", description: "The JavaScript runtime outside the browser — the event loop, npm, modules, and asynchronous I/O", level: "Beginner", tags: ["Node.js", "Runtime", "Event Loop", "npm"] },
        { slug: "express", name: "Express.js", icon: "🚂", description: "The standard Node.js web framework — routing, middleware, and building an HTTP API server", level: "Intermediate", tags: ["Express", "Middleware", "Routing", "API Server"] },
        { slug: "rest-api-design", name: "REST API Design", icon: "🔌", description: "Framework-agnostic API design principles — resource modeling, HTTP semantics, status codes, versioning, and idempotency", level: "Intermediate", tags: ["REST", "API Design", "HTTP", "Versioning"] },
        { slug: "auth", name: "Authentication & Authorization", icon: "🔐", description: "Identifying and permissioning users — sessions, JWTs, OAuth, and the tradeoffs between stateful and stateless auth", level: "Intermediate", tags: ["Authentication", "JWT", "OAuth", "Sessions"] },
        { slug: "fullstack-integration", name: "Full-Stack Integration & Deployment", icon: "🔗", description: "Wiring frontend, backend, and a database into one deployed application — plus AI-assisted development workflow as a subsection. Cross-links to this platform's Databases and DevOps academies rather than rebuilding that content", level: "Advanced", tags: ["Full-Stack", "Deployment", "Integration", "AI-Assisted Dev"] },
      ],
    },
  ],
  technologies: [],
};

// Alphabetical by title (2026-08-30 mobile UX audit) — was raw
// build-chronology order (the original 10 academies, then every "Phase 3"
// academy appended in the order it was built), which had no relationship
// to how a user would actually look for something in a 20-item list.
// Alphabetical was chosen over a "popularity" or "most relevant" ordering
// because there's no real usage data yet to rank by (Phase 4 audit found
// only 12 total registered users) — alphabetical is the standard,
// zero-maintenance convention for a category list this size, and new
// academies just insert in sorted position instead of accumulating at
// the end indefinitely. The Navbar's desktop dropdown (GROUPS in
// components/layout/Navbar.tsx) is a separate, deliberately curated
// thematic grouping and is NOT reordered by this — only this flat list
// (which /academies, the mobile drawer, and the homepage explorer all
// read directly) was the actual flagged problem.
export const academies: Academy[] = [
  aerospaceAcademy,          // Aeronautical & Aerospace Engineering
  agricultureAcademy,        // Agriculture & Organic Farming
  aiAcademy,                 // AI & ML Engineering
  centralExamsAcademy,       // Central Govt Exams
  cloudAcademy,               // Cloud Platforms
  examsAcademy,               // Competitive Exams
  securityAcademy,            // Cybersecurity
  dataAcademy,                // Data Analytics & BI
  databasesAcademy,           // Databases
  devopsAcademy,              // DevOps & Platform Engineering
  marketingAcademy,           // Digital Marketing & Growth
  economicsAcademy,           // Economics
  entrepreneurshipAcademy,     // Entrepreneurship & Business Ventures
  financeAcademy,             // Finance & Commerce
  healthcareAcademy,          // Health & Hospitality
  essentialsAcademy,          // Human Essentials
  lawAcademy,                 // Law & Legal Studies
  professionalCertsAcademy,   // Professional Certifications
  educationAcademy,           // School & College
  statePscAcademy,            // State PSC Exams
  telecomAcademy,             // Telecom & 5G
  vlsiAcademy,                 // VLSI & Semiconductor Engineering
  webDevAcademy,               // Web Development
];

// Kept only for any external backward-compat imports — education/exams are in main academies array
export const legacyAcademies: Academy[] = [];

export function getAcademy(slug: string): Academy | undefined {
  return academies.find((a) => a.slug === slug);
}

export function getAllTechnologies(): Array<Technology & { academy: string; domain: string }> {
  return academies.flatMap((a) =>
    a.domains.flatMap((d) =>
      d.technologies.map((t) => ({ ...t, academy: a.slug, domain: d.slug }))
    )
  );
}

export function getTechnology(academySlug: string, techSlug: string) {
  const academy = getAcademy(academySlug);
  if (!academy) return undefined;
  for (const domain of academy.domains) {
    const tech = domain.technologies.find(t => t.slug === techSlug);
    if (tech) return { ...tech, academy, domain };
  }
  return undefined;
}
