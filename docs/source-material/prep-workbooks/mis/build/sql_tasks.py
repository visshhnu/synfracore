# Each task: id, level, topic, q (question), sql (MySQL 8 / MariaDB, verified), mssql (SQL Server version or note), why (explanation / interview angle)
T = []
def add(**k): T.append(k)

FY = "CASE WHEN MONTH(received_date) >= 4 THEN CONCAT('FY', YEAR(received_date), '-', RIGHT(YEAR(received_date)+1, 2)) ELSE CONCAT('FY', YEAR(received_date)-1, '-', RIGHT(YEAR(received_date), 2)) END"

add(id="S01", level="Basic", topic="GROUP BY + % share (window)",
q="Show the number of claims in each status and each status's % share of all claims.",
sql="""SELECT claim_status,
       COUNT(*) AS claims,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_share
FROM claims
GROUP BY claim_status
ORDER BY claims DESC;""",
mssql="Same query works in SQL Server.",
why="SUM(COUNT(*)) OVER () is a window function over the grouped result, so you get the grand total without a subquery. Interviewers like this because it shows you know window functions run AFTER GROUP BY. Multiply by 100.0 (not 100) so integer division does not give 0 in SQL Server.")

add(id="S02", level="Basic", topic="Multi-table JOIN",
q="List 5 claims with insurer name, insurer type, hospital name and city.",
sql="""SELECT c.claim_id, i.insurer_name, i.insurer_type,
       h.hospital_name, h.city, c.claim_status, c.claimed_amount
FROM claims c
JOIN policies  p ON p.policy_id   = c.policy_id
JOIN insurers  i ON i.insurer_id  = p.insurer_id
JOIN hospitals h ON h.hospital_id = c.hospital_id
ORDER BY c.claim_id
LIMIT 5;""",
mssql="SELECT TOP 5 ... (remove LIMIT 5) — or OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY after ORDER BY.",
why="claims has no insurer column; you reach it through policies. Always say which column links which table (the grain). Use short aliases. LIMIT is MySQL; TOP / OFFSET-FETCH is SQL Server.")

add(id="S03", level="Basic", topic="CASE buckets",
q="Group claims into amount bands (Up to 50K, 50K-1L, 1L-2L, Above 2L) and show count and total claimed per band.",
sql="""SELECT CASE
         WHEN claimed_amount <= 50000  THEN '1. Up to 50K'
         WHEN claimed_amount <= 100000 THEN '2. 50K - 1L'
         WHEN claimed_amount <= 200000 THEN '3. 1L - 2L'
         ELSE '4. Above 2L'
       END AS amount_band,
       COUNT(*) AS claims,
       SUM(claimed_amount) AS total_claimed
FROM claims
GROUP BY amount_band
ORDER BY amount_band;""",
mssql="SQL Server cannot GROUP BY an alias. Repeat the full CASE in GROUP BY, or wrap it: SELECT amount_band, COUNT(*) ... FROM (SELECT CASE ... END AS amount_band, claimed_amount FROM claims) x GROUP BY amount_band.",
why="CASE stops at the first true condition, so order matters. Number prefixes (1., 2.) keep the bands in the right order when sorted. GROUP BY alias works in MySQL but NOT in SQL Server — a common interview trap.")

add(id="S04", level="Basic", topic="HAVING vs WHERE",
q="Which processors have more than 10 open claims (Pending or Query Raised)?",
sql="""SELECT e.emp_name, COUNT(*) AS open_claims
FROM claims c
JOIN employees e ON e.emp_id = c.processed_by
WHERE c.claim_status IN ('Pending', 'Query Raised')   -- filters ROWS before grouping
GROUP BY e.emp_name
HAVING COUNT(*) > 10                                  -- filters GROUPS after grouping
ORDER BY open_claims DESC;""",
mssql="Same in SQL Server.",
why="WHERE filters rows before grouping; HAVING filters after aggregation. Putting the status filter in WHERE is faster than in HAVING because fewer rows are grouped.")

