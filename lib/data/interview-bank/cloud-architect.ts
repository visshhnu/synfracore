import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/cloud/{architecture-
// patterns,cloud-fundamentals,aws-vpc,networking-security,aws-iam,aws-rds,
// aws-s3,cost-optimization,multi-cloud,cloud-security,landing-zones}/* and
// public/content/ai/llmops/* for the ai-era topic. No text copied verbatim
// from any source; every answer is original wording built around the same
// underlying facts. Kept provider-neutral where possible — AWS/Azure/GCP
// services are named only as concrete examples, not as the point of the
// question. Evergreen by design: no hard-coded version numbers, dates, or
// salary figures.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── well-architected (6: 2 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-well-architected-001",
    role: "cloud-architect",
    topic: "well-architected",
    level: "fresher",
    question: "When would you actually recommend a hybrid or multi-cloud setup over just using a single public cloud provider for everything?",
    answer:
      "Default to a single public cloud for most workloads unless something concrete overrides that default — a genuine regulatory or data-residency constraint that forces part of the system to stay on infrastructure the organization directly controls, meaningful existing infrastructure investment that makes a full migration impractical in the near term, or a specific, named requirement for a best-of-breed service only available from a different provider. Absent one of those concrete reasons, splitting across providers or keeping infrastructure on-premises adds real, ongoing operational cost — more platforms to secure, monitor, and staff for — purely to hedge against a vague, unquantified worry rather than a defined need. The architectural default should be the simpler single-cloud option, with the burden of proof on whatever specific reason is pushing toward something more complex.",
    lookFor: [
      "defaults to a single public cloud unless a concrete, named reason overrides that default",
      "names at least one real driver — regulatory/data-residency, existing infrastructure investment, or a specific best-of-breed service gap",
      "frames splitting across providers as adding real ongoing cost, not adopted just to hedge a vague worry",
    ],
    lesson: { academy: "cloud", technology: "cloud-fundamentals", section: "fundamentals" },
  },
  {
    id: "cloud-architect-well-architected-002",
    role: "cloud-architect",
    topic: "well-architected",
    level: "fresher",
    question: "A teammate says 'we're going hybrid cloud for better resilience.' What's actually confused about that sentence, and why does the confusion matter in an interview answer?",
    answer:
      "Hybrid cloud specifically means one public cloud provider connected to infrastructure the organization still physically runs itself — an on-premises data center linked to a cloud environment, commonly seen when an existing system can't be migrated all at once. That's a genuinely different thing from using multiple public cloud providers simultaneously with no on-premises component at all, which is what 'multi-cloud' actually refers to. The practical distinction that matters: hybrid always involves infrastructure the organization still physically operates and maintains, while multi-cloud is purely a set of vendor relationships between providers nobody on the team operates directly. Using the two terms interchangeably in an answer is a real tell that the concepts were memorized as a pair of buzzwords rather than genuinely understood, which is exactly the kind of answer that loses credibility with an interviewer who actually knows the difference.",
    lookFor: [
      "correctly defines hybrid cloud as one public cloud connected to infrastructure the organization still physically operates",
      "correctly defines multi-cloud as multiple public cloud providers with no on-premises component required",
      "explains why conflating the two terms in an interview answer is a credibility-damaging tell, not just a minor slip",
    ],
    lesson: { academy: "cloud", technology: "cloud-fundamentals", section: "overview" },
  },
  {
    id: "cloud-architect-well-architected-003",
    role: "cloud-architect",
    topic: "well-architected",
    level: "mid",
    question: "A team wants to adopt CQRS for a service with modest, roughly balanced read and write traffic. What's your actual pushback, and when would CQRS genuinely earn its complexity?",
    answer:
      "CQRS splits the read and write models of a system apart, which pays off specifically when those two workloads have genuinely different scaling shapes — a read-heavy pattern that would benefit from a denormalized, query-optimized view that would be awkward and slow to serve directly off a normalized write-side schema. For a service with ordinary, balanced CRUD traffic, that asymmetry simply isn't present, so the cost CQRS adds — two separate data models to keep consistent, an eventual-consistency lag between write and read sides, meaningfully more moving infrastructure — buys nothing that a single, simpler data model wasn't already handling perfectly well. The actual signal to listen for in a proposal is a specific, named asymmetry driving the need, not a general sense that CQRS is a sophisticated pattern worth having for its own sake.",
    lookFor: [
      "explains CQRS earns its complexity specifically when read and write workloads have a genuinely different scaling shape",
      "names the real cost CQRS adds — two data models, eventual-consistency lag, more infrastructure",
      "insists on a specific, named asymmetry justifying it, not a general sense that it's a sophisticated pattern worth adopting",
    ],
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "intermediate" },
  },
  {
    id: "cloud-architect-well-architected-004",
    role: "cloud-architect",
    topic: "well-architected",
    level: "mid",
    question: "You're designing a multi-step business process as a Saga across several services. Step 3 of 5 fails. Walk through what actually needs to happen.",
    answer:
      "A Saga breaks what would be a single distributed transaction into a sequence of independent local transactions, each one committing on its own and then triggering the next step. When step 3 fails partway through, there's no single database-style rollback available across all five steps at once — instead, compensating actions have to run for steps 1 and 2 specifically, in reverse order, deliberately undoing whatever each of them already committed, such as releasing an inventory reservation that was already placed or reversing a payment authorization that already went through. The part that genuinely has to be designed ahead of time, not improvised in the moment a failure actually happens, is exactly what each step's compensating action looks like — by the time step 3 is actually failing in production, there's no time left to figure out how to safely undo step 2 from scratch.",
    lookFor: [
      "explains a Saga has no single atomic rollback — compensating transactions have to run for already-completed steps instead",
      "explains compensations run in reverse order, undoing specific prior effects (e.g. releasing a reservation, reversing a payment)",
      "stresses compensating logic has to be designed ahead of time per step, not improvised after a failure actually happens",
    ],
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "fundamentals" },
  },
  {
    id: "cloud-architect-well-architected-005",
    role: "cloud-architect",
    topic: "well-architected",
    level: "mid",
    question: "What are the actual core cloud services that stay conceptually the same across AWS, Azure, and GCP, even though the product names differ, and why does recognizing this matter for an architect?",
    answer:
      "Underneath different product names, every major provider offers essentially the same core categories: virtual compute instances, object storage, a managed Kubernetes offering, an identity and access management system, a serverless function execution service, and a managed relational database service. Recognizing this matters because it means the actual architectural thinking — how to structure network isolation, how to scope least-privilege access, when object storage is the right fit versus a database — transfers across providers even when the exact product name and API surface don't. An architect who only knows one provider's specific product names, rather than the underlying concept each one represents, has a much harder time evaluating a genuinely different provider or a migration, since the thinking they'd need has to be relearned from scratch rather than simply remapped onto new names.",
    lookFor: [
      "names the actual shared core categories — compute, object storage, managed Kubernetes, IAM, serverless functions, managed relational database",
      "explains the underlying architectural thinking transfers across providers even when product names don't",
      "explains why only knowing one provider's product names (not the underlying concept) makes evaluating another provider genuinely harder",
    ],
    lesson: { academy: "cloud", technology: "cloud-fundamentals", section: "intermediate" },
  },
  {
    id: "cloud-architect-well-architected-006",
    role: "cloud-architect",
    topic: "well-architected",
    level: "senior",
    question: "A service with several external dependencies needs to handle partial failure gracefully, not just a total outage. How would you actually design for that, concretely, rather than discovering the real behavior for the first time during an incident?",
    answer:
      "Three concrete mechanisms, each addressing a different part of the problem: a circuit breaker on each dependency so a repeatedly-failing call stops being attempted and instead fails immediately, rather than tying up resources waiting on something known to be unhealthy; bulkheads that isolate each dependency's own resource pool — its own thread pool or connection pool — so one struggling dependency can't starve resources that healthy dependencies also need; and an explicit, pre-decided degradation behavior per feature, deciding ahead of time exactly what a user actually sees if one specific non-critical dependency is down, rather than whatever the code happens to do by accident when that path is hit for the first time in production. The real differentiator between a team that handles this well and one that doesn't isn't the specific mechanisms chosen — it's whether this was deliberately designed and tested ahead of time, or whether the actual behavior under partial failure is being discovered live, for the first time, during a real incident.",
    lookFor: [
      "names circuit breakers, bulkheads, and pre-decided graceful degradation as distinct mechanisms, not one generic 'add retries' answer",
      "explains what each mechanism specifically addresses — failing fast, isolating resource pools, defined user-facing behavior",
      "frames 'designed ahead of time' versus 'discovered during an incident' as the real differentiator, not the specific tools chosen",
    ],
    followUp: "Which of these three would you prioritize first if you could only implement one before a launch deadline?",
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "advanced" },
  },

  // ───────────────────────── network-design (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-network-001",
    role: "cloud-architect",
    topic: "network-design",
    level: "fresher",
    question: "What's the actual difference between a public subnet and a private subnet in a cloud network, and why does a database almost always belong in the private one?",
    answer:
      "The difference comes down entirely to the subnet's route table, not anything about the subnet itself — a public subnet has a route sending internet-bound traffic out through an internet gateway, which also means resources in it can, if also assigned a public address, be reached directly from the internet. A private subnet has no such direct route; anything inside it can only reach the internet outbound through something like a NAT gateway, and crucially, nothing on the internet can initiate a connection into it directly at all. A database almost always belongs in the private subnet because it should never need to be reached by an inbound connection from the open internet in the first place — only from application servers that are themselves inside the network, and placing it in a public subnet would mean its only actual protection against direct internet access is a security-group rule, rather than the network path simply not existing at all.",
    lookFor: [
      "explains the distinction is the subnet's route table (route to an internet gateway versus not), not some other property",
      "explains a private subnet can still reach outbound via something like a NAT gateway, but nothing can initiate an inbound connection",
      "explains why a database belongs there — it should never need a direct inbound path from the internet in the first place",
    ],
    lesson: { academy: "cloud", technology: "aws-vpc", section: "fundamentals" },
  },
  {
    id: "cloud-architect-network-002",
    role: "cloud-architect",
    topic: "network-design",
    level: "mid",
    question: "What's the actual functional difference between a security group and a network ACL, and why would you ever want both instead of just picking the stricter one?",
    answer:
      "A security group applies at the individual instance level and is stateful — if you explicitly allow outbound traffic to somewhere, the matching inbound response traffic is automatically allowed back in without needing a separate rule for it — and it can only specify allow rules, never explicit denies. A network ACL applies at the subnet level and is stateless, meaning return traffic has to be explicitly allowed in both directions separately, but it can express both allow and deny rules, evaluated in a defined order. Running both isn't redundant: the ACL gives you a coarse, subnet-wide layer that can explicitly block a specific known-bad address range for everything in that subnet regardless of any individual instance's own security group, while the security group gives fine-grained, per-instance control — losing the ACL layer means a single instance's misconfigured security group is the only thing standing between the subnet and a bad actor, with no second layer behind it.",
    lookFor: [
      "explains security groups are stateful and instance-level, ACLs are stateless and subnet-level",
      "explains ACLs can express explicit deny rules while security groups can only allow",
      "explains why running both provides defense in depth rather than being redundant — a coarse subnet-wide layer plus fine-grained per-instance control",
    ],
    lesson: { academy: "cloud", technology: "aws-vpc", section: "intermediate" },
  },
  {
    id: "cloud-architect-network-003",
    role: "cloud-architect",
    topic: "network-design",
    level: "mid",
    question: "An application team insists every service-to-service call inside your VPC should go over plain HTTP since 'it's internal traffic, nobody outside can see it anyway.' What's the actual flaw in that reasoning?",
    answer:
      "The flaw is treating 'outside the network boundary' as the only threat worth defending against — internal traffic is genuinely visible to anything already inside that same network boundary, whether that's a compromised instance, a misconfigured peering connection to another network, or an insider with legitimate access to the environment who shouldn't be able to read traffic between two unrelated services. Trusting the network perimeter alone as the security boundary means a single compromised component anywhere inside it can observe or tamper with every other internal call, with nothing internal actually verifying who's really talking to whom. Encrypting service-to-service traffic even inside the perimeter, along with actually authenticating each call rather than trusting it purely because it originated from inside the network, is what a genuine zero-trust posture looks like in practice, as opposed to relying entirely on the boundary itself holding.",
    lookFor: [
      "identifies the flaw as treating the network perimeter as the only thing worth defending, ignoring threats already inside it",
      "names at least one concrete internal threat — a compromised instance, bad peering, insider access",
      "explains the zero-trust alternative — encrypt and authenticate internal calls too, not just trust traffic because it's internal",
    ],
    lesson: { academy: "cloud", technology: "networking-security", section: "intermediate" },
  },
  {
    id: "cloud-architect-network-004",
    role: "cloud-architect",
    topic: "network-design",
    level: "senior",
    question: "Two business units are being merged, each with their own existing VPC using overlapping IP address ranges. They need to actually communicate with each other now. What's the real problem here, and what are your actual options?",
    answer:
      "Overlapping CIDR ranges make direct peering between the two networks fundamentally impossible — peering connections route based on IP address ranges, and if both networks claim the same address space, there's no way to express an unambiguous route between them at all, regardless of how the peering connection itself is configured. The real options are re-addressing one of the two networks entirely, which is the cleanest long-term fix but is a genuinely disruptive migration touching every resource with a hardcoded internal address or DNS entry pointing at the old range; or introducing a NAT-based or proxy-based translation layer between the two networks, which avoids re-addressing anything but adds a permanent piece of translation infrastructure that every future cross-network connection now has to route through and depend on. Neither option is free, and the actual deciding factor is usually the real cost of a full re-addressing migration versus the ongoing operational cost of maintaining a translation layer indefinitely — not just the strict seniority of the network of options.",
    lookFor: [
      "explains why overlapping CIDR ranges make direct peering fundamentally impossible, not just inconvenient",
      "names re-addressing one network as the clean but genuinely disruptive option",
      "names a NAT/proxy-based translation layer as the alternative, with its own ongoing operational cost",
    ],
    followUp: "How would you decide which of the two networks should be the one re-addressed, if that's the path chosen?",
    lesson: { academy: "cloud", technology: "aws-vpc", section: "advanced" },
  },

  // ───────────────────────── iam-identity (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "cloud-architect-iam-001",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "fresher",
    question: "Why do most cloud providers recommend using roles rather than long-term user credentials for an application that needs to call other cloud services?",
    answer:
      "A long-term credential — an access key tied to a user — doesn't expire on its own, has to be manually rotated by someone remembering to do it, and if it ever leaks into a log, a public repository, or a misconfigured config file, it remains fully usable by an attacker until someone notices and revokes it, which could be a very long time. A role instead gets assumed temporarily, issuing short-lived tokens that automatically expire on their own after a limited window, with no long-term secret sitting anywhere in application code or configuration that could leak in the first place. The practical consequence: a leaked short-lived token from a role has a naturally bounded window of usefulness to an attacker, while a leaked long-term credential stays exploitable indefinitely until someone actively catches and revokes it.",
    lookFor: [
      "explains long-term credentials don't expire on their own and remain usable indefinitely if leaked until manually revoked",
      "explains a role issues short-lived, automatically-expiring tokens instead, with no long-term secret stored anywhere",
      "connects this to the practical consequence — a bounded exposure window for a leaked role token versus unbounded for a leaked long-term credential",
    ],
    lesson: { academy: "cloud", technology: "aws-iam", section: "fundamentals" },
  },
  {
    id: "cloud-architect-iam-002",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "fresher",
    question: "What does 'least privilege' actually mean in IAM policy design, and why is 'grant broad access now, narrow it later if it becomes a problem' the wrong order to do this in?",
    answer:
      "Least privilege means granting an identity exactly the specific permissions it actually needs to do its job, nothing broader, which requires knowing in advance what the identity genuinely needs to do rather than guessing generously and hoping it's enough. Doing it in the reverse order — granting broad access now and narrowing later — almost never actually happens in practice, because narrowing an already-working permission set requires someone to go back, prove exactly which of the broad permissions are genuinely unused, and risk breaking something real in the process of removing them, which is a much higher-friction, lower-priority task than the original grant ever was. The practical result of starting broad is that overly permissive access tends to become the permanent, unexamined default, not a temporary starting point anyone circles back to fix — which is exactly the opposite of what least privilege is supposed to produce.",
    lookFor: [
      "defines least privilege as granting exactly what's needed, determined in advance, not a broad default narrowed later",
      "explains why narrowing broad access later almost never actually happens in practice",
      "explains the practical result — overly broad access becomes the permanent unexamined default, not a temporary starting point",
    ],
    lesson: { academy: "cloud", technology: "aws-iam", section: "overview" },
  },
  {
    id: "cloud-architect-iam-003",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "mid",
    question: "An identity has an Allow policy granting it access to a resource, but a separate organization-wide guardrail policy applies to the same account. Who actually wins if there's a conflict, and why does the ordering matter for how you reason about access?",
    answer:
      "An explicit deny anywhere in the applicable set of policies always wins over any allow, no matter which policy the deny came from or how specific or broad that policy is — this is the one rule that overrides everything else in the evaluation. Beyond that, an organization-wide guardrail policy doesn't grant access on its own at all; it sets an outer ceiling that an identity's own specific permissions can never exceed, regardless of how generously that identity's own policy is written. This matters for how you actually reason about access: you can't determine what an identity can really do by reading its own attached policy in isolation — you also have to check whether any broader guardrail silently caps it below what its own policy appears to allow, which is exactly the kind of gap that produces a confusing 'why can't this clearly-permitted identity actually do the thing its policy says it should be able to do' support ticket.",
    lookFor: [
      "explains an explicit deny anywhere always wins over any allow, regardless of source",
      "explains an organization-wide guardrail sets an outer ceiling rather than granting access itself",
      "connects this to needing to check guardrails separately, not just an identity's own attached policy, to know real effective access",
    ],
    lesson: { academy: "cloud", technology: "aws-iam", section: "intermediate" },
  },
  {
    id: "cloud-architect-iam-004",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "mid",
    question: "A service account's permissions look correct in every policy document you can find, yet a specific API call still gets denied. Where do you actually look next?",
    answer:
      "Before assuming the documented policies are wrong, check for a policy that isn't attached directly to the identity at all but still applies — a resource-based policy attached to the target resource itself, which for cross-account or certain same-account scenarios has to independently allow the action as well, completely separately from whatever the calling identity's own policy already says. Also check for any session-level restriction applied when the identity's temporary credentials were actually issued, since a session policy can further restrict what an already-permitted identity can do for that specific session, below what its underlying identity policy would otherwise allow. The actual debugging discipline here is checking every layer that has to say yes simultaneously — identity policy, resource policy, any guardrail, any session restriction — rather than assuming the one policy document you already found and read carefully is the complete picture.",
    lookFor: [
      "names a resource-based policy on the target resource as something that must independently allow the action too",
      "names a session-level policy restriction as another layer that can further limit an already-permitted identity",
      "frames the debugging approach as checking every layer that must simultaneously say yes, not trusting one already-read document",
    ],
    lesson: { academy: "cloud", technology: "aws-iam", section: "troubleshooting" },
  },
  {
    id: "cloud-architect-iam-005",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "senior",
    question: "You're designing identity for a new platform expected to grow from 5 engineers to 200 over two years. What specifically about your IAM design today would break at that scale if you don't plan for it now?",
    answer:
      "Individually managing permissions per person, which is entirely workable with 5 people where everyone roughly knows everyone's role, becomes genuinely unmanageable well before 200 — nobody can realistically audit 200 individually-tuned permission sets for drift, and the inevitable result is permissions granted once for a specific legitimate reason that nobody ever revokes once that reason no longer applies, because no one owns reviewing it. The design that actually scales is grouping identities by role rather than by person from the very start, attaching policies to roles rather than individuals, and having people's effective access change automatically as their role assignment changes rather than requiring someone to manually edit their individual permission set — plus building in a recurring access review from day one, even when it feels like unnecessary overhead with only 5 people, specifically because retrofitting a review process onto 200 already-individually-configured identities is a dramatically harder project than building it in from the start.",
    lookFor: [
      "explains per-person permission management is workable at small scale but becomes unauditable well before 200 people",
      "proposes role-based grouping from the start, so access changes with role assignment rather than manual per-person edits",
      "explains why building in a recurring access review from day one matters, even though it feels unnecessary at small scale",
    ],
    followUp: "How would you migrate an already-individually-configured set of 50 identities to a role-based model without a risky big-bang cutover?",
    lesson: { academy: "cloud", technology: "aws-iam", section: "advanced" },
  },
  {
    id: "cloud-architect-iam-006",
    role: "cloud-architect",
    topic: "iam-identity",
    level: "senior",
    question: "An organization operates across two different cloud providers and wants a single sign-on experience with consistent identity management across both, rather than maintaining separate user accounts per provider. How would you actually architect this?",
    answer:
      "The core architectural move is federating identity through one central identity provider that both clouds trust, rather than creating and maintaining separate native user accounts inside each provider's own identity system — a person authenticates once against the central identity provider, and each cloud then trusts an assertion from that central provider (through a standard protocol like OIDC or SAML) instead of managing its own independent copy of that person's credentials and access level. The real payoff of this design shows up specifically when someone leaves the organization or changes role: revoking or updating their access happens once, at the central identity provider, and that change propagates to every federated cloud automatically, rather than someone having to remember to separately update two (or more) completely independent per-provider identity systems that could easily drift out of sync with each other if even one update is missed.",
    lookFor: [
      "explains federating identity through one central provider that both clouds trust, rather than separate native accounts per cloud",
      "names a standard federation protocol (OIDC/SAML) as the actual mechanism, not just 'use the same password'",
      "explains the real payoff — a single offboarding/role-change update propagates everywhere, rather than needing separate per-provider updates",
    ],
    lesson: { academy: "cloud", technology: "multi-cloud", section: "overview" },
  },

  // ───────────────────────── ha-dr (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-hadr-001",
    role: "cloud-architect",
    topic: "ha-dr",
    level: "fresher",
    question: "What's the actual difference between a managed database's standby replica (for high availability) and a read replica, and why would mixing them up in a design review be a real mistake?",
    answer:
      "A high-availability standby stays synchronously replicated with the primary and exists purely to take over automatically if the primary fails — it's not readable at all during normal operation, since its entire purpose is being an exact, instantly-promotable backup, not serving traffic. A read replica is asynchronously replicated, is genuinely readable, and exists to offload read traffic from the primary during normal operation, but because its replication is asynchronous, it can lag behind the primary by a meaningful amount and typically isn't the primary's designated automatic failover target. Mixing these up in a design review is a real mistake because assuming the read replica serving your reports also provides automatic failover protection — when it doesn't — leaves a production system with no actual tested failover path at all, discovered only once a real primary failure happens and nothing takes over automatically.",
    lookFor: [
      "explains a standby is synchronous, unreadable during normal operation, and exists purely for automatic failover",
      "explains a read replica is asynchronous, readable, offloads read traffic, but isn't the automatic failover target",
      "explains the real risk of confusing them — assuming failover protection exists when it doesn't",
    ],
    lesson: { academy: "cloud", technology: "aws-rds", section: "fundamentals" },
  },
  {
    id: "cloud-architect-hadr-002",
    role: "cloud-architect",
    topic: "ha-dr",
    level: "fresher",
    question: "What's the practical difference between RTO and RPO, and why does a business stakeholder need to actually give you numbers for both, not just one?",
    answer:
      "Recovery Time Objective answers how long the system can actually be down before the business impact becomes unacceptable — a measure of acceptable downtime. Recovery Point Objective answers how much recent data the business can afford to lose if a failure happens right now — a measure of acceptable data loss, completely independent of how fast you recover. A system can have an excellent RTO (back up in minutes) and a terrible RPO (losing the last several hours of data) at the same time, or the reverse, and architecting for only one of the two numbers can leave the other one badly unaddressed without anyone noticing until an actual failure makes the gap obvious. Getting concrete numbers for both from the actual business stakeholder, rather than the engineering team guessing at what's 'probably fine,' is what lets the recovery architecture be deliberately designed around real requirements instead of an assumption nobody explicitly agreed to.",
    lookFor: [
      "defines RTO as acceptable downtime duration and RPO as acceptable data loss, as two genuinely independent measures",
      "explains a system can be strong on one and weak on the other simultaneously",
      "explains why concrete numbers need to come from the business, not be guessed by engineering",
    ],
    lesson: { academy: "cloud", technology: "aws-rds", section: "overview" },
  },
  {
    id: "cloud-architect-hadr-003",
    role: "cloud-architect",
    topic: "ha-dr",
    level: "mid",
    question: "A service runs Multi-AZ for high availability already. A stakeholder now asks whether it also needs multi-region. How do you actually frame that decision rather than defaulting to 'more redundancy is always better'?",
    answer:
      "Multi-AZ already protects against the most common real failure mode — a single data-center-scale event within one region — at relatively low added cost and complexity, and it's the right default baseline for the large majority of services. Multi-region is a meaningfully larger step up in both cost and architectural complexity, and it's justified by a specific, named requirement: a genuine regulatory or data-residency need spanning multiple geographies, latency requirements for genuinely global users that a single region's physical location can't satisfy, or a business-continuity requirement that explicitly states a full regional outage specifically cannot be tolerated. The framing that actually serves the stakeholder is naming the real added cost and conflict-resolution complexity multi-region brings, then asking directly which specific requirement is driving the question — not defaulting to 'yes, more redundancy is always better,' which treats a real architectural tradeoff as if it were free.",
    lookFor: [
      "explains Multi-AZ already covers the most common failure mode (data-center-scale) at relatively low cost, as the right default",
      "frames multi-region as needing a specific, named justification — regulatory/residency, genuine global latency need, or an explicit business-continuity requirement",
      "pushes back on 'more redundancy is always better' by naming the real added cost and complexity multi-region introduces",
    ],
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "overview" },
  },
  {
    id: "cloud-architect-hadr-004",
    role: "cloud-architect",
    topic: "ha-dr",
    level: "senior",
    question: "Your organization has a documented, approved multi-region failover architecture, but it's never actually been exercised under real conditions — only reviewed on a diagram. As the architect, how do you actually get genuine confidence in it before it's needed for real?",
    answer:
      "A diagram and an approved design document are a claim about what should happen, not evidence of what actually would happen — the only way to close that gap is deliberately exercising the real failover path under controlled conditions, which means a genuine, scheduled game-day exercise that actually fails the primary region (or a close, safe simulation of it) and observes whether the secondary region genuinely absorbs the real resulting load, whether DNS or routing failover actually completes within the RTO the business was promised, and whether data replication lag at the moment of failover stays inside the promised RPO. This has to be done with explicit executive sign-off given the genuine business risk of the exercise itself, a pre-tested rollback plan decided in advance rather than improvised if something goes wrong mid-exercise, and a scheduled, clearly communicated window — treating it with the same seriousness as any other change that could itself cause a real outage, not as a casual drill. Without actually doing this, 'we have a DR plan' is a documented intention, not a verified capability.",
    lookFor: [
      "explains a diagram/document is a claim, not evidence — the gap only closes by actually exercising the failover under controlled conditions",
      "names concrete things to verify during the exercise — real load absorption, failover completing within the promised RTO, replication lag within the promised RPO",
      "requires explicit sign-off, a pre-tested rollback plan, and a scheduled communicated window, treating the exercise itself as a real risk",
    ],
    followUp: "The game-day exercise reveals the actual RTO is double what was promised. What do you do with that finding?",
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "troubleshooting" },
  },

  // ───────────────────────── storage-data (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-storage-001",
    role: "cloud-architect",
    topic: "storage-data",
    level: "fresher",
    question: "A team wants to store user-uploaded files directly in their relational database as large binary blobs, reasoning that it's simpler than managing a separate storage system. What's the actual problem with this?",
    answer:
      "A relational database is optimized for structured, queryable data with transactional guarantees across many small, fast operations — large binary files inflate the database's storage footprint and, more importantly, every backup, replication, and restore operation now has to move that same bulk binary data along with the actual structured data the database is supposed to be optimized for, slowing all of them down measurably as the files grow in size and number. Object storage is purpose-built specifically for this — storing and retrieving large files cheaply and reliably, with the database instead holding just a reference (a URL or an object key) pointing at where the actual file lives. The practical result of blobs-in-the-database at real scale is a database that's slow to back up and slow to restore for reasons that have nothing to do with its actual structured, transactional workload, purely because of files it was never actually optimized to hold in the first place.",
    lookFor: [
      "explains storing large binaries bloats the database and slows down backup/replication/restore operations",
      "explains object storage is purpose-built for files, with the database holding just a reference instead",
      "connects this to a real, measurable scaling problem, not just a stylistic preference",
    ],
    lesson: { academy: "cloud", technology: "aws-s3", section: "fundamentals" },
  },
  {
    id: "cloud-architect-storage-002",
    role: "cloud-architect",
    topic: "storage-data",
    level: "mid",
    question: "An object storage bucket holding years of infrequently-accessed log archives is costing noticeably more than expected every month. What's the actual lever here, and why doesn't simply deleting old data feel like the right first move?",
    answer:
      "Object storage typically offers multiple storage tiers at meaningfully different price points based on access frequency and retrieval speed — a default 'hot' tier priced for frequent, instant access, and progressively cheaper 'cold' or 'archive' tiers priced for data that's rarely accessed and can tolerate a slower retrieval time when it is occasionally needed. Logs sitting untouched for years are a textbook case for an automated lifecycle policy that moves objects into a colder, cheaper tier after a defined age, without anyone manually managing the transition object by object. Deleting isn't the right first move specifically because the data might still have a real retention requirement — a compliance obligation, an occasional audit need — that storage tiering satisfies at a small fraction of the hot-tier cost, while outright deletion is irreversible and removes the option entirely if that retention need turns out to actually matter later.",
    lookFor: [
      "names storage tiering (lifecycle policies moving data to a cheaper, colder tier) as the actual lever, not deletion",
      "explains why this fits infrequently-accessed data specifically — much cheaper storage, acceptable slower retrieval when occasionally needed",
      "explains why deletion is the wrong first move — a real retention requirement might exist, and deletion is irreversible",
    ],
    lesson: { academy: "cloud", technology: "aws-s3", section: "intermediate" },
  },
  {
    id: "cloud-architect-storage-003",
    role: "cloud-architect",
    topic: "storage-data",
    level: "mid",
    question: "A team is choosing between a managed relational database and a managed NoSQL document store for a new service, and they're deciding purely based on which one 'feels more modern.' What should actually drive this decision?",
    answer:
      "The actual deciding factors are the shape of the data and the shape of the access patterns, not how modern either option feels. A relational database earns its place when the data has genuine structural relationships that need to be queried flexibly and consistently — joining across related entities, enforcing real transactional guarantees across multiple related writes at once. A document store earns its place when the access pattern is predictable and largely key-based, the schema genuinely varies between records or evolves frequently, and horizontal write scaling matters more than flexible cross-entity querying. Picking based on which one feels more modern, rather than which one actually fits the real data shape and access pattern, routinely produces a service fighting its own database — forcing relational-style joins onto a document store that wasn't built for them, or forcing a rigid relational schema onto data that's genuinely variable and would be far more naturally modeled as flexible documents.",
    lookFor: [
      "names data shape and access pattern as the actual deciding factors, not perceived modernity",
      "explains when relational earns its place — genuine relationships, flexible queries, transactional guarantees across related writes",
      "explains when a document store earns its place — predictable key-based access, variable schema, horizontal write scaling",
    ],
    lesson: { academy: "cloud", technology: "aws-rds", section: "intermediate" },
  },
  {
    id: "cloud-architect-storage-004",
    role: "cloud-architect",
    topic: "storage-data",
    level: "senior",
    question: "An application reads a file it just wrote to object storage milliseconds earlier and sometimes gets a 'not found' or a stale version. What's actually going on, and how do you design around it rather than just retrying and hoping?",
    answer:
      "This is a consistency-model issue, not a bug in the storage service itself — some object storage systems historically offered only eventual consistency for certain operations, meaning a write isn't instantly guaranteed to be visible to every subsequent read from every location immediately, and reading back a file right after writing it can race against that propagation delay. Simply retrying blindly can mask the symptom often enough to seem like it's fixed while leaving the underlying race condition fully intact, ready to resurface intermittently under slightly different timing or load. The actual design fix is not depending on immediate read-after-write consistency for a code path where it matters — passing the object's own version identifier or ETag forward explicitly through the application rather than re-fetching 'the latest version' blindly, or restructuring the flow so the writer itself hands the just-written data forward directly instead of asking a potentially-lagging storage read to independently re-confirm what was just written moments earlier.",
    lookFor: [
      "identifies this as a consistency-model issue (read-after-write timing), not a storage-service bug",
      "explains why blind retrying can mask the symptom without actually fixing the underlying race condition",
      "proposes a concrete design fix — passing an explicit version/ETag forward, or avoiding a blind re-read entirely in that flow",
    ],
    lesson: { academy: "cloud", technology: "aws-s3", section: "advanced" },
  },

  // ───────────────────────── cost-finops (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-cost-001",
    role: "cloud-architect",
    topic: "cost-finops",
    level: "fresher",
    question: "What does FinOps actually mean, and why is it described as a practice involving engineering, finance, and business together rather than something finance alone can own?",
    answer:
      "FinOps is the practice of bringing real financial accountability to cloud spending, specifically so engineering, finance, and business teams can make genuinely informed, data-driven decisions about spending together, rather than cost decisions happening in isolation on one side with no visibility from the others. Finance alone can't own this because finance typically doesn't have the technical context to judge whether a specific spending pattern reflects a genuine architectural need or avoidable waste — that judgment requires engineering's technical understanding. Engineering alone can't own it either, because engineers often lack visibility into the actual dollar cost of their technical decisions until a bill arrives well after the fact, by which point the decision is already baked into running infrastructure. FinOps exists specifically to close that gap by putting real cost visibility in front of the people who are actually making the technical decisions that drive it, in something closer to real time.",
    lookFor: [
      "defines FinOps as bringing real financial accountability and data-driven decision-making to cloud spending",
      "explains why finance alone lacks the technical context to judge whether spending reflects genuine need or waste",
      "explains why engineering alone typically lacks real-time visibility into the cost consequences of its own decisions",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "fundamentals" },
  },
  {
    id: "cloud-architect-cost-002",
    role: "cloud-architect",
    topic: "cost-finops",
    level: "fresher",
    question: "A team wants to eliminate cloud waste. What's the actual first step before picking any specific cost-saving technique like reserved capacity or spot instances?",
    answer:
      "The first step is genuinely seeing where the money is actually going — real, granular visibility into spend broken down by service, by team, by workload — before touching any specific optimization technique at all, because picking a technique before understanding the actual spending pattern is picking a solution before confirming what the real problem even is. A team might reach straight for reserved-capacity discounts purely because that's the first technique they've heard of, while the real waste is sitting somewhere else entirely — oversized instances nobody's resized in years, or resources that were spun up for a project that ended months ago and were simply never torn down. Discovery has to come before optimization, specifically because optimizing the wrong thing first wastes real effort while the actual biggest cost driver keeps running completely unaddressed in the background.",
    lookFor: [
      "names real spend visibility/discovery as the actual first step, before any specific optimization technique",
      "explains why picking a technique first risks solving the wrong problem",
      "gives a concrete example of real waste that visibility alone would surface — oversized instances, abandoned resources",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "overview" },
  },
  {
    id: "cloud-architect-cost-003",
    role: "cloud-architect",
    topic: "cost-finops",
    level: "mid",
    question: "A team wants to commit to a 3-year reserved-capacity discount on their current compute footprint to lock in savings immediately. What would make you push back on the timing here?",
    answer:
      "A commitment this long locks in payment for a specific capacity baseline over a genuinely long horizon, and committing against today's footprint assumes that footprint is both correctly sized right now and will stay roughly the same shape for the full three years — two assumptions that are each independently risky for a team whose workload or architecture might meaningfully change well before the term is up. If the current footprint already includes oversized, unoptimized resources, the commitment simply locks in a discounted rate on that same waste for three years rather than fixing it, and if the actual workload shifts significantly during that period — a re-architecture, a major feature deprecated, a shift to a different instance family — the organization can end up paying for committed capacity it's no longer actually using at all. The right sequence is right-sizing the current footprint first, and seriously considering a shorter commitment term or a more flexible, less rigid instance-family-agnostic commitment option if there's genuine uncertainty about how stable the workload shape will stay over the full term.",
    lookFor: [
      "explains the commitment assumes today's footprint is both correctly sized and stable for the full term, which is risky",
      "explains committing against an unoptimized baseline locks in a discount on waste rather than fixing it",
      "proposes right-sizing first and/or considering a shorter or more flexible commitment given genuine workload uncertainty",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "intermediate" },
  },
  {
    id: "cloud-architect-cost-004",
    role: "cloud-architect",
    topic: "cost-finops",
    level: "senior",
    question: "Leadership wants every engineering team's cloud cost tracked and reported individually, but several teams share the same underlying infrastructure — a shared database cluster, a shared Kubernetes cluster — with no clean way to split that specific bill by team today. How do you actually architect for this, rather than just producing an estimate everyone quietly distrusts?",
    answer:
      "An estimate nobody trusts is worse than useless, because it creates the appearance of accountability without the substance, and teams quickly learn which numbers to ignore rather than act on. The actual architecture needed is enforced, consistent tagging or labeling applied at the point every resource is created — not retrofitted later as a reporting exercise — so that usage on genuinely shared infrastructure can be attributed by real, measured consumption (actual CPU/memory usage per namespace on a shared cluster, actual query volume or storage consumption per tenant on a shared database) rather than an arbitrary even split across however many teams happen to share it. Where true per-team attribution genuinely isn't technically possible for some specific shared resource, that has to be stated explicitly and reported as a clearly-labeled shared cost line, rather than quietly estimated and presented with the same false precision as the costs that actually can be measured directly — false precision anywhere in the report undermines trust in the parts of the report that are genuinely accurate.",
    lookFor: [
      "explains an untrustworthy estimate is worse than useless — it creates false accountability that teams learn to ignore",
      "proposes enforced tagging/labeling at creation time plus real measured consumption for shared infrastructure, not an arbitrary even split",
      "explains that where true attribution isn't possible, that should be stated explicitly as a shared cost line, not presented with false precision",
    ],
    lesson: { academy: "cloud", technology: "cost-optimization", section: "advanced" },
  },

  // ───────────────────────── multi-cloud-migration (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-multicloud-001",
    role: "cloud-architect",
    topic: "multi-cloud-migration",
    level: "fresher",
    question: "What are the actual main drivers that lead organizations into multi-cloud, and why is 'most multi-cloud is accidental rather than planned' an important thing to know as an architect?",
    answer:
      "The genuine drivers are avoiding over-dependence on a single vendor for something business-critical, a regulatory or data-sovereignty requirement spanning multiple jurisdictions, a specific best-of-breed service gap where a particular provider offers something genuinely unmatched elsewhere, and — very commonly in practice — a merger or acquisition that brings together two organizations already on different clouds. Knowing that most real-world multi-cloud setups arrive through that last path, rather than being deliberately planned from scratch, matters because it changes how an architect should approach one: a planned multi-cloud strategy can be designed cleanly around a clear driver from day one, while an inherited, acquisition-driven multi-cloud estate usually needs to be rationalized and simplified over time rather than treated as an intentional target architecture worth preserving and building further on top of as-is.",
    lookFor: [
      "names the real drivers — vendor lock-in avoidance, regulatory/data-sovereignty needs, a specific best-of-breed gap, and M&A",
      "specifically identifies M&A as the most common real-world path into multi-cloud, not primarily deliberate planning",
      "explains why this matters — an inherited multi-cloud estate usually needs rationalizing, not treating as an intentional target",
    ],
    lesson: { academy: "cloud", technology: "multi-cloud", section: "fundamentals" },
  },
  {
    id: "cloud-architect-multicloud-002",
    role: "cloud-architect",
    topic: "multi-cloud-migration",
    level: "fresher",
    question: "What's a 'cloud-agnostic' architecture, and what's the actual tradeoff it forces an architect to accept?",
    answer:
      "A cloud-agnostic design deliberately avoids provider-specific managed services in favor of open, portable alternatives that work roughly the same way regardless of provider — running your own Kubernetes rather than a fully managed, provider-specific container service, or a self-managed open-source database rather than a provider's own proprietary managed database variant. The real tradeoff is giving up the operational convenience and deeper feature set that a provider's own managed service genuinely offers — automatic patching, tighter native integration with that provider's other services, deep managed scaling — in exchange for the ability to actually move the workload to a different provider later without a full rewrite. That tradeoff is only worth making when real portability is an actual, concrete requirement driving the decision, not adopted by default 'just in case,' since the operational cost of self-managing what a provider would otherwise handle for you is real and ongoing, not a one-time price paid once.",
    lookFor: [
      "explains cloud-agnostic design avoids provider-specific managed services in favor of portable, open alternatives",
      "explains the real tradeoff — giving up a provider's operational convenience and deeper feature set in exchange for portability",
      "concludes this tradeoff is only worth making when portability is a genuine concrete requirement, not a default 'just in case' choice",
    ],
    lesson: { academy: "cloud", technology: "multi-cloud", section: "interview" },
  },
  {
    id: "cloud-architect-multicloud-003",
    role: "cloud-architect",
    topic: "multi-cloud-migration",
    level: "mid",
    question: "A team maintains the same Terraform codebase across two cloud providers using separate provider blocks, and considers this to mean they've 'solved' multi-cloud. What's the actual limitation here that a shared Terraform codebase doesn't address?",
    answer:
      "A shared Terraform codebase genuinely helps with the mechanics of provisioning — one language, one tool, a consistent workflow across both providers — but the underlying cloud primitives it's provisioning are still fundamentally different between providers underneath that shared syntax: different IAM models, different networking constructs, different default behaviors for what looks like an equivalent resource type on paper. The abstraction Terraform provides is real but genuinely leaky — a module written to feel provider-agnostic on the surface still has to account for each provider's actual underlying differences somewhere inside it, and that complexity doesn't disappear just because the top-level syntax looks unified across both clouds. Terraform having solved the provisioning tooling problem is a real, meaningful improvement, but it's a different and smaller problem than the deeper operational one — a team still needs genuine working knowledge of each provider's actual primitives to operate what gets provisioned, troubleshoot it when something breaks, and reason correctly about its real behavior day to day.",
    lookFor: [
      "acknowledges the real benefit — unified tooling and workflow across providers — without overstating it",
      "explains the underlying cloud primitives still differ meaningfully between providers beneath the shared syntax",
      "distinguishes solving the provisioning-tooling problem from the deeper operational problem of actually knowing and operating each provider",
    ],
    lesson: { academy: "cloud", technology: "multi-cloud", section: "intermediate" },
  },
  {
    id: "cloud-architect-multicloud-004",
    role: "cloud-architect",
    topic: "multi-cloud-migration",
    level: "senior",
    question: "You're migrating a critical legacy system to a new cloud platform gradually, routing an increasing percentage of traffic to the new system over time rather than cutting over all at once. Beyond the routing layer itself, what else has to be in place for this to actually stay safe in production?",
    answer:
      "The routing layer that splits traffic between old and new is necessary but nowhere near sufficient on its own. A genuinely safe gradual migration also needs shadow-traffic comparison before any real cutover — running the new system against real production requests and comparing its output against the legacy system's actual answers for the same requests, without yet depending on the new system's response for anything real, specifically to catch discrepancies before any real user is affected by them. It needs the traffic split itself controlled through a feature flag or equivalent mechanism, so shifting the percentage, or rolling the whole migration back entirely, doesn't require a fresh code deployment under pressure during an active incident. And if both the old and new systems can touch overlapping data during the transition window, there needs to be an explicit, pre-decided plan for data consistency during that specific window — which system is authoritative for which data, and how discrepancies between them get reconciled — rather than discovering a real data-consistency gap only after it's already caused a problem for an actual user.",
    lookFor: [
      "explains the routing layer alone is necessary but not sufficient for a genuinely safe gradual migration",
      "names shadow-traffic comparison against real requests, before any real cutover, as a specific concrete mechanism",
      "names feature-flag-controlled routing for fast rollback, and an explicit data-consistency plan for the overlap window, as the other required pieces",
    ],
    followUp: "The shadow comparison reveals the new system disagrees with the legacy system on 2% of requests. How do you decide whether that's safe to proceed with?",
    lesson: { academy: "cloud", technology: "architecture-patterns", section: "real-world-scenarios" },
  },

  // ───────────────────────── security-architecture (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-security-001",
    role: "cloud-architect",
    topic: "security-architecture",
    level: "fresher",
    question: "What's the Shared Responsibility Model, and why does the actual dividing line between provider and customer responsibility shift depending on which specific service you're using?",
    answer:
      "The Shared Responsibility Model splits security obligations between the cloud provider, who's responsible for the physical security of data centers, the underlying hardware, and the virtualization layer beneath whatever you're running, and the customer, who's responsible for their own data, their identity and access configuration, and depending on the service, the operating system and application layer sitting on top. Where exactly that line falls shifts with how managed the specific service is — using a raw virtual machine puts OS patching and hardening squarely on the customer, while using a fully managed database service shifts that same OS-level responsibility onto the provider instead, since the customer never directly touches the underlying machine at all for that service. Understanding this shifting line matters concretely because a customer who assumes the provider is handling something the provider actually expects the customer to handle for that specific service has a real, unaddressed security gap — one that often goes unnoticed until an actual incident exposes exactly where the assumption was wrong.",
    lookFor: [
      "explains the provider/customer split — physical/hardware/virtualization versus data/identity/and sometimes OS and application layer",
      "explains the actual dividing line shifts based on how managed the specific service is",
      "gives a concrete example of the line shifting — a raw VM versus a fully managed service",
    ],
    lesson: { academy: "cloud", technology: "cloud-security", section: "fundamentals" },
  },
  {
    id: "cloud-architect-security-002",
    role: "cloud-architect",
    topic: "security-architecture",
    level: "mid",
    question: "A security review flags that your organization's cloud environment has no consistent baseline for logging, encryption defaults, or account structure — every team set theirs up independently when they first provisioned their own environment. What's the actual architectural fix, and why doesn't just publishing a standard solve it?",
    answer:
      "Publishing a written standard relies entirely on every team that's already provisioned their own environment going back and retrofitting it to match — a slow, easy-to-deprioritize process with no actual enforcement behind it, and every new team spun up after the standard is published still has to remember and correctly apply it themselves from scratch. The actual architectural fix is a landing zone — a pre-configured environment template that bakes in the logging, encryption, and account-structure baseline by construction, so a new environment is correct from the moment it's created rather than needing to be checked against a standard after the fact. This doesn't retroactively fix environments that already exist independently of the landing zone, which still need their own separate remediation effort, but it does structurally stop the problem from continuing to grow with every single new environment provisioned going forward.",
    lookFor: [
      "explains why a published standard alone relies on voluntary retrofitting with no real enforcement",
      "names a landing zone — a pre-configured environment template baking in the baseline by construction — as the actual fix",
      "acknowledges this doesn't retroactively fix already-existing environments, but stops the problem from growing with new ones",
    ],
    lesson: { academy: "cloud", technology: "cloud-security", section: "intermediate" },
  },
  {
    id: "cloud-architect-security-003",
    role: "cloud-architect",
    topic: "security-architecture",
    level: "mid",
    question: "Why do most mature cloud landing zone designs put security tooling, logging, and networking in their own dedicated accounts or subscriptions, separate from the accounts where actual application workloads run?",
    answer:
      "Separating security, logging, and networking into their own dedicated accounts means a compromise of an application workload's own account doesn't automatically give an attacker access to the audit logs recording what they just did, or to the security tooling that's supposed to be watching for exactly that kind of activity — if those lived in the same account as the compromised workload, an attacker with enough access could potentially tamper with or disable the very logging and security controls meant to detect and respond to them. This separation also makes blast radius genuinely containable in a structural way: a problem inside one application's own workload account stays contained to that account's boundary by default, rather than threatening the shared logging and security infrastructure every other team and workload also depends on. The actual principle at work is that the systems responsible for detecting and investigating a compromise shouldn't be reachable by whatever gets compromised in the first place.",
    lookFor: [
      "explains the risk of security/logging tooling living in the same account as a compromised workload — it could be tampered with or disabled",
      "explains the structural blast-radius containment this separation provides",
      "articulates the underlying principle — detection/response infrastructure shouldn't be reachable by whatever it's meant to detect",
    ],
    lesson: { academy: "cloud", technology: "landing-zones", section: "fundamentals" },
  },
  {
    id: "cloud-architect-security-004",
    role: "cloud-architect",
    topic: "security-architecture",
    level: "senior",
    question: "Your organization wants to adopt a zero-trust security architecture across its cloud environment. What does that actually mean architecturally, beyond being a marketing term, and what would you concretely check to tell whether an environment genuinely has it versus just claims to?",
    answer:
      "Architecturally, zero trust means no request is implicitly trusted purely because of where it came from — not because it originated inside the corporate network, not because it came from an already-authenticated session five minutes ago — every single request gets independently verified and authorized on its own merits at the point it's actually made, rather than inheriting trust from the network perimeter or an earlier successful authentication. The concrete things to actually check, rather than trusting the label: does internal service-to-service traffic still get encrypted and independently authenticated even though it never leaves the 'trusted' internal network; does an identity's access get continuously evaluated against current context — device posture, location, current risk signals — rather than a single login decision granting broad standing access for the rest of that session; and is network segmentation genuinely enforced down to the smallest reasonable unit, rather than one large 'trusted' internal zone where anything inside it can freely reach everything else inside it once it's past the outer perimeter. An environment that still has one big trusted internal zone, no matter how it's labeled, hasn't actually implemented zero trust regardless of what the architecture diagram's title says.",
    lookFor: [
      "defines zero trust as no implicit trust based on network location or a past authentication — every request independently verified",
      "names concrete checks — encrypted/authenticated internal traffic, continuous context-based evaluation rather than one-time login trust, genuine fine-grained segmentation",
      "explicitly distinguishes the label from the actual architecture — a labeled 'zero trust' environment with one large trusted internal zone hasn't actually implemented it",
    ],
    followUp: "Where would you start if you inherited an environment with one large trusted internal zone and a mandate to move toward real zero trust?",
    lesson: { academy: "cloud", technology: "cloud-security", section: "advanced" },
  },

  // ───────────────────────── ai-era (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "cloud-architect-ai-era-001",
    role: "cloud-architect",
    topic: "ai-era",
    level: "fresher",
    question: "A product team wants to add an LLM-backed feature and asks you, as the cloud architect, what's actually different about hosting this compared to a typical web API they've built before. What do you tell them?",
    answer:
      "The biggest structural difference is the compute itself — a typical web API runs comfortably on ordinary CPU-based instances that scale out cheaply and quickly, while serving an LLM at any real volume generally needs GPU-backed compute, which is scarcer, meaningfully more expensive per unit, and doesn't scale out as cheaply or instantly as adding another small CPU instance would. The second difference is request shape: a typical API call finishes in milliseconds, while an LLM call can take seconds, which changes what 'normal' latency and timeout configuration even look like, and changes how you think about concurrent request handling and capacity planning for the service. Framing this early, before any infrastructure decisions get made, is what lets the team plan realistically around GPU availability and genuinely different latency expectations, rather than discovering both the hard way once the feature is already built and something's running slower or costing more than anyone expected.",
    lookFor: [
      "explains the compute difference — GPU-backed, scarcer, and more expensive, not cheaply horizontally scaled like typical CPU compute",
      "explains the request-shape difference — seconds rather than milliseconds, changing latency/timeout/concurrency assumptions",
      "frames this as something to plan around early, before the feature is built, not discovered afterward",
    ],
    lesson: { academy: "ai", technology: "llmops", section: "fundamentals" },
  },
  {
    id: "cloud-architect-ai-era-002",
    role: "cloud-architect",
    topic: "ai-era",
    level: "fresher",
    question: "An AI feature processes customer data by sending it to a managed LLM API hosted in a different region than where your data-residency requirements say that customer's data must stay. What's actually at risk here, and what's the architectural fix?",
    answer:
      "Sending data to an API hosted in a different region, even just as an API call rather than storing a persistent copy there, can still count as the data leaving the required jurisdiction depending on exactly how the relevant data-residency rule is written — the rule often cares about where the data is processed, not only where it's permanently stored, so 'we don't keep a copy there' doesn't automatically mean the requirement was satisfied. The architectural fix is confirming, before anything goes live, whether the LLM provider actually offers a deployment option hosted within the required region or jurisdiction, and if it genuinely doesn't, either selecting a different provider that does, or redesigning the feature so data requiring residency protection never actually leaves the required boundary at all, such as processing only within an in-region deployment or deliberately keeping protected fields out of what's sent to any model entirely. This has to be checked and settled before launch, not discovered during an audit well after the feature is already live and already processing real customer data the wrong way.",
    lookFor: [
      "explains processing (not just storage) in another region can itself violate a data-residency requirement, depending on how it's worded",
      "proposes confirming an in-region deployment option, or a different provider, or redesigning the feature to keep protected data out of what's sent",
      "stresses checking this before launch, not discovering it during a later audit",
    ],
    lesson: { academy: "cloud", technology: "landing-zones", section: "intermediate" },
  },
  {
    id: "cloud-architect-ai-era-003",
    role: "cloud-architect",
    topic: "ai-era",
    level: "mid",
    question: "A new AI feature's inference costs are growing much faster than its actual user traffic. As the architect, what are the real levers here, beyond just 'use a smaller model'?",
    answer:
      "Beyond model size, the actual cost levers worth checking are the input and output token volume per request — an overly verbose prompt template or an uncapped maximum output length can quietly multiply cost per request without anyone noticing until the bill reflects it — and whether genuinely repeated or near-identical requests are being recomputed from scratch every single time instead of being served from a cache, which for many real AI features (common questions, repeated lookups) can meaningfully cut volume without touching the model at all. It's also worth checking whether every request actually needs the most capable, most expensive model available, or whether a cheaper, smaller model would genuinely handle a meaningful share of simpler requests just as well, with the expensive model reserved specifically for the harder cases that actually need it — a tiered-model routing approach rather than one model handling every request uniformly regardless of actual difficulty.",
    lookFor: [
      "names token volume (prompt length, uncapped output length) as a cost lever independent of model choice",
      "names caching repeated/near-identical requests as a lever that cuts volume without touching the model",
      "proposes tiered-model routing — a cheaper model for simpler requests, the expensive one reserved for genuinely harder cases",
    ],
    lesson: { academy: "ai", technology: "llmops", section: "intermediate" },
  },
  {
    id: "cloud-architect-ai-era-004",
    role: "cloud-architect",
    topic: "ai-era",
    level: "senior",
    question: "Your organization is designing its cloud architecture to support AI workloads for the next several years, not just the current one feature. What would you actually architect for now, knowing GPU availability, model choices, and cost structures are all still shifting quickly?",
    answer:
      "The instinct to lock in a specific GPU type, a specific model provider, or a specific serving framework as 'the' architecture for years ahead is risky precisely because all three are moving targets right now, and committing hard to any one of them early tends to produce an architecture that's expensive to unwind the moment something genuinely better becomes available, which in this space happens often. The more durable architectural investment is in the surrounding structure that stays useful regardless of which specific model or GPU generation is in use underneath it — an abstraction layer between the application and whichever model is actually serving a request, so swapping models or providers later doesn't mean rewriting every caller; genuine observability into cost and usage patterns per feature, so a shift in the underlying cost structure gets noticed quickly rather than discovered in a quarterly bill review; and capacity-planning processes built from day one to treat GPU availability as a real, named constraint rather than an assumption that compute is simply available whenever it's needed, since GPU capacity planning genuinely doesn't work the same way typical CPU capacity planning does.",
    lookFor: [
      "explains why committing hard to a specific GPU type, model provider, or framework early is risky given how fast all three are shifting",
      "proposes an abstraction layer decoupling the application from the specific model/provider as a durable investment",
      "names real observability into AI cost/usage and GPU-aware capacity planning as durable investments independent of which specific model wins out",
    ],
    followUp: "How would you convince a stakeholder that 'don't lock in yet' is a deliberate strategy, not just indecision?",
    lesson: { academy: "ai", technology: "llmops", section: "advanced" },
  },
];
