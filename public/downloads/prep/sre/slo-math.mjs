// SLO maths for the SynfraCore SRE Interview Prep workbook. Pure functions,
// no dependencies. Every SLO, error-budget, burn-rate, availability and
// queueing number in the workbook is computed by these functions in a test
// (the runs/build tasks and `npm run test:prep-sre`), never typed by hand.
//
// SLO targets are fractions: 0.999 means 99.9%.

/** Round away floating-point noise (1 - 0.999 is 0.0010000000000000009). */
export const round = (x, digits = 6) => Number(x.toFixed(digits));

/** The allowed failure fraction: 1 - SLO. */
export const budgetFraction = (slo) => round(1 - slo, 12);

/** Allowed "bad minutes" in a window of `days` days. */
export const budgetMinutes = (slo, days) => round(budgetFraction(slo) * days * 24 * 60);

/** Allowed failed requests out of `total` requests. */
export const budgetRequests = (slo, total) => Math.floor(round(budgetFraction(slo) * total));

/** Availability (good / total) as a fraction. */
export const availability = (good, total) => (total === 0 ? 1 : round(good / total, 9));

/** How fast the budget burns: 1 means exactly the budget over the window. */
export const burnRate = (errorRate, slo) => round(errorRate / budgetFraction(slo), 6);

/** Hours until a full budget for a `days`-day window is gone at a constant burn rate. */
export const hoursToExhaust = (burn, days) => round((days * 24) / burn, 6);

/** The burn-rate threshold that spends `spent` (a fraction of the budget) in
 * `windowHours`, for a `days`-day SLO window. 2% in 1 hour over 30 days = 14.4. */
export const burnThreshold = (spent, days, windowHours) => round((spent * days * 24) / windowHours, 6);

/** Share of the budget left after `bad` failures out of `total` requests (can go below 0). */
export const budgetRemaining = (slo, bad, total) => round(1 - bad / (budgetFraction(slo) * total), 6);

/** Nearest-rank percentile of a list of numbers (p in 0..100). */
export function percentile(values, p) {
  if (!values.length) throw new Error("no values");
  const s = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * s.length);
  return s[Math.min(s.length, Math.max(1, rank)) - 1];
}

/** Mean of a list. */
export const mean = (values) => round(values.reduce((a, b) => a + b, 0) / values.length, 6);

/** Availability of parts that must ALL work (in series). */
export const serial = (...parts) => round(parts.reduce((a, b) => a * b, 1), 9);

/** Availability of n independent copies where ANY one is enough (in parallel). */
export const parallel = (a, n) => round(1 - (1 - a) ** n, 9);

/** Little's law: items in the system = arrival rate x time in the system. */
export const littlesLaw = (arrivalPerSecond, secondsInSystem) => round(arrivalPerSecond * secondsInSystem, 6);

/** Utilisation of a server pool: arrival rate x service time / servers. */
export const utilisation = (arrivalPerSecond, serviceSeconds, servers) => round((arrivalPerSecond * serviceSeconds) / servers, 6);

/** Servers needed to keep utilisation at or under `target`. */
export const serversFor = (arrivalPerSecond, serviceSeconds, target) => Math.ceil(round((arrivalPerSecond * serviceSeconds) / target, 6));

/** Retry amplification: attempts reaching the bottom layer when every layer
 * retries `retries` times on failure and the bottom always fails. */
export const retryAmplification = (retries, layers) => (retries + 1) ** layers;

/** Toil share of a working week. */
export const toilShare = (toilHours, weekHours) => round(toilHours / weekHours, 6);

/** Months until an automation pays back: build hours / hours saved per month. */
export const paybackMonths = (buildHours, savedHoursPerMonth) => round(buildHours / savedHoursPerMonth, 6);

/** Compound forecast: value after `months` at `growthPerMonth` (a fraction) growth a month. */
export const compound = (start, growthPerMonth, months) => round(start * (1 + growthPerMonth) ** months, 6);

/** Minutes a constant burn needs before a `windowHours` window crosses `threshold`
 * (starting from a clean window): 60 x 14.4 / 20 = 43.2 minutes for a 20x burn. */
export const detectionMinutes = (threshold, burn, windowHours) => round((windowHours * 60 * threshold) / burn, 6);
