# MIS Projects — 3 End-to-End Reporting Exercises

Each project uses this track's practice dataset end to end — from raw CSV to a finished report — the way a real first-month MIS deliverable would. No solution file is given; use the Cheatsheets and Interview pages' verified patterns to build each one yourself.

## Project 1 — Regional Sales Dashboard

Build a one-page dashboard from `sales.csv` and `reps.csv` showing, per region: total revenue (cleaned and de-duplicated), number of completed orders, and top-selling product. Handle the blank-region and duplicate-row issues from Fundamentals before aggregating — a dashboard built on uncleaned data will silently understate at least one region's revenue. Deliver it as either an Excel pivot-table dashboard with slicers, or a Power BI report with the equivalent visuals.

## Project 2 — Rep Performance vs. Target

Join `sales.csv`, `reps.csv`, and `targets.csv` to build a monthly rep scorecard: achievement vs. target as a percentage, and a flag for any rep who missed target two months running. This requires the same cleaning steps as Project 1, plus a month-over-month comparison — the SQL window-function patterns (`LAG`, running totals) on the Cheatsheets page are built for exactly this.

## Project 3 — Returns Reconciliation

Using `returns.csv` against `sales.csv`, build a report showing net revenue (gross revenue minus the value of returned quantity) per product and per region, and separately flag any `return_id` whose `order_id` doesn't exist in `sales.csv` at all — a referential-integrity check real MIS reconciliation work does constantly, and the same anti-join pattern covered in the Cheatsheets and interview bank.

Each project is a reasonable stand-in for a real interview take-home — see the Interview page's timed 60-minute mock test for a condensed version of this same kind of work under time pressure.
