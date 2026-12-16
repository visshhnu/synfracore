from h import qa, code, note

PY_INTRO = f"""
<p>In MIS interviews Python is tested as an <b>automation and analysis tool</b>, not as software engineering. Expect: pandas (read, clean, merge, group, pivot, dates), writing Excel output, automating a daily report, connecting to SQL, and explaining when Python is better than Excel/SQL. Since <b>pandas 3.0 (January 2026)</b>, Copy-on-Write is always on and text columns use a dedicated <code>str</code> dtype — mention this to show your knowledge is current.</p>
<h3>SQL → pandas translation table</h3>
<table class="t"><tr><th>SQL</th><th>pandas</th></tr>
<tr><td>SELECT a, b</td><td>df[["a","b"]]</td></tr>
<tr><td>WHERE x &gt; 5 AND y = 'A'</td><td>df[(df.x &gt; 5) &amp; (df.y == "A")] or df.query("x &gt; 5 and y == 'A'")</td></tr>
<tr><td>WHERE y IN ('A','B')</td><td>df[df.y.isin(["A","B"])]</td></tr>
<tr><td>IS NULL</td><td>df[df.col.isna()]</td></tr>
<tr><td>GROUP BY + COUNT/SUM</td><td>df.groupby("k").agg(n=("id","count"), amt=("amt","sum"))</td></tr>
<tr><td>HAVING COUNT(*) &gt; 10</td><td>g[g.n &gt; 10] (filter after agg)</td></tr>
<tr><td>JOIN … ON</td><td>a.merge(b, on="key", how="left", validate="many_to_one")</td></tr>
<tr><td>UNION ALL</td><td>pd.concat([a, b], ignore_index=True)</td></tr>
<tr><td>CASE WHEN</td><td>np.where / np.select / pd.cut</td></tr>
<tr><td>ORDER BY x DESC LIMIT 5</td><td>df.nlargest(5, "x") or df.sort_values("x", ascending=False).head(5)</td></tr>
<tr><td>ROW_NUMBER() OVER (PARTITION BY k ORDER BY d)</td><td>df.sort_values("d").groupby("k").cumcount() + 1</td></tr>
<tr><td>DENSE_RANK</td><td>groupby("k")["v"].rank(method="dense", ascending=False)</td></tr>
<tr><td>LAG / LEAD</td><td>groupby("k")["v"].shift(1) / shift(-1)</td></tr>
<tr><td>SUM() OVER (ORDER BY …)</td><td>cumsum()</td></tr>
<tr><td>AVG over 3 rows</td><td>rolling(3).mean()</td></tr>
<tr><td>SUM() OVER (PARTITION BY k)</td><td>groupby("k")["v"].transform("sum")</td></tr>
<tr><td>Pivot (conditional aggregation)</td><td>pivot_table(index, columns, values, aggfunc, margins=True)</td></tr>
<tr><td>DISTINCT</td><td>drop_duplicates()</td></tr></table>
"""

