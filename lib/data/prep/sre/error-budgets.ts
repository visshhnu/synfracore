// SRE workbook: error budgets. Numbers come from the build records
// (slo-math.mjs tests), never typed by hand.
import type { PrepSection } from "../types";
import { S, buildTask, checked, note, qa } from "./sources";

export const errorBudgets: PrepSection = {
  slug: "error-budgets",
  title: "Error budgets",
  intro: "The budget is the failure your SLO allows. This page does the maths (minutes, requests, burn rate, what's left), then the human part: a written policy, negotiating targets with product, and what a release freeze really means.",
  items: [
    qa("eb01", { level: "Basic", title: "What is an error budget, and why have one?", tags: ["error-budget"], sources: [S.bookSlo, S.wbPolicy],
      v: checked("Read on 2027-01-02: Google SRE book (service level objectives) and workbook (example error budget policy)."),
      answer: "The error budget is **1 − SLO**: with a 99.9% target, 0.1% of requests (or minutes) may fail in the window. It turns an argument into a number both sides agreed on:\n\n- **Budget left:** ship features, run experiments, take some risk.\n- **Budget spent:** slow down and fix reliability, because users are already feeling it.\n\nIt stops two bad habits at once: developers shipping with no regard for stability, and operations blocking every change \"to be safe\". Nobody has to win the argument; the budget decides, under a policy agreed in advance (eb06)." }),
    buildTask("eb02", { level: "Basic", title: "Error budget in minutes", tags: ["error-budget", "maths"],
      why: "You will be asked \"how much downtime is three nines?\". Know 43.2 minutes a month, and how each extra nine divides it by ten.",
      task: "Compute the allowed bad minutes for 99%, 99.5%, 99.9%, 99.95%, 99.99% and 99.999% over 30 days, and for 99.9% over 28 days." }),
    buildTask("eb03", { level: "Basic", title: "Error budget in requests", tags: ["error-budget", "maths"],
      why: "Request-based budgets scale with traffic: the same SLO allows more failures on a busy month, and that's correct.",
      task: "How many failed requests does 99.9% allow out of 2,592,000 requests in a month? And at ten times the traffic?" }),
    buildTask("eb04", { level: "Intermediate", title: "Burn rate and time to exhaustion", tags: ["error-budget", "burn-rate", "maths"],
      why: "Burn rate is the number behind every modern SLO alert. Time to exhaustion is how you explain it to a manager.",
      task: "The payments API returns 1% errors against a 99.9% SLO over 30 days. What is the burn rate, and how long would a full budget last? Then: how long do 14.4x, 6x and 1x take to empty it?" }),
    buildTask("eb05", { level: "Intermediate", title: "Budget left after this month's incidents", tags: ["error-budget", "policy"],
      why: "An SLO review is this table: each incident's cost in budget, and the policy decision it triggers.",
      task: "99.9% over 3,000,000 requests (a budget of 3000 failures). Three incidents cost 1200, 900 and 1500 failed requests. Show the budget left after each, and the policy decision at the end." }),
    note("eb06", { level: "Intermediate", title: "An error budget policy, written before you need it", tags: ["error-budget", "policy"], sources: [S.wbPolicy],
      v: checked("Read on 2027-01-02: Google SRE workbook, Example Error Budget Policy (goals, non-goals, SLO miss policy, outage policy, escalation)."),
      body: [
        { md: "A policy says, in advance and in writing, what changes when the budget runs low. It is signed by the product owner and the SRE lead, so nobody argues about it during an incident. A short version for the payments API:" },
        { table: { columns: ["Budget left (rolling 30 days)", "What happens"], rows: [
          ["Above 25%", "Ship normally."],
          ["0% to 25%", "Risky changes need a second reviewer and a rollback plan; the team looks at the top budget spender."],
          ["Below 0%", "Feature releases stop. Only fixes for reliability, security and legal issues ship, until the budget is back above 0%."],
          ["One incident spends more than 20%", "A postmortem with at least one P1 action item, tracked to done."],
        ] } },
        { md: "Add the **escalation path** (who decides if the teams disagree: usually the engineering director), the **exceptions** (a security fix always ships), and **what does not count** (a documented outage of a dependency you don't control may be excluded, but the policy says so up front). Review the policy once a year." },
      ] }),
    qa("eb07", { level: "Advanced", title: "Negotiating an SLO target with product", tags: ["error-budget", "stakeholders"], mistake: ["Letting the loudest person pick the number (\"five nines, obviously\").", "Show the cost of each extra nine: the budget in minutes (eb02), the engineering it takes, and whether users would notice. Then agree a number both sides can defend."],
      answer: "Go in with data, not opinions:\n\n1. **What users get today:** last quarter's SLI (say 99.93%).\n2. **What they notice:** support tickets, drop-off in the funnel during past incidents.\n3. **The price list:** 99.9% allows 43.2 minutes a month; 99.99% allows 4.32 (eb02). Getting there may mean multi-zone, automated rollback and a bigger on-call rotation. Put names and months on that work.\n4. **The trade:** a tighter SLO means slower feature releases when the budget is low. Ask product: \"Would you rather ship weekly at 99.9%, or spend next quarter on reliability for 99.99%?\"\n\nAgree a number, write it in the SLO document with a review date, and let the budget do the arguing from then on." }),
    qa("eb08", { level: "Intermediate", title: "What does a release freeze actually mean?", tags: ["error-budget", "freeze"],
      answer: "A freeze is a narrowing, not a stop:\n\n- **Still ships:** fixes that improve reliability, security patches, legal requirements, and rollbacks.\n- **Waits:** new features and risky refactors, until the budget is back above the line the policy names.\n- **Changes during the freeze:** the team's time moves to the top causes of budget burn from the SLO review: flaky deploys, missing alerts, a fragile dependency.\n\nA freeze that nobody follows is worse than none. That's why the policy is agreed in advance and the escalation path is written down (eb06). Say in the interview how you'd handle a VP asking for one exception: write it down, name the risk and the owner, and make it visible." }),
    qa("eb09", { level: "Advanced", title: "Request-based or time-based budgets? Low-traffic services", tags: ["error-budget", "low-traffic"],
      answer: "- **Request-based** (failed requests ÷ all requests): matches user experience; a failure at 3 a.m. with no traffic costs little. The default for busy APIs.\n- **Time-based** (\"bad minutes\": a minute is bad if its error rate is over a threshold): easier to explain as downtime, but a short, total outage and a long, partial one can look the same.\n\n**Low traffic breaks request-based SLOs:** with 50 requests an hour, one failure is 2% and trips every alert. Fixes: add **synthetic traffic** (a probe every minute, counted in the SLI), **group** small services into one SLO, use a **longer window**, or switch that service to bad-minutes. Say which you'd pick and why." }),
    qa("eb10", { level: "Intermediate", title: "Spending the budget on purpose", tags: ["error-budget", "risk"],
      answer: "An unspent budget at the end of every window means the SLO is too loose or the team is too careful. Ways to use it on purpose:\n\n- Ship faster: smaller review queues, more frequent releases.\n- **Planned maintenance** that causes brief errors (a database failover test).\n- **Chaos experiments** in production with a small blast radius (chaos section).\n- Riskier launches behind a feature flag.\n\nThe budget is permission to take risk, as long as the risk is chosen and visible. What you avoid is spending it by accident on the same recurring failure." }),
    qa("eb11", { level: "Advanced", title: "A dependency burned your budget. Does it count?", tags: ["error-budget", "dependencies"],
      answer: "From the user's side, yes: they couldn't pay. So the SLI counts it. What changes is the **response**:\n\n- If the policy excludes documented outages of a provider, freeze rules may not apply, but the budget report still shows the cost.\n- Either way, it's a reliability problem **you** own: add a timeout and fallback (rd01, rd09), a second provider, a queue to retry later (rd17), or a looser SLO for that journey.\n- Check your SLO against the dependency's own SLO (sl12). Promising 99.99% on top of a 99.5% vendor is a promise you can't keep.\n\nA budget that excludes everything outside the team's code measures the team, not the users." }),
    qa("eb12", { level: "Intermediate", title: "SLO reviews: what to bring", tags: ["error-budget", "review"],
      answer: "A monthly (or per-window) review, 30 minutes, with product and engineering:\n\n1. Each SLO: met or missed, budget left, the trend over the last three windows.\n2. The **top spenders**: which incidents or causes used the budget (eb05's table).\n3. Alerts: pages that fired, pages that should have fired and didn't, pages that were noise.\n4. Decisions: keep, tighten or loosen a target; policy actions taken; work to prioritise.\n\nKeep the output short: the decisions and owners. A review that only shows charts changes nothing." }),
  ],
};
