// MIS — "SQL practice tasks" (27: S01–S26 + S11b), in two sections.
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/sql_tasks.py;
// this file is now the source (the build/*.py files are history).
// Outputs are NOT typed here: they come from sql-results.json, the stored
// result of the real MariaDB 10.11 run (copied byte for byte; check:prep
// compares it with the source copy). Each SQLite version is re-run against the
// downloadable CSVs on every predeploy (scripts/test-prep-sql.mjs) and must
// reproduce that stored output; S26 (EXPLAIN) has none.
import type { PrepSection } from "../types";
import { sqlOutput, sqlRunVerified, mysqlDocs, sqlServerDocs } from "./sources";

// Split in two (S01–S13 + S11b, then S14–S26), as the source's own study
// plan does (weeks 1 and 2): one 27-task page was heavier than the homepage
// (page weight = Worker CPU). Item ids are unchanged.
export const sqlTasks: PrepSection = {
  slug: "sql-tasks",
  title: "SQL practice tasks 1: S01–S13",
  intro: "Tasks S01–S13 (with S11b) on the practice database: GROUP BY, CASE, joins, NULLs, the financial year, fan-out and ranking. Write your query first, then open the tested solution and its real output. Tasks S14–S26 are on the next page.",
  countLabel: "14 tasks",
  items: [
    {
      id: "s01",
      type: "task",
      level: "Basic",
      tags: ["sql", "practice"],
      title: "GROUP BY + % share (window)",
      task: "Show the number of claims in each status and each status's % share of all claims.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT claim_status,
       COUNT(*) AS claims,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_share
FROM claims
GROUP BY claim_status
ORDER BY claims DESC;`,
        },
      ],
      output: sqlOutput("S01"),
      after: [
        {
          md: "**SQL Server:** Same query works in SQL Server.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "SUM(COUNT(\\*)) OVER () is a window function over the grouped result, so you get the grand total without a subquery. Interviewers like this because it shows you know window functions run AFTER GROUP BY. Multiply by 100.0 (not 100) so integer division does not give 0 in SQL Server.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s02",
      type: "task",
      level: "Basic",
      tags: ["sql", "practice"],
      title: "Multi-table JOIN",
      task: "List 5 claims with insurer name, insurer type, hospital name and city.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT c.claim_id, i.insurer_name, i.insurer_type,
       h.hospital_name, h.city, c.claim_status, c.claimed_amount
FROM claims c
JOIN policies  p ON p.policy_id   = c.policy_id
JOIN insurers  i ON i.insurer_id  = p.insurer_id
JOIN hospitals h ON h.hospital_id = c.hospital_id
ORDER BY c.claim_id
LIMIT 5;`,
        },
      ],
      output: sqlOutput("S02"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: "SELECT TOP 5 ... (remove LIMIT 5) — or OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY after ORDER BY.",
          },
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "claims has no insurer column; you reach it through policies. Always say which column links which table (the grain). Use short aliases. LIMIT is MySQL; TOP / OFFSET-FETCH is SQL Server.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s03",
      type: "task",
      level: "Basic",
      tags: ["sql", "practice"],
      title: "CASE buckets",
      task: "Group claims into amount bands (Up to 50K, 50K-1L, 1L-2L, Above 2L) and show count and total claimed per band.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT CASE
         WHEN claimed_amount <= 50000  THEN '1. Up to 50K'
         WHEN claimed_amount <= 100000 THEN '2. 50K - 1L'
         WHEN claimed_amount <= 200000 THEN '3. 1L - 2L'
         ELSE '4. Above 2L'
       END AS amount_band,
       COUNT(*) AS claims,
       SUM(claimed_amount) AS total_claimed
FROM claims
GROUP BY amount_band
ORDER BY amount_band;`,
        },
      ],
      output: sqlOutput("S03"),
      after: [
        {
          md: "**SQL Server:** SQL Server cannot GROUP BY an alias. Repeat the full CASE in GROUP BY, or wrap it: SELECT amount_band, COUNT(\\*) ... FROM (SELECT CASE ... END AS amount_band, claimed_amount FROM claims) x GROUP BY amount_band.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "CASE stops at the first true condition, so order matters. Number prefixes (1., 2.) keep the bands in the right order when sorted. GROUP BY alias works in MySQL but NOT in SQL Server — a common interview trap.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s04",
      type: "task",
      level: "Basic",
      tags: ["sql", "practice"],
      title: "HAVING vs WHERE",
      task: "Which processors have more than 10 open claims (Pending or Query Raised)?",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT e.emp_name, COUNT(*) AS open_claims
FROM claims c
JOIN employees e ON e.emp_id = c.processed_by
WHERE c.claim_status IN ('Pending', 'Query Raised')   -- filters ROWS before grouping
GROUP BY e.emp_name
HAVING COUNT(*) > 10                                  -- filters GROUPS after grouping
ORDER BY open_claims DESC;`,
        },
      ],
      output: sqlOutput("S04"),
      after: [
        {
          md: "**SQL Server:** Same in SQL Server.",
        },
      ],
      sqlite: {
        code: `SELECT e.emp_name, COUNT(*) AS open_claims
FROM claims c
JOIN employees e ON e.emp_id = c.processed_by
WHERE c.claim_status IN ('Pending', 'Query Raised')
GROUP BY e.emp_name
HAVING COUNT(*) > 10
ORDER BY open_claims DESC;`,
      },
      whyItMatters: "WHERE filters rows before grouping; HAVING filters after aggregation. Putting the status filter in WHERE is faster than in HAVING because fewer rows are grouped.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s05",
      type: "task",
      level: "Basic",
      tags: ["sql", "practice"],
      title: "Anti-join (LEFT JOIN ... IS NULL)",
      task: "Which hospitals received NO claims in the second half of November 2026 (16–30 Nov)?",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT h.hospital_id, h.hospital_name, h.city