PY_QA = [
qa("Basic","List vs tuple vs dictionary vs set?",
"List [ ]: ordered, changeable, allows duplicates. Tuple ( ): ordered, cannot be changed (immutable) — safe for fixed values, can be a dictionary key. Dictionary {k: v}: key-value lookup, keys unique (e.g. SLA = {'Cashless': 10, 'Reimbursement': 21}). Set { }: unique values, fast membership checks, set operations (union/intersection/difference — e.g. claim IDs in file A not in file B)."),
qa("Basic","loc vs iloc?",
"loc selects by labels/conditions: <code>df.loc[df.amt &gt; 0, 'status']</code>. iloc selects by integer position: <code>df.iloc[0:5, 2]</code>. Use loc for assignment: <code>df.loc[mask, 'col'] = value</code>."),
qa("Basic","How do you handle missing values?",
"First understand why they are missing (open claim has no closed date — that's information, not an error). Detect: isna().sum(). Options: fillna (0 for amounts, 'Unknown' for categories, ffill for carried-forward labels), dropna (only when the row is useless), or keep NaN and let aggregation ignore it (mean skips NaN). Never fill a date with a fake value that will distort TAT."),
qa("Basic","merge vs join vs concat?",
"merge: SQL-style join on columns (how='left/inner/outer', validate=…, indicator=True). join: same but on the index by default. concat: stack DataFrames vertically (rows, like UNION ALL) or horizontally by index."),
qa("Intermediate","groupby agg vs transform vs apply?",
"agg returns one row per group (summary table). transform returns a result the same length as the original, aligned to each row — e.g. % of group total: <code>df.amt / df.groupby('insurer').amt.transform('sum')</code>. apply runs any Python function per group — flexible but slowest; use it only when agg/transform can't do it."),
qa("Intermediate","Why avoid loops and apply on DataFrames? What is vectorisation?",
"Vectorised operations work on whole columns at once in optimised C code (df.a * df.b, np.where, .str and .dt methods). A Python loop or row-wise apply runs Python code per row — often 10–100× slower. For 5 lakh rows the difference is seconds vs minutes. Use iterrows only for small things like sending one email per row."),
qa("Intermediate","pivot vs pivot_table vs melt vs crosstab?",
"pivot: reshape only, fails on duplicate index/column pairs. pivot_table: reshape + aggregate (sum/count/mean), handles duplicates, margins for totals. melt: wide → long (the 'unpivot'). crosstab: quick frequency table of two columns."),
qa("Intermediate","How do you read a large CSV (e.g. 2 GB) that doesn't fit in memory?",
"Read only needed columns (usecols), set compact dtypes (category for low-cardinality text, int32/float32), parse dates only where needed, process in chunks (chunksize=200_000) and aggregate each chunk, or push the work to SQL. Engines: pyarrow (engine='pyarrow') speeds reading. Parquet files are much smaller and faster than CSV for repeated use. Polars or DuckDB are good options for very large data."),
qa("Intermediate","What is the 'category' dtype and why use it?",
"Stores each unique text value once and uses integer codes per row — big memory saving and faster groupby for columns like status, claim_type, city. Not useful for unique values (claim_id)."),
qa("Intermediate","How do you schedule a Python report to run daily and email it?",
"Make the script parameter-driven and logging-enabled (practice P12). Schedule with Windows Task Scheduler (Action: python.exe with the script path; 'Start in' = script folder; run whether user is logged on or not) or cron on Linux. Email: Outlook via win32com (pywin32) on a desktop with Outlook, or smtplib + email.message with the company SMTP server. Add failure alerts (try/except that emails the error) and keep output files in dated folders."),
qa("Intermediate","openpyxl vs xlsxwriter?",
"xlsxwriter: writes new .xlsx files with rich formatting, charts and conditional formats — fast, but cannot read or edit an existing file. openpyxl: reads and edits existing workbooks (e.g. fill a fixed MIS template while keeping its formatting/formulas). Typical MIS pattern: calculate with pandas, then openpyxl to write values into the client's template cells."),
qa("Advanced","What changed in pandas 3.0 that affects existing scripts?",
"Copy-on-Write is the only mode: any subset behaves as a copy, so chained assignment like <code>df[df.a &gt; 0]['b'] = 1</code> never changes df (use .loc in one step); SettingWithCopyWarning is gone. Strings are inferred as the new <code>str</code> dtype instead of object, so code checking <code>dtype == object</code> must change. Many long-deprecated functions were removed. Recommended upgrade path: move to pandas 2.3 first, fix all warnings, then upgrade."),
qa("Advanced","How do you make a Python MIS script production-safe?",
"Config file (paths, SQL server, recipients) instead of hard-coding; credentials from environment variables / secrets store; input validation (expected columns, row counts, duplicate keys, date range) that stops the run; logging to a file; try/except with an alert; idempotent runs (re-running the same date gives the same file); dated outputs; virtual environment + requirements.txt with pinned versions; code in Git; a small test with known numbers (like reconciling against the SQL results in this guide)."),
qa("Advanced","When would you choose Python over Excel, SQL or Power BI?",
"Excel: quick ad-hoc analysis, small data, user-maintained templates. SQL: data lives in a database, joins/aggregations at volume, repeatable views. Power BI: interactive dashboards with security and scheduled refresh for many users. Python: automating multi-step workflows across files/systems (download → clean → reconcile → format Excel → email), complex cleaning, statistics/forecasting, and anything that today needs repeated manual steps. A good answer shows you pick the simplest tool that is repeatable and auditable."),
qa("Advanced","Python in Excel — have you used it?",
"Microsoft 365 Excel supports <code>=PY()</code> cells that run Python (pandas, matplotlib, etc.) in Microsoft's cloud and return results to the grid. Useful for advanced analysis inside a workbook that colleagues already use. Limitations: runs in the cloud (not local files/network), needs a supported Microsoft 365 licence, and complex automation still belongs in a scheduled script."),
]

