from h import qa, code, note

PBI_INTRO = f"""
<p>For a senior MIS role, Power BI questions go beyond "make a chart". Expect: <b>data modelling</b> (star schema, relationships), <b>DAX</b> (filter context, CALCULATE, time intelligence on an April–March year), <b>performance</b>, <b>security</b> (RLS) and <b>Service administration</b> (workspaces, apps, gateway, refresh). The PL-300 exam weights four areas: prepare data, model data, visualize &amp; analyze (25–30% each), and manage &amp; secure (15–20%) — use the same structure to organise your answers.</p>

<h3>Lab model for the practice dataset (build this)</h3>
<table class="t"><tr><th>Table</th><th>Type</th><th>Relationship</th></tr>
<tr><td>Claims</td><td>Fact (one row per claim)</td><td>—</td></tr>
<tr><td>Date (DAX table below)</td><td>Dimension</td><td>Date[Date] 1 → * Claims[received_date] (<b>active</b>); Date[Date] 1 → * Claims[closed_date] (<b>inactive</b>, used with USERELATIONSHIP)</td></tr>
<tr><td>Hospitals</td><td>Dimension</td><td>hospital_id 1 → * Claims</td></tr>
<tr><td>Employees</td><td>Dimension</td><td>emp_id 1 → * Claims[processed_by]</td></tr>
<tr><td>Policies</td><td>Dimension for claims, fact for premium</td><td>policy_id 1 → * Claims</td></tr>
<tr><td>Insurers</td><td>Dimension</td><td>insurer_id 1 → * Policies (filters flow Insurers → Policies → Claims)</td></tr>
<tr><td>claim_payments</td><td>Fact</td><td>Claims[claim_id] 1 → * payments (single direction)</td></tr></table>
<p>All relationships single-direction (dimension filters fact). Hide the foreign-key columns in fact tables so users slice only by dimensions. Turn off <i>Auto date/time</i> (Options → Data Load) — it creates a hidden date table for every date column and bloats the model.</p>

<h3>Date table with Indian financial year</h3>
{code('''Date =
GENERATE (
    CALENDAR ( DATE ( 2024, 4, 1 ), DATE ( 2027, 3, 31 ) ),
    VAR d  = [Date]
    VAR fy = IF ( MONTH ( d ) >= 4, YEAR ( d ), YEAR ( d ) - 1 )
    VAR fm = MOD ( MONTH ( d ) + 8, 12 ) + 1          -- Apr = 1 ... Mar = 12
    RETURN
        ROW (
            "Month Start", DATE ( YEAR ( d ), MONTH ( d ), 1 ),
            "Month",       FORMAT ( d, "MMM-yy" ),
            "Fin Year",    "FY" & fy & "-" & RIGHT ( fy + 1, 2 ),
            "FY Month No", fm,
            "FY Quarter",  "Q" & ROUNDUP ( fm / 3, 0 ),
            "FY Half",     IF ( fm <= 6, "H1", "H2" )
        )
)''','dax')}
<p>Then: <b>Mark as date table</b> (Table tools → Mark as date table → Date); sort <i>Month</i> by <i>Month Start</i> (Sort by column) so Apr-26 comes before May-26 instead of alphabetical order. The date table must have one row per day with no gaps, covering all years in the facts.</p>

<h3>Core measures (copy into the model)</h3>
{code('''-- Base measures
Total Claims     = COUNTROWS ( Claims )
Claimed Amt      = SUM ( Claims[claimed_amount] )
Settled Amt      = SUM ( Claims[settled_amount] )
Settled Claims   = CALCULATE ( [Total Claims], Claims[claim_status] = "Settled" )
Rejected Claims  = CALCULATE ( [Total Claims], Claims[claim_status] = "Rejected" )
Open Claims      = CALCULATE ( [Total Claims], Claims[claim_status] IN { "Pending", "Query Raised" } )

-- Ratios: always DIVIDE (returns BLANK instead of an error when the denominator is 0)
Settlement Ratio % = DIVIDE ( [Settled Claims], [Settled Claims] + [Rejected Claims] )
Rejection Ratio %  = DIVIDE ( [Rejected Claims], [Settled Claims] + [Rejected Claims] )
Avg Claim Size     = DIVIDE ( [Settled Amt], [Settled Claims] )

-- Closed by CLOSED date (inactive relationship)
Closed Claims (by close date) =
CALCULATE ( [Total Claims], USERELATIONSHIP ( Claims[closed_date], 'Date'[Date] ) )''','dax')}

<h3>TAT and SLA</h3>
{code('''-- Calculated columns (better: create these in Power Query)
TAT Days =
IF ( NOT ISBLANK ( Claims[closed_date] ), DATEDIFF ( Claims[received_date], Claims[closed_date], DAY ) )

SLA Met =
IF ( NOT ISBLANK ( Claims[TAT Days] ),
     IF ( Claims[claim_type] = "Cashless", Claims[TAT Days] <= 10, Claims[TAT Days] <= 21 ) )

-- Measures
Avg TAT Days = AVERAGE ( Claims[TAT Days] )          -- AVERAGE ignores blanks (open claims)
SLA % =
DIVIDE (
    CALCULATE ( [Total Claims], Claims[SLA Met] = TRUE () ),
    CALCULATE ( [Total Claims], NOT ISBLANK ( Claims[TAT Days] ) )
)''','dax')}

<h3>Time intelligence on an April–March year</h3>
{code('''Settled FYTD   = TOTALYTD ( [Settled Amt], 'Date'[Date], "3/31" )     -- year ends 31 March
Settled PY     = CALCULATE ( [Settled Amt], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
Settled YoY %  = DIVIDE ( [Settled Amt] - [Settled PY], [Settled PY] )
Settled PM     = CALCULATE ( [Settled Amt], DATEADD ( 'Date'[Date], -1, MONTH ) )
Settled MoM %  = DIVIDE ( [Settled Amt] - [Settled PM], [Settled PM] )
Settled FYTD PY =
CALCULATE ( [Settled FYTD], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )

Settled 3M Moving Avg =
DIVIDE (
    CALCULATE ( [Settled Amt], DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -3, MONTH ) ),
    3
)

-- Locale-proof FYTD (use if TOTALYTD with "3/31" gives wrong results)
Settled FYTD (safe) =
VAR LastDay = MAX ( 'Date'[Date] )
VAR ThisFY  = MAX ( 'Date'[Fin Year] )
RETURN
    CALCULATE (
        [Settled Amt],
        FILTER ( ALL ( 'Date' ), 'Date'[Fin Year] = ThisFY && 'Date'[Date] <= LastDay )
    )''','dax')}
<p class="small">Moving average = total of the last 3 months ÷ 3. A common mistake is AVERAGEX over DATESINPERIOD, which averages over <i>days</i>, not months. The <code>"3/31"</code> year-end text in TOTALYTD is read in the file's locale, so the "safe" version based on the Fin Year column is useful on Indian-locale PCs.</p>

<h3>Senior-level measures</h3>
{code('''-- Point-in-time: open claims AS ON the last date in the filter (matches SQL S25 / Python P12)
Open As On Date =
VAR AsOn = MAX ( 'Date'[Date] )
RETURN
    CALCULATE (
        [Total Claims],
        REMOVEFILTERS ( 'Date' ),
        Claims[received_date] <= AsOn,
        ISBLANK ( Claims[closed_date] ) || Claims[closed_date] > AsOn
    )

-- % of total that respects other slicers (e.g. share of each insurer)
Settled % of Total =
DIVIDE ( [Settled Amt], CALCULATE ( [Settled Amt], REMOVEFILTERS ( Insurers[insurer_name] ) ) )

-- Ranking processors (ALL to rank against everyone, not just the row itself)
Processor Rank =
IF ( ISINSCOPE ( Employees[emp_name] ),
     RANKX ( ALLSELECTED ( Employees[emp_name] ), [Settled Claims], , DESC, DENSE ) )

-- ICR: premium sits on Policies, claims on Claims. Slice by a Policy FY column on Policies.
Premium        = SUM ( Policies[premium_amount] )
Outstanding    = CALCULATE ( SUM ( Claims[approved_amount] ), Claims[claim_status] IN { "Pending", "Query Raised" } )
ICR %          = DIVIDE ( [Settled Amt] + [Outstanding], [Premium] )

-- Dynamic title
Report Title = "Claims MIS – " & SELECTEDVALUE ( 'Date'[Fin Year], "All Years" )''','dax')}
<p>Why <code>ISBLANK(…) || … &gt; AsOn</code> is allowed directly in CALCULATE: a boolean filter may reference only <b>one column</b> — both parts use Claims[closed_date]. A condition comparing two different columns needs <code>FILTER ( Claims, Claims[a] &gt; Claims[b] )</code>.</p>

<h3>What's current in Power BI (2026) — mention one or two to sound up to date</h3>
<ul>
<li><b>DAX user-defined functions (UDFs)</b> — reusable, parameterised DAX functions, generally available from the June 2026 release.</li>
<li><b>TMDL view</b> — edit the model as code inside Desktop; <b>PBIP</b> project format + Git integration for version control.</li>
<li><b>Visual calculations</b>, <b>field parameters</b>, <b>calculation groups</b> (now creatable in Desktop model view) — fewer duplicate measures.</li>
<li><b>Copilot</b> in reports and DAX query view; <b>Direct Lake</b> storage mode on Microsoft Fabric (reads Delta tables in OneLake without import refresh).</li>
<li>Scheduled refresh limits: <b>8/day on Pro</b>, <b>48/day on Premium Per User / Premium / Fabric capacity</b>.</li>
</ul>
"""