FROM hospitals h
LEFT JOIN claims c
       ON c.hospital_id = h.hospital_id
      AND c.received_date >= '2026-11-16'
      AND c.received_date <  '2026-12-01'
WHERE c.claim_id IS NULL
ORDER BY h.hospital_id;`,
        },
      ],
      output: sqlOutput("S05"),
      after: [
        {
          md: "**SQL Server:** Same in SQL Server. Alternative: WHERE NOT EXISTS (SELECT 1 FROM claims c WHERE c.hospital_id = h.hospital_id AND ...).",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "The date filter MUST be in the ON clause. If you put it in WHERE, the LEFT JOIN turns into an INNER JOIN and you get zero rows. This is one of the most asked 'find missing records' questions. NOT EXISTS is equally good; avoid NOT IN when the sub-query column can contain NULL (NOT IN with a NULL returns nothing).",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s06",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "Date functions + FY / quarter / half-year",
      task: "For each claim received in FY 2025-26, derive Financial Year, FY Quarter (Q1 = Apr-Jun) and Half (H1 = Apr-Sep). Show the count per quarter.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT CASE WHEN MONTH(received_date) >= 4 THEN CONCAT('FY', YEAR(received_date), '-', RIGHT(YEAR(received_date)+1, 2)) ELSE CONCAT('FY', YEAR(received_date)-1, '-', RIGHT(YEAR(received_date), 2)) END AS fin_year,
       CONCAT('Q', FLOOR(((MONTH(received_date) + 8) % 12) / 3) + 1) AS fy_quarter,
       CASE WHEN MONTH(received_date) BETWEEN 4 AND 9 THEN 'H1' ELSE 'H2' END AS fy_half,
       COUNT(*) AS claims
FROM claims
WHERE received_date >= '2025-04-01' AND received_date < '2026-04-01'
GROUP BY fin_year, fy_quarter, fy_half
ORDER BY fy_quarter;`,
        },
      ],
      output: sqlOutput("S06"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: `SQL Server: CONCAT('Q', ((MONTH(received_date) + 8) % 12) / 3 + 1)  -- integer division, no FLOOR needed
FY: CASE WHEN MONTH(received_date) >= 4 THEN CONCAT('FY', YEAR(received_date), '-', RIGHT(YEAR(received_date)+1, 2)) ... END  (RIGHT works on numbers via implicit conversion; safer: RIGHT(CAST(YEAR(received_date)+1 AS VARCHAR(4)), 2)).
Wrap in a sub-query to GROUP BY the aliases.`,
          },
        },
      ],
      sqlite: {
        code: `SELECT CASE WHEN CAST(strftime('%m', received_date) AS INTEGER) >= 4
            THEN 'FY' || CAST(strftime('%Y', received_date) AS INTEGER) || '-' || substr(CAST(strftime('%Y', received_date) AS INTEGER) + 1, 3, 2)
            ELSE 'FY' || (CAST(strftime('%Y', received_date) AS INTEGER) - 1) || '-' || substr(CAST(strftime('%Y', received_date) AS INTEGER), 3, 2) END AS fin_year,
       'Q' || (((CAST(strftime('%m', received_date) AS INTEGER) + 8) % 12) / 3 + 1) AS fy_quarter,
       CASE WHEN CAST(strftime('%m', received_date) AS INTEGER) BETWEEN 4 AND 9 THEN 'H1' ELSE 'H2' END AS fy_half,
       COUNT(*) AS claims
FROM claims
WHERE received_date >= '2025-04-01' AND received_date < '2026-04-01'
GROUP BY fin_year, fy_quarter, fy_half
ORDER BY fy_quarter;`,
      },
      whyItMatters: "Indian PSU and IRDAI-style reports run on the April–March financial year. Trick: shift the month by 8 so April becomes 0, then divide by 3. Memorise this formula — it comes up in every PSU MIS interview. Note the date filter uses >= start AND < next start (not BETWEEN with 23:59:59), which is correct for DATE and DATETIME columns.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s07",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "TAT & SLA compliance",
      task: "Internal SLA: Cashless = 10 days, Reimbursement = 21 days (from received to closed). Show closed claims, average TAT, max TAT and SLA compliance % by claim type for FY 2025-26.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT claim_type,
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
GROUP BY claim_type;`,
        },
      ],
      output: sqlOutput("S07"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: "DATEDIFF(day, received_date, closed_date) — SQL Server takes the unit first and the START date first. MySQL DATEDIFF(end, start) has no unit. This difference is asked often.",
          },
        },
      ],
      sqlite: {
        code: `SELECT claim_type,
       COUNT(*) AS closed_claims,
       ROUND(AVG(CAST(julianday(closed_date) - julianday(received_date) AS INTEGER)), 1) AS avg_tat_days,
       MAX(CAST(julianday(closed_date) - julianday(received_date) AS INTEGER))           AS max_tat_days,
       ROUND(100.0 * SUM(CASE
             WHEN claim_type = 'Cashless'      AND CAST(julianday(closed_date) - julianday(received_date) AS INTEGER) <= 10 THEN 1
             WHEN claim_type = 'Reimbursement' AND CAST(julianday(closed_date) - julianday(received_date) AS INTEGER) <= 21 THEN 1
             ELSE 0 END) / COUNT(*), 1) AS sla_pct
