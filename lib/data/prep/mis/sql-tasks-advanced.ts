// MIS — "SQL practice tasks 2" (S14–S26), the second half of the 27 SQL
// tasks (the first half and the notes on outputs are in sql-tasks.ts).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/sql_tasks.py;
// this file is now the source. Outputs come from sql-results.json (real
// MariaDB 10.11 run); SQLite versions are re-run by scripts/test-prep-sql.mjs;
// S26 (EXPLAIN) has none.
import type { PrepSection } from "../types";
import { sqlOutput, sqlRunVerified, mysqlDocs, sqlServerDocs } from "./sources";

export const sqlTasksAdvanced: PrepSection = {
  slug: "sql-tasks-advanced",
  title: "SQL practice tasks 2: S14–S26",
  intro: "Tasks S14–S26: window functions, duplicates, reconciliation, views, procedures, indexes and point-in-time reporting. Write your query first, then open the tested solution and its real output.",
  countLabel: "13 tasks",
  items: [
    {
      id: "s14",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Window: DENSE_RANK top-N per group",
      task: "Top 3 processors by number of claims closed in each month of Sep–Nov 2026 (ties share the rank).",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH monthly AS (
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
ORDER BY r.month, r.rnk;`,
        },
      ],
      output: sqlOutput("S14"),
      after: [
        {
          md: "**SQL Server:** Same logic; FORMAT/CONVERT for the month.",
        },
      ],
      sqlite: {
        code: `WITH monthly AS (
  SELECT strftime('%Y-%m', closed_date) AS month,
         processed_by,
         COUNT(*) AS closed_claims
  FROM claims
  WHERE closed_date >= '2026-09-01' AND closed_date < '2026-12-01'
  GROUP BY strftime('%Y-%m', closed_date), processed_by
), ranked AS (
  SELECT m.*,
         DENSE_RANK() OVER (PARTITION BY month ORDER BY closed_claims DESC) AS rnk
  FROM monthly m
)
SELECT r.month, r.rnk, e.emp_name, r.closed_claims
FROM ranked r
JOIN employees e ON e.emp_id = r.processed_by
WHERE r.rnk <= 3
ORDER BY r.month, r.rnk;`,
      },
      whyItMatters: "You cannot use a window function in WHERE, so rank in a CTE and filter outside. Know the difference: ROW_NUMBER = 1,2,3,4 (no ties); RANK = 1,1,3 (gaps); DENSE_RANK = 1,1,2 (no gaps).",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s15",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Window: LAG for MoM growth",
      task: "Monthly settled amount for FY 2025-26 with previous month and month-on-month growth %.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH m AS (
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
ORDER BY month;`,
        },
      ],
      output: sqlOutput("S15"),
      after: [
        {
          md: "**SQL Server:** Same (CONVERT(char(7), closed_date, 120) for month).",
        },
      ],
      sqlite: {
        code: `WITH m AS (
  SELECT strftime('%Y-%m', closed_date) AS month,
         SUM(settled_amount) AS settled
  FROM claims
  WHERE claim_status = 'Settled'
    AND closed_date >= '2025-04-01' AND closed_date < '2026-04-01'
  GROUP BY strftime('%Y-%m', closed_date)
)
SELECT month,
       ROUND(settled / 100000, 2) AS settled_lakh,
       ROUND(LAG(settled) OVER (ORDER BY month) / 100000, 2) AS prev_lakh,
       ROUND(100.0 * (settled - LAG(settled) OVER (ORDER BY month))
             / NULLIF(LAG(settled) OVER (ORDER BY month), 0), 1) AS mom_pct
FROM m
ORDER BY month;`,
      },
      whyItMatters: "LAG looks at the previous row; LEAD at the next. First month shows NULL — that is correct, not an error. For YoY use LAG(settled, 12) only if no month is missing; otherwise join on month-12.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s16",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Window: running total (FY YTD) & moving average",
      task: "FY 2025-26 month-wise settled amount with FY YTD running total and 3-month moving average.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH m AS (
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
ORDER BY month;`,
        },
      ],
      output: sqlOutput("S16"),
      after: [
        {
          md: "**SQL Server:** Same.",
        },
      ],
      sqlite: {
        code: `-- + 1e-9: SQLite averages in floating point (150.255 → 150.25499…); the nudge
-- rounds half-up like MySQL's exact DECIMAL (see S08).
WITH m AS (
  SELECT strftime('%Y-%m', closed_date) AS month,
         SUM(settled_amount) AS settled
  FROM claims
  WHERE claim_status = 'Settled'
    AND closed_date >= '2025-04-01' AND closed_date < '2026-04-01'
  GROUP BY strftime('%Y-%m', closed_date)
)
SELECT month,
       ROUND(settled / 100000, 2) AS settled_lakh,
       ROUND(SUM(settled) OVER (ORDER BY month
             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / 100000, 2) AS ytd_lakh,
       ROUND(AVG(settled) OVER (ORDER BY month
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) / 100000 + 1e-9, 2) AS mov_avg_3m_lakh
FROM m
ORDER BY month;`,
      },
      whyItMatters: "Always write the frame (ROWS BETWEEN ...). Without it, the default frame is RANGE UNBOUNDED PRECEDING, which treats equal ORDER BY values as one group and is slower in SQL Server. For multi-year data add PARTITION BY fin_year so YTD restarts every April.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s17",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Find duplicates with ROW_NUMBER",
      task: "The bank file was uploaded twice for some payments: same claim_id, amount and utr_no. List the duplicate rows that should be removed (keep the lowest payment_id).",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH d AS (
  SELECT p.*,
         ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount
                            ORDER BY payment_id) AS rn
  FROM claim_payments p
)
SELECT payment_id, claim_id, utr_no, amount, rn
FROM d
WHERE rn > 1
ORDER BY claim_id
LIMIT 8;`,
        },
      ],
      output: sqlOutput("S17"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: `SQL Server can delete straight from the CTE:
WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount ORDER BY payment_id) rn FROM claim_payments)
DELETE FROM d WHERE rn > 1;
MySQL cannot delete from a CTE. Use:
DELETE p FROM claim_payments p JOIN (SELECT payment_id FROM (SELECT payment_id, ROW_NUMBER() OVER (PARTITION BY claim_id, utr_no, amount ORDER BY payment_id) rn FROM claim_payments) t WHERE rn > 1) x ON x.payment_id = p.payment_id;`,
          },
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "The most asked SQL interview question. Simple check first: SELECT utr_no, COUNT(\\*) FROM claim_payments GROUP BY utr_no HAVING COUNT(\\*) > 1. ROW_NUMBER lets you choose WHICH copy to keep. Always run the SELECT and back up the table before the DELETE, and do it inside a transaction.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s18",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Reconciliation (claims vs bank payments)",
      task: "Reconcile: for settled claims, compare settled_amount with the total paid in claim_payments (after removing duplicate uploads). Show mismatch summary.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH clean_pay AS (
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
WHERE c.claim_status = 'Settled';`,
        },
      ],
      output: sqlOutput("S18"),
      after: [
        {
          md: "**SQL Server:** Same.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "Reconciliation is daily MIS work: system A vs system B. Pattern: aggregate both sides to the same key, FULL/LEFT JOIN, classify Matched / Mismatched / Missing on either side. UNION ALL keeps every row (UNION removes duplicates and sorts — slower). Note: x <> NULL is never true, so the 'no payment' case is counted separately.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s19",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "LAG per member: repeat claims within 30 days",
      task: "Find members who had another hospital admission within 30 days of the previous discharge (possible readmission — a fraud/quality check).",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH x AS (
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
LIMIT 10;`,
        },
      ],
      output: sqlOutput("S19"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: "DATEDIFF(day, prev_discharge, admission_date).",
          },
        },
      ],
      sqlite: {
        code: `WITH x AS (
  SELECT member_id, claim_id, admission_date, discharge_date,
         LAG(discharge_date) OVER (PARTITION BY member_id ORDER BY admission_date) AS prev_discharge
  FROM claims
)
SELECT member_id, claim_id, prev_discharge, admission_date,
       CAST(julianday(admission_date) - julianday(prev_discharge) AS INTEGER) AS gap_days
FROM x
WHERE prev_discharge IS NOT NULL
  AND CAST(julianday(admission_date) - julianday(prev_discharge) AS INTEGER) BETWEEN 0 AND 30
ORDER BY gap_days
LIMIT 10;`,
      },
      whyItMatters: "PARTITION BY restarts the window for every member. This 'compare with previous row of the same entity' pattern is used for readmission, repeat complaints, gap in attendance, etc. (Member IDs in this practice data are random, so matches are coincidental.)",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s20",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Nth highest per group",
      task: "Second highest claimed amount in each diagnosis group.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT diagnosis_group, claim_id, claimed_amount