SENIOR_INTRO = """
<p>At a senior / manager level the panel checks <b>judgement</b>: definitions, accuracy, automation, controls, communication and people. Answer with a structure: <b>Situation → What I did → Tools → Result (number)</b>. Use your real work and real numbers.</p>
<h3>Insurance / TPA MIS KPIs — know the exact definition</h3>
<table class="t"><tr><th>KPI</th><th>Definition (state the formula)</th></tr>
<tr><td>TAT</td><td>Closed date − received date (state start/stop points: intimation? last document received?). Report average AND % within SLA; median for skewed data.</td></tr>
<tr><td>SLA compliance %</td><td>Claims closed within SLA ÷ claims closed. Regulatory context: IRDAI's Master Circular on Health Insurance (29 May 2024) requires insurers to decide cashless authorisation within 1 hour and final discharge authorisation within 3 hours of the hospital's request.</td></tr>
<tr><td>Settlement ratio</td><td>Claims settled ÷ claims closed (settled + rejected) in the period — define whether by count or amount.</td></tr>
<tr><td>Repudiation (rejection) ratio</td><td>Claims rejected ÷ claims closed; analyse by reason.</td></tr>
<tr><td>ICR (Incurred Claim Ratio)</td><td>Incurred claims ÷ earned premium. Incurred = paid + outstanding (+ IBNR from actuarial). &gt;100% means the policy pays out more than it earns — PSU group health books often run high.</td></tr>
<tr><td>Outstanding / pending ageing</td><td>Open claims as on date, bucketed by days since receipt (0–7, 8–15, 16–30, 31+).</td></tr>
<tr><td>Average claim size</td><td>Settled amount ÷ settled claims (by diagnosis, hospital, policy).</td></tr>
<tr><td>Cashless share</td><td>Cashless claims ÷ total claims.</td></tr>
<tr><td>Productivity</td><td>Claims closed per processor per working day; quality = first-time-right %, re-open %, query ratio.</td></tr>
<tr><td>Disallowance %</td><td>(Claimed − approved) ÷ claimed — shows deductions.</td></tr></table>
<h3>"Tell me about yourself" — a 60-second version to adapt</h3>
<div class="note tip">"I'm a Senior MIS Executive with 5+ years in health-insurance and operations reporting. In my current role I own the daily MIS: I create and maintain the MIS templates the team uses every day, and I prepare client reports on daily, monthly, quarterly, half-yearly and financial-year cycles. I track TAT, SLA, ICR and productivity, and I automated our recurring reports with Excel Macros and VBA, so reports that took hours now run in one click. I use SQL to pull and validate data and reconcile every output before it goes out. Earlier I built performance dashboards and management decks and cut report preparation time with reusable templates. I'm now strengthening Power BI and Python to move reporting from Excel files to automated, refreshable dashboards."</div>
"""

