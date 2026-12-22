// Shared sources, verification helpers and stored outputs for the MIS
// workbook (Phase 3, 2026-12-19).
//
// SQL and Python outputs are never typed by hand: sql-results.json and
// py-results.json are the stored output of the real runs (MariaDB 10.11 and
// pandas 3.0.5, source workbook, December 2026), copied byte for byte from
// docs/source-material/prep-workbooks/mis/build/ (check:prep compares them).
import type { ResultSet, Source, TaskItem, Verification } from "../types";
import sqlResults from "./sql-results.json";
import pyResults from "./py-results.json";

export const CHECKED = "2026-12-19";
/** Volatile items: last checked on CHECKED. */
export const V = { lastChecked: CHECKED };

export const mysqlDocs: Source = { label: "MySQL 8.0 Reference Manual", url: "https://dev.mysql.com/doc/refman/8.0/en/" };
export const mysqlUpsert: Source = { label: "MySQL 8.0: INSERT … ON DUPLICATE KEY UPDATE", url: "https://dev.mysql.com/doc/refman/8.0/en/insert-on-duplicate.html" };
export const sqlServerDocs: Source = { label: "SQL Server: Transact-SQL reference", url: "https://learn.microsoft.com/en-us/sql/t-sql/language-reference" };
export const msPowerQueryDocs: Source = { label: "Microsoft: Power Query M reference", url: "https://learn.microsoft.com/en-us/powerquery-m/" };
export const msIncrementalRefresh: Source = { label: "Microsoft Learn: incremental refresh in Power BI", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/incremental-refresh-overview" };
export const msDaxDocs: Source = { label: "Microsoft: DAX reference", url: "https://learn.microsoft.com/en-us/dax/" };
export const msPl300: Source = { label: "Microsoft Learn: PL-300 study guide (skills measured)", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300" };
export const msRefresh: Source = { label: "Microsoft Learn: data refresh in Power BI", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data" };
export const msUdf: Source = { label: "Microsoft Learn: DAX user-defined functions", url: "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-user-defined-functions-overview" };
export const msRls: Source = { label: "Microsoft Learn: row-level security with Power BI", url: "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security" };
export const msLicences: Source = { label: "Microsoft Learn: Power BI features by license type", url: "https://learn.microsoft.com/en-us/power-bi/fundamentals/service-features-license-type" };
export const pandas3: Source = { label: "pandas 3.0.0 release notes", url: "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html" };
export const pythonInExcel: Source = { label: "Microsoft Support: Introduction to Python in Excel", url: "https://support.microsoft.com/en-us/office/introduction-to-python-in-excel-55643c2e-ff56-4168-b1ce-9428c8308545" };
export const irdaiHealth: Source = { label: "IRDAI Master Circular on Health Insurance Business (29 May 2024)", url: "https://irdai.gov.in/document-detail?documentId=4942918" };
export const dpdpRules: Source = { label: "PIB: DPDP Rules, 2025 notified (17 Nov 2025)", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf" };

/** Read against the cited source on CHECKED. */
export const sourceChecked = (method: string): Verification => ({ status: "source-checked", method, checkedOn: CHECKED });
/** Plain teaching content with no changing facts. */
export const authorReviewed = (method = "Teaching content from the source workbook; no changing facts."): Verification => ({ status: "author-reviewed", method, checkedOn: CHECKED });
/** A fact not yet checked against a current source. */
export const needsCheck = (what: string): Verification => ({ status: "needs-verification", method: what, checkedOn: CHECKED });
/** Power Query M / DAX: written from Microsoft docs, not executed. */
export const notExecuted = (what: string): Verification => ({
  status: "not-executed",
  method: `${what}. Power Query and DAX can't run on this site: build it yourself and compare the numbers with the SQL outputs.`,
  checkedOn: CHECKED,
});

export const sqlRunVerified = (hasSqlite: boolean): Verification => ({
  status: "run-verified",
  method: hasSqlite
    ? "Output stored from a real run on MariaDB 10.11 (MySQL-compatible) against mis_practice_load.sql. Its SQLite version is re-run against the downloadable CSVs on every build and reproduces this output."
    : "Output stored from a real run on MariaDB 10.11 (MySQL-compatible) against mis_practice_load.sql. No SQLite version, so the build does not re-run it.",
  checkedOn: CHECKED,
});
export const pyRunVerified = (extra = ""): Verification => ({
  status: "run-verified",
  method: `Output stored from a real run on pandas 3.0.5 against the practice CSVs. Not re-run by this site's build (no pandas job).${extra ? " " + extra : ""}`,
  checkedOn: CHECKED,
});
/** A claim with no stored output, confirmed by a named run outside this
 * site's build. check:prep accepts run-verified without an output only on a
 * non-task item whose method starts "Run by … on …". */
export const externalRun = (what: string): Verification => ({
  status: "run-verified",
  method: `Run by the SynfraCore team on pandas 3.0.5 (${CHECKED}): ${what}`,
  checkedOn: CHECKED,
});

const SQL = sqlResults as Record<string, ResultSet[] | null>;
const PY = pyResults as Record<string, string>;

/** The stored MariaDB output of SQL task `id` (every result set it printed). */
export function sqlOutput(id: string): NonNullable<TaskItem["output"]> {
  const sets = SQL[id];
  if (!sets?.length) throw new Error(`sql-results.json has no output for ${id}`);
  return { label: "Verified output on the practice database (MariaDB 10.11 run)", sets };
}

/** The stored pandas output of Python task `id`, with the log timestamps
 * (which change on every run) removed. */
export function pyOutput(id: string): NonNullable<TaskItem["output"]> {
  const text = PY[id];
  if (text === undefined) throw new Error(`py-results.json has no output for ${id}`);
  return { label: "Verified output (pandas 3.0.5 run)", text: text.replace(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d,\d+ /gm, "").trim() };
}
