// MIS prep workbook — the 40-question mock test (Phase 3, 2026-12-19).
// Converted from docs/source-material/prep-workbooks/mis/build/content_rest.py
// (QUIZ): the founder's own original questions (written with Claude), not
// real exam questions, not from any vendor/course material or exam dump.
// Domains: SQL 12, Power Query 8, Power BI 11, Python 9.
//
// RAW keeps the source option order so a reviewer can compare it with the
// source (source answer positions A/B/C/D: 4/28/8/0); the exported set
// is balanced by balanceAnswerPositions (owner decision 2026-12-18:
// deterministic shuffle, ≤40% per position). Text is unchanged from the
// source except <code> tags removed. Facts that change were read against the
// sources below on 2026-12-19: Q19 incremental refresh parameters, Q26 RLS
// roles, Q28 refresh limits (Microsoft Learn), Q32/Q33 pandas 3.0 behaviour
// (pandas release notes).
// Premium option B (owner, 2026-12-18): labelled "Premium · Free during
// launch" on its page; label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const RAW: PracticeQuestion[] = [
  { "id":"prep-mis-mock-01","domain":"SQL","question":"Which clause runs FIRST in SQL's logical order?","options":["SELECT","WHERE","FROM","GROUP BY"],"correct":2,"explanation":"FROM/JOIN runs first, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY." },
  { "id":"prep-mis-mock-02","domain":"SQL","question":"Scores 90, 90, 80 with DENSE_RANK() (desc) give:","options":["1,2,3","1,1,3","1,1,2","1,2,2"],"correct":2,"explanation":"DENSE_RANK gives ties the same rank and leaves no gap." },
  { "id":"prep-mis-mock-03","domain":"SQL","question":"Why can LEFT JOIN … WHERE right_table.date >= '2026-11-01' return fewer rows than expected?","options":["LEFT JOIN ignores WHERE","The WHERE removes unmatched rows (NULL dates), turning it into an inner join","Dates can't be compared","It returns duplicates"],"correct":1,"explanation":"Put filters on the right table into the ON clause to keep unmatched left rows." },
  { "id":"prep-mis-mock-04","domain":"SQL","question":"NOT IN (SELECT x FROM t) returns no rows. Most likely reason?","options":["t is too big","x has a NULL value","NOT IN needs DISTINCT","Index missing"],"correct":1,"explanation":"Any NULL in the NOT IN list makes the condition UNKNOWN for every row. Use NOT EXISTS." },
  { "id":"prep-mis-mock-05","domain":"SQL","question":"Which filter can use an index on received_date?","options":["WHERE YEAR(received_date)=2026","WHERE CONVERT(varchar,received_date,103) LIKE '%2026'","WHERE received_date >= '2026-01-01' AND received_date < '2027-01-01'","WHERE received_date + 0 > 20260101"],"correct":2,"explanation":"Half-open range on the raw column is SARGable (verified in S26: 'range' access)." },
  { "id":"prep-mis-mock-06","domain":"SQL","question":"In SQL Server, days between received and closed is:","options":["DATEDIFF(closed, received)","DATEDIFF(day, received, closed)","DATEDIFF(day, closed, received)","DAYS(closed - received)"],"correct":1,"explanation":"T-SQL: unit first, then start, then end. MySQL: DATEDIFF(end, start)." },
  { "id":"prep-mis-mock-07","domain":"SQL","question":"Premium total comes out 100× too large after joining policies to claims. Cause?","options":["Wrong data type","Fan-out: premium repeated per claim row","Missing index","ROLLUP"],"correct":1,"explanation":"Aggregate claims to policy level first, then join (S11 vs S11b)." },
  { "id":"prep-mis-mock-08","domain":"SQL","question":"UNION ALL vs UNION:","options":["UNION ALL removes duplicates","UNION keeps duplicates","UNION ALL keeps duplicates and is faster","They are identical"],"correct":2,"explanation":"UNION de-duplicates (extra sort/hash). UNION ALL just stacks." },
  { "id":"prep-mis-mock-09","domain":"SQL","question":"Best way to keep one copy of duplicate payment rows?","options":["DISTINCT in the report","ROW_NUMBER() OVER (PARTITION BY key cols ORDER BY id) and delete rn > 1","GROUP BY all columns then TRUNCATE","Delete all and re-insert manually"],"correct":1,"explanation":"ROW_NUMBER lets you choose which copy survives (S17)." },
  { "id":"prep-mis-mock-10","domain":"SQL","question":"In MySQL, ISNULL(col) returns:","options":["col or 0","1 if col is NULL, else 0","Error","An empty string"],"correct":1,"explanation":"Unlike SQL Server, MySQL ISNULL is a test. Use COALESCE/IFNULL to replace." },
  { "id":"prep-mis-mock-11","domain":"SQL","question":"Open claims 'as on' 31-Oct that must not change when re-run later should use:","options":["claim_status IN ('Pending')","received_date <= D AND (closed_date IS NULL OR closed_date > D)","closed_date IS NULL","MAX(received_date)"],"correct":1,"explanation":"Point-in-time logic from dates, not today's status (S25)." },
  { "id":"prep-mis-mock-12","domain":"SQL","question":"Indian FY quarter from month m (Q1 = Apr–Jun):","options":["CEILING(m/3)","((m + 8) % 12) / 3 + 1 (integer division)","(m - 4) / 3","m % 4"],"correct":1,"explanation":"Shift months so April = 0, then divide by 3." },
  { "id":"prep-mis-mock-13","domain":"Power Query","question":"Query folding means:","options":["Collapsing applied steps","Translating steps into the source's native query so the source does the work","Grouping queries into folders","Compressing data"],"correct":1,"explanation":"Check with right-click → View Native Query." },
  { "id":"prep-mis-mock-14","domain":"Power Query","question":"Which step commonly BREAKS folding?","options":["Remove columns","Filter rows","Add Index Column","Rename columns"],"correct":2,"explanation":"Index columns, Table.Buffer and cross-source merges often stop folding." },
  { "id":"prep-mis-mock-15","domain":"Power Query","question":"Which merge returns claims that have NO match in the insurer file?","options":["Inner","Left Outer","Left Anti","Full Outer"],"correct":2,"explanation":"Left Anti = left rows with no match." },
  { "id":"prep-mis-mock-16","domain":"Power Query","question":"New month columns appear every month. Which unpivot keeps working?","options":["Unpivot Selected Columns","Unpivot Other Columns","Transpose","Pivot Column"],"correct":1,"explanation":"'Other columns' picks up any new column automatically." },
  { "id":"prep-mis-mock-17","domain":"Power Query","question":"Dates like 05/10/2026 load as 10-May on a colleague's PC. Fix?","options":["Change Type → Using Locale (English India) or Date.FromText with Culture","Remove errors","Sort the column","Use Text.Proper"],"correct":0,"explanation":"Default conversion uses the PC locale." },
  { "id":"prep-mis-mock-18","domain":"Power Query","question":"Remove Duplicates did not remove 'SETTLED' vs 'Settled' rows because:","options":["It ignores text","It is case-sensitive — standardise text first","It only checks the first column","Bug"],"correct":1,"explanation":"Clean (trim/case) before de-duplicating." },
  { "id":"prep-mis-mock-19","domain":"Power Query","question":"Incremental refresh parameters must be named and typed:","options":["StartDate/EndDate, Date","RangeStart/RangeEnd, Date/Time","From/To, Text","Any names, any type"],"correct":1,"explanation":"Exact names RangeStart and RangeEnd, type Date/Time." },
  { "id":"prep-mis-mock-20","domain":"Power Query","question":"Error handling expression in M:","options":["IFERROR(x,0)","try x otherwise 0","x ?? error","CATCH x"],"correct":1,"explanation":"try … otherwise …" },
  { "id":"prep-mis-mock-21","domain":"Power BI","question":"A measure vs a calculated column:","options":["Both are stored","Measure is computed at query time in filter context; column is stored at refresh","Column reacts to slicers","Measure can be used as a slicer"],"correct":1,"explanation":"Columns are row-level and stored; measures react to filters." },
  { "id":"prep-mis-mock-22","domain":"Power BI","question":"Default and recommended cross-filter direction:","options":["Both","Single (dimension → fact)","None","Many-to-many"],"correct":1,"explanation":"Bi-directional can create ambiguity and slow models." },
  { "id":"prep-mis-mock-23","domain":"Power BI","question":"To count claims by closed_date using an inactive relationship:","options":["USERELATIONSHIP","CROSSJOIN","TREATAS only","RELATED"],"correct":0,"explanation":"CALCULATE([Total Claims], USERELATIONSHIP(Claims[closed_date], 'Date'[Date]))." },
  { "id":"prep-mis-mock-24","domain":"Power BI","question":"Ratio measure that avoids divide-by-zero errors:","options":["/","DIVIDE()","IFERROR(a/b)","QUOTIENT"],"correct":1,"explanation":"DIVIDE returns BLANK (or an alternate) when the denominator is 0." },
  { "id":"prep-mis-mock-25","domain":"Power BI","question":"FYTD for a year ending 31 March:","options":["TOTALYTD([M], 'Date'[Date])","TOTALYTD([M], 'Date'[Date], \"3/31\")","SAMEPERIODLASTYEAR","DATEADD(-12, MONTH)"],"correct":1,"explanation":"Third argument is the year-end date." },
  { "id":"prep-mis-mock-26","domain":"Power BI","question":"Which users does RLS NOT restrict?","options":["Viewers","App users","Workspace Admin/Member/Contributor","Users in a role"],"correct":2,"explanation":"RLS applies to Viewer role / app consumers only." },
  { "id":"prep-mis-mock-27","domain":"Power BI","question":"Context transition happens when:","options":["A slicer changes","CALCULATE/a measure is evaluated inside a row context","You use SUM","You refresh"],"correct":1,"explanation":"The current row becomes a filter." },
  { "id":"prep-mis-mock-28","domain":"Power BI","question":"Scheduled refresh limit on a Pro (shared) workspace:","options":["1 per day","8 per day","48 per day","Unlimited"],"correct":1,"explanation":"8/day on Pro; 48/day on PPU/Premium/Fabric capacity." },
  { "id":"prep-mis-mock-29","domain":"Power BI","question":"Pixel-perfect multi-page PSU statement for printing:","options":["Power BI dashboard","Paginated report (Report Builder)","Q&A visual","Bookmark"],"correct":1,"explanation":"Paginated reports are designed for fixed print layouts." },
  { "id":"prep-mis-mock-30","domain":"Power BI","question":"ALLSELECTED differs from ALL because it:","options":["Removes all filters","Keeps filters from outside the visual (slicers) and removes the visual's own","Only works on dates","Adds filters"],"correct":1,"explanation":"'% of what the user selected'." },
  { "id":"prep-mis-mock-31","domain":"Power BI","question":"Tool to see which columns use the most memory:","options":["Performance Analyzer","VertiPaq Analyzer (DAX Studio)","Q&A","Quick measures"],"correct":1,"explanation":"VertiPaq Analyzer shows column sizes and cardinality." },
  { "id":"prep-mis-mock-32","domain":"Python","question":"After filtering, df[df.a > 0]['b'] = 1 in pandas 3:","options":["Updates df","Does not update df (chained assignment on a copy)","Raises SyntaxError","Deletes column b"],"correct":1,"explanation":"Copy-on-Write: use df.loc[df.a > 0, 'b'] = 1 (P14)." },
  { "id":"prep-mis-mock-33","domain":"Python","question":"Default dtype of text columns in pandas 3.0:","options":["object","str","category","string[pyarrow] only"],"correct":1,"explanation":"pandas 3 infers the new str dtype." },
  { "id":"prep-mis-mock-34","domain":"Python","question":"Function equal to SQL LAG():","options":["shift(1)","diff()","lag()","rolling(1)"],"correct":0,"explanation":"shift(1) moves values down one row; pct_change for growth." },
  { "id":"prep-mis-mock-35","domain":"Python","question":"Make pandas raise an error if a lookup table has duplicate keys during merge:","options":["how='inner'","validate='many_to_one'","indicator=True","sort=True"],"correct":1,"explanation":"validate protects against silent fan-out." },
  { "id":"prep-mis-mock-36","domain":"Python","question":"Reconciliation flags left_only/right_only/both with:","options":["merge(..., indicator=True)","concat(keys=…)","compare()","isin()"],"correct":0,"explanation":"indicator=True adds the _merge column (P09)." },
  { "id":"prep-mis-mock-37","domain":"Python","question":"Fastest way to build a column with 3 conditions:","options":["for loop","apply with lambda","np.select","iterrows"],"correct":2,"explanation":"Vectorised; loops/apply are much slower." },
  { "id":"prep-mis-mock-38","domain":"Python","question":"Combine 12 monthly CSVs correctly:","options":["Append inside a loop with DataFrame.append","Build a list and pd.concat once","Merge each file","Read only the first file"],"correct":1,"explanation":"DataFrame.append was removed in pandas 2.0; concat once." },
  { "id":"prep-mis-mock-39","domain":"Python","question":"Writing values into an EXISTING formatted Excel template:","options":["xlsxwriter","openpyxl","csv module","to_html"],"correct":1,"explanation":"xlsxwriter cannot edit existing files." },
  { "id":"prep-mis-mock-40","domain":"Python","question":"pd.to_datetime(..., format='mixed', dayfirst=True) on '2026-10-01' gave:","options":["1-Oct-2026","10-Jan-2026 (silently wrong)","Error","NaT"],"correct":1,"explanation":"Run by the tech lead on pandas 3.0.5 (2026-12-19): the ISO date is silently read day-first. See P02: parse each known format explicitly." },
];

export const prepMisMock: PracticeSet = {
  slug: "prep-mis-mock",
  title: "MIS Interview Mock Test (Prep Workbook)",
  academy: "data",
  technology: "mis-executive",
  level: "Intermediate",
  premiumLabel: true,
  lastVerified: "2026-12-19",
  sources: [
    { label: "MySQL 8.0 Reference Manual", url: "https://dev.mysql.com/doc/refman/8.0/en/" },
    { label: "SQL Server: Transact-SQL reference", url: "https://learn.microsoft.com/en-us/sql/t-sql/language-reference" },
    { label: "Microsoft: Power Query M reference", url: "https://learn.microsoft.com/en-us/powerquery-m/" },
    { label: "Microsoft Learn: incremental refresh in Power BI (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/incremental-refresh-overview" },
    { label: "Microsoft Learn: data refresh in Power BI (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data" },
    { label: "Microsoft Learn: row-level security with Power BI (checked 2026-12-19)", url: "https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security" },
    { label: "Microsoft: DAX reference", url: "https://learn.microsoft.com/en-us/dax/" },
    { label: "pandas 3.0.0 release notes (checked 2026-12-19)", url: "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-mis-mock"),
};
