// DASH2 review (2026-12-19): how many rows the dashboard reads from its two
// capped queries (lib/progress/dashboard.ts). Its own module so the pure
// view code (dashboardView.ts) can tell when a figure hit the cap and label
// it "(last 100)" without importing the database layer.
export const PRACTICE_RESULTS_LIMIT = 100;
export const ACTIVITY_LOG_LIMIT = 1000;
