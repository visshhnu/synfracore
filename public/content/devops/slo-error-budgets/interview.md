# SLOs & Error Budgets Interview Q&A

**Q: What's the difference between an SLI, an SLO, and an SLA?**
The SLI is the raw measured signal — the actual success rate or latency you observe right now. The SLO is the internal target set against that signal, like "99.9% success over 30 days." The SLA is the external, usually contractual promise built on top of the SLO, typically with financial consequences for missing it. The SLO should be stricter than the SLA so normal operational variance doesn't immediately put a legal commitment at risk.

**Q: Why would you deliberately target 99.9% instead of 100%?**
Each additional nine of reliability costs disproportionately more engineering effort than the one before it, and most users can't tell 99.9% from 99.99% in practice. A sub-100% target creates an error budget — a deliberate, spendable allowance for risk — rather than forcing every engineering decision to optimize for an unreachable, and often unnecessary, zero-failure bar.

**Q: How do you calculate an error budget, concretely?**
Multiply total requests in the window by (1 minus the SLO target). For a 99.9% SLO over 2.6 million monthly requests, the budget is (1 - 0.999) * 2,600,000, or about 2,600 allowed failures. Tracking how much of that's already spent during the window — not just the final total at month's end — is what makes the number actionable rather than retrospective.

**Q: What is burn rate, and why alert on it instead of the raw error count?**
Burn rate divides the current error rate by the allowed error rate from the SLO, giving a multiplier on how fast the budget is draining — a value of 10 means the current period's budget would run out around ten times sooner than the window allows. Alerting on that ratio instead of a raw count keeps the severity consistent regardless of traffic volume, since the same multiplier means the same relative danger whether it's measured during a quiet 3am lull or a busy midday peak.

**Q: Why use multiple time windows for burn-rate alerting instead of one threshold?**
One threshold can't do both jobs well: tuned to catch a real incident fast, it also pages on routine blips; tuned to avoid noise, a genuine incident burns through a large share of the budget before anyone's paged. Requiring a fast window and a slower, more stable window to agree before paging keeps the quick detection for anything sustained, while the slower window quietly filters out whatever would have resolved on its own.

**Q: Your team is already over its monthly error budget on day 12. What do you do?**
Apply the team's pre-agreed error budget policy rather than making a judgment call under pressure — typically a freeze on non-critical releases until the budget resets, while critical and security fixes continue. The entire value of having a written policy is that this decision was already made calmly, in advance, instead of being negotiated live during an incident review.

**Q: How do SLOs work for an asynchronous batch job, where there's no individual request-response to measure?**
Request-based SLIs don't map cleanly onto batch systems, so alternative signals fit better: freshness (how long since the last successful run), completeness (what fraction of expected records were processed), and correctness (what fraction were processed without error). A job that exits successfully but silently drops a fraction of records due to a parsing bug has a correctness problem that an exit-code-based SLI will never surface.

**Q: Service A depends on Services B and C. How does that affect what SLO A can realistically promise?**
A's reliability ceiling is set by the weakest of what it depends on — a target of four nines is out of reach if it's fully routed through a dependency offering only three nines, unless A has some other way to serve the request when that dependency is down. Ignoring that inherited limit when choosing a number produces a target that reads fine on a slide but has no real chance of being met.

**Q: A service consistently burns 85-90% of its error budget every month without ever technically breaching the SLO. Is that a problem?**
It's worth investigating rather than assuming it's fine. Consistently running near the edge of the budget, month after month, means there's effectively no margin left to absorb a genuinely bad month — one real incident away from breaching the external SLA. It can mean the target was set too tight for what the team's current reliability work actually supports, or that recurring, fixable issues are quietly eating budget that should be getting addressed instead of just tolerated.

**Q: What makes an SLI a good choice versus a convenient one?**
A good SLI tracks what the user experiences, even when that's harder to collect; a convenient one is just whichever number is already sitting in a log somewhere. A server's own 200-status rate is easy to pull but has no idea that the page it served has a button that silently fails to work. Instrumenting a client-side success signal, or a synthetic check that walks through the real flow end to end, costs more setup effort but tells you whether the thing a user cares about worked.