add(id="S05", level="Basic", topic="Anti-join (LEFT JOIN ... IS NULL)",
q="Which hospitals received NO claims in the second half of November 2026 (16–30 Nov)?",
sql="""SELECT h.hospital_id, h.hospital_name, h.city
FROM hospitals h
LEFT JOIN claims c
       ON c.hospital_id = h.hospital_id
      AND c.received_date >= '2026-11-16'
      AND c.received_date <  '2026-12-01'
WHERE c.claim_id IS NULL
ORDER BY h.hospital_id;""",
mssql="Same in SQL Server. Alternative: WHERE NOT EXISTS (SELECT 1 FROM claims c WHERE c.hospital_id = h.hospital_id AND ...).",
why="The date filter MUST be in the ON clause. If you put it in WHERE, the LEFT JOIN turns into an INNER JOIN and you get zero rows. This is one of the most asked 'find missing records' questions. NOT EXISTS is equally good; avoid NOT IN when the sub-query column can contain NULL (NOT IN with a NULL returns nothing).")

add(id="S06", level="Intermediate", topic="Date functions + FY / quarter / half-year",
q="For each claim received in FY 2025-26, derive Financial Year, FY Quarter (Q1 = Apr-Jun) and Half (H1 = Apr-Sep). Show the count per quarter.",
sql=f"""SELECT {FY} AS fin_year,
       CONCAT('Q', FLOOR(((MONTH(received_date) + 8) % 12) / 3) + 1) AS fy_quarter,
       CASE WHEN MONTH(received_date) BETWEEN 4 AND 9 THEN 'H1' ELSE 'H2' END AS fy_half,
       COUNT(*) AS claims
FROM claims
WHERE received_date >= '2025-04-01' AND received_date < '2026-04-01'
GROUP BY fin_year, fy_quarter, fy_half
ORDER BY fy_quarter;""",
mssql="""SQL Server: CONCAT('Q', ((MONTH(received_date) + 8) % 12) / 3 + 1)  -- integer division, no FLOOR needed
FY: CASE WHEN MONTH(received_date) >= 4 THEN CONCAT('FY', YEAR(received_date), '-', RIGHT(YEAR(received_date)+1, 2)) ... END  (RIGHT works on numbers via implicit conversion; safer: RIGHT(CAST(YEAR(received_date)+1 AS VARCHAR(4)), 2)).
Wrap in a sub-query to GROUP BY the aliases.""",
why="Indian PSU and IRDAI-style reports run on the April–March financial year. Trick: shift the month by 8 so April becomes 0, then divide by 3. Memorise this formula — it comes up in every PSU MIS interview. Note the date filter uses >= start AND < next start (not BETWEEN with 23:59:59), which is correct for DATE and DATETIME columns.")

add(id="S07", level="Intermediate", topic="TAT & SLA compliance",
q="Internal SLA: Cashless = 10 days, Reimbursement = 21 days (from received to closed). Show closed claims, average TAT, max TAT and SLA compliance % by claim type for FY 2025-26.",
sql="""SELECT claim_type,
       COUNT(*) AS closed_claims,
       ROUND(AVG(DATEDIFF(closed_date, received_date)), 1) AS avg_tat_days,
       MAX(DATEDIFF(closed_date, received_date))           AS max_tat_days,
       ROUND(100.0 * SUM(CASE
             WHEN claim_type = 'Cashless'      AND DATEDIFF(closed_date, received_date) <= 10 THEN 1
             WHEN claim_type = 'Reimbursement' AND DATEDIFF(closed_date, received_date) <= 21 THEN 1
             ELSE 0 END) / COUNT(*), 1) AS sla_pct
FROM claims
WHERE closed_date IS NOT NULL
  AND received_date >= '2025-04-01' AND received_date < '2026-04-01'
GROUP BY claim_type;""",
mssql="DATEDIFF(day, received_date, closed_date) — SQL Server takes the unit first and the START date first. MySQL DATEDIFF(end, start) has no unit. This difference is asked often.",
why="TAT is only meaningful for closed claims (closed_date IS NOT NULL). Open claims are reported separately as ageing (S13). Always state the SLA rule and the TAT start/stop points in the report footer.")