PBI_QA = [
qa("Basic","Calculated column vs measure?",
"Calculated column: computed row by row at refresh, stored in the model (uses memory), can be used in slicers/axes, does not react to slicers. Measure: computed at query time in the current filter context, not stored, reacts to every slicer. Totals, ratios and anything that depends on what the user selects → measure. Classification of each row (band, flag) → column (ideally in Power Query). A senior answer adds: too many calculated columns on large facts bloat the model."),
qa("Basic","What is a star schema and why does Power BI prefer it?",
"One central fact table (events/transactions with numbers — claims) surrounded by dimension tables (descriptions to slice by — date, hospital, insurer, employee) with one-to-many relationships from dimension to fact. Benefits: simple single-direction filter paths, smaller model (dimension text not repeated per fact row), faster DAX, easier for users. A single flat table works for small data but repeats text (bigger), and makes some calculations (e.g. premium vs claims at different grains) wrong."),
qa("Basic","Explain relationship cardinality and cross-filter direction.",
"Cardinality: one-to-many (normal dimension → fact), one-to-one (rare — usually merge the tables), many-to-many (both sides have duplicates; allowed but needs care — usually better with a bridge table). Cross-filter direction: Single (dimension filters fact — default and recommended) or Both (filters flow both ways — can create ambiguous paths and slow performance; use only for specific cases like bridge tables, or use CROSSFILTER inside a measure instead). Only one active relationship can exist between two tables; others are inactive and used via USERELATIONSHIP."),
qa("Basic","Import vs DirectQuery vs Dual vs Direct Lake?",
"Import: data copied into the VertiPaq in-memory engine — fastest, full DAX, needs refresh (8/day Pro, 48/day Premium/Fabric). DirectQuery: each visual sends queries to the source — near real-time, no size limit, but slower, source load, some DAX/Power Query limitations. Dual: a table that can act as either (used for dimensions in composite models). Composite model: mix of storage modes. Direct Lake (Fabric): reads Delta/Parquet files in OneLake directly into memory — import-like speed without scheduled import refresh."),
qa("Intermediate","Row context vs filter context?",
"Filter context = the set of filters applied by slicers, visuals, rows/columns of a matrix and CALCULATE — it decides which rows a measure sees. Row context = 'the current row' inside a calculated column or an iterator (SUMX, FILTER, ADDCOLUMNS); it does NOT filter other tables by itself. Example: in a calculated column, <code>SUM(Claims[claimed_amount])</code> returns the grand total on every row because row context is not a filter."),
qa("Intermediate","What is context transition?",
"When CALCULATE (or a measure, which has an implicit CALCULATE) is evaluated inside a row context, the current row is turned into an equivalent filter context. That is why <code>SUMX(Employees, [Settled Claims])</code> gives each employee's own count. Be careful: context transition on a fact table without a unique key can double count, and it is expensive on large tables."),
qa("Intermediate","What does CALCULATE do? Give examples of its filter modifiers.",
"CALCULATE(expression, filters…) evaluates an expression in a modified filter context — the most important DAX function. Filter arguments replace existing filters on the same column (unless wrapped in KEEPFILTERS). Modifiers: ALL / REMOVEFILTERS (remove filters), ALLEXCEPT (remove all but some), ALLSELECTED (respect outer slicers, ignore inner visual), KEEPFILTERS (intersect instead of replace), USERELATIONSHIP (use an inactive relationship), CROSSFILTER (change direction for this calculation)."),
qa("Intermediate","FILTER(table, condition) vs a simple column filter in CALCULATE — which is better?",
"<code>CALCULATE([X], Claims[claim_status] = \"Settled\")</code> is internally FILTER(ALL(Claims[claim_status]), …) on one column — fast and replaces the existing filter on that column. <code>CALCULATE([X], FILTER(Claims, Claims[claim_status] = \"Settled\"))</code> iterates the whole table (slower) and keeps the existing filters (it intersects). Use column filters by default; use FILTER for conditions across two columns or on a measure (e.g. FILTER(VALUES(Hospitals[hospital_name]), [Settled Amt] &gt; 1000000))."),
qa("Intermediate","ALL vs ALLSELECTED vs ALLEXCEPT vs REMOVEFILTERS?",
"ALL(table/column): ignores all filters on it (grand total for % of total). REMOVEFILTERS: same as ALL but only as a CALCULATE modifier — clearer to read. ALLSELECTED: removes filters coming from the visual but keeps slicer/page filters — 'percent of what the user selected'. ALLEXCEPT(table, col1, …): removes all filters on the table except the listed columns — e.g. share within each insurer type."),
qa("Intermediate","SUM vs SUMX? When do you need an iterator?",
"SUM adds one column. SUMX(table, expression) evaluates an expression per row and then adds — needed when the calculation is row-level first: <code>SUMX(Claims, Claims[claimed_amount] - Claims[settled_amount])</code>, or weighted values like quantity × rate. Iterators (SUMX, AVERAGEX, COUNTX, MAXX, RANKX, FILTER) create row context."),
qa("Intermediate","Why do my measure totals look wrong in a table visual?",
"The total row is evaluated in its own filter context (all rows of the visual together), not as the sum of the rows shown. For ratios that is correct; for 'sum of the row values' you need an iterator: <code>SUMX(VALUES(Employees[emp_name]), [My Measure])</code>. Use ISINSCOPE or HASONEVALUE to show something different (or BLANK) on the total row."),
qa("Intermediate","VALUES vs DISTINCT vs SELECTEDVALUE?",
"VALUES(column) returns distinct values in the current filter context and may include a blank row created by an invalid relationship (fact keys missing in the dimension). DISTINCT does not add that blank row. SELECTEDVALUE(column, alternate) returns the value when exactly one is selected, otherwise the alternate — used for dynamic titles and parameter tables."),
qa("Intermediate","Why do we need a separate Date table? What is 'Mark as date table'?",
"Time-intelligence functions (TOTALYTD, SAMEPERIODLASTYEAR, DATEADD) need a continuous, unique date column. A dedicated Date table gives one place for fiscal year, quarter, month sort order and holidays, and can relate to many facts. Marking it as a date table tells Power BI which column to use and disables the auto date/time tables for it."),
qa("Intermediate","Two dates (received and closed) — how do you report both?",
"Create the Date table once. Active relationship to received_date; inactive relationship to closed_date. Measures that count by closing date use USERELATIONSHIP(Claims[closed_date], 'Date'[Date]). Alternative is role-playing date tables (Received Date, Closed Date) — easier for users but duplicates the table."),
qa("Advanced","How do you implement Row-Level Security? Static vs dynamic?",
"Modeling → Manage roles → DAX filter on a table. Static: one role per region, e.g. <code>[state] = \"Telangana\"</code>. Dynamic: one role with <code>Employees[email] = USERPRINCIPALNAME()</code> or a security mapping table (user ↔ insurer) related to the dimension, so filters flow to facts. Test with 'View as' in Desktop and 'Test as role' in the Service, then assign users/AD groups to roles in the Service. Important: RLS applies only to users with the Viewer role (or app users); workspace Admin, Member and Contributor bypass it. For hiding whole tables/columns use Object-Level Security (set via Tabular Editor / TMDL)."),
qa("Advanced","Workspace roles, apps, and how you distribute a PSU dashboard securely.",
"Roles: Admin, Member, Contributor (build content), Viewer (consume). Develop in a workspace, publish an App to the audience (can have multiple audiences), use RLS so each PSU insurer's officer sees only their insurer, apply sensitivity labels (e.g. Confidential) which travel with exported files, disable 'Publish to web' and restrict export if needed. Licensing: Pro for sharing; free users can view content only when it is in Premium/Fabric capacity (F64 or larger)."),
qa("Advanced","What is the on-premises data gateway? Standard vs personal mode?",
"A service installed on a server that lets the Power BI Service refresh (or DirectQuery) on-premises sources like a local SQL Server or files on a shared drive. Standard mode: shared by many users and semantic models, centrally managed, supports DirectQuery — the enterprise choice. Personal mode: for one user, import only, runs as that user. Cloud sources (Azure SQL, SharePoint Online) don't need a gateway."),
qa("Advanced","Your report is slow. Walk me through optimisation.",
"1) Measure first: Performance Analyzer in Desktop (DAX query vs visual display time), copy the query to DAX Studio (server timings, storage engine vs formula engine). 2) Model: star schema, remove unused columns, reduce cardinality (split datetime into date and time, round decimals, avoid unique text IDs in the model if not needed), integer keys, turn off auto date/time, avoid bi-directional and many-to-many where possible. VertiPaq Analyzer shows which columns use memory. 3) DAX: use variables (compute once), avoid FILTER on whole tables when a column filter works, avoid nested iterators over big facts, prefer DIVIDE, avoid IFERROR. 4) Report: fewer visuals per page (each visual = queries), avoid high-cardinality slicers and huge tables, use bookmarks/drill-through. 5) Data: aggregations tables, incremental refresh, push transformations upstream. Tabular Editor's Best Practice Analyzer flags common issues."),
qa("Advanced","What are calculation groups and field parameters? Visual calculations?",
"Calculation group: one set of time-intelligence items (Current, PY, YoY %, FYTD) applied to any measure through SELECTEDMEASURE() — replaces dozens of duplicate measures. Field parameters: let users switch the measure or the dimension on an axis with a slicer (e.g. show by Insurer / Hospital / Diagnosis). Visual calculations: DAX written on the visual itself (running sum, moving average, % of parent) — simpler syntax for visual-only logic."),
qa("Advanced","When would you use a paginated report instead of a Power BI report?",
"When the output must be pixel-perfect and printable/exportable in a fixed format — e.g. a PSU insurer's statutory monthly statement, claim-wise listings that run to many pages, letters. Paginated reports (built in Power BI Report Builder, .rdl) handle page headers/footers, page breaks and full data export. Interactive analysis and dashboards → Power BI report; formatted, multi-page documents → paginated."),
qa("Advanced","Deployment and version control in a team?",
"Deployment pipelines (Development → Test → Production workspaces) with deployment rules to switch data sources/parameters per stage. Save as Power BI Project (PBIP) so the model (TMDL) and report are text files that can go into Git (Azure DevOps/GitHub) with change history and code review. Use separate semantic models from reports ('thin reports') so many reports reuse one certified model."),
qa("Advanced","How do you validate that a Power BI number is correct before go-live?",
"Reconcile with an independent source: run the equivalent SQL (or the existing Excel MIS) for the same filters and period and match totals — counts, amounts, ratios — at total and at a few drill-down levels; test edge cases (blank dates, zero denominators, months with no data, a new insurer); test RLS with real user accounts; document definitions in measure descriptions; get sign-off from the business owner. In this guide, every key number can be cross-checked between SQL, Python and DAX."),
]
