from h import qa, code, note

PQ_INTRO = f"""
<p>Power Query is the data-preparation engine inside <b>both Excel and Power BI</b> (and Dataflows in Fabric). Every click you make becomes a step written in the <b>M language</b>. An interviewer for a senior MIS role expects you to (1) clean messy files without manual work, (2) understand <b>query folding</b> and performance, (3) read and edit M code, and (4) build refreshable, parameter-driven solutions.</p>
<h3>How M code is structured</h3>
{code('''let
    Source   = Excel.Workbook(File.Contents(FilePath), null, true),   // each line = one Applied Step
    Data     = Source{[Item="Dump", Kind="Sheet"]}[Data],
    Filtered = Table.SelectRows(Data, each [Status] <> null)          // each step uses the previous one
in
    Filtered                                                           // the step that is returned''','powerquery')}
<ul>
<li>M is <b>case-sensitive</b>: <code>Table.SelectRows</code> works, <code>table.selectrows</code> does not; <code>"Settled" &lt;&gt; "SETTLED"</code>.</li>
<li><code>each [Column]</code> is shorthand for a function of the current row: <code>each [Amt] &gt; 0</code> = <code>(row) =&gt; row[Amt] &gt; 0</code>. <code>_</code> means "the current value" (e.g. <code>each Text.Trim(_)</code>).</li>
<li>Step names with spaces are written <code>#"Removed Columns"</code>.</li>
<li><code>if … then … else</code> must always have an else. Logical operators are <code>and</code>, <code>or</code>, <code>not</code>; text joins with <code>&amp;</code>.</li>
</ul>
<h3>Query folding (the #1 senior-level topic)</h3>
<p><b>Folding</b> = Power Query translates your steps into the source's own language (SQL) so the database does the filtering/grouping and only the result travels to Power BI. Folding happens with databases (SQL Server, MySQL, Oracle, etc.), not with Excel/CSV files.</p>
<ul>
<li><b>Check it:</b> right-click a step → <i>View Native Query</i> (enabled = folding). In Power BI Desktop the step indicators in Applied Steps also show folded / not folded.</li>
<li><b>Steps that usually fold:</b> remove/select columns, filter rows, rename, change type, group by, merge with another table <i>from the same source</i>, sort, basic text/date transformations the source supports.</li>
<li><b>Steps that often break folding:</b> Add Index column, Table.Buffer, custom M functions the source can't translate, merging queries from different sources, some text transformations (e.g. Text.Proper on some sources), pivot/unpivot on some sources. After folding breaks, every later step runs in the Power Query engine.</li>
<li><b>Rule:</b> put filters and column removal <b>first</b>, and non-foldable steps <b>as late as possible</b>. Incremental refresh depends on folding of the RangeStart/RangeEnd filter.</li>
</ul>
<h3>Merge (join) kinds — all six</h3>
<table class="t"><tr><th>Join kind</th><th>Keeps</th><th>MIS use</th></tr>
<tr><td>Left Outer</td><td>All left + matching right</td><td>Add hospital name to every claim (lookup)</td></tr>
<tr><td>Right Outer</td><td>All right + matching left</td><td>Rare — swap tables instead</td></tr>
<tr><td>Full Outer</td><td>Everything from both</td><td>Reconciliation: system vs bank file</td></tr>
<tr><td>Inner</td><td>Only matches</td><td>Claims that have a valid policy</td></tr>
<tr><td>Left Anti</td><td>Left rows with NO match</td><td>Claims missing in the insurer's file</td></tr>
<tr><td>Right Anti</td><td>Right rows with NO match</td><td>Payments with no claim in system</td></tr></table>
<p>Fuzzy matching (similarity threshold, ignore case, transformation table) handles hospital names spelled differently — but always review fuzzy results before using them in a report.</p>
"""