add(id="S08", level="Intermediate", topic="PSU vs Private FY summary",
q="FY-wise summary for PSU vs Private insurers: claims, claimed amount (₹ lakh), settled amount (₹ lakh), settlement ratio % (settled count / closed count) and rejection ratio %.",
sql=f"""SELECT {FY.replace('received_date','c.received_date')} AS fin_year,
       i.insurer_type,
       COUNT(*) AS claims,
       ROUND(SUM(c.claimed_amount) / 100000, 2) AS claimed_lakh,
       ROUND(SUM(c.settled_amount) / 100000, 2) AS settled_lakh,
       ROUND(100.0 * SUM(c.claim_status = 'Settled')
             / NULLIF(SUM(c.claim_status IN ('Settled','Rejected')), 0), 1) AS settlement_ratio,
       ROUND(100.0 * SUM(c.claim_status = 'Rejected')
             / NULLIF(SUM(c.claim_status IN ('Settled','Rejected')), 0), 1) AS rejection_ratio
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
GROUP BY fin_year, i.insurer_type
ORDER BY fin_year, i.insurer_type;""",
mssql="SQL Server has no boolean-to-number: write SUM(CASE WHEN c.claim_status = 'Settled' THEN 1 ELSE 0 END). Group by the full CASE expression or use a sub-query.",
why="NULLIF(x, 0) prevents divide-by-zero errors. In MySQL a comparison returns 1/0, so SUM(condition) counts rows — neat, but portable code uses CASE. Showing amounts in lakh/crore is standard in Indian MIS.")

add(id="S09", level="Intermediate", topic="Conditional aggregation (pivot)",
q="PSU monthly status report: for FY 2026-27 (Apr–Nov 2026), PSU insurers only, one row per month with columns Received, Settled, Rejected, Pending, Query Raised.",
sql="""SELECT DATE_FORMAT(c.received_date, '%Y-%m') AS month,
       COUNT(*)                                                  AS received,
       SUM(CASE WHEN c.claim_status = 'Settled'      THEN 1 ELSE 0 END) AS settled,
       SUM(CASE WHEN c.claim_status = 'Rejected'     THEN 1 ELSE 0 END) AS rejected,
       SUM(CASE WHEN c.claim_status = 'Pending'      THEN 1 ELSE 0 END) AS pending,
       SUM(CASE WHEN c.claim_status = 'Query Raised' THEN 1 ELSE 0 END) AS query_raised
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
WHERE i.insurer_type = 'PSU'
  AND c.received_date >= '2026-04-01'
GROUP BY DATE_FORMAT(c.received_date, '%Y-%m')
ORDER BY month;""",
mssql="Use FORMAT(c.received_date, 'yyyy-MM') (slow on big data) or CONVERT(char(7), c.received_date, 120). SQL Server also has a PIVOT operator, but conditional aggregation is easier to read and works everywhere.",
why="This is how most 'template' reports are built in SQL: one CASE per output column. It works in every database, unlike PIVOT. Status here is the CURRENT status of claims received in that month (a cohort view) — say this clearly in interviews.")

add(id="S10", level="Intermediate", topic="ROLLUP subtotals",
q="Settled amount (₹ lakh) by insurer type and insurer for FY 2025-26 with subtotals per type and a grand total.",
sql="""SELECT COALESCE(i.insurer_type, 'GRAND TOTAL') AS insurer_type,
       COALESCE(i.insurer_name, '-- Subtotal --') AS insurer_name,
       ROUND(SUM(c.settled_amount) / 100000, 2)    AS settled_lakh
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
WHERE c.received_date >= '2025-04-01' AND c.received_date < '2026-04-01'
GROUP BY i.insurer_type, i.insurer_name WITH ROLLUP;""",
mssql="GROUP BY ROLLUP (i.insurer_type, i.insurer_name). Use GROUPING(i.insurer_name) = 1 to detect subtotal rows instead of COALESCE (safer when real NULLs exist).",
why="ROLLUP gives subtotals in one pass — exactly what a PSU summary sheet needs. Syntax differs: MySQL 'WITH ROLLUP', SQL Server 'ROLLUP(...)'. GROUPING() is the professional way to label total rows.")

