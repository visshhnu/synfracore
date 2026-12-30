// Phase-C4 Part 3: shared statistics/ML math used by both the fixture
// generator and scripts/test-stats-ml.mjs's independent recomputation.
// Every function here is a from-scratch implementation (not a wrapper
// around a stats library) so "recompute independently" is a real claim —
// the content's own numbers and this module's numbers are produced by
// different code, and the test fails if they disagree.

export function mean(a) {
  return a.reduce((s, x) => s + x, 0) / a.length;
}

export function median(a) {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

export function mode(a) {
  const counts = new Map();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  let best = [], bestCount = 0;
  for (const [k, v] of counts) {
    if (v > bestCount) { bestCount = v; best = [k]; }
    else if (v === bestCount) best.push(k);
  }
  return { values: best, count: bestCount };
}

export function variance(a, sample = true) {
  const m = mean(a);
  const ss = a.reduce((s, x) => s + (x - m) ** 2, 0);
  return ss / (a.length - (sample ? 1 : 0));
}

export function std(a, sample = true) {
  return Math.sqrt(variance(a, sample));
}

// Excel PERCENTILE.INC / Google Sheets PERCENTILE — linear interpolation
// between closest ranks, inclusive of both endpoints (rank 0 = min,
// rank 1 = max). See Microsoft's PERCENTILE.INC function reference.
export function percentileInc(a, p) {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  const rank = (p / 100) * (n - 1);
  const lo = Math.floor(rank), hi = Math.ceil(rank);
  if (lo === hi) return s[lo];
  return s[lo] + (rank - lo) * (s[hi] - s[lo]);
}

export function pearson(x, y) {
  const mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

// Ordinary least squares, single predictor.
export function linreg(x, y) {
  const mx = mean(x), my = mean(y);
  let num = 0, den = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    den += (x[i] - mx) ** 2;
  }
  const slope = num / den;
  const intercept = my - slope * mx;
  const r = pearson(x, y);
  return { slope, intercept, r2: r * r };
}

// ── Student-t distribution: regularized incomplete beta function via
// Lentz's continued-fraction algorithm (the standard Numerical Recipes
// method) — used to get the two-tailed p-value for a t-statistic without
// depending on any stats library at all.
function logGamma(x) {
  const cof = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5,
  ];
  let y = x, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) { y += 1; ser += cof[j] / y; }
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

function betacf(x, a, b) {
  const MAXIT = 200, EPS = 3e-14, FPMIN = 1e-300;
  const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regularizedIncompleteBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(x, a, b)) / a;
  return 1 - (bt * betacf(1 - x, b, a)) / b;
}

// P(T <= t) for a Student-t distribution with `df` degrees of freedom.
export function studentTCDF(t, df) {
  const x = df / (df + t * t);
  const ib = regularizedIncompleteBeta(x, df / 2, 0.5);
  return t > 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

export function twoTailedP(t, df) {
  const cdf = studentTCDF(Math.abs(t), df);
  return 2 * (1 - cdf);
}

// Welch's two-sample t-test (unequal variance) — the current default
// recommendation (scipy.stats.ttest_ind's equal_var=False) when the two
// groups aren't assumed to have the same variance, which is the safer
// default for an A/B test on two independently collected samples.
export function welchTTest(a, b) {
  const ma = mean(a), mb = mean(b);
  const va = variance(a, true), vb = variance(b, true);
  const na = a.length, nb = b.length;
  const se = Math.sqrt(va / na + vb / nb);
  const t = (ma - mb) / se;
  const df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1));
  const p = twoTailedP(t, df);
  return { t, df, p, meanA: ma, meanB: mb };
}

export function confusionCounts(actual, predicted, positiveLabel = 1) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (let i = 0; i < actual.length; i++) {
    const a = actual[i] === positiveLabel, p = predicted[i] === positiveLabel;
    if (a && p) tp++;
    else if (!a && p) fp++;
    else if (a && !p) fn++;
    else tn++;
  }
  return { tp, fp, fn, tn };
}

export function classificationMetrics(actual, predicted, positiveLabel = 1) {
  const { tp, fp, fn, tn } = confusionCounts(actual, predicted, positiveLabel);
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const f1 = (2 * precision * recall) / (precision + recall);
  const accuracy = (tp + tn) / actual.length;
  return { tp, fp, fn, tn, precision, recall, f1, accuracy };
}

// Weighted mean: each group's average weighted by its own count, e.g. the
// combined average across subgroups of different sizes (Simpson's paradox).
export function weightedMean(counts, averages) {
  let totalWeighted = 0, totalCount = 0;
  for (let i = 0; i < counts.length; i++) {
    totalWeighted += counts[i] * averages[i];
    totalCount += counts[i];
  }
  return totalWeighted / totalCount;
}

export function mae(actual, predicted) {
  return mean(actual.map((a, i) => Math.abs(a - predicted[i])));
}

export function rmse(actual, predicted) {
  return Math.sqrt(mean(actual.map((a, i) => (a - predicted[i]) ** 2)));
}

// ── PRAC1 C1: small closed-form helpers for the practice-set fixtures ──
export function zScore(x, mu, sigma) {
  return (x - mu) / sigma;
}

// P(condition | positive test) by Bayes' rule.
export function bayesPosterior(prior, sensitivity, falsePositiveRate) {
  const tp = prior * sensitivity;
  const fp = (1 - prior) * falsePositiveRate;
  return tp / (tp + fp);
}

// P(at least one event in n independent trials, each with probability p).
export function atLeastOne(p, n) {
  return 1 - (1 - p) ** n;
}

export function expectedValue(values, probs) {
  return values.reduce((s, v, i) => s + v * probs[i], 0);
}

export function proportionSE(p, n) {
  return Math.sqrt((p * (1 - p)) / n);
}

// Pooled two-proportion z statistic (group 2 minus group 1).
export function twoProportionZ(x1, n1, x2, n2) {
  const p1 = x1 / n1, p2 = x2 / n2, pooled = (x1 + x2) / (n1 + n2);
  return (p2 - p1) / Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
}