PQ_LABS = [
dict(id="PQ1", title="Clean the messy daily dump (full M code)",
task="File: <b>PQ_Practice_Daily_Claims_Dump_Oct2026.xlsx</b>. Problems in it: 3 title rows, blank rows, a Grand Total row, extra spaces, STATUS in mixed case, dates in 4 formats (some real dates, some text dd-mm-yyyy / dd/mm/yyyy / dd-MMM-yyyy), amounts like ₹1,89,200 and 18,300.00, '-' for zero, processor as 'EMP011', and 3 duplicate rows. Target: 120 clean rows, 109 Settled + 11 Rejected, all dates in Oct 2026.",
steps=["Data → Get Data → From Excel → select sheet <i>Dump</i> → Transform Data.",
"Home → Remove Rows → Remove Top Rows → 3. Then Use First Row as Headers.",
"Filter <i>Claim No</i>: untick (null) and 'Grand Total'.",
"Select Hospital, Claim Type, Status → Transform → Format → Trim; then Status/Claim Type → Capitalize Each Word.",
"Fix dates with a custom column (UI cannot handle 4 formats in one column) — see code.",
"Amounts: Replace '₹' and ',' with nothing, then change type to Decimal; replace '-' / null with 0 for Settled Amt.",
"Add Column → Extract → Text after delimiter 'EMP' (or the Text.Select code) → change type to Whole Number.",
"Home → Remove Rows → Remove Duplicates (do it AFTER cleaning so 'SETTLED' and 'Settled' copies match).",
"Check: Column quality / profile (set 'Column profiling based on entire data set' at the bottom status bar)."],
m='''let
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
    Check''',
why="Interview points: (1) Remove duplicates only after standardising text — Table.Distinct is case-sensitive. (2) Changing type on a mixed date column with the default locale silently swaps day and month for some rows; use 'Change Type → Using Locale' (English (India)) or parse explicitly as above. (3) The last step makes the refresh FAIL loudly instead of loading wrong dates — a senior habit. (4) Number.From(…, \"en-US\") fixes the decimal separator so the query works on any PC's regional settings. (5) <code>??</code> is the null-coalescing operator in M."),

dict(id="PQ2", title="Combine all monthly files from a folder",
task="Folder: <b>PQ_Monthly_Files</b> (claims_2026-08/09/10.csv). Build one query that automatically picks up any new month file dropped into the folder. Expected: 542 rows, with a Source File column.",
steps=["Get Data → Folder → browse to the folder → <b>Combine &amp; Transform Data</b>.",
"Power Query creates helper queries: <i>Sample File</i>, <i>Parameter</i>, <i>Transform Sample File</i> (edit THIS to apply cleaning to every file) and the function <i>Transform File</i>.",
"Filter Extension = .csv and Name starts with 'claims_' so stray files (Excel temp files, ~$ files) are ignored.",
"Keep the <i>Source.Name</i> column — it tells you which file each row came from (audit trail).",
"Set data types once on the final table; test by copying a 4th file into the folder and refreshing."],
m='''let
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
    Typed''',
why="Typical follow-up: 'A new file has an extra column / a column renamed — what happens?' Answer: Table.ExpandTableColumn uses the column list you give, so extra columns are ignored and a renamed column comes as null — add a check step (e.g. row count of nulls) or standardise headers in the Transform Sample File. Also: store the folder path in a Parameter so moving the folder needs one change."),

dict(id="PQ3", title="Unpivot a 'wide' month-wise sheet",
task="File: <b>PQ_Practice_Wide_Monthly_Counts.xlsx</b> has one column per month (Apr-26, May-26 …). Power BI and pivot tables need it long: emp_id | Month | Claims.",
steps=["Load the sheet, Use First Row as Headers.",
"Select <i>emp_id</i> → Transform → Unpivot Columns → <b>Unpivot Other Columns</b>.",
"Rename Attribute → Month, Value → Claims.",
"Add a real date column from the month text so months sort correctly."],
m='''let
    Source    = Excel.Workbook(File.Contents("C:\\MIS\\PQ_Practice_Wide_Monthly_Counts.xlsx"), null, true),
    Sheet     = Source{[Item = "Sheet1", Kind = "Sheet"]}[Data],
    Promoted  = Table.PromoteHeaders(Sheet, [PromoteAllScalars = true]),
    Unpivoted = Table.UnpivotOtherColumns(Promoted, {"emp_id"}, "Month", "Claims"),
    MonthDate = Table.AddColumn(Unpivoted, "Month Start",
                    each Date.FromText("01-" & [Month], [Format = "dd-MMM-yy", Culture = "en-US"]), type date),
    Typed     = Table.TransformColumnTypes(MonthDate, {{"emp_id", Int64.Type}, {"Claims", Int64.Type}})
in
    Typed''',
why="'Unpivot OTHER columns' is dynamic: when next month's column (Dec-26) appears, it is unpivoted automatically. 'Unpivot selected columns' hard-codes the month names and breaks next month. Note: unpivot drops null cells — a processor with no claims in a month simply has no row."),

dict(id="PQ4", title="Reusable custom function: Financial Year",
task="Create a function that returns 'FY2026-27' for any date and use it in any query.",
steps=["Home → New Source → Blank Query → Advanced Editor → paste the function → name it fnFinYear.",
"In the claims query: Add Column → Invoke Custom Function → fnFinYear → pick received_date."],
m='''// fnFinYear
(d as date) as text =>
let
    y = if Date.Month(d) >= 4 then Date.Year(d) else Date.Year(d) - 1
in
    "FY" & Text.From(y) & "-" & Text.End(Text.From(y + 1), 2)

// Using it in another query:
// AddFY = Table.AddColumn(PrevStep, "Fin Year", each fnFinYear([received_date]), type text)''',
why="Functions keep one definition of the business rule. Same idea as a DAX user-defined function or a Python function — interviewers like candidates who centralise logic instead of copy-pasting it."),

dict(id="PQ5", title="Incremental refresh filter (Power BI)",
task="Claims table has 5 years of data; refresh is slow. Set up incremental refresh: keep 3 years, refresh only the last 10 days.",
steps=["Create two parameters exactly named <b>RangeStart</b> and <b>RangeEnd</b>, type <b>Date/Time</b>, with any current values.",
"Filter the date column with them (one side inclusive, the other exclusive — see code).",
"Confirm the filter step folds (View Native Query).",
"In Power BI Desktop: table → Incremental refresh → Archive 3 Years, Incrementally refresh 10 Days; optionally 'Detect data changes' on a last-modified column.",
"Publish; the first refresh in the service creates the partitions."],
m='''// received_date is a DATE column, so convert the DateTime parameters
Filtered = Table.SelectRows(Claims, each [received_date] >= Date.From(RangeStart)
                                     and [received_date] <  Date.From(RangeEnd))''',
why="Exactly one boundary must be '=' or rows at the boundary are counted twice / missed. If the filter does not fold, Power BI has to download everything for each partition — incremental refresh then gives no benefit. Incremental refresh is available with Pro as well as Premium/Fabric capacity."),
]