add(id="S11", level="Advanced", topic="ICR + the fan-out (double counting) trap",
q="Incurred Claim Ratio (ICR) per policy year by insurer for FY 2025-26 policies. Incurred = settled amount + approved amount of open claims (outstanding). Premium comes from policies. ICR % = incurred / premium × 100.",
sql="""WITH claim_cost AS (            -- 1) aggregate claims to POLICY level first
  SELECT policy_id,
         SUM(settled_amount) AS paid,
         SUM(CASE WHEN claim_status IN ('Pending','Query Raised')
                  THEN approved_amount ELSE 0 END) AS outstanding
  FROM claims
  GROUP BY policy_id
)
SELECT i.insurer_name, i.insurer_type,
       ROUND(SUM(p.premium_amount) / 100000, 2)                  AS premium_lakh,
       ROUND(SUM(cc.paid + cc.outstanding) / 100000, 2)          AS incurred_lakh,
       ROUND(100.0 * SUM(cc.paid + cc.outstanding) / SUM(p.premium_amount), 1) AS icr_pct
FROM policies p                          -- 2) then join: one row per policy, no duplication
JOIN insurers i        ON i.insurer_id = p.insurer_id
LEFT JOIN claim_cost cc ON cc.policy_id = p.policy_id
WHERE p.start_date >= '2025-04-01' AND p.start_date < '2026-04-01'
GROUP BY i.insurer_name, i.insurer_type
ORDER BY icr_pct DESC;""",
mssql="Same in SQL Server.",
why="SENIOR-LEVEL TRAP: if you join policies to claims first and then SUM(premium_amount), the premium is repeated once per claim and ICR comes out tiny (wrong). Rule: aggregate the 'many' side to the grain of the 'one' side BEFORE joining. Also mention: true ICR uses EARNED premium (pro-rata for the days elapsed) and includes IBNR reserves — the actuarial team gives those; MIS usually reports 'paid + outstanding' as shown.")

add(id="S11b", level="Advanced", topic="(Demo) Wrong ICR from fan-out",
q="See the WRONG way: join first, then sum premium. Compare the premium figure with S11.",
sql="""SELECT i.insurer_name,
       ROUND(SUM(p.premium_amount) / 100000, 2) AS premium_lakh_WRONG,
       COUNT(*) AS rows_after_join
FROM policies p
JOIN insurers i ON i.insurer_id = p.insurer_id
JOIN claims   c ON c.policy_id  = p.policy_id
WHERE p.start_date >= '2025-04-01' AND p.start_date < '2026-04-01'
GROUP BY i.insurer_name
ORDER BY premium_lakh_WRONG DESC;""",
mssql="Same.",
why="Premium is multiplied by the number of claims on each policy — hundreds of times too big. Whenever a total looks 'too large', check for fan-out first.")

add(id="S12", level="Intermediate", topic="Pending ageing buckets",
q="As on 30-Nov-2026, show open claims (Pending + Query Raised) by ageing bucket: 0-7, 8-15, 16-30, 31+ days since received, split by claim type.",
sql="""SELECT claim_type,
       SUM(CASE WHEN age BETWEEN 0  AND 7  THEN 1 ELSE 0 END) AS `0-7 d`,
       SUM(CASE WHEN age BETWEEN 8  AND 15 THEN 1 ELSE 0 END) AS `8-15 d`,
       SUM(CASE WHEN age BETWEEN 16 AND 30 THEN 1 ELSE 0 END) AS `16-30 d`,
       SUM(CASE WHEN age > 30            THEN 1 ELSE 0 END) AS `31+ d`,
       COUNT(*) AS total_open
FROM (
  SELECT claim_type, DATEDIFF('2026-11-30', received_date) AS age
  FROM claims
  WHERE claim_status IN ('Pending', 'Query Raised')
) x
GROUP BY claim_type;""",
mssql="DATEDIFF(day, received_date, '2026-11-30'); use [0-7 d] instead of backticks. In production use a parameter / CAST(GETDATE() AS date) instead of a fixed date.",
why="Ageing is the #1 daily operations report. The derived table (sub-query in FROM) computes age once, then buckets it. Use a fixed 'as on' date so the report is reproducible.")