FROM (
  SELECT diagnosis_group, claim_id, claimed_amount,
         DENSE_RANK() OVER (PARTITION BY diagnosis_group ORDER BY claimed_amount DESC) AS rnk
  FROM claims
) t
WHERE rnk = 2
ORDER BY claimed_amount DESC;`,
        },
      ],
      output: sqlOutput("S20"),
      after: [
        {
          md: "**SQL Server:** Same.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "Classic 'Nth highest salary' question in MIS form. Old way: MAX(x) WHERE x < (SELECT MAX(x)...) — works only for N=2 and not per group. Window functions are the modern answer.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s21",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Recursive CTE (hierarchy)",
      task: "Show the reporting hierarchy with level and full path, starting from the head.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH RECURSIVE org AS (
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
ORDER BY path;`,
        },
      ],
      output: sqlOutput("S21"),
      after: [
        {
          md: "**SQL Server:** Write WITH org AS (...) — no RECURSIVE keyword — and CAST(emp_name AS VARCHAR(300)). Both parts of the UNION ALL must have the same data types in SQL Server. Default max recursion = 100 (OPTION (MAXRECURSION n)).",
        },
      ],
      sqlite: {
        code: `WITH RECURSIVE org AS (
  SELECT emp_id, emp_name, manager_id, 1 AS lvl,
         CAST(emp_name AS TEXT) AS path
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.emp_name, e.manager_id, o.lvl + 1,
         o.path || ' > ' || e.emp_name
  FROM employees e
  JOIN org o ON e.manager_id = o.emp_id
)
SELECT lvl, emp_name, path
FROM org
ORDER BY path COLLATE NOCASE;`,
      },
      whyItMatters: "Anchor part + recursive part joined with UNION ALL. Also used to generate a calendar of dates/months so months with zero claims still appear in a report.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s22",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "First and latest record per group",
      task: "For each FY 2026-27 policy, show the first claim received and the latest claim received.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH r AS (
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
ORDER BY f.policy_id;`,
        },
      ],
      output: sqlOutput("S22"),
      after: [
        {
          md: "**SQL Server:** Same. Alternative in SQL Server: FIRST_VALUE / LAST_VALUE (remember LAST_VALUE needs ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING).",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "Add a tie-breaker (claim_id) in ORDER BY so the result is deterministic when two rows have the same date.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s23",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Correlated sub-query vs window",
      task: "Claims whose claimed amount is more than 2× the average of their own diagnosis group (outliers for audit). Show the count per group.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT c.diagnosis_group, COUNT(*) AS outlier_claims,
       ROUND(AVG(c.claimed_amount)) AS avg_outlier_amt
FROM claims c
WHERE c.claimed_amount > 2 * (SELECT AVG(c2.claimed_amount)
                              FROM claims c2
                              WHERE c2.diagnosis_group = c.diagnosis_group)
GROUP BY c.diagnosis_group
ORDER BY outlier_claims DESC;`,
        },
      ],
      output: sqlOutput("S23"),
      after: [
        {
          md: "**SQL Server:** Same. Faster alternative for both: compute AVG(claimed_amount) OVER (PARTITION BY diagnosis_group) in a CTE and filter.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "A correlated sub-query runs per outer row (it refers to c.diagnosis_group). Optimisers often rewrite it, but on large tables the window-function version is usually faster and easier to read.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s24",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "View for a recurring report",
      task: "Create a view vw_psu_monthly used by Excel/Power BI for the PSU monthly report, then query it.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `CREATE OR REPLACE VIEW vw_psu_monthly AS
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

SELECT * FROM vw_psu_monthly WHERE month = '2026-10' ORDER BY received DESC;`,
        },
      ],
      output: sqlOutput("S24"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: "CREATE OR ALTER VIEW dbo.vw_psu_monthly AS ... (SQL Server 2016 SP1+). Use CASE WHEN ... THEN 1 ELSE 0 END in SUM. A view cannot have ORDER BY (without TOP) in SQL Server.",
          },
        },
      ],
      sqlite: {
        code: `DROP VIEW IF EXISTS vw_psu_monthly;
CREATE VIEW vw_psu_monthly AS
SELECT i.insurer_name,
       strftime('%Y-%m', c.received_date) AS month,
       COUNT(*)                AS received,
       SUM(c.claim_status = 'Settled') AS settled,
       SUM(c.settled_amount)   AS settled_amount
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
WHERE i.insurer_type = 'PSU'
GROUP BY i.insurer_name, strftime('%Y-%m', c.received_date);

SELECT * FROM vw_psu_monthly WHERE month = '2026-10' ORDER BY received DESC;`,
      },
      whyItMatters: "Views hide join logic and give one 'source of truth' for templates and dashboards. A view stores the query, not the data (except indexed/materialized views).",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s25",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Stored procedure with parameter",
      task: "Create a procedure that returns the daily MIS for any report date: received today, closed today, open as on date.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `DROP PROCEDURE IF EXISTS sp_daily_mis;
CREATE PROCEDURE sp_daily_mis(IN p_date DATE)
  SELECT p_date AS report_date,
         SUM(received_date = p_date)                           AS received_today,
         SUM(closed_date   = p_date)                           AS closed_today,
         SUM(received_date <= p_date
             AND (closed_date IS NULL OR closed_date > p_date)) AS open_as_on
  FROM claims;

CALL sp_daily_mis('2026-11-27');`,
        },
      ],
      output: sqlOutput("S25"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: `CREATE OR ALTER PROCEDURE dbo.sp_daily_mis @p_date DATE AS
BEGIN
  SET NOCOUNT ON;
  SELECT @p_date AS report_date,
         SUM(CASE WHEN received_date = @p_date THEN 1 ELSE 0 END) AS received_today,
         SUM(CASE WHEN closed_date = @p_date THEN 1 ELSE 0 END)   AS closed_today,
         SUM(CASE WHEN received_date <= @p_date AND (closed_date IS NULL OR closed_date > @p_date) THEN 1 ELSE 0 END) AS open_as_on
  FROM dbo.claims;
END;
EXEC dbo.sp_daily_mis @p_date = '2026-11-27';`,
          },
        },
      ],
      sqlite: {
        code: `-- SQLite has no stored procedures: this is the procedure's query, with the
-- report date passed in through a one-row CTE (the "parameter").
WITH p(p_date) AS (SELECT '2026-11-27')
SELECT p.p_date AS report_date,
       SUM(received_date = p.p_date)                           AS received_today,
       SUM(closed_date   = p.p_date)                           AS closed_today,
       SUM(received_date <= p.p_date
           AND (closed_date IS NULL OR closed_date > p.p_date)) AS open_as_on
FROM claims, p;`,
      },
      whyItMatters: "'Open as on date' must be rebuilt from dates, not from today's status — otherwise re-running last month's report gives different numbers. This point (point-in-time reporting) separates senior candidates. In MySQL Workbench wrap multi-statement procedures with DELIMITER $$ ... $$.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s26",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "Index & SARGable filters",
      task: "Show how MySQL runs a query on received_date before and after an index, and why YEAR(col) = 2026 is bad.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `CREATE INDEX ix_claims_received ON claims (received_date);

EXPLAIN SELECT COUNT(*) FROM claims WHERE YEAR(received_date) = 2026;      -- function on column: index NOT used for seek

EXPLAIN SELECT COUNT(*) FROM claims
WHERE received_date >= '2026-01-01' AND received_date < '2027-01-01';     -- SARGable range: index range scan`,
        },
      ],
      output: sqlOutput("S26"),
      after: [
        {
          md: "**SQL Server:** Same idea. In SSMS press Ctrl+M (Include Actual Execution Plan) and look for Index Seek vs Index Scan / Table Scan.",
        },
      ],
      sqlite: {
        none: "EXPLAIN output is engine-specific: SQLite's EXPLAIN QUERY PLAN prints a different plan format, so this output comes only from the MariaDB run.",
      },
      whyItMatters: "SARGable = the database can use an index seek. Wrapping the column in a function (YEAR, CONVERT, UPPER, ISNULL) forces a scan. Rewrite as a range on the raw column. Read the 'type' column of EXPLAIN: ALL = full scan, index = full index scan, range = seek on a range.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(false),
    },
  ],
};