SENIOR_QA = [
qa("Scenario","A PSU insurer says your monthly report shows 1,240 settled claims but their system shows 1,198. What do you do?",
"Stay calm and treat it as a reconciliation, not an argument. 1) Get their claim-level file for the same month. 2) Align definitions: settled by settlement date or by payment date? Received month (cohort) or closed month? Including partially settled / re-opened claims? Cut-off time and date (data extracted at 8 AM vs midnight)? 3) Do a key-level full outer join (claim number): in ours only / in theirs only / amount differs. 4) Explain each bucket with reasons (timing, definition, duplicate, data-entry error). 5) Fix genuine errors, re-issue with a version note, and add the agreed definition to the report footer and data dictionary so it doesn't repeat."),
qa("Scenario","You must design a new PSU MIS pack (daily, monthly, quarterly, half-yearly, FY). How do you approach it?",
"Requirements first: who reads it, which decisions it supports, exact KPI definitions, formats the insurer mandates, deadlines. Data: identify sources, grain, refresh timing; build one clean data layer (SQL views / Power Query staging) used by every frequency — so the quarterly and FY figures are simply roll-ups of the same daily data and always tie. Build: one template per output with locked formulas and an input sheet, or a Power BI model with FY-aware date table + paginated report for fixed formats. Controls: control totals, reconciliation to finance/payments, maker-checker sign-off, version log. Delivery: scheduled refresh/automation, distribution list, archive. Then review with the user after the first cycle."),
qa("Scenario","A daily report takes 3 hours of manual work. How would you automate it?",
"Map the current steps and time per step. Classify: data extraction (→ SQL view / scheduled export), cleaning (→ Power Query or Python), calculations (→ SQL/DAX/pandas), formatting (→ template + Power Query refresh or openpyxl), distribution (→ Power BI subscription/app, Outlook automation). Build in phases, run old and new in parallel for 1–2 weeks and reconcile, document, then switch. Quantify the result: e.g. '3 hours to 10 minutes, zero copy-paste errors'."),
qa("Scenario","You discover an error in a report already sent to senior management/PSU client. What do you do?",
"Own it quickly. Quantify the impact (which numbers, how much), correct the data, send a corrected version clearly marked 'Revised' with a short note of what changed and why, inform your manager first if the impact is significant. Then fix the root cause (validation check, reconciliation step, peer review) so it cannot happen again. Hiding or silently replacing a report destroys trust."),
qa("Scenario","How do you ensure data quality in MIS?",
"Define checks on six dimensions: completeness (no missing mandatory fields, row counts vs source), accuracy (ties to finance/payment totals), consistency (same claim, same status across systems), timeliness (data as of the agreed cut-off), uniqueness (no duplicate claim IDs/payments), validity (dates in range, amounts ≥ 0, valid status codes). Automate them as a 'data quality' tab or query that runs before the report and stops/flags on failure. Track issues and their sources."),
qa("Scenario","Health claims data contains personal and medical information. How do you protect it in MIS?",
"Need-to-know access (role-based access, RLS in Power BI so each insurer/branch sees only its data); mask or pseudonymise member IDs and names in management reports (counts and amounts rarely need names); no PII/medical details in email bodies; password-protected/encrypted files and approved sharing channels; sensitivity labels; retention and deletion rules. Mention India's Digital Personal Data Protection Act 2023 — its Rules were notified in November 2025 and obligations phase in over about 18 months (to May 2027), so data minimisation, purpose limitation and breach reporting are becoming mandatory."),
qa("Scenario","Your manager asks for an urgent ad-hoc report while the daily PSU report is due in an hour. What do you do?",
"Clarify the urgency and exact need of the ad-hoc request (often a smaller cut is enough), communicate the conflict to the manager with a proposed sequence ('PSU report by 11, your analysis by 12:30 — or should I swap?'), and deliver both with the agreed priority. Long term: automate recurring reports so they don't block ad-hoc work, and keep a request log."),
qa("Scenario","How would you explain a dashboard to a non-technical PSU officer?",
"Start with the 3 numbers they care about (e.g. claims settled this month, % within SLA, outstanding above 30 days), then show how to drill down (insurer → hospital → claim list), keep one definition per tile in plain words, avoid jargon, and give a one-page guide. Ask what decision they take from it and adapt."),
qa("Scenario","How do you manage and develop an MIS team?",
"Clear ownership per report with a backup person (no single point of failure), SOP documents for every report, a shared calendar of deadlines, maker-checker review, a common template standard, weekly review of errors and delays, and upskilling plan (SQL → Power BI → Python). Measure: on-time %, error count, hours saved by automation."),
qa("Scenario","How do you decide between Excel, SQL, Power BI and Python for a requirement?",
"Volume, frequency, audience and format. One-off small analysis → Excel. Data in a database, repeatable logic → SQL view/procedure. Many users, interactive, secure, scheduled → Power BI (paginated report for fixed print formats). Multi-step automation across files/systems or advanced analysis → Python. Often a combination: SQL view → Power BI model → paginated PSU statement, with a Python job for file-based sources."),
qa("Scenario","What MIS templates have you built and how do you govern them?",
"(Use your real examples.) Governance: one master template per report stored centrally (SharePoint/shared drive with version history), locked formula cells and a separate input sheet, data validation lists for codes, named ranges/tables instead of fixed ranges, a 'Control' sheet with row counts and totals that must match the source, change log with version and date, and Power Query connections instead of copy-paste so the template refreshes. Templates reviewed quarterly with users."),
qa("Scenario","Where do you see your MIS function in two years?",
"From manual Excel to an automated, governed reporting layer: a central SQL/Fabric data layer, certified Power BI semantic models with RLS, scheduled PSU packs (paginated reports), Python jobs for file-based sources and reconciliation, documented KPI definitions, and the team spending time on analysis (why TAT increased, which hospitals drive cost) rather than preparing numbers."),
]