add(id="S13", level="Intermediate", topic="Self join (employee → manager)",
q="Show each processor with their team lead's name and the number of claims they closed in Nov 2026.",
sql="""SELECT e.emp_name AS processor,
       m.emp_name AS team_lead,
       COUNT(c.claim_id) AS closed_nov26
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
LEFT JOIN claims c
       ON c.processed_by = e.emp_id
      AND c.closed_date >= '2026-11-01' AND c.closed_date < '2026-12-01'
WHERE e.designation = 'Claims Processor'
GROUP BY e.emp_name, m.emp_name
ORDER BY team_lead, closed_nov26 DESC;""",
mssql="Same.",
why="A self join uses the same table twice with different aliases. COUNT(c.claim_id) (not COUNT(*)) gives 0 for people with no claims because of the LEFT JOIN.")

add(id="S14", level="Advanced", topic="Window: DENSE_RANK top-N per group",
q="Top 3 processors by number of claims closed in each month of Sep–Nov 2026 (ties share the rank).",
sql="""WITH monthly AS (
  SELECT DATE_FORMAT(closed_date, '%Y-%m') AS month,
         processed_by,
         COUNT(*) AS closed_claims
  FROM claims
  WHERE closed_date >= '2026-09-01' AND closed_date < '2026-12-01'
  GROUP BY DATE_FORMAT(closed_date, '%Y-%m'), processed_by
), ranked AS (
  SELECT m.*,
         DENSE_RANK() OVER (PARTITION BY month ORDER BY closed_claims DESC) AS rnk
  FROM monthly m
)
SELECT r.month, r.rnk, e.emp_name, r.closed_claims
FROM ranked r
JOIN employees e ON e.emp_id = r.processed_by
WHERE r.rnk <= 3
ORDER BY r.month, r.rnk;""",
mssql="Same logic; FORMAT/CONVERT for the month.",
why="You cannot use a window function in WHERE, so rank in a CTE and filter outside. Know the difference: ROW_NUMBER = 1,2,3,4 (no ties); RANK = 1,1,3 (gaps); DENSE_RANK = 1,1,2 (no gaps).")

add(id="S15", level="Advanced", topic="Window: LAG for MoM growth",
q="Monthly settled amount for FY 2025-26 with previous month and month-on-month growth %.",
sql="""WITH m AS (
  SELECT DATE_FORMAT(closed_date, '%Y-%m') AS month,
         SUM(settled_amount) AS settled
  FROM claims
  WHERE claim_status = 'Settled'
    AND closed_date >= '2025-04-01' AND closed_date < '2026-04-01'
  GROUP BY DATE_FORMAT(closed_date, '%Y-%m')
)
SELECT month,
       ROUND(settled / 100000, 2) AS settled_lakh,
       ROUND(LAG(settled) OVER (ORDER BY month) / 100000, 2) AS prev_lakh,
       ROUND(100.0 * (settled - LAG(settled) OVER (ORDER BY month))
             / NULLIF(LAG(settled) OVER (ORDER BY month), 0), 1) AS mom_pct
FROM m
ORDER BY month;""",
mssql="Same (CONVERT(char(7), closed_date, 120) for month).",
why="LAG looks at the previous row; LEAD at the next. First month shows NULL — that is correct, not an error. For YoY use LAG(settled, 12) only if no month is missing; otherwise join on month-12.")

add(id="S16", level="Advanced", topic="Window: running total (FY YTD) & moving average",
q="FY 2025-26 month-wise settled amount with FY YTD running total and 3-month moving average.",
sql="""WITH m AS (
  SELECT DATE_FORMAT(closed_date, '%Y-%m') AS month,
         SUM(settled_amount) AS settled
  FROM claims
  WHERE claim_status = 'Settled'
    AND closed_date >= '2025-04-01' AND closed_date < '2026-04-01'
  GROUP BY DATE_FORMAT(closed_date, '%Y-%m')
)
SELECT month,
       ROUND(settled / 100000, 2) AS settled_lakh,
       ROUND(SUM(settled) OVER (ORDER BY month
             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / 100000, 2) AS ytd_lakh,
       ROUND(AVG(settled) OVER (ORDER BY month
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) / 100000, 2)         AS mov_avg_3m_lakh
FROM m
ORDER BY month;""",
mssql="Same.",
why="Always write the frame (ROWS BETWEEN ...). Without it, the default frame is RANGE UNBOUNDED PRECEDING, which treats equal ORDER BY values as one group and is slower in SQL Server. For multi-year data add PARTITION BY fin_year so YTD restarts every April.")

