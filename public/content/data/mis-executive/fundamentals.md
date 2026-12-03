# MIS Fundamentals — The Dataset and Its Quirks

## Why This Exists (The Hook)

Every MIS (Management Information Systems) course teaches SUMIFS on a spotless 20-row sample table. Real exports never look like that. This page walks through the exact data-quality issues built into this track's dataset on purpose, so the formulas and SQL you write later in Intermediate and Interview are solving the problem you'll actually face on day one of a real job, not a textbook version of it.

**Analogy** — Think of this dataset like a used car before a sale: it runs, but it has a few things a careful buyer checks under the hood before trusting the odometer. Skipping that check doesn't mean the car is fine — it means you find out the hard way later.

**Try it (2 minutes)** — Download [`sales.csv`](/datasets/mis/sales.csv) and open it in Excel. Select the `unit_price` column and look at the cell alignment: some values are left-aligned (text) and some are right-aligned (numbers). That's Excel telling you, without a single formula, that the column has a mixed-type problem before you've even started.

## The four files

| File | Rows | Purpose |
|---|---|---|
| [`sales.csv`](/datasets/mis/sales.csv) | ~400 | order_id, order_date, region, rep_id, product, category, qty, unit_price, discount_pct, status |
| [`reps.csv`](/datasets/mis/reps.csv) | 16 | rep_id, rep_name, manager_id, region, join_date |
| [`targets.csv`](/datasets/mis/targets.csv) | 176 | rep_id, month, target_amount — 11 months per rep |
| [`returns.csv`](/datasets/mis/returns.csv) | 35 | return_id, order_id, return_date, reason, qty_returned |

## The data-quality issues, and why each one matters

**Blank `region` values** — a handful of `sales.csv` rows have an empty `region` cell even though the order has a `rep_id`, which does have a region in `reps.csv`. This is the single most common real-world MIS problem: the "right" value exists somewhere in the data, just not in the column you're looking at. A region-level report built straight from `sales.region` alone will quietly undercount every region by however many blank rows exist, rather than erroring. The fix is joining to `reps.csv` on `rep_id` and preferring that region over a blank one — not just filtering blanks out, which would also drop those orders' revenue.

:::simple
**One-line idea:** A blank cell doesn't always mean the data is missing — sometimes it's just missing from that *column*, and sitting somewhere else in the same file.

**Everyday comparison:** Like a form where someone forgot to write their city, but their PIN code is right there on the next line — you don't throw the form away, you look it up from the PIN code instead.

**The parts:**

| Table | What it has |
|---|---|
| `sales.csv` | `rep_id`, but `region` is sometimes blank |
| `reps.csv` | `rep_id` joined to the rep's actual `region` |

**Try it in 2 minutes:** `sales.csv` row `ORD00005` has a blank `region` but `rep_id` = `R003`. Look up `R003` in `reps.csv` — what region should `ORD00005` actually be counted under?

**Answer:** East. `R003`'s region in `reps.csv` is East, so `ORD00005` should be counted under East once joined, not left out of every region's count.

**Common mistake + fix:** Filtering out every row with a blank region. Fix: join to `reps.csv` and fill the region in — filtering drops real revenue, it doesn't fix the gap.

**Memory line:** Missing in one column ≠ missing from the data — check the row's other columns before deleting anything.
:::

**`unit_price` stored as text, sometimes with a leading `$`** — about 10% of rows have `unit_price` written as `$131.50` instead of `131.50`. Excel's `SUM()` silently ignores any cell it reads as text rather than erroring, so a plain `=SUM(unit_price)` on this column undercounts. It sums only the rows that happen to already be real numbers and quietly skips every `$`-prefixed one, with no visible sign anything's missing. SQL's behavior on the same mixed column depends on the engine: some error outright on a non-numeric value, others coerce or skip it differently. Either way, a plausible-but-wrong number is worse than an obvious error, which is why every formula and SQL query in this track that touches `unit_price` strips the `$` and casts to a number explicitly, every time, rather than assuming the column is already clean.

:::simple
**One-line idea:** Excel treats `$455.50` as a word, not a number — so it silently skips it when you add up a column.

**Everyday comparison:** Like a calculator that quietly ignores any receipt with a rupee symbol handwritten on it, and only adds up the ones that were typed as plain numbers — the total looks fine, but it's wrong.

**The parts:**

| Form in the cell | Does `SUM()` count it? |
|---|---|
| `455.50` | Yes |
| `$455.50` (stored as text) | No — silently skipped |

**Try it in 2 minutes:** Row `ORD00014` has `qty` = 6 and `unit_price` = `$455.50`. What's the real revenue for that one row (qty × unit_price), once the `$` is stripped and it's treated as a number?

**Answer:** 2733.00 (6 × 455.50). A plain `=SUM(unit_price)` would skip this row entirely since it's stored as text.

**Common mistake + fix:** Trusting `=SUM(unit_price)` because it returns a number with no error. Fix: a wrong-but-plausible total is worse than a visible error — always strip the `$` and cast to a number first.

**Memory line:** No error shown ≠ no rows skipped.
:::

**`qty` with stray leading/trailing spaces** — some rows have `qty` as `" 7 "` instead of `7`. In SQL, comparing or casting this needs a `TRIM()` first; in Excel, `VALUE()` actually tolerates surrounding whitespace, but a direct numeric formula on the raw cell may not, depending on the exact formula.

**Duplicate rows** — about 20 full-row duplicates are mixed into `sales.csv` on purpose. A report that doesn't de-duplicate overstates revenue by exactly the duplicated rows' value — this is the dataset's version of the classic "why doesn't my number match finance's" problem covered in the interview bank's stakeholder-handling topic.

:::simple
**One-line idea:** A duplicated row isn't a second sale — it's the same sale counted twice.

**Everyday comparison:** Like photocopying a cheque and depositing both copies — the bank statement shows the money twice, but it only ever really came in once.

**The parts:**

| Without de-duplication | With de-duplication |
|---|---|
| Every copy of a row counts | Each real order counts exactly once |
| Revenue is overstated | Revenue matches finance's number |

**Try it in 2 minutes:** `sales.csv` has a full duplicate of order `ORD00010` (qty 3, unit_price 54.50 — revenue 163.50 for that row). If a report counts both copies, by how much is total revenue overstated?

**Answer:** 163.50 — exactly the duplicated row's own revenue, since the one real order is being counted twice.

**Common mistake + fix:** Assuming a mismatched revenue number means the formula is wrong. Fix: check for duplicate rows first — the formula can be completely correct and still double-count duplicated input.

**Memory line:** Two identical rows ≠ two sales.
:::

**Products/text fields with a trailing space** — a few `product` values have a trailing space (`"Widget A "` vs `"Widget A"`), which looks identical to the eye but breaks a `GROUP BY`, pivot table grouping, or exact-match lookup into two separate groups for what's really one product.

Every one of these is real, common, and exactly what the Intermediate, Interview, and Cheatsheets pages assume you're working with — none of the SQL or Excel patterns elsewhere in this track pretend the data arrived clean.