STUDY_PLAN = [
("Week 1 — SQL", ["Load the database (MySQL Workbench or SQL Server/SSMS) using mis_practice_load.sql.", "Do practice S01–S13 yourself before opening the solutions; compare with the expected output.", "Revise SQL Q&A Basic + Intermediate; write the MySQL vs SQL Server table from memory.", "Day 7: re-do S08, S11, S12 without looking."]),
("Week 2 — Advanced SQL + Power Query", ["S14–S26: window functions, duplicates, reconciliation, procedures, indexes.", "Power Query labs PQ1–PQ5 in Excel AND Power BI Desktop (same engine).", "Explain query folding aloud in 2 minutes.", "Day 14: full SQL + PQ Q&A revision."]),
("Week 3 — Power BI", ["Build the lab model (star schema + Date table with FY).", "Add every measure from the guide; check numbers against SQL S07, S08, S12 and S25.", "Build 2 pages: PSU monthly summary (matrix by FY quarter) and Operations (TAT, SLA, ageing, processor rank) + RLS by insurer.", "Publish to the free Power BI service if available; practise explaining it."]),
("Week 4 — Python + interview", ["Run P01–P14 in Jupyter/VS Code with the dataset; change parameters and re-run.", "Turn P12 into your own daily script and schedule it once.", "Senior round: prepare STAR answers for every scenario using real examples from your own work.", "Take the mock test twice; revise every wrong answer's explanation."]),
]