add(id="S17", level="Advanced", topic="Find duplicates with ROW_NUMBER",
q="The bank file was uploaded twice for some payments: same claim_id, amount and utr_no. List the duplicate rows that should be removed (keep the lowest payment_id).",
sql="""WITH d AS (
  SELECT p.*,
         ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount
                            ORDER BY payment_id) AS rn
  FROM claim_payments p
)
SELECT payment_id, claim_id, utr_no, amount, rn
FROM d
WHERE rn > 1
ORDER BY claim_id
LIMIT 8;""",
mssql="""SQL Server can delete straight from the CTE:
WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount ORDER BY payment_id) rn FROM claim_payments)
DELETE FROM d WHERE rn > 1;
MySQL cannot delete from a CTE. Use:
DELETE p FROM claim_payments p JOIN (SELECT payment_id FROM (SELECT payment_id, ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount ORDER BY payment_id) rn FROM claim_payments) t WHERE rn > 1) x ON x.payment_id = p.payment_id;""",
why="The most asked SQL interview question. Simple check first: SELECT utr_no, COUNT(*) FROM claim_payments GROUP BY utr_no HAVING COUNT(*) > 1. ROW_NUMBER lets you choose WHICH copy to keep. Always run the SELECT and back up the table before the DELETE, and do it inside a transaction.")

add(id="S18", level="Advanced", topic="Reconciliation (claims vs bank payments)",
q="Reconcile: for settled claims, compare settled_amount with the total paid in claim_payments (after removing duplicate uploads). Show mismatch summary.",
sql="""WITH clean_pay AS (
  SELECT claim_id, SUM(amount) AS paid
  FROM (SELECT p.*, ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount
                                      ORDER BY payment_id) AS rn
        FROM claim_payments p) x
  WHERE rn = 1
  GROUP BY claim_id
), raw_pay AS (
  SELECT claim_id, SUM(amount) AS paid FROM claim_payments GROUP BY claim_id
)
SELECT 'Raw (with duplicates)' AS check_on,
       SUM(CASE WHEN r.paid =  c.settled_amount THEN 1 ELSE 0 END) AS matched,
       SUM(CASE WHEN r.paid <> c.settled_amount THEN 1 ELSE 0 END) AS mismatched,
       SUM(CASE WHEN r.paid IS NULL THEN 1 ELSE 0 END)             AS no_payment
FROM claims c LEFT JOIN raw_pay r ON r.claim_id = c.claim_id
WHERE c.claim_status = 'Settled'
UNION ALL
SELECT 'After de-duplication',
       SUM(CASE WHEN k.paid =  c.settled_amount THEN 1 ELSE 0 END),
       SUM(CASE WHEN k.paid <> c.settled_amount THEN 1 ELSE 0 END),
       SUM(CASE WHEN k.paid IS NULL THEN 1 ELSE 0 END)
FROM claims c LEFT JOIN clean_pay k ON k.claim_id = c.claim_id
WHERE c.claim_status = 'Settled';""",
mssql="Same.",
why="Reconciliation is daily MIS work: system A vs system B. Pattern: aggregate both sides to the same key, FULL/LEFT JOIN, classify Matched / Mismatched / Missing on either side. UNION ALL keeps every row (UNION removes duplicates and sorts — slower). Note: x <> NULL is never true, so the 'no payment' case is counted separately.")

