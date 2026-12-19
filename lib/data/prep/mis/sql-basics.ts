// MIS — "SQL: how it is tested" (3 reading notes).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_sql.py (SQL_INTRO);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { authorReviewed, mysqlDocs, sqlServerDocs } from "./sources";

export const sqlBasics: PrepSection = {
  slug: "sql-basics",
  title: "SQL: how it is tested",
  intro: "What an MIS SQL round checks, the order SQL really runs in, and the MySQL vs SQL Server differences interviewers ask about.",
  items: [
    {
      id: "sql-what-is-tested",
      type: "note",
      level: "Basic",
      tags: ["sql"],
      title: "The three layers an MIS SQL round tests",
      body: [
        {
          md: "MIS interviews test SQL in three layers: **(1) can you write it** (joins, group by, CASE), **(2) do you avoid wrong numbers** (NULLs, fan-out, date filters, duplicates) and **(3) can you make it fast and repeatable** (indexes, views, procedures, point-in-time logic). A senior MIS candidate is judged mostly on layer 2 and 3.",
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "sql-execution-order",
      type: "note",
      level: "Basic",
      tags: ["sql", "execution-order"],
      title: "The order SQL actually runs (memorise this)",
      body: [
        {
          code: {
            label: "Logical order",
            lang: "text",
            code: "FROM / JOIN  →  WHERE  →  GROUP BY  →  HAVING  →  SELECT (window functions run here)  →  DISTINCT  →  ORDER BY  →  LIMIT / TOP",
          },
        },
        {
          md: "This order explains most \"why doesn't this work\" questions: you cannot use a SELECT alias in WHERE (WHERE runs first), you cannot put a window function in WHERE (it is calculated later — wrap it in a CTE), and HAVING can filter on aggregates because it runs after GROUP BY.",
        },
      ],
      sources: [],
      verification: authorReviewed(),
    },
    {
      id: "mysql-vs-sql-server",
      type: "note",
      level: "Intermediate",
      tags: ["sql", "mysql", "sql-server"],
      title: "MySQL vs SQL Server: the differences interviewers ask",
      body: [
        {
          table: {
            columns: ["Task", "MySQL 8", "SQL Server (T-SQL)"],
            rows: [
              ["First N rows", "LIMIT 10", "SELECT TOP 10 … / OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY"],
              ["Days between dates", "DATEDIFF(end, start)", "DATEDIFF(day, start, end)"],
              ["Add days", "DATE_ADD(d, INTERVAL 7 DAY)", "DATEADD(day, 7, d)"],
              ["Today", "CURDATE()", "CAST(GETDATE() AS date)"],
              ["Month text", "DATE_FORMAT(d,'%Y-%m')", "FORMAT(d,'yyyy-MM') or CONVERT(char(7), d, 120)"],
              ["dd/mm/yyyy text", "DATE_FORMAT(d,'%d/%m/%Y')", "CONVERT(varchar(10), d, 103)"],
              ["Null replace", "IFNULL(x,0) / COALESCE", "ISNULL(x,0) / COALESCE"],
              ["Concatenate", "CONCAT(a,b)", "CONCAT(a,b) or a + b (+ gives NULL if any part is NULL)"],
              ["Subtotals", "GROUP BY a, b WITH ROLLUP", "GROUP BY ROLLUP(a, b)"],
              ["Upsert", "INSERT … ON DUPLICATE KEY UPDATE", "MERGE … WHEN MATCHED / NOT MATCHED"],
              ["Recursive CTE", "WITH RECURSIVE", "WITH (no keyword)"],
              ["Auto number", "AUTO_INCREMENT", "IDENTITY(1,1)"],
              ["Group by alias", "Allowed", "Not allowed — repeat expression or use sub-query"],
            ],
          },
        },
        {
          md: "**Trap:** In MySQL `ISNULL(x)` returns 1/0 (is it null?) — it is NOT a replace function. COALESCE works in both: use it.",
        },
      ],
      sources: [mysqlDocs, sqlServerDocs],
      verification: authorReviewed("Syntax differences between MySQL 8 and SQL Server (stable). The SQL tasks in this workbook show both versions of each query."),
    },
  ],
};
