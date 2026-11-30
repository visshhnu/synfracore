import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/devops/{capacity-planning,
// prometheus,grafana,loki,datadog,incident,istio,chaos-engineering,linux,
// kubernetes,platform-engineering,automation}/* and public/content/ai/
// {llmops,ai-agents}/* for the ai-era topic. No text copied verbatim from
// any source; every answer is original wording built around the same
// underlying facts. Evergreen by design: no hard-coded version numbers,
// dates, or salary figures.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── slo-error-budgets (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-slo-001",
    role: "sre-engineer",
    topic: "slo-error-budgets",
    level: "fresher",
    question: "What's the actual difference between an SLI, an SLO, and an SLA, and why does mixing them up matter?",
    answer:
      "An SLI (Service Level Indicator) is the actual measured signal — request success rate, latency at some percentile — the raw number you observe. An SLO (Service Level Objective) is the internal target you set for that indicator, like '99.9% of requests succeed over 30 days.' An SLA (Service Level Agreement) is the external, usually contractual commitment made to customers, typically with real financial or legal consequences for missing it. The relationship matters: an SLO should normally be stricter than any SLA built on top of it, leaving a safety margin so that normal operational variance doesn't immediately breach a legally binding promise. Mixing these up has real consequences — treating an internal SLO as if it carries SLA-level legal weight can cause unnecessary panic over a miss that was always within the team's own acceptable range, while treating an SLA as loosely as an internal target risks a genuine contractual or financial consequence being missed until it's too late to react.",
    lookFor: [
      "defines all three distinctly — measured signal, internal target, external contractual commitment",
      "explains an SLO is normally set stricter than an SLA to leave margin",
      "names a real consequence of confusing an internal target with an external commitment",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "fundamentals" },
  },
  {
    id: "sre-engineer-slo-002",
    role: "sre-engineer",
    topic: "slo-error-budgets",
    level: "fresher",
    question: "A service is running at 99.95% availability against a 99.9% SLO. Is that automatically good news, and what would you actually check next?",
    answer:
      "It does mean the service is burning its error budget more slowly than allowed, which is a fine place to be — but it's not automatically a closed topic. Worth checking whether the SLO itself is calibrated too loosely for what the business actually needs, in which case consistently beating it by a wide margin for a long stretch is a sign to revisit the target rather than something to be quietly proud of. The other angle: an error budget exists specifically to be spent, not hoarded — a team sitting far inside its budget every month might be being overly conservative about shipping risky changes or new features when it actually has real room to move faster without breaching the commitment it's accountable to. Comfortably beating an SLO long-term is worth investigating for either of these reasons, not just filed away as a win.",
    lookFor: [
      "recognizes beating the target isn't automatically 'nothing to discuss'",
      "raises the possibility the SLO itself is miscalibrated (too loose)",
      "explains an error budget is meant to be spent to enable velocity, not hoarded as a permanent safety margin",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "overview" },
  },
  {
    id: "sre-engineer-slo-003",
    role: "sre-engineer",
    topic: "slo-error-budgets",
    level: "mid",
    question: "Your team has fully burned its error budget for the month, two weeks early. What actually changes operationally from that point on?",
    answer:
      "In a properly run error-budget policy, this triggers a pre-agreed response rather than a judgment call made in the moment — typically a freeze on risky changes (new feature launches, large or untested deploys) for the rest of the budget period, with engineering effort shifting explicitly toward reliability work until the budget resets or the burn rate visibly stabilizes. The key word is pre-agreed: if this policy isn't decided and written down before the budget actually runs out, the moment it happens turns into a political argument between whoever wants to keep shipping and whoever's accountable for reliability, with no objective answer either side can point to. Having the freeze policy settled in advance, as a consequence everyone already signed up for, is what makes the error budget a real operational mechanism rather than just an interesting number on a dashboard.",
    lookFor: [
      "names the actual mechanism — a change freeze or explicit shift of priority toward reliability work",
      "stresses this needs to be a pre-agreed policy, not an ad hoc decision made after the fact",
      "explains this deliberately trades velocity to honor the reliability commitment",
    ],
    followUp: "How would you decide when it's safe to lift the freeze?",
    lesson: { academy: "devops", technology: "capacity-planning", section: "intermediate" },
  },
  {
    id: "sre-engineer-slo-004",
    role: "sre-engineer",
    topic: "slo-error-budgets",
    level: "senior",
    question: "A VP wants a 99.99% SLO for a service that's genuinely fine at 99.9% today. How do you push back using the actual cost of the stricter target, not just a gut feeling?",
    answer:
      "Each additional '9' of reliability costs disproportionately more than the one before it — moving from 99.9% to 99.99% isn't a 10% harder problem, it typically demands a qualitatively different architecture (active-active multi-region rather than a single region with failover, far more sophisticated deployment and rollback automation) and it shrinks the error budget available for completely normal operational activity like routine deploys and maintenance windows to almost nothing. The effective counter-pitch is reframing the conversation around a specific, named justification: what exactly is the stricter target protecting against that 99.9% genuinely doesn't, and does that risk justify the increased infrastructure cost, the reduced deploy velocity, and the engineering investment required to even reach 99.99% reliably. 'More reliable is better' isn't itself an argument — a stricter SLO is a real tradeoff against cost and velocity that needs a concrete business reason to be worth making.",
    lookFor: [
      "explains each additional 9 costs disproportionately more engineering/infrastructure investment, not a linear increase",
      "reframes the conversation around a specific, named business justification rather than reflexive 'more reliable is better'",
      "notes a stricter SLO also shrinks the error budget available for routine operational work like deploys",
    ],
    followUp: "The VP names a real, specific business reason. How does that change your recommendation?",
    lesson: { academy: "devops", technology: "capacity-planning", section: "advanced" },
  },

  // ───────────────────────── observability (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "sre-engineer-observability-001",
    role: "sre-engineer",
    topic: "observability",
    level: "fresher",
    question: "What's the practical difference between metrics, logs, and traces, and why do you usually need all three during a real incident?",
    answer:
      "Metrics are aggregated numeric signals over time — good for answering 'is something actually wrong right now, and since roughly when did it start.' Logs are discrete records of individual events — good for 'what exactly happened on this one specific request or at this one specific moment.' Traces follow a single request's path across multiple services — good for 'which specific hop in a multi-service call chain is the one that's actually slow or failing.' A realistic incident flow uses all three in sequence: a metric dashboard first shows something is wrong and roughly when it started, a trace on a slow real request narrows down which service in the chain is the actual bottleneck, and logs on that specific service at that specific time confirm exactly what happened and why. Each answers a different question, which is why they're complementary tools, not three ways of doing the same thing.",
    lookFor: [
      "defines each of the three distinctly by the specific question it answers",
      "explains why they're complementary rather than redundant",
      "connects this to a realistic incident-investigation flow using all three in sequence",
    ],
    lesson: { academy: "devops", technology: "prometheus", section: "fundamentals" },
  },
  {
    id: "sre-engineer-observability-002",
    role: "sre-engineer",
    topic: "observability",
    level: "mid",
    question: "A managed SaaS observability platform and a self-hosted Prometheus-plus-Grafana stack are both legitimate choices. What would actually make you pick one over the other for a given team?",
    answer:
      "A managed platform bundles metrics, logs, and APM together with less operational burden — someone else runs and scales the backend, and cost is usually tied to usage or host count. A self-hosted open-source stack gives more control and, at real scale, can be meaningfully cheaper on raw infrastructure cost, but someone on the team has to actually run it reliably — scale the storage, manage upgrades, and be the one paged if the observability stack itself breaks during an incident, which is a genuinely bad time to discover it's unreliable. The deciding factors in practice are rarely feature checklists: does the team actually have the operational capacity to run and maintain a self-hosted stack well, what does the real budget look like at the specific scale being planned for, and does having metrics, logs, and tracing unified under one vendor matter enough to justify its cost versus stitching together open-source tools that each do one thing well.",
    lookFor: [
      "names the real tradeoff axis — managed cost/convenience versus self-hosted control and operational burden — not just a feature comparison",
      "ties the decision explicitly to the team's actual operational capacity to run and maintain the chosen stack",
      "avoids declaring one option objectively better in the abstract",
    ],
    lesson: { academy: "devops", technology: "datadog", section: "overview" },
  },
  {
    id: "sre-engineer-observability-003",
    role: "sre-engineer",
    topic: "observability",
    level: "mid",
    question: "A dashboard that tracks average latency looks completely fine, but users are reporting real slowness. What's wrong with trusting that dashboard, and what do you check instead?",
    answer:
      "An average (or a median, p50) blends every request together, and a relatively small fraction of genuinely slow requests gets diluted into invisibility by the much larger number of fast ones — the dashboard can report a perfectly healthy-looking average while a real, user-impacting slice of traffic is suffering badly, with nothing in that specific panel revealing it. The fix is checking a higher percentile specifically — p99 or even p999 — since that's exactly the metric designed to surface the tail behavior an average hides. If even the tail percentile looks clean and users are still genuinely affected, the next step is distributed tracing on an actual reported-slow request, since the dashboard's existing instrumentation may simply never have covered the specific code path or dependency that's actually the problem.",
    lookFor: [
      "explains an average/median can hide real tail-latency problems affecting a smaller slice of users",
      "names checking a higher percentile (p99 or similar) specifically, not just looking harder at the same panel",
      "proposes tracing an actual slow request as the next step if existing metrics still don't reveal the cause",
    ],
    lesson: { academy: "devops", technology: "grafana", section: "troubleshooting" },
  },
  {
    id: "sre-engineer-observability-004",
    role: "sre-engineer",
    topic: "observability",
    level: "senior",
    question: "Your organization is moving to OpenTelemetry for new instrumentation. What's the actual argument for standardizing on it, rather than letting each team pick its own agent or SDK?",
    answer:
      "OpenTelemetry provides a vendor-neutral way to instrument traces, metrics, and logs, so the exact same instrumentation can export to a Prometheus backend, a commercial APM vendor, or a different backend entirely later, without re-instrumenting the application code itself. For a single team, that mostly buys protection against vendor lock-in. For a larger organization, the bigger payoff is a shared instrumentation convention across every team — the same semantic shape of spans, attributes, and metric names — instead of N different teams each wiring up their own vendor's SDK with its own conventions. That consistency is what later makes cross-service correlation actually work: tracing a request across services owned by different teams only works cleanly if those teams emitted compatible signals in the first place, which happens by construction with a shared standard and essentially never happens by accident across independently-chosen, incompatible per-team tooling.",
    lookFor: [
      "explains vendor-neutral instrumentation — the same signals exportable to different backends without re-instrumenting — as the core mechanical benefit",
      "connects this specifically to cross-team consistency at organizational scale, not just avoiding one vendor",
      "distinguishes 'a standard instrumentation format' from 'which backend you ultimately send data to'",
    ],
    lesson: { academy: "devops", technology: "loki", section: "advanced" },
  },
  {
    id: "sre-engineer-observability-005",
    role: "sre-engineer",
    topic: "observability",
    level: "senior",
    question: "Alert fatigue is a well-known problem for on-call teams. Beyond 'tune your thresholds better,' what structurally reduces noisy paging without also reducing real incident coverage?",
    answer:
      "Alerting on the user-facing symptom — typically the SLO's error-budget burn rate — rather than on every underlying cause metric separately is the structural fix, since many unrelated-looking underlying signals (a dependency's error rate, a queue depth, a CPU spike) often correlate with the exact same real incident, and firing a separate page for each one is noise multiplication, not additional real coverage. A specific refinement on top of that is multi-window burn-rate alerting — watching both a fast, short window and a slower, longer window of burn rate together — which pages hard on a genuinely dangerous fast burn while tolerating a brief, normal blip that a single-window threshold would otherwise fire on unnecessarily. Grouping and inhibition rules (collapsing several correlated firing alerts into a single page, or suppressing an obviously-downstream symptom alert while its root-cause alert is already firing) compound on top of symptom-based alerting to further cut genuinely redundant pages without touching real coverage of distinct incidents.",
    lookFor: [
      "names symptom-based (SLO burn-rate) alerting over alerting on every individual underlying cause metric",
      "specifically names multi-window burn-rate alerting as a structural technique, not just 'tune the thresholds'",
      "distinguishes reducing redundant/correlated noise from reducing genuine incident coverage",
    ],
    followUp: "What's the risk of over-tuning this and missing a genuinely novel failure mode?",
    lesson: { academy: "devops", technology: "prometheus", section: "advanced" },
  },

  // ───────────────────────── incident (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-incident-001",
    role: "sre-engineer",
    topic: "incident",
    level: "fresher",
    question: "What's the real difference between an incident's 'start' time and its 'detection' time, and why does conflating the two distort your MTTR number?",
    answer:
      "The start time is when the actual underlying problem began — a bad deploy went out, a dependency started genuinely failing — regardless of whether anyone noticed yet. The detection time is when a human or an alert first actually noticed it, and there's very often a real, sometimes substantial gap between the two. Measuring MTTR from detection time rather than true start time systematically understates how long users were actually impacted, because the entire undetected window before anyone noticed simply doesn't get counted at all. This matters beyond pedantry: a team can appear to be improving its MTTR purely by getting faster at noticing problems sooner, while the actual underlying issue — how long it takes to genuinely fix something once found — hasn't improved at all, and the two very different kinds of improvement get conflated into one misleading number.",
    lookFor: [
      "distinguishes the true incident start from detection time, not treating them as the same moment",
      "explains the specific measurement risk this creates for MTTR (understating real impact duration)",
      "connects a faster detection-to-resolution number to a genuine fix-speed improvement versus a detection-speed improvement",
    ],
    lesson: { academy: "devops", technology: "incident", section: "overview" },
  },
  {
    id: "sre-engineer-incident-002",
    role: "sre-engineer",
    topic: "incident",
    level: "mid",
    question: "Two unrelated-looking services both start degrading at the same time, and both depend on a third service that's currently struggling. Should this be logged as one incident or two?",
    answer:
      "Generally one incident, with the actually-struggling shared dependency as the real subject and the two affected services tracked as impact within that single incident, rather than two separate response efforts each independently investigating what turns out to be the same root cause. Opening two incidents here risks duplicated investigation work and, worse, two different responders potentially reaching two different conclusions about a single shared problem. The practical test for the decision: if fixing the struggling shared dependency would resolve both downstream symptoms, it's one incident centered on that dependency. If the two services actually have genuinely distinct root causes that just happen to coincide in timing — a coincidence, not a shared cause — then treating them as separate incidents is the correct call, and the key is actually checking which situation is true rather than assuming either by default.",
    lookFor: [
      "argues for one incident centered on the shared root cause by default, not two independent response efforts",
      "names the actual deciding test — would fixing the shared root cause resolve both symptoms",
      "correctly identifies the edge case where splitting is right — coincidental timing with genuinely distinct causes",
    ],
    lesson: { academy: "devops", technology: "incident", section: "notes" },
  },
  {
    id: "sre-engineer-incident-003",
    role: "sre-engineer",
    topic: "incident",
    level: "mid",
    question: "A post-mortem action item reads simply 'add more monitoring.' Why is this a weak action item, and what would make it a strong one?",
    answer:
      "'Add more monitoring' doesn't specify which signal, what threshold should trigger an alert, who's responsible for building it, or by what date — it's a direction of intent, not a committed, checkable action. Months later, nobody can actually verify whether it happened, and even if something vaguely matching it did get added, there's no way to confirm it would have actually caught the specific failure mode this particular incident revealed. A strong version names the exact metric or condition that should have paged earlier than it did, states the specific threshold that defines 'too late,' assigns a real owner, and sets a deadline — specific enough that someone could later audit whether it was actually built and whether it genuinely closes the gap this incident exposed, rather than just existing as a well-intentioned line in a document nobody revisits.",
    lookFor: [
      "identifies the actual problem — no specific signal, threshold, owner, or deadline, not just 'too vague'",
      "gives a concrete example of what a specific, verifiable version of the action item would actually look like",
      "connects the vagueness to the item being effectively unauditable later, not just unhelpful in the moment",
    ],
    lesson: { academy: "devops", technology: "incident", section: "real-world-scenarios" },
  },
  {
    id: "sre-engineer-incident-004",
    role: "sre-engineer",
    topic: "incident",
    level: "senior",
    question: "Your team has had three separate incidents in six months, each with a different proximate cause, but every post-mortem's action item was some version of 'be more careful during deploys.' What does this pattern actually tell you, and what should change?",
    answer:
      "The same vague action item recurring across three otherwise-unrelated incidents is itself a meaningful signal — it's very unlikely to be three independent coincidences, and the honest read is that the deploy process itself is missing a structural safeguard (a canary stage that would have caught the first bad signs, an automated rollback trigger, a stronger pre-deploy validation gate) that would have caught the specific failure mode each time, and 'be more careful' is quietly substituting for actually building that missing safeguard. The real fix is treating this pattern itself as its own investigation — going back across all three post-mortems together specifically looking for the shared structural gap in the deploy process, rather than accepting a fourth round of the same non-committal, unverifiable action item and hoping the next incident doesn't happen.",
    lookFor: [
      "recognizes the repeated vague action item as a systemic signal, not three unrelated coincidences",
      "identifies that a genuine structural safeguard is missing from the deploy process, not that people are being careless",
      "proposes reviewing all three post-mortems together specifically to find the shared gap, not accepting another vague item",
    ],
    followUp: "What would make you confident the fix you land on actually closes this gap, rather than producing a fourth recurrence?",
    lesson: { academy: "devops", technology: "incident", section: "faq" },
  },

  // ───────────────────────── capacity-planning (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-capacity-001",
    role: "sre-engineer",
    topic: "capacity-planning",
    level: "fresher",
    question: "Why is sizing infrastructure against average CPU utilization a mistake, even when that average looks comfortably low?",
    answer:
      "A service's average CPU across a full day might sit at a comfortable 40%, blending together many quiet hours with one narrow window where it genuinely climbs past 85% — the arithmetic of averaging erases that narrow spike entirely, since hours of low usage mathematically outweigh the brief period that actually matters. Nothing ever actually experiences the smoothed-out daily figure in real time; what the system lives through is the real peak itself, and that's the moment headroom either holds or doesn't. Building capacity around the average therefore leaves exactly the busiest window under-resourced, which is precisely when running short would hurt most. The fix is anchoring capacity decisions on observed peak load instead, watched across enough repeated cycles — several days or weeks — to be confident the peak being planned around is the service's genuine recurring pattern, not an unusually quiet or unusually busy sample that happened to get measured once.",
    lookFor: [
      "explains an average smooths out and hides a real recurring peak window",
      "explains real incidents happen during actual peaks, not during a smoothed average that no moment experiences",
      "names measuring peak utilization over a representative period as the correct baseline instead",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "troubleshooting" },
  },
  {
    id: "sre-engineer-capacity-002",
    role: "sre-engineer",
    topic: "capacity-planning",
    level: "mid",
    question: "What's a 'thundering herd' in the context of autoscaling, and how do you actually design around it?",
    answer:
      "It's a second, self-inflicted failure triggered by the act of scaling out itself, separate from whatever traffic spike caused the scale-out in the first place. When a batch of new replicas all come online within the same few seconds and each one immediately runs the same costly startup routine — building out a full connection pool to a shared database, populating a local cache from scratch, pulling configuration from a shared service — that pile of simultaneous startup demand can hit a backend hard enough to knock over something that was coping fine with ordinary, steady traffic a moment earlier. Guarding against it means deliberately spreading that startup work out in time rather than letting every replica fire it off at once: randomized jitter before each replica runs its expensive initialization, and connection pools built to grow gradually instead of opening every connection the instant the process starts. Without that spreading, a scale-out intended to help under load can instead become the outage.",
    lookFor: [
      "explains it's a secondary failure caused by the scale-out event itself, distinct from the original traffic spike",
      "names the mechanism — many new replicas simultaneously performing the same expensive startup action against a shared dependency",
      "names a concrete design fix — jittered/staggered startup rather than simultaneous initialization",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "intermediate" },
  },
  {
    id: "sre-engineer-capacity-003",
    role: "sre-engineer",
    topic: "capacity-planning",
    level: "mid",
    question: "Why does capacity planning for a stateful database need a fundamentally different approach than for a stateless API service?",
    answer:
      "A stateless service grows capacity by simply running more copies behind a load balancer, and both its effective read and write handling grow together at roughly the same rate, with cost being the only real limit. A database breaks that neat symmetry. Reads genuinely can be spread across additional read replicas as demand grows, but write throughput in most relational engines doesn't follow the same path at all — it's capped by how much a single primary can be scaled vertically, or it requires sharding the dataset across multiple primaries, which is a substantial engineering effort with real design and migration time attached, nothing close to a setting you flip the day load unexpectedly grows. That asymmetry is exactly why forecasting a database's future needs means treating read demand and write demand as two separate problems with two separate timelines, rather than one combined number the way a stateless service's capacity plan can get away with.",
    lookFor: [
      "explains stateless services scale read and write capacity together via simple horizontal scaling",
      "explains database write capacity doesn't scale the same way — bounded by vertical scaling or requiring sharding",
      "concludes read and write load need to be forecast separately for a database because of this asymmetry",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "advanced" },
  },
  {
    id: "sre-engineer-capacity-004",
    role: "sre-engineer",
    topic: "capacity-planning",
    level: "senior",
    question: "How would you actually validate that a multi-region failover setup has enough spare capacity, rather than just trusting that the architecture diagram says it fails over?",
    answer:
      "A diagram showing a region ready to take over traffic is a claim, not evidence — until it's actually been put under real conditions, it's indistinguishable from a setup that would collapse the moment it's actually needed. Real validation means two things together: the standby region has to be running with enough spare headroom already built in to take on the primary's full traffic, not just its own normal load, and that assumption needs to be tested directly rather than inferred from the architecture — ideally by deliberately pulling capacity away from the primary in a controlled experiment and watching whether the secondary actually copes with the real load that lands on it, not a number estimated on paper. The trap worth naming explicitly: if each region is only ever sized for its own everyday traffic, with nothing extra set aside for absorbing the other region's load, an actual regional failure effectively doubles what the survivor has to carry — and that shortfall stays completely hidden right up until the one moment it's needed for real.",
    lookFor: [
      "explains a design that 'should' fail over but was never tested under real conditions is an unverified assumption",
      "proposes an actual controlled chaos experiment removing real capacity as the validation method, not a design review",
      "names the specific trap — provisioning each region only for its own normal traffic, with no failover headroom accounted for",
    ],
    lesson: { academy: "devops", technology: "capacity-planning", section: "overview" },
  },

  // ───────────────────────── reliability-patterns (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-reliability-001",
    role: "sre-engineer",
    topic: "reliability-patterns",
    level: "fresher",
    question: "What problem does a timeout actually solve that retries alone don't address at all?",
    answer:
      "Without a timeout, a call to a slow or hung dependency can block the calling thread or connection indefinitely — the dependency hasn't technically 'failed' with an error, it's simply never responding, and nothing tells the caller to stop waiting. That open-ended wait quietly exhausts the caller's own finite resource pool (its threads, its connection pool) even though no explicit error was ever returned to react to. A timeout caps exactly how long the caller will wait before giving up and freeing that held resource back for other work. Retries don't address this problem at all on their own — retrying a call that has no timeout just means you might end up retrying something that's still hanging from the first attempt, with the underlying unbounded-wait problem completely unsolved either way.",
    lookFor: [
      "explains unbounded waiting on a hung dependency exhausts the caller's own resources, not just wastes time",
      "distinguishes this specifically from what retries are meant to solve",
      "notes retries without a timeout don't actually prevent the blocking problem on their own",
    ],
    lesson: { academy: "devops", technology: "istio", section: "fundamentals" },
  },
  {
    id: "sre-engineer-reliability-002",
    role: "sre-engineer",
    topic: "reliability-patterns",
    level: "fresher",
    question: "Why can retrying a failed request actually make an outage worse instead of better?",
    answer:
      "If a dependency is failing specifically because it's already overloaded, every caller that immediately retries a failed request multiplies the load landing on a service that's already struggling to keep up — a brief degradation can get turned into a prolonged, self-reinforcing outage purely by the retry traffic itself, independent of whatever the original problem was. Naive immediate retries with no delay are the actual mechanism behind this — every failed caller hammers the struggling dependency again right away, all roughly at once. The fix is backoff, increasing the delay between successive retry attempts, combined with jitter — randomizing that delay slightly so that many different callers don't end up retrying in lockstep at the exact same moments, which would otherwise recreate the same synchronized-surge problem just shifted slightly later in time.",
    lookFor: [
      "explains retries add more load onto an already-overloaded dependency, worsening rather than fixing it",
      "names backoff — increasing delay between attempts — as the mitigation",
      "names jitter specifically, to avoid many callers retrying in a synchronized wave",
    ],
    lesson: { academy: "devops", technology: "istio", section: "intermediate" },
  },
  {
    id: "sre-engineer-reliability-003",
    role: "sre-engineer",
    topic: "reliability-patterns",
    level: "mid",
    question: "What does a circuit breaker actually do, and why is 'fail fast' better than just retrying harder against a struggling dependency?",
    answer:
      "A circuit breaker tracks the recent failure rate of calls to a specific dependency, and once that rate crosses a defined threshold, it stops sending new requests to that dependency entirely for a cooldown period — returning an immediate failure or a fallback response instead of attempting and waiting on a call that's very likely to fail anyway given the recent pattern. Failing fast this way protects the caller's own resources first: no threads or connections stay tied up waiting on a dependency already known to be unhealthy right now. It also, just as importantly, reduces the load landing on the struggling dependency itself during exactly the window it needs room to recover, instead of continuing to be hit by traffic from callers who haven't yet given up — the opposite of what simply retrying harder would do to a dependency that's already struggling.",
    lookFor: [
      "explains the circuit breaker stops sending requests once failure rate crosses a threshold, rather than attempting and waiting each time",
      "connects 'fail fast' specifically to protecting the caller's own resources",
      "explains it also reduces load on the already-struggling dependency, aiding its recovery",
    ],
    lesson: { academy: "devops", technology: "istio", section: "advanced" },
  },
  {
    id: "sre-engineer-reliability-004",
    role: "sre-engineer",
    topic: "reliability-patterns",
    level: "mid",
    question: "You've added timeouts, retries with backoff, and a circuit breaker to a service's dependency calls. In what order do these actually need to interact for the combination to work correctly?",
    answer:
      "The timeout operates at the innermost level, bounding each individual call attempt — it needs to be meaningfully shorter than however long the caller is willing to wait overall, since it's the mechanism that actually stops any single attempt from hanging indefinitely. Retries with backoff sit one layer up, each retry attempt still respecting its own per-attempt timeout, with the backoff and jitter governing the spacing between successive attempts. The circuit breaker sits above both, tracking the aggregate failure rate across attempts over time, and once it trips open, it needs to skip the retry loop entirely for calls to that dependency rather than letting retries keep hammering a dependency the breaker has already identified as unhealthy. Getting this layering wrong in either direction — retries with no bounded per-attempt timeout, or a circuit breaker that doesn't actually suppress the retry loop once open — undermines the protection the whole combination is meant to provide.",
    lookFor: [
      "explains the timeout bounds each individual call attempt, at the innermost layer",
      "explains retries/backoff operate within that per-attempt timeout, governing spacing between attempts",
      "explains the circuit breaker sits above retries and must skip the retry loop entirely once open, not just add another layer on top",
    ],
    lesson: { academy: "devops", technology: "chaos-engineering", section: "intermediate" },
  },
  {
    id: "sre-engineer-reliability-005",
    role: "sre-engineer",
    topic: "reliability-patterns",
    level: "senior",
    question: "How would you actually verify, before a real incident forces the question, that your service's timeouts, retries, and circuit breakers behave correctly under a dependency failure — not just that they're configured?",
    answer:
      "Having the settings present in code says nothing about whether they actually fire correctly when a real failure hits — the only way to know is to deliberately manufacture that failure and watch what happens, rather than trust the configuration on faith. That means a genuinely controlled experiment: define up front exactly what 'working normally' looks like in measurable terms, write down what you expect to happen once the failure is injected, keep the blast radius small, and have a way to abort cleanly if something goes sideways. With latency or errors actually injected into the dependency, watch three concrete things — does the timeout actually cut off the call at roughly the point it's set to, rather than quietly running longer; does the circuit breaker actually flip open once the failure rate crosses its configured line; and does the caller's own thread or connection usage stay flat during all of this, instead of climbing the way it would with none of these protections in place. Running this once and calling it proven is itself a gap, since both the dependency's behavior and the caller's resource ceilings shift as code and traffic evolve — safe today doesn't guarantee safe in six months without checking again.",
    lookFor: [
      "explains configuration existing in code isn't evidence it functions correctly under an actual failure",
      "proposes an actual controlled chaos experiment with induced latency/errors as the verification method, not a code review",
      "notes this needs to be a recurring check over time, not a one-time validation",
    ],
    lesson: { academy: "devops", technology: "chaos-engineering", section: "advanced" },
  },

  // ───────────────────────── linux-performance (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-linux-001",
    role: "sre-engineer",
    topic: "linux-performance",
    level: "fresher",
    question: "A process is pegging 100% of one CPU core on an 8-core server. Does that mean the server itself is overloaded?",
    answer:
      "Not necessarily. A single-threaded process maxing out one core shows as 100% busy on that specific core while the other seven cores may be sitting nearly idle — whether the overall server is genuinely overloaded depends on total load relative to all available cores, not on what one individual core happens to be reading. It's worth checking the actual per-core breakdown rather than relying on a single aggregate CPU percentage that can completely mask this situation. It's also worth asking whether the workload itself could actually make use of more than one core — if it's inherently single-threaded, adding more cores to the machine won't help it at all, and the real fix direction is a faster individual core, not simply more of them.",
    lookFor: [
      "explains one core at 100% doesn't mean the whole machine is overloaded",
      "names checking the per-core breakdown rather than trusting one aggregate CPU number",
      "distinguishes a genuinely parallelizable workload from one that's inherently single-threaded",
    ],
    lesson: { academy: "devops", technology: "linux", section: "fundamentals" },
  },
  {
    id: "sre-engineer-linux-002",
    role: "sre-engineer",
    topic: "linux-performance",
    level: "fresher",
    question: "A memory-usage command shows very little 'free' memory on a server that otherwise seems perfectly healthy. Is this actually a problem?",
    answer:
      "Linux deliberately uses memory that isn't actively needed by an application to cache recently-read disk data, specifically because caching speeds up future reads of the same data, and that cached memory gets reclaimed essentially instantly the moment an application actually needs it. Low 'free' memory by itself isn't evidence of a real problem at all — it's often just the operating system doing its job well by not leaving RAM sitting genuinely idle when it could be usefully caching something. The number that actually matters is 'available' memory — what's genuinely reclaimable and usable right now if something needs it — rather than the raw 'free' figure, which only counts memory that's sitting completely untouched and ignores everything productively cached but instantly reclaimable.",
    lookFor: [
      "explains Linux deliberately uses otherwise-idle memory for disk cache, reclaimed instantly when needed",
      "distinguishes 'free' memory from 'available' memory as genuinely different numbers",
      "names checking the available/reclaimable figure as the correct read, not the raw free number",
    ],
    lesson: { academy: "devops", technology: "linux", section: "intermediate" },
  },
  {
    id: "sre-engineer-linux-003",
    role: "sre-engineer",
    topic: "linux-performance",
    level: "mid",
    question: "A disk I/O monitoring tool shows a device at high utilization percentage, but the actual data throughput looks surprisingly low. What does that specific combination actually tell you?",
    answer:
      "Utilization percentage measures how much of the time window the device was busy servicing some request at all, not how much data actually moved during that time — a disk handling many small, slow operations can show as nearly fully busy while moving comparatively little total data, which is exactly the combination described here. This pattern usually points toward the workload doing lots of small, random I/O operations — a database issuing many small individual writes is a common real example — rather than a workload that's genuinely bandwidth-bound by large sequential transfers. The practical consequence is that the fix direction differs from what a 'the disk is saturated' read would suggest: the actual lever to pull is improving IOPS and per-operation latency (a faster storage tier, batching smaller writes together) rather than chasing more raw throughput capacity, which isn't actually the bottleneck here.",
    lookFor: [
      "explains utilization percentage measures busy-time, not data volume, so it can be high with low throughput",
      "connects the specific pattern to many small/random I/O operations rather than bandwidth saturation",
      "distinguishes the correct fix direction (IOPS/latency) from a throughput-focused fix that wouldn't actually help",
    ],
    lesson: { academy: "devops", technology: "linux", section: "real-world-scenarios" },
  },
  {
    id: "sre-engineer-linux-004",
    role: "sre-engineer",
    topic: "linux-performance",
    level: "senior",
    question: "A service's tail latency degrades badly under load, but CPU, memory, and disk all report as healthy in standard dashboards. Where do you actually look next, specifically on the Linux host itself?",
    answer:
      "The key realization is that 'CPU, memory, and disk all look fine' only rules out the three most commonly dashboarded resources — it doesn't rule out every possible bottleneck on the host. Worth checking next: context-switch overhead from too many runnable threads competing for a limited number of cores, which shows up in a growing run-queue depth even while raw CPU percentage looks modest, since threads waiting their turn for CPU time aren't captured by a simple utilization number; network-stack-level issues like socket buffer exhaustion or TCP retransmits, visible through the right socket-statistics tooling rather than any CPU/memory panel; and lock contention inside the application itself, which from the operating system's point of view can look like genuinely idle CPU while the actual application threads are blocked waiting on each other rather than doing useful work. All three live entirely outside what a standard three-resource dashboard was ever designed to surface.",
    lookFor: [
      "explicitly states clean CPU/memory/disk only rules out the three most commonly dashboarded resources, not every bottleneck",
      "names at least one concrete non-obvious check — run-queue/context-switch depth, TCP-level socket stats, or application-level lock contention",
      "connects the specific symptom (latency degrading under load with clean basic metrics) to a plausible concrete mechanism",
    ],
    lesson: { academy: "devops", technology: "linux", section: "troubleshooting" },
  },

  // ───────────────────────── kubernetes-reliability (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-k8s-001",
    role: "sre-engineer",
    topic: "kubernetes-reliability",
    level: "fresher",
    question: "Why is running at least 3 replicas of a Deployment generally recommended for anything you actually care about, rather than just 2?",
    answer:
      "With exactly 2 replicas, losing one — a node failure, a rolling update in progress, anything that takes one Pod down — leaves exactly one replica serving all of the traffic with zero remaining redundancy until the lost one recovers or is replaced. At that point, any further issue with that single remaining replica, even something as routine as a slow restart or a momentarily failing health check, means a genuine full outage rather than a merely degraded service. With 3 replicas, losing one still leaves two actually sharing the load with real redundancy still intact, which is the actual margin that a PodDisruptionBudget's `minAvailable` setting and a rolling update's own logic both implicitly assume still exists whenever they talk about tolerating some disruption.",
    lookFor: [
      "explains 2 replicas leaves zero redundancy the moment one is lost",
      "explains 3 replicas keeps genuine redundancy even after losing one",
      "connects this to what a PodDisruptionBudget's minAvailable setting actually assumes is still there",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "fundamentals" },
  },
  {
    id: "sre-engineer-k8s-002",
    role: "sre-engineer",
    topic: "kubernetes-reliability",
    level: "fresher",
    question: "A Deployment's rolling update is configured so the old Pod count never drops below the desired count during the rollout. What does this setting actually guarantee, and what does it not guarantee?",
    answer:
      "It guarantees capacity specifically — a new Pod has to become Ready before an old one is torn down, so the total effective capacity never actually shrinks at any point during the rollout, which is a real and useful guarantee on its own. What it does not guarantee is correctness: a new Pod passing its readiness probe only means it responded successfully to whatever that specific health check happens to verify, not that the new version is actually functioning correctly in every other respect. A genuinely broken new version — one that passes its health check but returns wrong answers, or silently fails some other responsibility the health check never covers — can roll out fully, looking completely healthy the entire time, while actually serving incorrect responses to real traffic the whole way through.",
    lookFor: [
      "correctly explains this setting protects capacity (never drops below desired count), not correctness",
      "explicitly states that passing readiness doesn't mean the new version is functionally correct",
      "clearly distinguishes what the setting guarantees from what it doesn't",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "intermediate" },
  },
  {
    id: "sre-engineer-k8s-003",
    role: "sre-engineer",
    topic: "kubernetes-reliability",
    level: "mid",
    question: "A PodDisruptionBudget requiring at least 2 Pods always available is set on a Deployment that only has 2 replicas total. What's actually wrong with this configuration?",
    answer:
      "With exactly 2 replicas and a minimum-available requirement of 2, the PodDisruptionBudget effectively forbids any voluntary disruption at all. A node drain, a rolling update, or the cluster autoscaler trying to consolidate nodes all count as voluntary disruptions under Kubernetes' own definition, and none of them can proceed — taking even a single Pod down momentarily would drop below the required minimum, so the PDB-respecting operation just blocks indefinitely rather than sensibly protecting availability during a genuinely necessary maintenance action. This is a real, common misconfiguration: the minimum-available number needs to be set strictly below the actual replica count (or expressed the other way around, as a maximum-unavailable budget instead) so that planned maintenance can still proceed while a sensible minimum capacity stays genuinely protected throughout.",
    lookFor: [
      "explains requiring all replicas always available blocks every voluntary disruption, not just protects availability",
      "names concrete operations this would block — node drain, rolling update, autoscaler consolidation",
      "states the actual fix — set the minimum below the replica count, or use a maximum-unavailable budget instead",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "troubleshooting" },
  },
  {
    id: "sre-engineer-k8s-004",
    role: "sre-engineer",
    topic: "kubernetes-reliability",
    level: "mid",
    question: "Why might enabling client-IP session affinity on a Kubernetes Service actually hurt reliability during a rolling update, even though it's meant to help user experience?",
    answer:
      "Session affinity pins a client to whichever Pod it first connected to, based on the client's IP — which during a rolling update means some clients can stay pinned to an old Pod that's actively in the process of being terminated, rather than being naturally load-balanced onto one of the already-healthy new Pods. If that old Pod is mid-shutdown — draining its existing connections, or already killed before the routing table has fully updated — the clients still pinned to it see real errors that a non-pinned client, free to route to any healthy Pod, simply wouldn't have hit at all. The tradeoff here is genuine, not a simple bug: affinity buys routing consistency, which is useful for certain client assumptions, at the direct cost of resilience during exactly the moments — rollouts, any Pod replacement — where the freedom to route to any currently-healthy Pod matters most.",
    lookFor: [
      "explains session affinity can pin clients to a specific Pod that's actively being terminated during a rollout",
      "connects this specifically to the rolling-update window as the genuinely risky moment, not a general always-bad problem",
      "frames it as an explicit tradeoff — routing consistency versus resilience during Pod replacement — not simply 'affinity is bad'",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "advanced" },
  },
  {
    id: "sre-engineer-k8s-005",
    role: "sre-engineer",
    topic: "kubernetes-reliability",
    level: "senior",
    question: "A 3-node cluster runs one replica each of a critical 3-replica Deployment via pod anti-affinity, one replica per node. One node goes down. What's the actual availability story, and what would make it meaningfully worse?",
    answer:
      "Losing one node loses exactly one of the three replicas, since anti-affinity guaranteed they were spread one per node in the first place — that leaves two replicas still genuinely serving traffic, a real degraded-but-available state, assuming the remaining capacity and the Deployment's PodDisruptionBudget can actually tolerate running on two replicas instead of three for a while. It gets meaningfully worse specifically if the cluster's two remaining nodes don't have spare resource capacity to actually schedule a replacement Pod for the one that was lost — the replacement then stays Pending indefinitely, with no node able to place it, and the system runs genuinely under-replicated at 2 of 3 until new node capacity is actually added, rather than briefly dipping during a quick, graceful reschedule. The same anti-affinity rule that protected against a correlated failure in the first place also means the replacement specifically needs a node different from the two already running the surviving replicas, which can further constrain where it's even able to schedule if those remaining nodes are already tight on resources.",
    lookFor: [
      "correctly traces the immediate impact — 2 of 3 replicas still serving, a degraded-but-available state, not a full outage",
      "identifies the real risk of staying under-replicated indefinitely if there's no spare node capacity for a replacement Pod",
      "connects the anti-affinity constraint itself to an additional scheduling constraint on where the replacement Pod can even go",
    ],
    lesson: { academy: "devops", technology: "kubernetes", section: "real-world-scenarios" },
  },

  // ───────────────────────── toil (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-toil-001",
    role: "sre-engineer",
    topic: "toil",
    level: "fresher",
    question: "What's the actual SRE definition of 'toil,' and why does specifically naming something as toil matter for how a team's time is treated?",
    answer:
      "Toil is operational work with specific defining characteristics — it's manual, repetitive, genuinely automatable, tactical rather than strategic, produces no lasting value once it's done, and critically, it scales up linearly as the service grows rather than becoming more efficient over time. This is a narrower, more specific category than just 'boring work' — it's distinct from valuable operational work like writing a thorough post-mortem or doing real capacity-planning analysis, which also isn't writing new product code but does produce lasting improvement rather than evaporating the moment it's done. Naming something specifically as toil, using this definition, matters because it reframes the conversation from 'this is just part of the job, accept it' to 'this is a measurable cost that should actively shrink over time through automation' — a deliberate target to reduce, rather than a permanent, unquestioned tax on the team's available capacity.",
    lookFor: [
      "gives the actual defining characteristics of toil — manual, repetitive, automatable, no enduring value, scales linearly",
      "distinguishes toil from valuable operational work that also isn't writing new code",
      "explains why naming it this way changes the goal to actively reducing it, rather than just accepting it",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "fundamentals" },
  },
  {
    id: "sre-engineer-toil-002",
    role: "sre-engineer",
    topic: "toil",
    level: "fresher",
    question: "A team spends roughly 10 hours a week manually restarting a flaky service whenever it crashes. Why isn't 'just automate the restart' necessarily the best fix?",
    answer:
      "Automating the restart treats the visible symptom and, in doing so, makes the actual underlying problem invisible rather than genuinely solving it — once crashes get silently and automatically handled, the real cause behind them (a memory leak, a flaky dependency, a race condition under certain load) stops generating the pressure that would otherwise push someone to actually investigate and fix it. The toil itself doesn't disappear in this scenario, either — it just becomes hidden toil the automated system is now quietly absorbing on the team's behalf instead of a human doing it manually and at least noticing how often it happens. The better long-term fix is actually investigating and resolving why the service keeps crashing in the first place; an automated restart is a genuinely reasonable short-term mitigation to reduce immediate pain while that real investigation is underway, but it was never meant to be a permanent substitute for doing it.",
    lookFor: [
      "explains automating the symptom can hide the underlying problem rather than actually solve it",
      "notes the toil doesn't disappear — it becomes invisible/automated rather than genuinely eliminated",
      "frames the automated restart as a reasonable short-term mitigation, not a substitute for the real fix",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "intermediate" },
  },
  {
    id: "sre-engineer-toil-003",
    role: "sre-engineer",
    topic: "toil",
    level: "mid",
    question: "How would you actually quantify how much of your team's time is genuine toil, rather than relying on a general feeling that 'we spend too much time on manual stuff'?",
    answer:
      "Track time spent by category for a genuinely representative period — either direct time-tracking for a few weeks, or categorizing recent tickets and tasks against the actual toil definition (manual, repetitive, automatable, no enduring value) — rather than estimating from memory, since gut-feeling estimates tend to be systematically skewed toward whichever recent incident happens to be most memorable rather than reflecting actual total volume across the period. Targeting toil below some fixed percentage of total team time, a well-known SRE practice, works specifically because it's measured against an actual number, not a vague sense of 'too much' that two people on the same team might estimate completely differently. Without real measurement, there's genuinely no way to know whether a given automation investment actually reduced toil, or whether the team simply stopped consciously noticing it while it kept consuming just as much time as before.",
    lookFor: [
      "proposes an actual measurement method — time tracking or ticket categorization against toil's specific definition — not a survey of feelings",
      "explains why gut-feeling estimates are unreliable, specifically citing recency bias toward memorable incidents",
      "connects real measurement to being able to verify whether an automation investment actually worked",
    ],
    lesson: { academy: "devops", technology: "platform-engineering", section: "troubleshooting" },
  },
  {
    id: "sre-engineer-toil-004",
    role: "sre-engineer",
    topic: "toil",
    level: "mid",
    question: "Which is actually the better automation investment: a task that takes 2 hours and happens once a week, or one that takes 15 minutes but happens 20 times a day?",
    answer:
      "Doing the actual arithmetic rather than trusting which task 'feels' bigger changes the answer: 2 hours weekly works out to roughly 8-9 hours a month, while 15 minutes repeated 20 times a day works out to somewhere around 100 hours a month — the frequent small task, despite looking individually trivial each time it happens, is by far the larger total toil cost once actually totaled up. Beyond the raw hour count, the high-frequency task also carries a real hidden cost the math alone doesn't fully capture — interrupting someone's focused work 20 separate times a day has a genuine productivity cost well beyond the literal 15 minutes each individual interruption consumes, which makes automating that specific task even more valuable than the raw hours comparison alone already suggests.",
    lookFor: [
      "does the actual math rather than assuming whichever task 'feels' bigger is the larger cost",
      "correctly concludes the frequent small task is the much larger total toil cost once totaled",
      "mentions the additional hidden cost of frequent context-switching/interruption, beyond the raw time totals",
    ],
    lesson: { academy: "devops", technology: "automation", section: "intermediate" },
  },
  {
    id: "sre-engineer-toil-005",
    role: "sre-engineer",
    topic: "toil",
    level: "senior",
    question: "Your team successfully automated away roughly 80% of its measured toil over the past year, but everyone still reports feeling just as overloaded as before. What's a plausible explanation that isn't simply 'the automation didn't really work'?",
    answer:
      "A very common pattern explains this without the automation itself having failed at all: reducing toil genuinely frees up real engineering capacity, but that freed capacity very often gets absorbed almost immediately by new scope — more services added to the on-call rotation, broader ownership handed to the team, more feature requests routed its way now that it visibly has 'room' — rather than being deliberately protected as real slack or consciously redirected toward further reliability investment. The automation can be entirely real, correctly measured, and genuinely effective, while the team still feels just as overloaded as before purely because the organizational response to the newly freed capacity was to fill it with more work rather than bank it. This is fundamentally a capacity-allocation decision happening one level above the automation itself — it's a strong distinct possibility worth actively investigating before concluding the technical work somehow failed.",
    lookFor: [
      "identifies that freed-up capacity from successful automation commonly gets absorbed by new work rather than protected",
      "explicitly distinguishes this explanation from the automation having actually failed",
      "frames it as an organizational capacity-allocation issue sitting above the automation, not a technical problem",
    ],
    followUp: "How would you actually confirm this is what happened, rather than just assuming it?",
    lesson: { academy: "devops", technology: "automation", section: "advanced" },
  },

  // ───────────────────────── ai-era (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "sre-engineer-ai-era-001",
    role: "sre-engineer",
    topic: "ai-era",
    level: "fresher",
    question: "An AI tool summarizes an incident's logs and suggests a probable root cause during active triage. As the on-call engineer, how much weight should that summary actually carry before you act on it?",
    answer:
      "Treat it as a fast first lead worth investigating, not as a verified diagnosis to act on directly — the summary's quality is entirely bounded by whatever it was actually given to work with, and during a live, time-pressured incident, the inputs (exactly which logs, what time window) are often incomplete or mis-scoped simply because there wasn't time to assemble them carefully, which means a confident-sounding summary can still point at a plausible-but-wrong cause. Before acting on it, especially before any mitigation step that actually changes production state, the summary's claim needs to be traced back to the real underlying signal it's summarizing and confirmed independently. The genuine time saved by using the summary as a starting point for where to look is real and worth having — it just doesn't substitute for that confirmation step before anything irreversible happens.",
    lookFor: [
      "treats the AI summary as a lead to verify, not a confirmed diagnosis to act on directly",
      "explains the summary's reliability is bounded by its likely-incomplete input scope under incident time pressure",
      "insists on tracing the claim back to the actual underlying signal before any state-changing action",
    ],
    lesson: { academy: "ai", technology: "llmops", section: "fundamentals" },
  },
  {
    id: "sre-engineer-ai-era-002",
    role: "sre-engineer",
    topic: "ai-era",
    level: "fresher",
    question: "Your team wants an AI tool to auto-summarize a noisy alert channel so on-call doesn't have to read every single message. What's the actual risk here, beyond just 'the summary might get something wrong'?",
    answer:
      "The specific risk with automated summarization is silent, invisible information loss — a summary that happens to drop one unusual, genuinely important alert buried among fifty routine ones looks exactly as clean and confident as a summary that correctly captured absolutely everything, with no visible signal anywhere that something real was actually omitted. A human skimming the same noisy channel quickly might at least register some vague unease about what they didn't fully read carefully, but a confident, well-written AI-generated summary tends to create false reassurance that nothing was missed at all, which is a genuinely different and arguably worse failure mode than the original noise problem it was supposed to solve. The risk isn't just occasional inaccuracy — it's that the failure mode is specifically undetectable until the dropped alert turns out to have mattered.",
    lookFor: [
      "identifies silent, invisible omission as the specific risk, not just generic inaccuracy",
      "explains why a confident-looking summary creates false reassurance in a way a human skimming wouldn't",
      "connects this to potentially being a worse failure mode than the original noise problem, not just an equally risky one",
    ],
    lesson: { academy: "ai", technology: "llmops", section: "intermediate" },
  },
  {
    id: "sre-engineer-ai-era-003",
    role: "sre-engineer",
    topic: "ai-era",
    level: "mid",
    question: "A service you're on-call for is itself an LLM-backed feature — an AI assistant, a summarization endpoint. How does reasoning about its reliability actually differ from reasoning about a typical deterministic service?",
    answer:
      "A typical service's failure modes are mostly binary and directly observable — an error response, a timeout, a wrong status code — and its usual SLIs (availability, latency) are built around detecting exactly those. An LLM-backed service adds a genuinely different failure mode that isn't a crash or a timeout at all: a response that returns a healthy status, comfortably within the latency budget, and is simply wrong, unhelpful, or inconsistent with how an identical-looking earlier request was answered — none of which standard availability or latency monitoring is built to detect at all, since from that monitoring's point of view the request fully succeeded. Reliability work here genuinely needs to include quality-oriented signals alongside the usual infrastructure SLIs — sampled review of actual recent outputs, user feedback signals, consistency checks across similar inputs — because 'the service responded successfully' and 'the service actually did its job correctly' are meaningfully different claims for this kind of dependency, in a way they mostly aren't for a typical CRUD API.",
    lookFor: [
      "identifies the new failure mode — a successful-looking response that's substantively wrong — that bypasses standard monitoring",
      "explains why typical SLIs (availability, latency) don't catch this specific failure mode at all",
      "proposes adding quality-oriented signals alongside standard infrastructure SLIs, rather than treating existing SLIs as sufficient",
    ],
    lesson: { academy: "ai", technology: "ai-agents", section: "intermediate" },
  },
  {
    id: "sre-engineer-ai-era-004",
    role: "sre-engineer",
    topic: "ai-era",
    level: "senior",
    question: "Leadership wants an SLO for an LLM-backed support-answering feature, modeled exactly the same way as your existing API SLOs — availability plus latency. What's the actual gap in that approach, and what would you add?",
    answer:
      "Availability and latency SLOs answer 'did the system respond, and did it respond fast enough' — neither one captures 'was the actual answer correct and genuinely appropriate,' which for an LLM-backed feature is the dimension most likely to actually fail in practice, and the one real users will notice and complain about directly, all while the underlying request itself returns a perfectly healthy response in good time with nothing for standard monitoring to flag. A genuinely complete SLO for this kind of feature needs an added quality dimension, derived from some ongoing evaluation signal — a sampled human or automated grading process scoring a sample of recent real responses against a defined rubric, tracked over time the same way any other SLI would be. Without that added dimension, the SLO dashboard can report fully green every single month while the feature is quietly producing a meaningful rate of bad answers that nothing in the current measurement setup is actually tracking at all.",
    lookFor: [
      "explains availability/latency SLOs don't capture answer correctness or appropriateness — the dimension most likely to actually fail",
      "explains why this specific gap applies to LLM-backed features in a way it mostly doesn't for typical deterministic services",
      "proposes a measured quality/evaluation signal as an explicit additional SLO dimension, not just 'add more monitoring'",
    ],
    followUp: "How would you design the sampling and grading process so it's actually trustworthy over time, not just a one-off exercise?",
    lesson: { academy: "ai", technology: "llmops", section: "advanced" },
  },
];