add(id="S19", level="Advanced", topic="LAG per member: repeat claims within 30 days",
q="Find members who had another hospital admission within 30 days of the previous discharge (possible readmission — a fraud/quality check).",
sql="""WITH x AS (
  SELECT member_id, claim_id, admission_date, discharge_date,
         LAG(discharge_date) OVER (PARTITION BY member_id ORDER BY admission_date) AS prev_discharge
  FROM claims
)
SELECT member_id, claim_id, prev_discharge, admission_date,
       DATEDIFF(admission_date, prev_discharge) AS gap_days
FROM x
WHERE prev_discharge IS NOT NULL
  AND DATEDIFF(admission_date, prev_discharge) BETWEEN 0 AND 30
ORDER BY gap_days
LIMIT 10;""",
mssql="DATEDIFF(day, prev_discharge, admission_date).",
why="PARTITION BY restarts the window for every member. This 'compare with previous row of the same entity' pattern is used for readmission, repeat complaints, gap in attendance, etc. (Member IDs in this practice data are random, so matches are coincidental.)")

add(id="S20", level="Advanced", topic="Nth highest per group",
q="Second highest claimed amount in each diagnosis group.",
sql="""SELECT diagnosis_group, claim_id, claimed_amount
FROM (
  SELECT diagnosis_group, claim_id, claimed_amount,
         DENSE_RANK() OVER (PARTITION BY diagnosis_group ORDER BY claimed_amount DESC) AS rnk
  FROM claims
) t
WHERE rnk = 2
ORDER BY claimed_amount DESC;""",
mssql="Same.",
why="Classic 'Nth highest salary' question in MIS form. Old way: MAX(x) WHERE x < (SELECT MAX(x)...) — works only for N=2 and not per group. Window functions are the modern answer.")

add(id="S21", level="Advanced", topic="Recursive CTE (hierarchy)",
q="Show the reporting hierarchy with level and full path, starting from the head.",
sql="""WITH RECURSIVE org AS (
  SELECT emp_id, emp_name, manager_id, 1 AS lvl,
         CAST(emp_name AS CHAR(300)) AS path
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.emp_name, e.manager_id, o.lvl + 1,
         CONCAT(o.path, ' > ', e.emp_name)
  FROM employees e
  JOIN org o ON e.manager_id = o.emp_id
)
SELECT lvl, emp_name, path
FROM org
ORDER BY path;""",
mssql="Write WITH org AS (...) — no RECURSIVE keyword — and CAST(emp_name AS VARCHAR(300)). Both parts of the UNION ALL must have the same data types in SQL Server. Default max recursion = 100 (OPTION (MAXRECURSION n)).",
why="Anchor part + recursive part joined with UNION ALL. Also used to generate a calendar of dates/months so months with zero claims still appear in a report.")

add(id="S22", level="Advanced", topic="First and latest record per group",
q="For each FY 2026-27 policy, show the first claim received and the latest claim received.",
sql="""WITH r AS (
  SELECT policy_id, claim_id, received_date,
         ROW_NUMBER() OVER (PARTITION BY policy_id ORDER BY received_date, claim_id)           AS first_rn,
         ROW_NUMBER() OVER (PARTITION BY policy_id ORDER BY received_date DESC, claim_id DESC) AS last_rn
  FROM claims
)
SELECT f.policy_id,
       f.claim_id AS first_claim, f.received_date AS first_date,
       l.claim_id AS latest_claim, l.received_date AS latest_date
FROM r f
JOIN r l ON l.policy_id = f.policy_id AND l.last_rn = 1
JOIN policies p ON p.policy_id = f.policy_id
WHERE f.first_rn = 1 AND p.start_date >= '2026-04-01'
ORDER BY f.policy_id;""",
mssql="Same. Alternative in SQL Server: FIRST_VALUE / LAST_VALUE (remember LAST_VALUE needs ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING).",
why="Add a tie-breaker (claim_id) in ORDER BY so the result is deterministic when two rows have the same date.")

add(id="S23", level="Advanced", topic="Correlated sub-query vs window",
q="Claims whose claimed amount is more than 2× the average of their own diagnosis group (outliers for audit). Show the count per group.",
sql="""SELECT c.diagnosis_group, COUNT(*) AS outlier_claims,
       ROUND(AVG(c.claimed_amount)) AS avg_outlier_amt
FROM claims c
WHERE c.claimed_amount > 2 * (SELECT AVG(c2.claimed_amount)
                              FROM claims c2
                              WHERE c2.diagnosis_group = c.diagnosis_group)
GROUP BY c.diagnosis_group
ORDER BY outlier_claims DESC;""",
mssql="Same. Faster alternative for both: compute AVG(claimed_amount) OVER (PARTITION BY diagnosis_group) in a CTE and filter.",
why="A correlated sub-query runs per outer row (it refers to c.diagnosis_group). Optimisers often rewrite it, but on large tables the window-function version is usually faster and easier to read.")