QUIZ = [
# (topic, question, [options], correct_index, explanation)
("SQL","Which clause runs FIRST in SQL's logical order?",["SELECT","WHERE","FROM","GROUP BY"],2,"FROM/JOIN runs first, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY."),
("SQL","Scores 90, 90, 80 with DENSE_RANK() (desc) give:",["1,2,3","1,1,3","1,1,2","1,2,2"],2,"DENSE_RANK gives ties the same rank and leaves no gap."),
("SQL","Why can LEFT JOIN … WHERE right_table.date >= '2026-11-01' return fewer rows than expected?",["LEFT JOIN ignores WHERE","The WHERE removes unmatched rows (NULL dates), turning it into an inner join","Dates can't be compared","It returns duplicates"],1,"Put filters on the right table into the ON clause to keep unmatched left rows."),
("SQL","<code>NOT IN (SELECT x FROM t)</code> returns no rows. Most likely reason?",["t is too big","x has a NULL value","NOT IN needs DISTINCT","Index missing"],1,"Any NULL in the NOT IN list makes the condition UNKNOWN for every row. Use NOT EXISTS."),
("SQL","Which filter can use an index on received_date?",["WHERE YEAR(received_date)=2026","WHERE CONVERT(varchar,received_date,103) LIKE '%2026'","WHERE received_date >= '2026-01-01' AND received_date < '2027-01-01'","WHERE received_date + 0 > 20260101"],2,"Half-open range on the raw column is SARGable (verified in S26: 'range' access)."),
("SQL","In SQL Server, days between received and closed is:",["DATEDIFF(closed, received)","DATEDIFF(day, received, closed)","DATEDIFF(day, closed, received)","DAYS(closed - received)"],1,"T-SQL: unit first, then start, then end. MySQL: DATEDIFF(end, start)."),
("SQL","Premium total comes out 100× too large after joining policies to claims. Cause?",["Wrong data type","Fan-out: premium repeated per claim row","Missing index","ROLLUP"],1,"Aggregate claims to policy level first, then join (S11 vs S11b)."),
("SQL","UNION ALL vs UNION:",["UNION ALL removes duplicates","UNION keeps duplicates","UNION ALL keeps duplicates and is faster","They are identical"],2,"UNION de-duplicates (extra sort/hash). UNION ALL just stacks."),
("SQL","Best way to keep one copy of duplicate payment rows?",["DISTINCT in the report","ROW_NUMBER() OVER (PARTITION BY key cols ORDER BY id) and delete rn > 1","GROUP BY all columns then TRUNCATE","Delete all and re-insert manually"],1,"ROW_NUMBER lets you choose which copy survives (S17)."),
("SQL","In MySQL, <code>ISNULL(col)</code> returns:",["col or 0","1 if col is NULL, else 0","Error","An empty string"],1,"Unlike SQL Server, MySQL ISNULL is a test. Use COALESCE/IFNULL to replace."),
("SQL","Open claims 'as on' 31-Oct that must not change when re-run later should use:",["claim_status IN ('Pending')","received_date <= D AND (closed_date IS NULL OR closed_date > D)","closed_date IS NULL","MAX(received_date)"],1,"Point-in-time logic from dates, not today's status (S25)."),
("SQL","Indian FY quarter from month m (Q1 = Apr–Jun):",["CEILING(m/3)","((m + 8) % 12) / 3 + 1 (integer division)","(m - 4) / 3","m % 4"],1,"Shift months so April = 0, then divide by 3."),
("Power Query","Query folding means:",["Collapsing applied steps","Translating steps into the source's native query so the source does the work","Grouping queries into folders","Compressing data"],1,"Check with right-click → View Native Query."),
("Power Query","Which step commonly BREAKS folding?",["Remove columns","Filter rows","Add Index Column","Rename columns"],2,"Index columns, Table.Buffer and cross-source merges often stop folding."),
("Power Query","Which merge returns claims that have NO match in the insurer file?",["Inner","Left Outer","Left Anti","Full Outer"],2,"Left Anti = left rows with no match."),
("Power Query","New month columns appear every month. Which unpivot keeps working?",["Unpivot Selected Columns","Unpivot Other Columns","Transpose","Pivot Column"],1,"'Other columns' picks up any new column automatically."),
("Power Query","Dates like 05/10/2026 load as 10-May on a colleague's PC. Fix?",["Change Type → Using Locale (English India) or Date.FromText with Culture","Remove errors","Sort the column","Use Text.Proper"],0,"Default conversion uses the PC locale."),
("Power Query","Remove Duplicates did not remove 'SETTLED' vs 'Settled' rows because:",["It ignores text","It is case-sensitive — standardise text first","It only checks the first column","Bug"],1,"Clean (trim/case) before de-duplicating."),
("Power Query","Incremental refresh parameters must be named and typed:",["StartDate/EndDate, Date","RangeStart/RangeEnd, Date/Time","From/To, Text","Any names, any type"],1,"Exact names RangeStart and RangeEnd, type Date/Time."),
("Power Query","Error handling expression in M:",["IFERROR(x,0)","try x otherwise 0","x ?? error","CATCH x"],1,"try … otherwise …"),
("Power BI","A measure vs a calculated column:",["Both are stored","Measure is computed at query time in filter context; column is stored at refresh","Column reacts to slicers","Measure can be used as a slicer"],1,"Columns are row-level and stored; measures react to filters."),
("Power BI","Default and recommended cross-filter direction:",["Both","Single (dimension → fact)","None","Many-to-many"],1,"Bi-directional can create ambiguity and slow models."),
("Power BI","To count claims by closed_date using an inactive relationship:",["USERELATIONSHIP","CROSSJOIN","TREATAS only","RELATED"],0,"CALCULATE([Total Claims], USERELATIONSHIP(Claims[closed_date], 'Date'[Date]))."),
("Power BI","Ratio measure that avoids divide-by-zero errors:",["/","DIVIDE()","IFERROR(a/b)","QUOTIENT"],1,"DIVIDE returns BLANK (or an alternate) when the denominator is 0."),
("Power BI","FYTD for a year ending 31 March:",["TOTALYTD([M], 'Date'[Date])","TOTALYTD([M], 'Date'[Date], \"3/31\")","SAMEPERIODLASTYEAR","DATEADD(-12, MONTH)"],1,"Third argument is the year-end date."),
("Power BI","Which users does RLS NOT restrict?",["Viewers","App users","Workspace Admin/Member/Contributor","Users in a role"],2,"RLS applies to Viewer role / app consumers only."),
("Power BI","Context transition happens when:",["A slicer changes","CALCULATE/a measure is evaluated inside a row context","You use SUM","You refresh"],1,"The current row becomes a filter."),
("Power BI","Scheduled refresh limit on a Pro (shared) workspace:",["1 per day","8 per day","48 per day","Unlimited"],1,"8/day on Pro; 48/day on PPU/Premium/Fabric capacity."),
("Power BI","Pixel-perfect multi-page PSU statement for printing:",["Power BI dashboard","Paginated report (Report Builder)","Q&A visual","Bookmark"],1,"Paginated reports are designed for fixed print layouts."),
("Power BI","ALLSELECTED differs from ALL because it:",["Removes all filters","Keeps filters from outside the visual (slicers) and removes the visual's own","Only works on dates","Adds filters"],1,"'% of what the user selected'."),
("Power BI","Tool to see which columns use the most memory:",["Performance Analyzer","VertiPaq Analyzer (DAX Studio)","Q&A","Quick measures"],1,"VertiPaq Analyzer shows column sizes and cardinality."),
("Python","After filtering, <code>df[df.a > 0]['b'] = 1</code> in pandas 3:",["Updates df","Does not update df (chained assignment on a copy)","Raises SyntaxError","Deletes column b"],1,"Copy-on-Write: use df.loc[df.a > 0, 'b'] = 1 (P14)."),
("Python","Default dtype of text columns in pandas 3.0:",["object","str","category","string[pyarrow] only"],1,"pandas 3 infers the new str dtype."),
("Python","Function equal to SQL LAG():",["shift(1)","diff()","lag()","rolling(1)"],0,"shift(1) moves values down one row; pct_change for growth."),
("Python","Make pandas raise an error if a lookup table has duplicate keys during merge:",["how='inner'","validate='many_to_one'","indicator=True","sort=True"],1,"validate protects against silent fan-out."),
("Python","Reconciliation flags left_only/right_only/both with:",["merge(..., indicator=True)","concat(keys=…)","compare()","isin()"],0,"indicator=True adds the _merge column (P09)."),
("Python","Fastest way to build a column with 3 conditions:",["for loop","apply with lambda","np.select","iterrows"],2,"Vectorised; loops/apply are much slower."),
("Python","Combine 12 monthly CSVs correctly:",["Append inside a loop with DataFrame.append","Build a list and pd.concat once","Merge each file","Read only the first file"],1,"DataFrame.append was removed in pandas 2.0; concat once."),
("Python","Writing values into an EXISTING formatted Excel template:",["xlsxwriter","openpyxl","csv module","to_html"],1,"xlsxwriter cannot edit existing files."),
("Python","pd.to_datetime(..., format='mixed', dayfirst=True) on '2026-10-01' gave:",["1-Oct-2026","10-Jan-2026 (silently wrong)","Error","NaT"],1,"Found while testing this guide (P02). Parse each known format explicitly."),
]
