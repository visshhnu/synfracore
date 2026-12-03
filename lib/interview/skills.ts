// Skills dictionary for JD Match (lib/interview/jdMatch.ts). Each skill's
// `targets` list names the real (role, topic) pairs in lib/data/interview-
// bank/*.ts its questions come from — scripts/validate-interview-bank.mjs
// checks every target here actually exists in the banks, and separately
// reports any bank topic no skill reaches at all (except "ai-era", which
// the aiTools skill below reaches across every role, by design, not by
// exception).
//
// A skill with `targets: []` is intentionally recognized but unmatched to
// any bank topic yet — shown honestly in the UI as "not covered yet"
// rather than silently matching nothing or being left out of detection
// entirely. Go, Java, C/C++, and general machine learning are kept as
// real, detectable skills for exactly this reason: a JD mentioning them is
// worth surfacing to the candidate, even though no interview-bank topic
// backs them yet.
//
// Aliases are lowercase phrases matched on word boundaries (see
// detectSkills in jdMatch.ts) — deliberately conservative on short,
// ambiguous tokens: "go" only as "golang"/"go language" (never the bare
// word "go"), "r" never matched alone, "c" only as "c programming", "ml"
// only paired with the literal phrase "machine learning", and "ai" only
// alongside a second AI-specific term or "artificial intelligence" — a
// bare "ai" would match far too much unrelated text ("maintain", "air",
// job titles, etc.) to be a meaningful signal on its own.

export interface Skill {
  id: string;
  label: string;
  aliases: string[];
  targets: { role: string; topic: string }[];
}

