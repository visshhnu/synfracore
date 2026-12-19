// MIS — "Power Query labs" (5).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_pq.py (PQ_LABS);
// this file is now the source (the build/*.py files are history).
// The M code was written from Microsoft documentation and NOT executed
// (Power Query can't run on this site). `expected` is what to check: PQ1/PQ2
// match real Python runs (P02, P10), PQ3 is counted from the practice file.
import type { PrepSection } from "../types";
import { notExecuted, msIncrementalRefresh, msPowerQueryDocs, V } from "./sources";

export const powerQueryLabs: PrepSection = {
  slug: "power-query-labs",
  title: "Power Query labs",
  intro: "Five hands-on labs on the practice files: clean a messy dump, combine a folder, unpivot, a reusable function and incremental refresh. Build each one in Excel or Power BI Desktop, then check your result.",
  countLabel: "5 labs",
  items: [
    {
      id: "pq1",
      type: "task",
      level: "Advanced",
      tags: ["power-query", "lab"],
      title: "Clean the messy daily dump (full M code)",
      task: "File: **PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx**. Problems in it: 3 title rows, blank rows, a Grand Total row, extra spaces, STATUS in mixed case, dates in 4 formats (some real dates, some text dd-mm-yyyy / dd/mm/yyyy / dd-MMM-yyyy), amounts like ₹1,89,200 and 18,300.00, '-' for zero, processor as 'EMP011', and 3 duplicate rows. Target: 120 clean rows, 109 Settled + 11 Rejected, all dates in Oct 2026.",
      steps: [
        "Data → Get Data → From Excel → select sheet *Dump* → Transform Data.",
        "Home → Remove Rows → Remove Top Rows → 3. Then Use First Row as Headers.",
        "Filter *Claim No*: untick (null) and 'Grand Total'.",
        "Select Hospital, Claim Type, Status → Transform → Format → Trim; then Status/Claim Type → Capitalize Each Word.",
        "Fix dates with a custom column (UI cannot handle 4 formats in one column) — see code.",
        "Amounts: Replace '₹' and ',' with nothing, then change type to Decimal; replace '-' / null with 0 for Settled Amt.",
        "Add Column → Extract → Text after delimiter 'EMP' (or the Text.Select code) → change type to Whole Number.",
        "Home → Remove Rows → Remove Duplicates (do it AFTER cleaning so 'SETTLED' and 'Settled' copies match).",
        "Check: Column quality / profile (set 'Column profiling based on entire data set' at the bottom status bar).",
      ],
      tryIn: "Build it in Excel (Data → Get Data) or Power BI Desktop with the practice files, then compare with the solution.",
      solution: [
        {
          label: "Full M code",
          lang: "powerquery",
          code: `let
    FilePath   = "C:\\MIS\\PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx",
    Source     = Excel.Workbook(File.Contents(FilePath), null, true),
    Dump       = Source{[Item = "Dump", Kind = "Sheet"]}[Data],
    SkipTitle  = Table.Skip(Dump, 3),
    Promoted   = Table.PromoteHeaders(SkipTitle, [PromoteAllScalars = true]),
    KeepRows   = Table.SelectRows(Promoted, each [Claim No] <> null and [Claim No] <> "Grand Total"),

    CleanText  = Table.TransformColumns(KeepRows, {
                    {"Hospital",   Text.Trim, type text},
                    {"Claim Type", each Text.Proper(Text.Trim(_)), type text},
                    {"Status",     each Text.Proper(Text.Trim(_)), type text}}),

    // Dates: real Excel dates stay as they are; text dates are parsed format by format
    FixDate    = Table.TransformColumns(CleanText, {{"Recd Date", each
                    if _ is date or _ is datetime then Date.From(_)
                    else let t = Text.Trim(Text.From(_)) in
                        try Date.FromText(t, [Format = "dd-MM-yyyy", Culture = "en-IN"])
                        otherwise try Date.FromText(t, [Format = "dd/MM/yyyy", Culture = "en-IN"])
                        otherwise try Date.FromText(t, [Format = "dd-MMM-yyyy", Culture = "en-US"])
                        otherwise null, type date}}),

    CleanAmt   = Table.TransformColumns(FixDate, {
                    {"Claimed Amt", each Number.From(Text.Remove(Text.From(_), {"₹", ",", " "}), "en-US"), type number},
                    {"Settled Amt", each let t = Text.Trim(Text.From(_) ?? "") in
                                      if t = "" or t = "-" then 0 else Number.From(Text.Remove(t, {"₹", ","}), "en-US"), type number}}),

    AddEmpId   = Table.AddColumn(CleanAmt, "Emp ID", each Number.From(Text.Select([Processor], {"0".."9"})), Int64.Type),
    Typed      = Table.TransformColumnTypes(AddEmpId, {{"Claim No", type text}, {"Policy No", Int64.Type}}),
    NoDupes    = Table.Distinct(Typed),
    Check      = if List.Contains(NoDupes[Recd Date], null) then error "Unparsed date found - check source file" else NoDupes
in
    Check`,
        },
      ],
      expected: "120 clean rows: 109 Settled and 11 Rejected, every date in October 2026 (1 to 22 Oct), 3 duplicate rows removed. The Python version of this clean-up (task P02) produced exactly these numbers when it was run.",
      whyItMatters: "Interview points: (1) Remove duplicates only after standardising text — Table.Distinct is case-sensitive. (2) Changing type on a mixed date column with the default locale silently swaps day and month for some rows; use 'Change Type → Using Locale' (English (India)) or parse explicitly as above. (3) The last step makes the refresh FAIL loudly instead of loading wrong dates — a senior habit. (4) Number.From(…, \"en-US\") fixes the decimal separator so the query works on any PC's regional settings. (5) `??` is the null-coalescing operator in M.",
      sources: [msPowerQueryDocs],
      verification: notExecuted("PQ1: M written from Microsoft's Power Query documentation"),
    },
    {
      id: "pq2",
      type: "task",
      level: "Intermediate",
      tags: ["power-query", "lab"],
      title: "Combine all monthly files from a folder",
      task: "Folder: **PQ_Monthly_Files** (claims_2026-08/09/10.csv). Build one query that automatically picks up any new month file dropped into the folder. Expected: 542 rows, with a Source File column.",
      steps: [
        "Get Data → Folder → browse to the folder → **Combine & Transform Data**.",
        "Power Query creates helper queries: *Sample File*, *Parameter*, *Transform Sample File* (edit THIS to apply cleaning to every file) and the function *Transform File*.",
        "Filter Extension = .csv and Name starts with 'claims_' so stray files (Excel temp files, ~$ files) are ignored.",
        "Keep the *Source.Name* column — it tells you which file each row came from (audit trail).",
        "Set data types once on the final table; test by copying a 4th file into the folder and refreshing.",
      ],
      tryIn: "Build it in Excel (Data → Get Data) or Power BI Desktop with the practice files, then compare with the solution.",
      solution: [
        {
          label: "Full M code",
          lang: "powerquery",
          code: `let
    Source     = Folder.Files("C:\\MIS\\PQ_Monthly_Files"),
    OnlyClaims = Table.SelectRows(Source, each Text.Lower([Extension]) = ".csv"
                                           and Text.StartsWith([Name], "claims_")),
    AddData    = Table.AddColumn(OnlyClaims, "Data", each
                    Table.PromoteHeaders(
                        Csv.Document([Content], [Delimiter = ",", Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),
                        [PromoteAllScalars = true])),
    Keep       = Table.SelectColumns(AddData, {"Name", "Data"}),
    Expanded   = Table.ExpandTableColumn(Keep, "Data",
                    {"claim_id", "policy_id", "claim_type", "received_date", "claim_status",
                     "claimed_amount", "settled_amount", "processed_by"}),
    Renamed    = Table.RenameColumns(Expanded, {{"Name", "Source File"}}),
    Typed      = Table.TransformColumnTypes(Renamed, {
                    {"received_date", type date}, {"policy_id", Int64.Type}, {"processed_by", Int64.Type},
                    {"claimed_amount", type number}, {"settled_amount", type number}}, "en-US")
in
    Typed`,
        },
      ],
      expected: "542 rows with a Source File column: 178 from claims_2026-08.csv, 173 from claims_2026-09.csv and 191 from claims_2026-10.csv (the same counts the Python version, task P10, produced when it was run).",
      whyItMatters: "Typical follow-up: 'A new file has an extra column / a column renamed — what happens?' Answer: Table.ExpandTableColumn uses the column list you give, so extra columns are ignored and a renamed column comes as null — add a check step (e.g. row count of nulls) or standardise headers in the Transform Sample File. Also: store the folder path in a Parameter so moving the folder needs one change.",
      sources: [msPowerQueryDocs],
      verification: notExecuted("PQ2: M written from Microsoft's Power Query documentation"),
    },
    {
      id: "pq3",
      type: "task",
      level: "Intermediate",
      tags: ["power-query", "lab"],
      title: "Unpivot a 'wide' month-wise sheet",
      task: "File: **PQ_Practice_Wide_Monthly_Counts.xlsx** has one column per month (Apr-26, May-26 …). Power BI and pivot tables need it long: emp_id | Month | Claims.",
      steps: [
        "Load the sheet, Use First Row as Headers.",
        "Select *emp_id* → Transform → Unpivot Columns → **Unpivot Other Columns**.",
        "Rename Attribute → Month, Value → Claims.",
        "Add a real date column from the month text so months sort correctly.",
      ],
      tryIn: "Build it in Excel (Data → Get Data) or Power BI Desktop with the practice files, then compare with the solution.",
      solution: [
        {
          label: "Full M code",
          lang: "powerquery",
          code: `let
    Source    = Excel.Workbook(File.Contents("C:\\MIS\\PQ_Practice_Wide_Monthly_Counts.xlsx"), null, true),
    Sheet     = Source{[Item = "Sheet1", Kind = "Sheet"]}[Data],
    Promoted  = Table.PromoteHeaders(Sheet, [PromoteAllScalars = true]),
    Unpivoted = Table.UnpivotOtherColumns(Promoted, {"emp_id"}, "Month", "Claims"),
    MonthDate = Table.AddColumn(Unpivoted, "Month Start",
                    each Date.FromText("01-" & [Month], [Format = "dd-MMM-yy", Culture = "en-US"]), type date),
    Typed     = Table.TransformColumnTypes(MonthDate, {{"emp_id", Int64.Type}, {"Claims", Int64.Type}})
in
    Typed`,
        },
      ],
      expected: "72 rows (9 processors × 8 months, Apr-26 to Nov-26; the sheet has no empty cells), and the Claims column adds up to 1,342: the FY 2026-27 claims received, the same total as SQL task S08 (1,223 PSU + 119 Private). Counted from the practice file, not from a Power Query run.",
      whyItMatters: "'Unpivot OTHER columns' is dynamic: when next month's column (Dec-26) appears, it is unpivoted automatically. 'Unpivot selected columns' hard-codes the month names and breaks next month. Note: unpivot drops null cells — a processor with no claims in a month simply has no row.",
      sources: [msPowerQueryDocs],
      verification: notExecuted("PQ3: M written from Microsoft's Power Query documentation"),
    },
    {
      id: "pq4",
      type: "task",
      level: "Intermediate",
      tags: ["power-query", "lab"],
      title: "Reusable custom function: Financial Year",
      task: "Create a function that returns 'FY2026-27' for any date and use it in any query.",
      steps: [
        "Home → New Source → Blank Query → Advanced Editor → paste the function → name it fnFinYear.",
        "In the claims query: Add Column → Invoke Custom Function → fnFinYear → pick received_date.",
      ],
      tryIn: "Build it in Excel (Data → Get Data) or Power BI Desktop with the practice files, then compare with the solution.",
      solution: [
        {
          label: "Full M code",
          lang: "powerquery",
          code: `// fnFinYear
(d as date) as text =>
let
    y = if Date.Month(d) >= 4 then Date.Year(d) else Date.Year(d) - 1
in
    "FY" & Text.From(y) & "-" & Text.End(Text.From(y + 1), 2)

// Using it in another query:
// AddFY = Table.AddColumn(PrevStep, "Fin Year", each fnFinYear([received_date]), type text)`,
        },
      ],
      expected: "`fnFinYear(#date(2026, 11, 27))` returns \"FY2026-27\" and `fnFinYear(#date(2026, 3, 31))` returns \"FY2025-26\": the same April–March rule as SQL task S06.",
      whyItMatters: "Functions keep one definition of the business rule. Same idea as a DAX user-defined function or a Python function — interviewers like candidates who centralise logic instead of copy-pasting it.",
      sources: [msPowerQueryDocs],
      verification: notExecuted("PQ4: M written from Microsoft's Power Query documentation"),
    },
    {
      id: "pq5",
      type: "task",
      level: "Advanced",
      tags: ["power-query", "lab"],
      title: "Incremental refresh filter (Power BI)",
      task: "Claims table has 5 years of data; refresh is slow. Set up incremental refresh: keep 3 years, refresh only the last 10 days.",
      steps: [
        "Create two parameters exactly named **RangeStart** and **RangeEnd**, type **Date/Time**, with any current values.",
        "Filter the date column with them (one side inclusive, the other exclusive — see code).",
        "Confirm the filter step folds (View Native Query).",
        "In Power BI Desktop: table → Incremental refresh → Archive 3 Years, Incrementally refresh 10 Days; optionally 'Detect data changes' on a last-modified column.",
        "Publish; the first refresh in the service creates the partitions.",
      ],
      tryIn: "Build it in Excel (Data → Get Data) or Power BI Desktop with the practice files, then compare with the solution.",
      solution: [
        {
          label: "Full M code",
          lang: "powerquery",
          code: `// received_date is a DATE column, so convert the DateTime parameters
Filtered = Table.SelectRows(Claims, each [received_date] >= Date.From(RangeStart)
                                     and [received_date] <  Date.From(RangeEnd))`,
        },
      ],
      expected: "After you publish, the first refresh in the Service creates the partitions; each later refresh reloads only the last 10 days, and the archive keeps 3 years. In Power Query, View Native Query is enabled on the filter step (it folds).",
      whyItMatters: "Exactly one boundary must be '=' or rows at the boundary are counted twice / missed. If the filter does not fold, Power BI has to download everything for each partition — incremental refresh then gives no benefit. Incremental refresh is available with Pro as well as Premium/Fabric capacity.",
      sources: [msPowerQueryDocs, msIncrementalRefresh],
      volatile: V,
      verification: notExecuted("PQ5: M written from Microsoft's Power Query documentation. The RangeStart/RangeEnd Date/Time parameters, the importance of folding and incremental refresh on Pro were read on Microsoft Learn (incremental refresh overview)"),
    },
  ],
};