FROM claims
WHERE closed_date IS NOT NULL
  AND received_date >= '2025-04-01' AND received_date < '2026-04-01'
GROUP BY claim_type
ORDER BY claim_type;`,
      },
      whyItMatters: "TAT is only meaningful for closed claims (closed_date IS NOT NULL). Open claims are reported separately as ageing (S13). Always state the SLA rule and the TAT start/stop points in the report footer.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s08",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "PSU vs Private FY summary",
      task: "FY-wise summary for PSU vs Private insurers: claims, claimed amount (₹ lakh), settled amount (₹ lakh), settlement ratio % (settled count / closed count) and rejection ratio %.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT CASE WHEN MONTH(c.received_date) >= 4 THEN CONCAT('FY', YEAR(c.received_date), '-', RIGHT(YEAR(c.received_date)+1, 2)) ELSE CONCAT('FY', YEAR(c.received_date)-1, '-', RIGHT(YEAR(c.received_date), 2)) END AS fin_year,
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
ORDER BY fin_year, i.insurer_type;`,
        },
      ],
      output: sqlOutput("S08"),
      after: [
        {
          md: "**SQL Server:** SQL Server has no boolean-to-number: write SUM(CASE WHEN c.claim_status = 'Settled' THEN 1 ELSE 0 END). Group by the full CASE expression or use a sub-query.",
        },
      ],
      sqlite: {
        code: `-- SQLite money is floating point: 417.835 is stored as 417.83499…, so ROUND gives
-- 417.83 where MySQL's exact DECIMAL gives 417.84. + 1e-9 rounds half-up like DECIMAL.
SELECT CASE WHEN CAST(strftime('%m', c.received_date) AS INTEGER) >= 4
            THEN 'FY' || CAST(strftime('%Y', c.received_date) AS INTEGER) || '-' || substr(CAST(strftime('%Y', c.received_date) AS INTEGER) + 1, 3, 2)
            ELSE 'FY' || (CAST(strftime('%Y', c.received_date) AS INTEGER) - 1) || '-' || substr(CAST(strftime('%Y', c.received_date) AS INTEGER), 3, 2) END AS fin_year,
       i.insurer_type,
       COUNT(*) AS claims,
       ROUND(SUM(c.claimed_amount) / 100000 + 1e-9, 2) AS claimed_lakh,
       ROUND(SUM(c.settled_amount) / 100000 + 1e-9, 2) AS settled_lakh,
       ROUND(100.0 * SUM(c.claim_status = 'Settled')
             / NULLIF(SUM(c.claim_status IN ('Settled','Rejected')), 0), 1) AS settlement_ratio,
       ROUND(100.0 * SUM(c.claim_status = 'Rejected')
             / NULLIF(SUM(c.claim_status IN ('Settled','Rejected')), 0), 1) AS rejection_ratio
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
GROUP BY fin_year, i.insurer_type
ORDER BY fin_year, i.insurer_type COLLATE NOCASE;`,
      },
      whyItMatters: "NULLIF(x, 0) prevents divide-by-zero errors. In MySQL a comparison returns 1/0, so SUM(condition) counts rows — neat, but portable code uses CASE. Showing amounts in lakh/crore is standard in Indian MIS.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s09",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "Conditional aggregation (pivot)",
      task: "PSU monthly status report: for FY 2026-27 (Apr–Nov 2026), PSU insurers only, one row per month with columns Received, Settled, Rejected, Pending, Query Raised.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT DATE_FORMAT(c.received_date, '%Y-%m') AS month,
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
ORDER BY month;`,
        },
      ],
      output: sqlOutput("S09"),
      after: [
        {
          md: "**SQL Server:** Use FORMAT(c.received_date, 'yyyy-MM') (slow on big data) or CONVERT(char(7), c.received_date, 120). SQL Server also has a PIVOT operator, but conditional aggregation is easier to read and works everywhere.",
        },
      ],
      sqlite: {
        code: `SELECT strftime('%Y-%m', c.received_date) AS month,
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
GROUP BY strftime('%Y-%m', c.received_date)
ORDER BY month;`,
      },
      whyItMatters: "This is how most 'template' reports are built in SQL: one CASE per output column. It works in every database, unlike PIVOT. Status here is the CURRENT status of claims received in that month (a cohort view) — say this clearly in interviews.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s10",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "ROLLUP subtotals",
      task: "Settled amount (₹ lakh) by insurer type and insurer for FY 2025-26 with subtotals per type and a grand total.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT COALESCE(i.insurer_type, 'GRAND TOTAL') AS insurer_type,
       COALESCE(i.insurer_name, '-- Subtotal --') AS insurer_name,
       ROUND(SUM(c.settled_amount) / 100000, 2)    AS settled_lakh
FROM claims c
JOIN policies p ON p.policy_id  = c.policy_id
JOIN insurers i ON i.insurer_id = p.insurer_id
WHERE c.received_date >= '2025-04-01' AND c.received_date < '2026-04-01'
GROUP BY i.insurer_type, i.insurer_name WITH ROLLUP;`,
        },
      ],
      output: sqlOutput("S10"),
      after: [
        {
          md: "**SQL Server:** GROUP BY ROLLUP (i.insurer_type, i.insurer_name). Use GROUPING(i.insurer_name) = 1 to detect subtotal rows instead of COALESCE (safer when real NULLs exist).",
        },
      ],
      sqlite: {
        code: `-- SQLite has no ROLLUP: stack the detail rows, one subtotal per type and the grand total.
WITH base AS (
  SELECT i.insurer_type, i.insurer_name, c.settled_amount
  FROM claims c
  JOIN policies p ON p.policy_id  = c.policy_id
  JOIN insurers i ON i.insurer_id = p.insurer_id
  WHERE c.received_date >= '2025-04-01' AND c.received_date < '2026-04-01'
), r AS (
  SELECT insurer_type, insurer_name, SUM(settled_amount) AS amt, 0 AS lvl
  FROM base GROUP BY insurer_type, insurer_name
  UNION ALL
  SELECT insurer_type, NULL, SUM(settled_amount), 1 FROM base GROUP BY insurer_type
  UNION ALL
  SELECT NULL, NULL, SUM(settled_amount), 2 FROM base
)
SELECT COALESCE(insurer_type, 'GRAND TOTAL') AS insurer_type,
       COALESCE(insurer_name, '-- Subtotal --') AS insurer_name,
       ROUND(amt / 100000, 2) AS settled_lakh
FROM r
ORDER BY lvl = 2, insurer_type COLLATE NOCASE, lvl, insurer_name COLLATE NOCASE;`,
      },
      whyItMatters: "ROLLUP gives subtotals in one pass — exactly what a PSU summary sheet needs. Syntax differs: MySQL 'WITH ROLLUP', SQL Server 'ROLLUP(...)'. GROUPING() is the professional way to label total rows.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s11",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "ICR + the fan-out (double counting) trap",
      task: "Incurred Claim Ratio (ICR) per policy year by insurer for FY 2025-26 policies. Incurred = settled amount + approved amount of open claims (outstanding). Premium comes from policies. ICR % = incurred / premium × 100.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `WITH claim_cost AS (            -- 1) aggregate claims to POLICY level first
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
ORDER BY icr_pct DESC;`,
        },
      ],
      output: sqlOutput("S11"),
      after: [
        {
          md: "**SQL Server:** Same in SQL Server.",
        },
      ],
      sqlite: {
        code: `WITH claim_cost AS (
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
FROM policies p
JOIN insurers i        ON i.insurer_id = p.insurer_id
LEFT JOIN claim_cost cc ON cc.policy_id = p.policy_id
WHERE p.start_date >= '2025-04-01' AND p.start_date < '2026-04-01'
GROUP BY i.insurer_name, i.insurer_type
ORDER BY icr_pct DESC;`,
      },
      whyItMatters: "SENIOR-LEVEL TRAP: if you join policies to claims first and then SUM(premium_amount), the premium is repeated once per claim and ICR comes out tiny (wrong). Rule: aggregate the 'many' side to the grain of the 'one' side BEFORE joining. Also mention: true ICR uses EARNED premium (pro-rata for the days elapsed) and includes IBNR reserves — the actuarial team gives those; MIS usually reports 'paid + outstanding' as shown.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s11b",
      type: "task",
      level: "Advanced",
      tags: ["sql", "practice"],
      title: "(Demo) Wrong ICR from fan-out",
      task: "See the WRONG way: join first, then sum premium. Compare the premium figure with S11.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT i.insurer_name,
       ROUND(SUM(p.premium_amount) / 100000, 2) AS premium_lakh_WRONG,
       COUNT(*) AS rows_after_join
FROM policies p
JOIN insurers i ON i.insurer_id = p.insurer_id
JOIN claims   c ON c.policy_id  = p.policy_id
WHERE p.start_date >= '2025-04-01' AND p.start_date < '2026-04-01'
GROUP BY i.insurer_name
ORDER BY premium_lakh_WRONG DESC;`,
        },
      ],
      output: sqlOutput("S11b"),
      after: [
        {
          md: "**SQL Server:** Same.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "Premium is multiplied by the number of claims on each policy — hundreds of times too big. Whenever a total looks 'too large', check for fan-out first.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s12",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "Pending ageing buckets",
      task: "As on 30-Nov-2026, show open claims (Pending + Query Raised) by ageing bucket: 0-7, 8-15, 16-30, 31+ days since received, split by claim type.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT claim_type,
       SUM(CASE WHEN age BETWEEN 0  AND 7  THEN 1 ELSE 0 END) AS \`0-7 d\`,
       SUM(CASE WHEN age BETWEEN 8  AND 15 THEN 1 ELSE 0 END) AS \`8-15 d\`,
       SUM(CASE WHEN age BETWEEN 16 AND 30 THEN 1 ELSE 0 END) AS \`16-30 d\`,
       SUM(CASE WHEN age > 30            THEN 1 ELSE 0 END) AS \`31+ d\`,
       COUNT(*) AS total_open
FROM (
  SELECT claim_type, DATEDIFF('2026-11-30', received_date) AS age
  FROM claims
  WHERE claim_status IN ('Pending', 'Query Raised')
) x
GROUP BY claim_type;`,
        },
      ],
      output: sqlOutput("S12"),
      after: [
        {
          code: {
            label: "SQL Server version",
            lang: "sql",
            code: "DATEDIFF(day, received_date, '2026-11-30'); use [0-7 d] instead of backticks. In production use a parameter / CAST(GETDATE() AS date) instead of a fixed date.",
          },
        },
      ],
      sqlite: {
        code: `SELECT claim_type,
       SUM(CASE WHEN age BETWEEN 0  AND 7  THEN 1 ELSE 0 END) AS "0-7 d",
       SUM(CASE WHEN age BETWEEN 8  AND 15 THEN 1 ELSE 0 END) AS "8-15 d",
       SUM(CASE WHEN age BETWEEN 16 AND 30 THEN 1 ELSE 0 END) AS "16-30 d",
       SUM(CASE WHEN age > 30            THEN 1 ELSE 0 END) AS "31+ d",
       COUNT(*) AS total_open
FROM (
  SELECT claim_type, CAST(julianday('2026-11-30') - julianday(received_date) AS INTEGER) AS age
  FROM claims
  WHERE claim_status IN ('Pending', 'Query Raised')
) x
GROUP BY claim_type
ORDER BY claim_type;`,
      },
      whyItMatters: "Ageing is a core daily operations report. The derived table (sub-query in FROM) computes age once, then buckets it. Use a fixed 'as on' date so the report is reproducible.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
    {
      id: "s13",
      type: "task",
      level: "Intermediate",
      tags: ["sql", "practice"],
      title: "Self join (employee → manager)",
      task: "Show each processor with their team lead's name and the number of claims they closed in Nov 2026.",
      tryIn: "Try it yourself in MySQL Workbench or SSMS first, then open the solution.",
      solution: [
        {
          label: "MySQL 8 / MariaDB (tested)",
          lang: "sql",
          code: `SELECT e.emp_name AS processor,
       m.emp_name AS team_lead,
       COUNT(c.claim_id) AS closed_nov26
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
LEFT JOIN claims c
       ON c.processed_by = e.emp_id
      AND c.closed_date >= '2026-11-01' AND c.closed_date < '2026-12-01'
WHERE e.designation = 'Claims Processor'
GROUP BY e.emp_name, m.emp_name
ORDER BY team_lead, closed_nov26 DESC;`,
        },
      ],
      output: sqlOutput("S13"),
      after: [
        {
          md: "**SQL Server:** Same.",
        },
      ],
      sqlite: {
        same: true,
      },
      whyItMatters: "A self join uses the same table twice with different aliases. COUNT(c.claim_id) (not COUNT(\\*)) gives 0 for people with no claims because of the LEFT JOIN.",
      sources: [mysqlDocs, sqlServerDocs],
      verification: sqlRunVerified(true),
    },
  ],
};
