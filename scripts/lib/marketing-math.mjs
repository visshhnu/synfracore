// Phase-C6 Part 3: shared marketing-metric math used by both the fixtures
// and scripts/test-marketing-math.mjs's independent recomputation. Every
// function here is a from-scratch implementation (not a lookup table), so
// "recompute independently" is a real claim about every worked number in
// public/content/marketing/** and the C6 practice sets.

export function multiply(a, b) {
  return a * b;
}

export function ctr(clicks, impressions) {
  return (clicks / impressions) * 100;
}

export function cpc(cost, clicks) {
  return cost / clicks;
}

export function cpm(cost, impressions) {
  return (cost / impressions) * 1000;
}

export function conversionRate(conversions, clicks) {
  return (conversions / clicks) * 100;
}

export function cpa(cost, conversions) {
  return cost / conversions;
}

export function roas(revenue, cost) {
  return revenue / cost;
}

// Funnel step conversion: this step's count over the previous step's count.
export function funnelStepPct(stepCount, previousStepCount) {
  return (stepCount / previousStepCount) * 100;
}

export function cac(totalSpend, customersAcquired) {
  return totalSpend / customersAcquired;
}

// Simple LTV: average revenue per customer per period x average lifespan
// in that same period unit (e.g. per year x years).
export function simpleLtv(avgRevenuePerPeriod, avgLifespanPeriods) {
  return avgRevenuePerPeriod * avgLifespanPeriods;
}

export function ratio(a, b) {
  return a / b;
}

export function emailClickRate(clicks, emailsSent) {
  return (clicks / emailsSent) * 100;
}

export function unsubscribeRate(unsubscribes, emailsSent) {
  return (unsubscribes / emailsSent) * 100;
}