add(id="S24", level="Advanced", topic="View for a recurring report",
q="Create a view vw_psu_monthly used by Excel/Power BI for the PSU monthly report, then query it.",
sql="""CREATE OR REPLACE VIEW vw_psu_monthly AS
SELECT i.insurer_name,
       DATE_FORMAT(c.received_date, '%Y-%m') AS month,
       COUNT(*)                AS received,
       SUM(c.claim_status = 'Settled') AS settled,
       SUM(c.settled_amount)   AS settled_amount
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
WHERE i.insurer_type = 'PSU'
GROUP BY i.insurer_name, DATE_FORMAT(c.received_date, '%Y-%m');

SELECT * FROM vw_psu_monthly WHERE month = '2026-10' ORDER BY received DESC;""",
mssql="CREATE OR ALTER VIEW dbo.vw_psu_monthly AS ... (SQL Server 2016 SP1+). Use CASE WHEN ... THEN 1 ELSE 0 END in SUM. A view cannot have ORDER BY (without TOP) in SQL Server.",
why="Views hide join logic and give one 'source of truth' for templates and dashboards. A view stores the query, not the data (except indexed/materialized views).")

add(id="S25", level="Advanced", topic="Stored procedure with parameter",
q="Create a procedure that returns the daily MIS for any report date: received today, closed today, open as on date.",
sql="""DROP PROCEDURE IF EXISTS sp_daily_mis;
CREATE PROCEDURE sp_daily_mis(IN p_date DATE)
  SELECT p_date AS report_date,
         SUM(received_date = p_date)                           AS received_today,
         SUM(closed_date   = p_date)                           AS closed_today,
         SUM(received_date <= p_date
             AND (closed_date IS NULL OR closed_date > p_date)) AS open_as_on
  FROM claims;

CALL sp_daily_mis('2026-11-27');""",
mssql="""CREATE OR ALTER PROCEDURE dbo.sp_daily_mis @p_date DATE AS
BEGIN
  SET NOCOUNT ON;
  SELECT @p_date AS report_date,
         SUM(CASE WHEN received_date = @p_date THEN 1 ELSE 0 END) AS received_today,
         SUM(CASE WHEN closed_date = @p_date THEN 1 ELSE 0 END)   AS closed_today,
         SUM(CASE WHEN received_date <= @p_date AND (closed_date IS NULL OR closed_date > @p_date) THEN 1 ELSE 0 END) AS open_as_on
  FROM dbo.claims;
END;
EXEC dbo.sp_daily_mis @p_date = '2026-11-27';""",
why="'Open as on date' must be rebuilt from dates, not from today's status — otherwise re-running last month's report gives different numbers. This point (point-in-time reporting) separates senior candidates. In MySQL Workbench wrap multi-statement procedures with DELIMITER $$ ... $$.")

add(id="S26", level="Advanced", topic="Index & SARGable filters",
q="Show how MySQL runs a query on received_date before and after an index, and why YEAR(col) = 2026 is bad.",
sql="""CREATE INDEX ix_claims_received ON claims (received_date);

EXPLAIN SELECT COUNT(*) FROM claims WHERE YEAR(received_date) = 2026;      -- function on column: index NOT used for seek

EXPLAIN SELECT COUNT(*) FROM claims
WHERE received_date >= '2026-01-01' AND received_date < '2027-01-01';     -- SARGable range: index range scan""",
mssql="Same idea. In SSMS press Ctrl+M (Include Actual Execution Plan) and look for Index Seek vs Index Scan / Table Scan.",
why="SARGable = the database can use an index seek. Wrapping the column in a function (YEAR, CONVERT, UPPER, ISNULL) forces a scan. Rewrite as a range on the raw column. Read the 'type' column of EXPLAIN: ALL = full scan, index = full index scan, range = seek on a range.")
