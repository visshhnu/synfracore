# Senior MIS Executive — 60-Minute Take-Home Mock Test

A condensed version of a real employer take-home, timed at 60 minutes, built on this track's own practice dataset. Download [`sales.csv`](/datasets/mis/sales.csv), [`reps.csv`](/datasets/mis/reps.csv), [`targets.csv`](/datasets/mis/targets.csv), and [`returns.csv`](/datasets/mis/returns.csv) before starting the clock.

## The brief

1. **Clean the data (10 min).** Produce a cleaned version of `sales.csv` with `unit_price` and `qty` as real numbers, blank `region` values filled from `reps.csv`, and duplicate rows removed.
2. **Three Excel outputs (20 min).**
   - A SUMIFS-based total revenue by region and month.
   - An XLOOKUP or INDEX/MATCH table showing each rep's manager name (from `reps.csv`'s `manager_id`, which is itself a `rep_id`).
   - A dynamic-array `FILTER` showing every order above $400 after cleaning, sorted by revenue descending.
3. **Three SQL queries (20 min).**
   - Reps with zero sales in the dataset (anti-join).
   - Each region's month-over-month revenue growth.
   - De-duplicated monthly revenue by product category.
4. **One dashboard brief (10 min).** In plain language (no build required), describe the dashboard you'd build for a sales VP from this data: what's on it, what's deliberately left off, and why.

## Answer key

1. **Cleaning:** `unit_price` cleaned with `=VALUE(SUBSTITUTE(TRIM(cell),"$",""))` (Excel) or `CAST(REPLACE(TRIM(unit_price),'$','') AS REAL)` (SQL); region filled via `COALESCE(NULLIF(TRIM(region),''), reps.region)` after a join on `rep_id`; duplicates removed by de-duplicating on `order_id`.
2. **Excel:** see the Cheatsheets page's SUMIFS, XLOOKUP, and FILTER patterns — each is the same shape used here, applied to this exact brief.
3. **SQL:** the anti-join, window-function (`LAG` for MoM growth), and `ROW_NUMBER()`-based de-duplication patterns on the Cheatsheets page, applied to this brief's specific grouping (region/month, product category).
4. **Dashboard brief:** a strong answer names specific KPIs (region revenue vs. target, top/bottom reps, return rate) and explicitly says what's left off and why (e.g. no raw row-level data, since a VP audience needs the summary, not the detail) — see the interview bank's "reconciliation-kpi" and "stakeholder-handling" topics for the reasoning a strong answer here draws on.

## Scoring rubric

| Dimension | 1 | 3 | 5 |
|---|---|---|---|
| Data cleaning | Misses at least one of the three issues (blank region, text-formatted numbers, duplicates) | Catches all three but with a fragile, one-off fix | Catches all three with a repeatable, reusable cleaning step |
| Excel accuracy | At least one of the three outputs is wrong or doesn't run | All three run and are close, with a minor labeling or formatting gap | All three are correct and clearly labeled |
| SQL accuracy | At least one query is wrong or doesn't run | All three run; one has a logic gap (e.g. double-counts a duplicate) | All three are correct, including correctly handling the dataset's dirty data |
| Dashboard judgment | Lists metrics with no stated reasoning for inclusion or exclusion | Reasonable metric choices, but doesn't explain what's deliberately left off | Clear, reasoned choices about both what's on the dashboard and what's deliberately excluded, and why |