export const skills: Skill[] = [
  // ───────────────────────── DevOps & infrastructure ─────────────────────────
  {
    id: "kubernetes",
    label: "Kubernetes",
    aliases: ["kubernetes", "k8s", "kubectl", "helm chart", "kubernetes cluster"],
    targets: [
      { role: "devops-engineer", topic: "kubernetes" },
      { role: "sre-engineer", topic: "kubernetes-reliability" },
      { role: "platform-engineer", topic: "k8s-multi-tenancy" },
    ],
  },
  {
    id: "docker",
    label: "Docker",
    aliases: ["docker", "containerization", "dockerfile", "container image"],
    targets: [{ role: "devops-engineer", topic: "docker" }],
  },
  {
    id: "terraform",
    label: "Terraform",
    aliases: ["terraform", "infrastructure as code", "iac", "hcl"],
    targets: [
      { role: "devops-engineer", topic: "terraform" },
      { role: "platform-engineer", topic: "iac-at-scale" },
    ],
  },
  {
    id: "ansible",
    label: "Ansible",
    aliases: ["ansible", "ansible playbook", "configuration management"],
    targets: [{ role: "devops-engineer", topic: "ansible" }],
  },
  {
    id: "ci-cd",
    label: "CI/CD",
    aliases: [
      "ci/cd", "ci cd", "continuous integration", "continuous deployment",
      "continuous delivery", "jenkins", "github actions", "gitlab ci", "build pipeline",
      "deployment pipeline", "test automation",
    ],
    targets: [
      { role: "devops-engineer", topic: "ci-cd" },
      { role: "full-stack-developer", topic: "testing-deploy" },
    ],
  },
  {
    id: "git",
    label: "Git",
    aliases: ["git", "version control", "git rebase", "pull request", "merge conflict"],
    targets: [{ role: "devops-engineer", topic: "git" }],
  },
  {
    id: "linux",
    label: "Linux",
    aliases: ["linux", "unix", "bash scripting", "shell scripting", "systemd"],
    targets: [
      { role: "devops-engineer", topic: "linux" },
      { role: "sre-engineer", topic: "linux-performance" },
    ],
  },
  {
    id: "monitoring",
    label: "Monitoring & Observability",
    aliases: [
      "prometheus", "grafana", "monitoring", "observability", "alerting",
      "metrics dashboard", "log aggregation", "datadog", "new relic",
    ],
    targets: [
      { role: "devops-engineer", topic: "monitoring" },
      { role: "sre-engineer", topic: "observability" },
    ],
  },
  {
    id: "opentelemetry",
    label: "OpenTelemetry",
    aliases: ["opentelemetry", "otel", "distributed tracing"],
    targets: [
      { role: "sre-engineer", topic: "observability" },
      { role: "devops-engineer", topic: "monitoring" },
    ],
  },
  {
    id: "incident-response",
    label: "Incident Response",
    aliases: [
      "incident response", "on-call", "oncall", "postmortem", "post-mortem",
      "pagerduty", "incident management", "root cause analysis",
    ],
    targets: [
      { role: "devops-engineer", topic: "incident" },
      { role: "sre-engineer", topic: "incident" },
      { role: "security-engineer", topic: "incident-response" },
    ],
  },
  {
    id: "gitops",
    label: "GitOps",
    aliases: ["gitops", "argocd", "flux", "flux cd"],
    targets: [{ role: "platform-engineer", topic: "gitops" }],
  },
  {
    id: "slo",
    label: "SLOs & Error Budgets",
    aliases: ["slo", "sla", "sli", "error budget", "service level objective", "service level agreement"],
    targets: [{ role: "sre-engineer", topic: "slo-error-budgets" }],
  },
  {
    id: "sre-reliability",
    label: "SRE Reliability Practices",
    aliases: [
      "capacity planning", "toil reduction", "toil", "reliability patterns",
      "circuit breaker", "chaos engineering", "failover testing", "retry pattern",
      "sre", "site reliability",
    ],
    targets: [
      { role: "sre-engineer", topic: "capacity-planning" },
      { role: "sre-engineer", topic: "toil" },
      { role: "sre-engineer", topic: "reliability-patterns" },
    ],
  },
  {
    id: "platform-engineering",
    label: "Platform Engineering",
    aliases: [
      "internal developer platform", "golden path", "developer platform",
      "developer experience", "platform engineering", "self-service infrastructure",
    ],
    targets: [
      { role: "platform-engineer", topic: "idp-golden-paths" },
      { role: "platform-engineer", topic: "dx-metrics" },
    ],
  },
  {
    id: "policy-as-code",
    label: "Policy as Code",
    aliases: ["policy as code", "opa", "open policy agent", "kyverno", "admission controller"],
    targets: [{ role: "platform-engineer", topic: "policy-as-code" }],
  },
  {
    id: "supply-chain-security",
    label: "Software Supply Chain Security",
    aliases: ["supply chain security", "sbom", "sigstore", "slsa", "artifact signing"],
    targets: [{ role: "platform-engineer", topic: "supply-chain-security" }],
  },
  {
    id: "finops",
    label: "Cloud Cost & FinOps",
    aliases: ["finops", "cloud cost optimization", "cost guardrails", "cost optimization", "cloud spend", "cloud cost", "cost optimisation"],
    targets: [
      { role: "platform-engineer", topic: "cost-guardrails" },
      { role: "cloud-architect", topic: "cost-finops" },
    ],
  },

  // ───────────────────────── Cloud & architecture ─────────────────────────
  {
    id: "aws",
    label: "AWS",
    aliases: ["aws", "amazon web services", "ec2", "s3 bucket", "aws lambda", "eks", "ecs", "cloudwatch"],
    targets: [
      { role: "cloud-architect", topic: "well-architected" },
      { role: "cloud-architect", topic: "iam-identity" },
    ],
  },
  {
    id: "azure",
    label: "Azure",
    aliases: ["azure", "microsoft azure", "azure devops", "azure functions", "aks"],
    targets: [
      { role: "cloud-architect", topic: "well-architected" },
      { role: "cloud-architect", topic: "multi-cloud-migration" },
    ],
  },
  {
    id: "gcp",
    label: "Google Cloud (GCP)",
    aliases: ["gcp", "google cloud platform", "google cloud", "bigquery", "gke"],
    targets: [
      { role: "cloud-architect", topic: "well-architected" },
      { role: "cloud-architect", topic: "multi-cloud-migration" },
    ],
  },
  {
    id: "cloud-infrastructure-design",
    label: "Cloud Network, Storage & HA/DR Design",
    aliases: [
      "network design", "vpc", "subnetting", "network architecture", "load balancer",
      "high availability", "disaster recovery", "ha/dr", "failover region",
      "recovery time objective", "recovery point objective",
      "cloud storage", "object storage", "data architecture", "storage tiering",
    ],
    targets: [
      { role: "cloud-architect", topic: "network-design" },
      { role: "cloud-architect", topic: "ha-dr" },
      { role: "cloud-architect", topic: "storage-data" },
    ],
  },
  {
    id: "iam",
    label: "Identity & Access Management",
    aliases: ["iam", "identity and access management", "least privilege", "role-based access control", "rbac"],
    targets: [{ role: "cloud-architect", topic: "iam-identity" }],
  },
  {
    id: "multi-cloud",
    label: "Multi-Cloud & Migration",
    aliases: ["multi-cloud", "multi cloud", "cloud migration", "lift and shift"],
    targets: [{ role: "cloud-architect", topic: "multi-cloud-migration" }],
  },
  {
    id: "security-architecture",
    label: "Security Architecture",
    aliases: ["security architecture", "defense in depth", "zero trust architecture", "threat modeling"],
    targets: [{ role: "cloud-architect", topic: "security-architecture" }],
  },
  {
    id: "well-architected",
    label: "Well-Architected Framework",
    aliases: ["well-architected", "well architected framework", "architecture review"],
    targets: [{ role: "cloud-architect", topic: "well-architected" }],
  },

  // ───────────────────────── Web development ─────────────────────────
  {
    id: "react",
    label: "React",
    aliases: ["react", "react.js", "react hooks", "jsx"],
    targets: [{ role: "full-stack-developer", topic: "react" }],
  },
  {
    id: "nextjs",
    label: "Next.js",
    aliases: ["next.js", "nextjs", "server-side rendering", "app router"],
    targets: [{ role: "full-stack-developer", topic: "nextjs" }],
  },
  {
    id: "node",
    label: "Node.js",
    aliases: ["node.js", "nodejs", "node js", "express.js", "express js"],
    targets: [{ role: "full-stack-developer", topic: "nodejs-express" }],
  },
  {
    id: "typescript",
    label: "TypeScript",
    aliases: ["typescript"],
    targets: [{ role: "full-stack-developer", topic: "typescript" }],
  },
  {
    id: "javascript",
    label: "JavaScript",
    aliases: ["javascript", "es6", "ecmascript", "vanilla js"],
    targets: [{ role: "full-stack-developer", topic: "javascript" }],
  },
  {
    id: "html-css",
    label: "HTML & CSS",
    aliases: ["html", "css", "html5", "css3", "flexbox", "css grid", "responsive design"],
    targets: [
      { role: "full-stack-developer", topic: "html" },
      { role: "full-stack-developer", topic: "css" },
    ],
  },
  {
    id: "rest-api",
    label: "REST API Design",
    aliases: ["rest api", "restful api", "api design", "graphql"],
    targets: [{ role: "full-stack-developer", topic: "rest-api-design" }],
  },
  {
    id: "auth",
    label: "Authentication & Authorization",
    aliases: ["authentication", "authorization", "oauth", "jwt", "single sign-on", "sso"],
    targets: [{ role: "full-stack-developer", topic: "auth" }],
  },
  // ───────────────────────── Databases ─────────────────────────
  {
    id: "sql",
    label: "SQL",
    aliases: ["sql", "sql queries", "joins", "window functions", "stored procedure", "database integration", "orm", "prisma", "sequelize", "anti-join", "ctes", "row_number"],
    targets: [
      { role: "data-analyst", topic: "sql" },
      { role: "data-engineer", topic: "sql" },
      { role: "database-engineer", topic: "sql" },
      { role: "full-stack-developer", topic: "databases" },
      { role: "mis-executive", topic: "sql-joins" },
      { role: "mis-executive", topic: "sql-window-functions" },
    ],
  },
  {
    id: "postgresql",
    label: "PostgreSQL",
    aliases: ["postgresql", "postgres"],
    targets: [{ role: "database-engineer", topic: "postgresql" }],
  },
  {
    id: "mysql",
    label: "MySQL",
    aliases: ["mysql", "mariadb"],
    targets: [{ role: "database-engineer", topic: "mysql" }],
  },
  {
    id: "mongodb",
    label: "MongoDB",
    aliases: ["mongodb", "mongo db", "document database"],
    targets: [{ role: "database-engineer", topic: "nosql-mongodb" }],
  },
  {
    id: "redis",
    label: "Redis",
    aliases: ["redis", "in-memory cache", "redis cache"],
    targets: [{ role: "database-engineer", topic: "nosql-redis" }],
  },
  {
    id: "cassandra",
    label: "Cassandra",
    aliases: ["cassandra", "apache cassandra"],
    targets: [{ role: "database-engineer", topic: "nosql-cassandra" }],
  },
  {
    id: "dynamodb",
    label: "DynamoDB",
    aliases: ["dynamodb", "dynamo db"],
    targets: [{ role: "database-engineer", topic: "nosql-dynamodb" }],
  },
  {
    id: "database-engineering",
    label: "Database Design & Operations",
    aliases: [
      "database design", "schema design", "normalization", "query optimization",
      "database performance", "database replication", "database backup", "indexing strategy",
    ],
    targets: [
      { role: "database-engineer", topic: "database-design" },
      { role: "database-engineer", topic: "indexing-performance" },
      { role: "database-engineer", topic: "replication-backup" },
    ],
  },

  // ───────────────────────── Data analytics & engineering ─────────────────────────
  {
    id: "excel",
    label: "Excel",
    aliases: [
      "excel", "microsoft excel", "pivot table", "vlookup", "xlookup", "index match",
      "sumifs", "countifs", "averageifs", "pivot tables", "dynamic arrays", "advanced excel",
    ],
    targets: [
      { role: "data-analyst", topic: "excel" },
      { role: "mis-executive", topic: "excel-lookups" },
      { role: "mis-executive", topic: "sumifs-countifs" },
      { role: "mis-executive", topic: "excel-logic-text" },
      { role: "mis-executive", topic: "dynamic-arrays" },
      { role: "mis-executive", topic: "pivot-tables" },
    ],
  },
  {
    id: "power-bi",
    label: "Power BI",
    aliases: [
      "power bi", "powerbi", "dax", "calculated column", "calculate function",
      "star schema", "row-level security", "power bi gateway", "power pivot",
    ],
    targets: [
      { role: "data-analyst", topic: "power-bi" },
      { role: "mis-executive", topic: "power-bi-basics" },
      { role: "mis-executive", topic: "power-bi-depth" },
      { role: "mis-executive", topic: "power-pivot" },
    ],
  },
  {
    id: "tableau",
    label: "Tableau",
    aliases: ["tableau", "lod expression", "dashboard action"],
    targets: [
      { role: "data-analyst", topic: "tableau" },
      { role: "mis-executive", topic: "tableau" },
    ],
  },
  {
    id: "pandas",
    label: "Pandas",
    aliases: ["pandas", "python pandas", "dataframe"],
    targets: [{ role: "data-analyst", topic: "pandas" }],
  },
  {
    id: "data-visualization",
    label: "Data Visualization",
    aliases: ["data visualization", "data viz", "dashboarding", "charting"],
    targets: [{ role: "data-analyst", topic: "data-visualization" }],
  },
  {
    id: "statistics",
    label: "Statistics",
    aliases: ["statistics", "statistical analysis", "a/b testing", "hypothesis testing", "p-value"],
    targets: [{ role: "data-analyst", topic: "statistics" }],
  },
  {
    id: "stakeholder-communication",
    label: "Stakeholder Communication",
    aliases: ["stakeholder communication", "stakeholder management", "presenting to stakeholders", "communication skills", "communicate with customers"],
    targets: [{ role: "data-analyst", topic: "stakeholder-communication" }],
  },
  {
    id: "spark",
    label: "Apache Spark",
    aliases: ["spark", "apache spark", "pyspark"],
    targets: [{ role: "data-engineer", topic: "spark" }],
  },
  {
    id: "airflow",
    label: "Apache Airflow",
    aliases: ["airflow", "apache airflow", "workflow orchestration", "dag scheduling"],
    targets: [{ role: "data-engineer", topic: "airflow" }],
  },
  {
    id: "dbt",
    label: "dbt",
    aliases: ["dbt", "data build tool", "analytics engineering"],
    targets: [{ role: "data-engineer", topic: "dbt" }],
  },
  {
    id: "data-engineering-practices",
    label: "Data Modeling & Quality",
    aliases: [
      "data modeling", "data modelling", "dimensional modeling", "star schema",
      "data quality", "data validation",
    ],
    targets: [
      { role: "data-engineer", topic: "data-modeling" },
      { role: "data-engineer", topic: "data-quality" },
    ],
  },
  {
    id: "data-warehouse",
    label: "Cloud Data Warehouses",
    aliases: ["data warehouse", "snowflake", "redshift", "data warehousing"],
    targets: [{ role: "data-engineer", topic: "cloud-warehouses" }],
  },
  {
    id: "batch-streaming",
    label: "Batch & Streaming Data",
    aliases: ["batch processing", "streaming data", "real-time data pipeline", "kafka", "stream processing"],
    targets: [{ role: "data-engineer", topic: "batch-streaming" }],
  },

  // ───────────────────────── Security ─────────────────────────
  {
    id: "security-fundamentals",
    label: "Security Fundamentals",
    aliases: ["security fundamentals", "cybersecurity fundamentals", "information security", "cia triad"],
    targets: [{ role: "security-engineer", topic: "security-fundamentals" }],
  },
  {
    id: "network-security",
    label: "Network Security",
    aliases: ["network security", "firewall", "ids/ips", "intrusion detection", "vpn"],
    targets: [{ role: "security-engineer", topic: "network-security" }],
  },
  {
    id: "soc-siem",
    label: "SOC & SIEM",
    aliases: ["siem", "soc analyst", "security operations center", "splunk", "microsoft sentinel", "threat hunting"],
    targets: [{ role: "security-engineer", topic: "soc-siem" }],
  },
  {
    id: "pen-testing",
    label: "Penetration Testing",
    aliases: ["penetration testing", "pen testing", "ethical hacking", "red team", "vulnerability assessment"],
    targets: [{ role: "security-engineer", topic: "pen-testing" }],
  },
  {
    id: "cloud-security",
    label: "Cloud Security",
    aliases: ["cloud security", "cspm", "cloud security posture management"],
    targets: [{ role: "security-engineer", topic: "cloud-security" }],
  },
  {
    id: "ai-security",
    label: "AI & LLM Security",
    aliases: ["ai security", "llm security", "prompt injection", "agent permissions", "jailbreak"],
    targets: [
      { role: "security-engineer", topic: "ai-security" },
      { role: "ai-engineer", topic: "prompt-security" },
    ],
  },

  // ───────────────────────── AI & LLM engineering ─────────────────────────
  {
    id: "llm",
    label: "LLM Fundamentals",
    aliases: [
      "llm", "large language model", "gpt", "foundation model",
      "prompt engineering", "few-shot prompting", "chain of thought", "system prompt",
    ],
    targets: [{ role: "ai-engineer", topic: "llm-fundamentals" }],
  },
  {
    id: "rag",
    label: "RAG (Retrieval Augmented Generation)",
    aliases: ["rag", "retrieval augmented generation", "vector database", "vector embeddings", "semantic search"],
    targets: [{ role: "ai-engineer", topic: "rag" }],
  },
  {
    id: "ai-agents",
    label: "AI Agents",
    aliases: ["ai agents", "autonomous agents", "agentic", "agents", "tool use", "react agent", "tool calling", "tool-calling", "function calling"],
    targets: [{ role: "ai-engineer", topic: "agents" }],
  },
  {
    id: "mcp",
    label: "Model Context Protocol (MCP)",
    aliases: ["mcp", "model context protocol"],
    targets: [{ role: "ai-engineer", topic: "mcp" }],
  },
  {
    id: "ai-evals",
    label: "AI Evals & LLMOps",
    aliases: [
      "ai evals", "llm evals", "evaluation framework", "golden set", "llm-as-judge",
      "llmops", "llm ops", "prompt versioning", "inference cost", "token cost", "inference latency",
      "evaluation pipeline", "llm evaluation", "model evaluation", "eval suite",
    ],
    targets: [
      { role: "ai-engineer", topic: "evals" },
      { role: "ai-engineer", topic: "llmops" },
      { role: "ai-engineer", topic: "latency-cost" },
    ],
  },
  {
    id: "python",
    label: "Python",
    aliases: ["python"],
    // Deliberately multi-role: a bare "Python" mention means something
    // different depending on the rest of the JD — AI/ML work (ai-engineer),
    // or scripting/automation in an SRE or DevOps role. buildSession's role-
    // affinity scoring picks whichever of these three the rest of the
    // detected skills already point toward, rather than defaulting to AI.
    targets: [
      { role: "ai-engineer", topic: "python-for-ai" },
      { role: "sre-engineer", topic: "toil" },
      { role: "devops-engineer", topic: "linux" },
    ],
  },
  {
    id: "ai-tools",
    label: "AI-Assisted Workflow",
    aliases: [
      "ai coding assistant", "github copilot", "ai pair programming", "using ai responsibly",
      "ai assisted development", "generative ai", "artificial intelligence",
    ],
    targets: [
      { role: "devops-engineer", topic: "ai-era" },
      { role: "sre-engineer", topic: "ai-era" },
      { role: "platform-engineer", topic: "ai-era" },
      { role: "cloud-architect", topic: "ai-era" },
      { role: "ai-engineer", topic: "ai-era" },
      { role: "full-stack-developer", topic: "ai-era" },
      { role: "data-analyst", topic: "ai-era" },
      { role: "data-engineer", topic: "ai-era" },
      { role: "security-engineer", topic: "ai-era" },
      { role: "database-engineer", topic: "ai-era" },
      { role: "hr-behavioural", topic: "ai-era" },
      { role: "campus-placement", topic: "ai-era" },
    ],
  },

  // ───────────────────────── Programming languages (not yet covered) ─────────────────────────
  {
    id: "other-languages",
    label: "Go, Java, C/C++",
    aliases: [
      "golang", "go language", "java programming", "java developer",
      "spring boot", "spring framework", "c programming", "c++", "cpp",
    ],
    targets: [],
  },
  {
    id: "machine-learning",
    label: "Machine Learning",
    aliases: ["machine learning"],
    targets: [],
  },

  // ───────────────────────── CS fundamentals & placement ─────────────────────────
  {
    id: "dsa",
    label: "Data Structures & Algorithms",
    aliases: ["data structures and algorithms", "dsa", "leetcode", "algorithmic complexity", "big-o"],
    targets: [{ role: "campus-placement", topic: "dsa" }],
  },
  {
    id: "aptitude",
    label: "Aptitude & Reasoning",
    aliases: ["quantitative aptitude", "logical reasoning", "aptitude test", "verbal reasoning"],
    targets: [{ role: "campus-placement", topic: "aptitude-reasoning" }],
  },
  {
    id: "cs-fundamentals",
    label: "CS Fundamentals (OS/DBMS/Networks)",
    aliases: [
      "operating systems", "dbms", "computer networks", "oop concepts",
      "object-oriented programming", "cs fundamentals",
    ],
    targets: [{ role: "campus-placement", topic: "cs-basics" }],
  },
  {
    id: "campus-placement-prep",
    label: "Campus Placement Prep",
    aliases: ["campus placement", "fresher interview", "academic projects", "internship experience"],
    targets: [
      { role: "campus-placement", topic: "projects-internships" },
      { role: "campus-placement", topic: "hr-for-freshers" },
    ],
  },

  // ───────────────────────── Behavioral & leadership ─────────────────────────
  {
    id: "leadership",
    label: "Leadership",
    aliases: ["leadership", "mentoring", "managing a team", "delegation", "lead a team", "team lead", "people management"],
    targets: [{ role: "hr-behavioural", topic: "leadership" }],
  },
  {
    id: "teamwork",
    label: "Teamwork & Collaboration",
    aliases: ["teamwork", "collaboration", "team player", "cross-functional collaboration"],
    targets: [{ role: "hr-behavioural", topic: "teamwork-conflict" }],
  },
  {
    id: "self-intro",
    label: "Self-Introduction & Motivation",
    aliases: ["career goals", "why this role", "career motivation"],
    targets: [
      { role: "hr-behavioural", topic: "self-intro" },
      { role: "hr-behavioural", topic: "motivation" },
    ],
  },
  {
    id: "strengths-weaknesses",
    label: "Strengths & Weaknesses",
    aliases: ["strengths and weaknesses", "self-assessment"],
    targets: [{ role: "hr-behavioural", topic: "strengths-weaknesses" }],
  },
  {
    id: "resilience",
    label: "Resilience Under Pressure",
    aliases: ["handling failure", "working under pressure", "deadline pressure", "learning from mistakes", "stress management"],
    targets: [
      { role: "hr-behavioural", topic: "failure" },
      { role: "hr-behavioural", topic: "pressure" },
    ],
  },
  {
    id: "interview-logistics",
    label: "Career Gaps & Interview Logistics",
    aliases: ["career gap", "employment gap", "questions to ask the interviewer"],
    targets: [
      { role: "hr-behavioural", topic: "career-gaps" },
      { role: "hr-behavioural", topic: "questions-for-panel" },
    ],
  },

  // ───────────────────────── Home health medical coding (IP-6) ─────────────────────────
  {
    id: "icd-10-coding",
    label: "ICD-10-CM Coding",
    aliases: ["icd-10", "icd-10-cm", "icd10", "icd coding", "icd-10 codes", "medical coding"],
    targets: [
      { role: "home-health-coder", topic: "icd10-conventions" },
      { role: "home-health-coder", topic: "symptoms-vs-diagnoses" },
    ],
  },
  {
    id: "home-health-coding",
    label: "Home Health Coding",
    aliases: ["home health coding", "home health coder", "home health medical coder", "home health"],
    targets: [
      { role: "home-health-coder", topic: "primary-dx-sequencing" },
      { role: "home-health-coder", topic: "workflow-timing" },
      { role: "home-health-coder", topic: "face-to-face-noa" },
    ],
  },
  {
    id: "pdgm",
    label: "PDGM",
    aliases: ["pdgm", "patient-driven groupings model", "case-mix group", "hh pps"],
    targets: [{ role: "home-health-coder", topic: "primary-dx-sequencing" }],
  },
  {
    id: "oasis",
    label: "OASIS",
    aliases: ["oasis", "oasis-e", "oasis-e1", "oasis-e2", "oasis assessment"],
    targets: [
      { role: "home-health-coder", topic: "oasis-diagnosis-items" },
      { role: "home-health-coder", topic: "oasis-functional-review" },
      { role: "home-health-coder", topic: "oasis-poc-review" },
    ],
  },
  {
    id: "hospice-coding",
    label: "Hospice Coding",
    aliases: ["hospice", "hospice coding", "hope assessment", "hcs-h", "terminal diagnosis"],
    targets: [{ role: "home-health-coder", topic: "hospice-basics" }],
  },
  {
    id: "medical-terminology",
    label: "Medical Terminology & Anatomy for Coders",
    aliases: ["medical terminology", "anatomy coding", "laterality", "drug diagnosis coding"],
    targets: [{ role: "home-health-coder", topic: "terminology-anatomy-pharm" }],
  },
  {
    id: "coding-emr-workflow",
    label: "Coding Workflow Tools (EMR/Coding Queue)",
    aliases: ["coding queue", "wellsky", "hchb", "matrixcare", "axxess", "audit trail", "query tracking"],
    targets: [{ role: "home-health-coder", topic: "emr-tools" }],
  },
  {
    id: "home-health-screening",
    label: "Home Health Screening Call Prep",
    aliases: ["screening call", "recruiter screen", "hr screening"],
    targets: [
      { role: "home-health-coder", topic: "screening-call" },
      { role: "mis-executive", topic: "screening-call" },
    ],
  },
  {
    id: "home-health-managerial",
    label: "Managerial Round Prep",
    aliases: ["managerial round", "audit score", "qa disagreement", "conflicting numbers"],
    targets: [
      { role: "home-health-coder", topic: "managerial-round" },
      { role: "mis-executive", topic: "managerial-round" },
    ],
  },
  {
    id: "coding-compliance-queries",
    label: "Coding Compliance & Documentation Queries",
    aliases: ["uncertain diagnosis", "documentation query", "compliant query", "coding guidelines"],
    targets: [
      { role: "home-health-coder", topic: "uncertain-diagnosis" },
      { role: "home-health-coder", topic: "documentation-queries" },
    ],
  },
  {
    id: "chronic-disease-coding",
    label: "Chronic Disease Combination Coding",
    aliases: [
      "hypertension coding", "diabetes coding", "chronic kidney disease", "heart failure coding",
      "copd coding", "combination codes", "diabetic coding",
    ],
    targets: [
      { role: "home-health-coder", topic: "htn-heart-ckd" },
      { role: "home-health-coder", topic: "diabetes-combination" },
      { role: "home-health-coder", topic: "hf-copd-ckd" },
    ],
  },
  {
    id: "wound-coding",
    label: "Wound & Aftercare Coding",
    aliases: ["wound care coding", "pressure ulcer coding", "surgical wound coding", "aftercare coding", "wound staging"],
    targets: [
      { role: "home-health-coder", topic: "wounds-ulcers" },
      { role: "home-health-coder", topic: "surgical-aftercare" },
      { role: "home-health-coder", topic: "aftercare-vs-injury" },
    ],
  },
  {
    id: "geriatric-coding",
    label: "Falls, Dementia & Oncology History Coding",
    aliases: ["falls history coding", "dementia coding", "neoplasm history coding", "history of malignancy"],
    targets: [{ role: "home-health-coder", topic: "falls-dementia-neoplasms" }],
  },
  {
    id: "home-health-audit",
    label: "Home Health Audit & QA",
    aliases: ["review choice demonstration", "rcd", "adr", "tpe", "home health audit", "home health qa", "targeted probe and educate"],
    targets: [
      { role: "home-health-coder", topic: "audit-rcd" },
      { role: "home-health-coder", topic: "productivity-qa" },
    ],
  },
  {
    id: "long-term-drug-therapy",
    label: "Long-Term Drug Therapy Coding",
    aliases: ["long-term drug therapy", "z79 code", "antibiotic therapy coding"],
    targets: [{ role: "home-health-coder", topic: "infections-drug-therapy" }],
  },
  {
    id: "home-health-certifications",
    label: "Home Health Coding Certifications",
    aliases: ["bchh-c", "bchhc", "cos-c", "home health coding certification"],
    targets: [{ role: "home-health-coder", topic: "certifications" }],
  },

  // ───────────────────────── Senior MIS Executive (IP-6) ─────────────────────────
  {
    id: "power-query",
    label: "Power Query",
    aliases: ["power query", "data cleaning excel", "unpivot", "query folding"],
    targets: [{ role: "mis-executive", topic: "power-query" }],
  },
  {
    id: "vba-macros",
    label: "VBA / Macros",
    aliases: ["vba", "macros", "macro", "excel automation"],
    targets: [{ role: "mis-executive", topic: "excel-governance" }],
  },
  {
    id: "reconciliation",
    label: "Reconciliation & KPI Design",
    aliases: ["reconciliation", "kpi design", "data reconciliation", "report automation"],
    targets: [{ role: "mis-executive", topic: "reconciliation-kpi" }],
  },
  {
    id: "mis-stakeholder-management",
    label: "MIS Stakeholder Management",
    aliases: ["stakeholder management mis", "conflicting numbers", "ad-hoc reporting", "dashboard"],
    targets: [{ role: "mis-executive", topic: "stakeholder-handling" }],
  },
  {
    id: "google-sheets",
    label: "Google Sheets",
    aliases: ["google sheets", "query function", "importrange", "arrayformula", "apps script"],
    targets: [{ role: "mis-executive", topic: "google-sheets" }],
  },
  {
    id: "python-mis-skill",
    label: "Python for MIS",
    aliases: ["python for mis", "pandas merge", "python automation reporting"],
    targets: [{ role: "mis-executive", topic: "python-for-mis" }],
  },
  {
    id: "mis-domain-modules",
    label: "MIS Domain Modules (Sales/Finance/HR/Ops)",
    aliases: [
      "sales mis", "finance mis", "hr mis", "operations mis", "ar ageing", "attrition rate",
      "run-rate", "turnaround time", "sla compliance",
    ],
    targets: [
      { role: "mis-executive", topic: "domain-modules-sales" },
      { role: "mis-executive", topic: "domain-modules-finance" },
      { role: "mis-executive", topic: "domain-modules-hr" },
      { role: "mis-executive", topic: "domain-modules-operations" },
    ],
  },
  {
    id: "mis-governance",
    label: "MIS Governance at Scale",
    aliases: ["data dictionary", "data governance", "access control reporting", "data model power pivot"],
    targets: [{ role: "mis-executive", topic: "governance-scale" }],
  },
  {
    id: "erp-crm-data",
    label: "ERP/CRM Data Cleanup",
    aliases: ["sap", "tally prime", "crm export", "lead deduplication", "gstr-1", "gstr-3b"],
    targets: [{ role: "mis-executive", topic: "erp-crm-data" }],
  },
  {
    id: "mis-presentations",
    label: "MIS Presentations & Reporting Decks",
    aliases: ["executive summary", "business review deck", "monthly review deck", "chart choice"],
    targets: [{ role: "mis-executive", topic: "presentations" }],
  },
  {
    id: "banking-mis",
    label: "Banking MIS",
    aliases: ["banking mis", "incentive slab", "dpd bucket", "branch-wise mis", "rm-wise mis"],
    targets: [{ role: "mis-executive", topic: "banking-mis" }],
  },
  {
    id: "mis-senior-responsibilities",
    label: "Senior MIS Responsibilities",
    aliases: ["sop writing", "request intake", "mis leadership", "reviewing junior analysts"],
    targets: [{ role: "mis-executive", topic: "senior-responsibilities" }],
  },

  // ───────────────────────── Communication test prep (IP-7 Part C) ─────────────────────────
  {
    id: "communication-test-formats",
    label: "Spoken/Written English Test Formats",
    aliases: ["sentence repeat", "sentence build", "spoken english assessment", "versant"],
    targets: [{ role: "communication-test", topic: "test-formats" }],
  },
  {
    id: "communication-retell",
    label: "Passage Retelling Practice",
    aliases: ["passage retelling", "retell practice"],
    targets: [{ role: "communication-test", topic: "retell-practice" }],
  },
  {
    id: "communication-email-writing",
    label: "Workplace Email Writing",
    aliases: ["email writing test", "workplace email"],
    targets: [{ role: "communication-test", topic: "email-writing" }],
  },
  {
    id: "communication-pacing",
    label: "Pacing & Pronunciation for Spoken Tests",
    aliases: ["pacing", "pronunciation", "fluency score"],
    targets: [{ role: "communication-test", topic: "pacing-pronunciation" }],
  },
];