PQ_QA = [
qa("Basic","What is the difference between Power Query and Power Pivot / DAX?",
"Power Query (M) = Extract-Transform-Load: connect, clean, shape, combine data before it is loaded. Power Pivot / the data model (DAX) = relationships, measures and calculations on the loaded data. Rule of thumb: row-level cleaning and new columns that don't depend on filters → Power Query; aggregations that change with slicers → DAX measures."),
qa("Basic","Merge vs Append?",
"Merge = join side-by-side on a key (adds columns, like VLOOKUP/SQL JOIN). Append = stack tables one under another (adds rows, like SQL UNION ALL) — e.g. combining monthly files with the same columns."),
qa("Basic","Reference vs Duplicate a query?",
"Duplicate copies all steps into an independent query. Reference creates a new query whose source is the output of the original — change the original and the referenced query follows. Use Reference for staging: one 'base' query cleans data, several queries reference it for different outputs. Turn off 'Enable load' on staging queries so they are not loaded twice."),
qa("Basic","Remove Duplicates — what does it compare?",
"It compares the selected columns (or all columns if you select the table) and keeps the first occurrence. It is case-sensitive and does not trim spaces, so clean text first. To control which record is kept (e.g. latest), sort first and wrap in Table.Buffer, or better: Group By the key and take Max of date, then merge back."),
qa("Intermediate","Your date column shows errors or wrong months after refresh on a colleague's PC. Why?",
"Type conversion uses the PC's locale by default. '05/10/2026' is 5-Oct in India (en-IN) but 10-May in en-US. Fix: Change Type → Using Locale → Date, English (India), or Date.FromText with [Format, Culture]. Also set File → Options → Regional Settings consistently. Same problem for decimal separators in numbers."),
qa("Intermediate","How do you handle errors in Power Query?",
"Find them: Keep Errors (a separate audit query) or Column quality. Fix the cause (wrong type, bad text). In code: <code>try expression otherwise default</code>; <code>try</code> alone returns a record with HasError/Error fields so you can log the message. Don't blindly 'Remove Errors' in a financial report — you silently lose rows; count and report them instead."),
qa("Intermediate","What are parameters used for?",
"To avoid hard-coded values: file/folder paths, server and database names (switch DEV/PROD), report date, RangeStart/RangeEnd for incremental refresh, and inputs to functions. In Power BI they can be changed in the service (semantic model settings) without editing the file."),
qa("Intermediate","What is the Formula.Firewall error and privacy levels?",
"Power Query blocks combining data from sources with different privacy levels (Private, Organizational, Public) in a way that could leak data from one to another — e.g. passing a value from an Excel file into a SQL query. Fixes: set correct privacy levels for each source, restructure so each source is loaded in its own query before combining, or (only for trusted personal files) ignore privacy levels in Options. Know that it exists and why."),
qa("Intermediate","Group By: basic vs advanced, and 'All Rows'?",
"Basic = one grouping column, one aggregation. Advanced = several grouping columns and several aggregations (Sum, Count rows, Count distinct, Max, Min, Median). 'All Rows' keeps the grouped rows as a nested table — useful to pick the latest record per group (add an index inside each group / use Table.Max)."),
qa("Intermediate","Fill Down — real use?",
"Reports exported from systems often show the group label only on the first row (Insurer name once, then blanks). Fill Down copies the value to the rows below so every row is complete. Fill Up exists too. It only fills null, not empty text — replace \"\" with null first."),
qa("Advanced","How do you improve a slow Power Query refresh?",
"1) Keep folding: filter and remove columns first, push work to the database, avoid non-foldable steps early. 2) Load only needed columns and rows (also helps the model size). 3) Turn off load for staging queries; avoid many queries reading the same file repeatedly (reference one staging query). 4) Avoid row-by-row custom functions calling web/DB sources. 5) Table.Buffer only when a small lookup table is re-used many times (it stops folding). 6) For big folders, filter files early. 7) Use incremental refresh, or move heavy transforms into SQL views / dataflows. 8) Disable 'Allow data preview to download in background' and auto date/time in Desktop for large models."),
qa("Advanced","Where should transformations happen — SQL, Power Query or DAX?",
"As far upstream as possible, as far downstream as necessary (Roche's Maxim). Heavy joins/aggregations → database (views). Cleaning and shaping files → Power Query. Calculations that must react to user filters → DAX measures. Calculated columns in DAX only when they need model relationships; otherwise make them in Power Query — they compress better and keep the model clean."),
qa("Advanced","Dataflows (Gen2) — when would you use them?",
"When several reports need the same cleaned tables (e.g. master hospital list, date table, claims staging). The Power Query logic runs once in the service and the result is stored and reused, giving one version of the truth and less load on source systems. In Microsoft Fabric, Dataflow Gen2 can write to a Lakehouse/Warehouse."),
]
