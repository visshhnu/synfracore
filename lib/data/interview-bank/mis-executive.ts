import type { InterviewQuestion } from "./types";

// Original questions for the Senior MIS Executive role (IP-6 §C). Every
// SQL `code` answer below is executed against the real practice dataset
// (public/datasets/mis/*.csv, loaded via scripts/lib/load-mis-db.mjs into
// SQLite) by scripts/test-mis-sql.mjs, checked against the committed
// snapshot in scripts/fixtures/mis-sql-expected.json — never asserted by
// hand. Excel formula answers were checked against the same dataset using
// pandas; the specific verified numbers quoted below (e.g. "$591,577.50
// across 219 completed orders") come from that check, not estimation.
// SQL examples are written in SQLite syntax (what the tests run); each
// answer that depends on date or string functions notes the SQL Server
// and MySQL equivalents where they differ, per the brief.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── excel-lookups (6: 1 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-lookup-001",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "fresher",
    question:
      "What's the difference between XLOOKUP and VLOOKUP, and why would you reach for XLOOKUP by default on current Excel?",
    answer:
      "VLOOKUP only searches the leftmost column of a range. It returns a value from a column to its right, counted by a fixed column number. That breaks the moment a column gets inserted, or the lookup column isn't the leftmost one. XLOOKUP searches any column and returns from any other column. You specify the real return range, not a counted offset. So inserting a column doesn't silently shift which column gets returned. XLOOKUP also defaults to an exact match, with no fourth FALSE argument needed. It can also search right-to-left or bottom-to-top, which VLOOKUP cannot do at all. On current Excel, Microsoft 365, XLOOKUP is the right default. VLOOKUP still matters for reading older workbooks, or for a formula that must open correctly in an older Excel version.",
    lookFor: [
      "explains VLOOKUP's leftmost-column and counted-offset limitations",
      "explains XLOOKUP removes those limitations and defaults to exact match",
      "notes VLOOKUP still matters for backward compatibility with older files/versions",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-lookup-002",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "mid",
    question:
      "Write a formula that looks up a rep's region from `reps.csv`, given a rep_id in cell A2, that returns a clear message instead of #N/A if the rep_id doesn't exist.",
    type: "task",
    code: '=IFERROR(XLOOKUP(A2, Reps[rep_id], Reps[region]), "Rep ID not found")',
    answer:
      "XLOOKUP(A2, Reps[rep_id], Reps[region]) does the real lookup. It matches A2 against the rep_id column and returns the matching region. Wrapping it in IFERROR catches the #N/A that XLOOKUP would otherwise return for a rep_id not in the table. It replaces that with a message a non-technical reader can understand, instead of a raw error code that looks like something broke. This matters on a real MIS report. A report showing #N/A next to a bad ID looks like the whole report is broken. But the real issue is just one mismatched or mistyped ID. IFERROR turns that into a legible signal instead of a scary one.",
    lookFor: [
      "correctly nests XLOOKUP inside IFERROR",
      "explains #N/A is what unguarded XLOOKUP would return for a missing match",
      "connects the fix to how a #N/A reads to a non-technical report viewer",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-lookup-003",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "mid",
    question:
      "Write a two-way lookup that returns a specific rep's target_amount for a specific month, from `targets.csv` laid out with rep_id down the rows and month across the columns (a pivoted layout).",
    type: "task",
    code: "=INDEX(TargetGrid, MATCH(A2, TargetGrid_RepIDs, 0), MATCH(B2, TargetGrid_Months, 0))",
    answer:
      "The two MATCH calls each find a position independently. One finds which row matches the rep_id in A2 against the row headers. The other finds which column matches the month in B2 against the column headers. INDEX uses both positions together to pull the single cell at that row-and-column intersection. This is the two-way lookup pattern XLOOKUP alone can't do directly, since XLOOKUP matches on one axis at a time. INDEX/MATCH/MATCH, or XLOOKUP nested inside another XLOOKUP along the other axis, is how a two-dimensional lookup like a pivoted rep-by-month table gets solved.",
    lookFor: [
      "correctly structures INDEX with two independent MATCH calls for row and column position",
      "explains why a single XLOOKUP can't do a two-dimensional lookup alone",
      "recognizes this specific pattern applies to a pivoted (row x column) layout",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-lookup-004",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "mid",
    question:
      "What's an approximate-match lookup band used for, and how is it different from the exact-match lookups you've been doing so far?",
    answer:
      "An approximate-match lookup finds which range or band a value falls into. Think of a commission tier, a discount band, a price bracket. It's not about finding one exact matching value. An exact-match lookup returns nothing, or an error, when there's no identical value. An approximate-match lookup instead deliberately returns the nearest value below, or above, depending on direction. That's exactly the behavior needed for the question 'which tier does $47,000 of sales fall into'. It is not the question 'is there a row for exactly $47,000'. Whether the band table needs ascending sort depends on which function and mode is doing the lookup. VLOOKUP's approximate match always needs ascending order. XLOOKUP's default approximate-match mode doesn't, which the next question covers.",
    lookFor: [
      "correctly describes approximate-match as finding which band/tier a value falls into",
      "contrasts this with exact-match's behavior of returning nothing for a non-identical value",
      "doesn't state a blanket sorting requirement — correctly notes it depends on the specific function/mode",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-lookup-005",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "senior",
    question:
      "Write a commission-band lookup: given a rep's total sales in A2, and a band table with lower bounds 0, 50000, 100000, 150000 mapped to commission rates 2%, 4%, 6%, 8%, return the correct rate.",
    type: "task",
    code: "=XLOOKUP(A2, BandLowerBounds, BandRates, 0, -1)",
    answer:
      "The fifth argument, -1, tells XLOOKUP to use 'exact match, or next smaller item' when there's no exact match. That's exactly the approximate-match-band behavior needed here. A sales total of $120,000 doesn't exactly equal any of the four listed lower bounds. So XLOOKUP finds the largest lower bound still less than or equal to $120,000, the $100,000 band, and returns its rate, 6%. VLOOKUP's approximate match, its fourth argument TRUE or omitted, always does a binary search internally. It needs the lookup column sorted ascending to work correctly. XLOOKUP's default search mode, the sixth argument defaulting to 1, does a sequential search from the first item instead. It finds the correct next-smaller item regardless of whether BandLowerBounds is sorted. Sorting only matters for XLOOKUP if the sixth argument is explicitly set to the binary-search modes, 2 or -2, which this formula doesn't use. That's a real, practical difference. A band table built or edited by someone else, in whatever order they left it, still resolves correctly here. The same table would silently give VLOOKUP a wrong answer if it wasn't sorted.",
    lookFor: [
      "correctly uses the -1 match-mode argument for 'exact or next smaller'",
      "walks through a concrete example of how a specific value resolves to the right band",
      "correctly states XLOOKUP's default search mode doesn't require sorted data, unlike VLOOKUP's approximate match, and that sorting only matters for XLOOKUP's explicit binary-search modes (2/-2)",
    ],
    redFlags: [
      "claims XLOOKUP's approximate-match modes require sorted data the same way VLOOKUP's does",
      "doesn't distinguish XLOOKUP's default sequential search from its optional binary-search modes",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-lookup-006",
    role: "mis-executive",
    topic: "excel-lookups",
    level: "senior",
    question:
      "A junior analyst's lookup formula returns the wrong rep's data intermittently, only on some rows. How would you debug this rather than just rewriting the formula from scratch?",
    answer:
      "Intermittent, row-dependent wrongness almost never means the formula's logic is wrong. A logic error would be wrong on every row consistently. It almost always points to a data issue the formula is innocently exposing. Think of a trailing space on some rep_id values but not others, inconsistent casing, or a duplicate key in the lookup table. An exact-match lookup resolves a duplicate key to whichever instance happens to come first. I'd check the lookup table for duplicate keys first, since that's the single most common cause of intermittent lookup errors. Then I'd check for whitespace or casing differences in the key column, on the failing rows versus the working ones. I would not assume the formula itself needs rebuilding, before confirming it isn't a clean formula exposing a dirty lookup table.",
    lookFor: [
      "recognizes row-dependent wrongness points to a data issue, not a formula logic error",
      "names duplicate keys in the lookup table as the most common cause",
      "checks the data (whitespace, casing, duplicates) before assuming the formula needs rebuilding",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── sumifs-countifs (6: 1 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-sif-001",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "fresher",
    question:
      "What's the structural difference between SUMIF and SUMIFS, beyond SUMIFS supporting multiple conditions?",
    answer:
      "Beyond supporting multiple conditions, SUMIF and SUMIFS order their arguments differently. That's a common source of mistakes when switching between them. SUMIF takes the condition range first, then the range to sum. SUMIFS takes the range to sum first, then each condition range and its condition in pairs. Copy a formula from SUMIF into SUMIFS without re-checking that order, and it can silently sum the wrong column rather than error. Both ranges are usually the same size and shape, so Excel has no way to catch the swap. The two also disagree on range sizing, which is its own trap. SUMIFS requires every criteria_range and sum_range to be the exact same size and shape, and throws #VALUE! if they aren't. SUMIF instead tolerates a differently sized sum_range by silently resizing it, anchored at sum_range's own top-left cell, stretched to range's shape. That can sum the wrong cells with no error at all, if the resize wasn't intended. Get used to SUMIFS's 'sum range first' order, even for a single-condition case. Just always use SUMIFS, and never switch between the two.",
    lookFor: [
      "correctly describes the different argument order between SUMIF and SUMIFS",
      "explains why a copy-paste between the two can silently sum the wrong range",
      "correctly contrasts SUMIFS's #VALUE! on a size mismatch with SUMIF's silent resize (anchored at sum_range's own top-left cell)",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-sif-002",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "mid",
    question:
      "Write a SUMIFS formula for total revenue in the East region during June 2026 only, from a cleaned sales table with a `line_total` column.",
    type: "task",
    code: '=SUMIFS(Sales[line_total], Sales[region_filled], "East", Sales[order_date], ">="&DATE(2026,6,1), Sales[order_date], "<="&DATE(2026,6,30))',
    answer:
      "Each condition range and criterion pair narrows the sum independently. The region condition filters to East. The two date conditions together bound the range to June 2026, using DATE(2026,6,1) and DATE(2026,6,30), not typed date strings. A typed date string has two failure modes, depending on regional settings. The DATE() function sidesteps both. If the typed pattern doesn't match the system's short-date format, Excel stores it as literal text, not a date. That at least looks different, left-aligned, and would make this SUMIFS quietly return 0 rather than error. If the pattern is ambiguous but still parseable, like 03/04/2026, Excel can parse it as a real date with the wrong day/month order. That's the truly silent failure: a wrong date value with no visible sign anything's off. DATE() always produces an unambiguous real date value, avoiding both. This also assumes `region_filled` is the cleaned, blank-filled region column from Intermediate, not the raw `region` column straight from the CSV. Running this against the raw column would quietly miss any East-region order that had a blank region value in the original export.",
    lookFor: [
      "correctly structures the SUMIFS with region and two date-bound conditions",
      "uses DATE() rather than a typed date string, and explains why",
      "notes this needs the cleaned region column, not the raw one with blanks",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-sif-003",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "mid",
    question:
      "Write a COUNTIFS formula counting how many orders are for any product starting with 'Service', regardless of status.",
    type: "task",
    code: '=COUNTIFS(Sales[product_clean], "Service*")',
    answer:
      "The asterisk is a wildcard, matching any sequence of characters after 'Service'. So this counts every row whose cleaned product name starts with that word. It covers both 'Service Plan Basic' and 'Service Plan Pro' in one condition. That beats needing an OR of two exact-match conditions. This depends on using the trimmed `product_clean` column, not the raw `product` column, since a handful of rows have a trailing space on the product name. A wildcard match on 'Service*' would still work the same either way, since the wildcard only cares about the start of the string. But it's worth using the cleaned column as the default habit, so every other formula on the same sheet stays consistent.",
    lookFor: [
      "correctly uses the asterisk wildcard to match a prefix",
      "explains this covers multiple products sharing a prefix without an OR condition",
      "notes the column-cleaning consistency point even though a trailing space wouldn't break this specific wildcard",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-sif-004",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "mid",
    question:
      "A SUMIFS formula returns 0 when you know there should be matching rows. What are the first three things you'd check?",
    answer:
      "First, check whether the criteria value's type matches the column's type. Comparing a number criterion against a column secretly stored as text, exactly the `unit_price`-as-text issue in this dataset, fails silently instead of erroring. SUMIFS just finds zero numeric matches against a text column. Second, check for hidden whitespace or inconsistent casing in a text criterion. Matching 'East' against a region column with 'East ', a trailing space, in some rows also fails silently. Third, check whether the combined conditions are simply more restrictive than intended. SUMIFS ANDs across every criteria range. Two conditions that can't both be true for the same row correctly sum to 0. A date range that doesn't overlap with when that status occurred is one example. That's not a bug to chase. One thing this 0 rules out is mismatched range sizes. Per Microsoft's own documentation, SUMIFS requires every criteria_range and sum_range to be the exact same size and shape, and throws #VALUE! if they aren't. So a real size mismatch shows up as an error, not a quiet 0.",
    lookFor: [
      "names a type mismatch (number criterion vs. text-stored column) as a cause, tied to this dataset's known issue",
      "names hidden whitespace/casing mismatch as a cause",
      "names overly restrictive combined criteria as a genuine (non-bug) cause, and correctly rules out range-size mismatch (that's #VALUE!, not 0)",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-sif-005",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "senior",
    question:
      "You need a report that recalculates 12 different SUMIFS combinations (region x quarter) every time new data arrives. When would you still use SUMIFS for this versus switching to a pivot table?",
    answer:
      "SUMIFS makes sense when the exact set of combinations is fixed and small. A 12-cell region-by-quarter grid that needs a specific, fixed layout alongside other non-tabular report content is a good example. A pivot table is more rigid about its own layout, and less convenient to drop into an arbitrary spot on a dashboard sheet. A pivot table makes more sense once the number of combinations grows, or the breakdown needs to change over time. A new region added, or a different grouping next quarter, is an example. Rebuilding 12 individual SUMIFS formulas by hand doesn't scale the way dragging a new field into a pivot table's row or column area does. For a fixed 12-cell layout feeding a specific report design, keeping SUMIFS as-is is a reasonable, deliberate choice. It is not a sign the analyst doesn't know pivot tables exist.",
    lookFor: [
      "identifies fixed layout/combination count as the case for keeping SUMIFS",
      "identifies growing or changing combinations as the case for switching to a pivot table",
      "frames keeping SUMIFS in the right case as a deliberate choice, not a knowledge gap",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-sif-006",
    role: "mis-executive",
    topic: "sumifs-countifs",
    level: "senior",
    question:
      "How would you build a SUMIFS-based report that stays correct even after someone adds a new region or status value to the underlying data, without you having to manually update every formula?",
    answer:
      "The real fix is structural, not a cleverer formula. Use a proper Excel Table, not just a cell range, for the source data. Then every SUMIFS referencing that table's columns automatically includes new rows as they're added. Also build the report's region/status breakdown from a dynamic list, a UNIQUE() spill or a pivot table's own row labels. Don't use a fixed, manually typed list of region names. A new region value then shows up in the report automatically. It won't be silently excluded until someone remembers to add a new formula for it. This prevents one specific failure: a report that looks complete for months, then quietly starts excluding a newly added category with no visible error. That's exactly the kind of gap a stakeholder catches by noticing a total that doesn't add up, not something the spreadsheet itself ever flags.",
    lookFor: [
      "uses an Excel Table so new rows are automatically included in SUMIFS ranges",
      "builds the category breakdown from a dynamic list rather than a fixed, manually typed one",
      "names the specific failure mode this prevents — silent exclusion of a new category with no visible error",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── excel-logic-text (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-log-001",
    role: "mis-executive",
    topic: "excel-logic-text",
    level: "fresher",
    question: "When would you reach for IFS instead of a nested IF?",
    answer:
      "IFS lets you list several condition-result pairs in a flat sequence, evaluated in order until one condition is true. It stays readable even with four or five conditions. A nested IF doing the same thing wraps each new condition inside the previous one's FALSE branch. By the third or fourth level of nesting, it becomes hard to read and easy to misplace a parenthesis in. The tradeoff: IFS has no built-in 'else' the way a nested IF's final FALSE branch automatically provides. A common pattern is adding a final TRUE condition as the catch-all default. IFS returns an error if none of its conditions match and there's no TRUE fallback listed.",
    lookFor: [
      "explains IFS's flat, ordered structure versus nested IF's increasing unreadability",
      "notes IFS has no automatic 'else' and needs an explicit TRUE fallback",
      "correctly identifies the readability threshold (several conditions) as the reason to switch",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-log-002",
    role: "mis-executive",
    topic: "excel-logic-text",
    level: "mid",
    question:
      "Write a formula counting the working days between an order's date and today, for orders still 'Pending', and explain why you picked the function you did.",
    type: "task",
    code: '=IF([@status]="Pending", NETWORKDAYS([@order_date], TODAY()), "")',
    answer:
      "NETWORKDAYS counts calendar days between two dates while excluding weekends by default. That's the right measure for the question 'how many working days has this order been sitting pending'. A raw calendar-day count would overstate the time during business operations. Wrapping it in an IF that checks status first means the formula only runs, and only shows a number, for Pending orders. Returning an empty string for anything else keeps a report column from being cluttered with a meaningless count next to orders already Completed or Cancelled.",
    lookFor: [
      "correctly uses NETWORKDAYS rather than a raw date subtraction",
      "explains why working days, not calendar days, is the right measure here",
      "wraps the calculation in a status check so it only shows for relevant rows",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-log-003",
    role: "mis-executive",
    topic: "excel-logic-text",
    level: "mid",
    question:
      "Write a formula that returns the last day of the month following the order date — used for a 'payment due' column.",
    type: "task",
    code: "=EOMONTH([@order_date], 1)",
    answer:
      "EOMONTH's first argument is the starting date. The second is how many months forward, or back with a negative number, to move before finding the end of that month. Passing 1 here means 'the end of the month after the order date's month'. That's exactly the billing pattern 'due at the end of next month' needs. EOMONTH handles the varying number of days per month, and leap years, automatically. That's the whole reason to use it. The alternative, manually adding roughly 30 or 31 days to a date, risks landing on the wrong day.",
    lookFor: [
      "correctly uses EOMONTH with argument 1 for 'end of next month'",
      "explains the second argument's meaning (months forward/back from the starting date)",
      "notes EOMONTH correctly handles varying month lengths and leap years automatically",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-log-004",
    role: "mis-executive",
    topic: "excel-logic-text",
    level: "senior",
    question:
      "A report has IFERROR wrapped around nearly every formula on the sheet, always returning 0 or blank on error. Why might this be a problem rather than good defensive practice?",
    answer:
      "Blanket IFERROR with a silent fallback value doesn't fix the underlying error. It hides it. A hidden error in a report is worse than a visible one. A visible #N/A or #VALUE! at least tells someone looking at the sheet that something is wrong. A silently substituted 0 looks like a legitimate, intentional zero value. That can quietly understate a total with no visible sign anything's off. The defensible use of IFERROR is targeted. Wrap one specific, expected, understood failure mode with a message explaining what happened. A lookup that might have no match, as in the earlier XLOOKUP example, is one case. Don't reflexively wrap every formula on the sheet with a fallback that erases the difference between 'this value is legitimately zero' and 'this formula failed.'",
    lookFor: [
      "explains blanket IFERROR hides errors rather than fixing them",
      "contrasts a visible error (at least noticeable) with a silent, legitimate-looking wrong value",
      "distinguishes targeted, understood IFERROR use from reflexive blanket wrapping",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-log-005",
    role: "mis-executive",
    topic: "excel-logic-text",
    level: "senior",
    question:
      "How would you explain to a junior analyst why NETWORKDAYS and EOMONTH behave differently across regional Excel settings, and what to do about it?",
    answer:
      "The functions themselves behave consistently. What varies by regional settings is how a typed date string gets interpreted, when entered as text instead of built with a date function. '03/04/2026' means a different date on a sheet set to US regional settings versus UK regional settings. That ambiguity feeds into any date function built on top of a misread date, including NETWORKDAYS and EOMONTH. The practical fix isn't learning locale-specific date string formats. It's building dates with DATE(year, month, day), or referencing a real date-typed cell, instead of typing a date as text into a formula. That sidesteps the locale-interpretation problem entirely, instead of trying to remember which format a given workbook or machine expects.",
    lookFor: [
      "correctly identifies the real variable as date-string interpretation, not the functions themselves",
      "gives a concrete example of how the same typed string can mean different dates across locales",
      "recommends DATE()/real date cells as the fix, not memorizing locale-specific formats",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── dynamic-arrays (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-dyn-001",
    role: "mis-executive",
    topic: "dynamic-arrays",
    level: "fresher",
    question:
      "What does it mean for a formula to 'spill,' and why does that matter for how you build formulas around it?",
    answer:
      "A spilling formula, like FILTER or UNIQUE, returns an array of results. It automatically fills as many cells below and to the right as the result needs. It is not entered into one cell and copied down manually. The formula lives in just the top-left cell of that range. Every other cell in the spill is a live, calculated result of that one formula, not a separate formula of its own. This matters for two reasons. First, referencing the whole spilled range from another formula means referencing just that top-left cell with a trailing #. Second, any non-empty cell already sitting inside the range the spill needs blocks the spill entirely with a #SPILL! error. That could be typed text, a stray value, even an empty-looking cell with leftover formatting. That's a different failure mode than a normal formula error, and confuses people seeing it for the first time.",
    lookFor: [
      "correctly explains spilling as one formula filling a results range automatically",
      "explains referencing a spill requires the trailing # notation",
      "names #SPILL! as the specific error when something blocks the spill range",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-dyn-002",
    role: "mis-executive",
    topic: "dynamic-arrays",
    level: "mid",
    question:
      "Write a FILTER formula returning every completed order in the West region with revenue above $400, sorted by revenue descending.",
    type: "task",
    code: '=SORT(FILTER(Sales, (Sales[status]="Completed") * (Sales[region_filled]="West") * (Sales[line_total]>400)), 5, -1)',
    answer:
      "Each condition inside FILTER is its own boolean array. Multiplying them together works as an AND across all three conditions, since TRUE/FALSE multiply as 1/0. A row only survives if all three conditions are 1 at once. Wrap the whole FILTER in SORT, with the column position of line_total and -1 for descending. That orders the surviving rows by revenue without a separate step. Nesting SORT directly around FILTER like this avoids creating an intermediate spilled range just to sort it afterward.",
    lookFor: [
      "correctly multiplies boolean conditions together as the AND pattern inside FILTER",
      "correctly nests SORT around FILTER with the right column index and -1 for descending",
      "explains why multiplication works as AND for boolean arrays",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dyn-003",
    role: "mis-executive",
    topic: "dynamic-arrays",
    level: "mid",
    question:
      "Write a formula using LET that computes a discounted line total once and reuses it twice — once to check if it exceeds $300, and once to display it — without repeating the calculation.",
    type: "task",
    code: '=LET(discounted, [@qty]*[@unit_price]*(1-[@discount_pct]/100), IF(discounted>300, discounted, ""))',
    answer:
      "LET names the result of an expression, here the discounted line total, as a variable referenced multiple times within the same formula. It is computed only once, not recalculated every time it's referenced. That matters for readability, and for performance on a large sheet with an expensive calculation repeated many times. Without LET, the same discounted-total expression would need typing out twice inside the IF. That's more error-prone, a typo in one copy but not the other. It's also slower on a large or complex calculation, since Excel would compute it twice.",
    lookFor: [
      "correctly uses LET to name and reuse the discounted-total expression",
      "explains the calculation is computed once, not recalculated on each reference",
      "notes both the readability and performance benefit over writing the expression out twice",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dyn-004",
    role: "mis-executive",
    topic: "dynamic-arrays",
    level: "senior",
    question:
      "A dashboard built heavily on FILTER and SORT formulas has become noticeably slow to recalculate as the source data grew. How would you diagnose and address this?",
    answer:
      "Dynamic array formulas recalculate their entire result set from scratch whenever any input changes. A dashboard can have several independent FILTER/SORT formulas, each scanning the full, growing source range. That does the same full scan repeatedly, once per formula, every time anything changes. The fix isn't necessarily abandoning dynamic arrays. It's reducing redundant scanning. Often that means having one upstream FILTER produce a shared filtered base. Several downstream formulas can then reference it via its spill. That beats each one independently re-filtering the same full source range from scratch. I'd also check whether the source range itself has grown far beyond what the dashboard needs. Filtering five years of history down to the current quarter, for a filtered base first, can meaningfully shrink what the dashboard's own formulas each scan.",
    lookFor: [
      "explains dynamic arrays recalculate their full result set, so redundant independent filtering compounds",
      "proposes sharing one upstream filtered base across multiple downstream formulas",
      "considers whether the source range itself can be narrowed before the dashboard's own formulas run",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-dyn-005",
    role: "mis-executive",
    topic: "dynamic-arrays",
    level: "senior",
    question:
      "Why might you choose UNIQUE over a pivot table's own de-duplication when building a dynamic drop-down list of regions for a dashboard filter?",
    answer:
      "UNIQUE, as a spilled, live array formula, updates automatically and immediately as new region values appear in the source data. It can feed directly into a data-validation drop-down list's source range, with no manual refresh step. A pivot table's row labels would also show the current unique values. But using a pivot table purely to generate a drop-down list's source range is a heavier, more indirect tool for a job UNIQUE does directly. A pivot table also still needs a manual or VBA-triggered refresh to reflect new data, not updating live the way a dynamic array formula does. The pivot table remains the better tool when the real goal is aggregation and cross-tabulation. It's a different job than simply enumerating a column's distinct values for a filter control.",
    lookFor: [
      "explains UNIQUE updates live without a manual refresh step",
      "notes UNIQUE feeds a data-validation list source more directly than a pivot table would",
      "correctly scopes when a pivot table is still the better tool (aggregation, not just enumeration)",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── pivot-tables (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-piv-001",
    role: "mis-executive",
    topic: "pivot-tables",
    level: "fresher",
    question:
      "What's the difference between a pivot table's calculated field and just adding a helper column to the source data before building the pivot?",
    answer:
      "A calculated field is defined inside the pivot table itself. It computes its result from the pivot's own aggregated values, summed quantity times summed price, for instance, after the aggregation has already happened. That can produce a different, often wrong-looking result than multiplying quantity by price per row and then summing. Those two orders of operation aren't mathematically the same in general. A helper column on the source data computes the per-row value first, before any aggregation. The pivot table then just sums that already-correct per-row value. For a revenue calculation specifically, the helper-column approach is almost always more reliable. It avoids the aggregate-then-multiply ordering trap a calculated field can fall into.",
    lookFor: [
      "correctly describes a calculated field as computing on already-aggregated values",
      "explains why summing pre-calculated per-row values differs from aggregating then multiplying",
      "recommends the helper-column approach as the more reliable default for revenue-style calculations",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-piv-002",
    role: "mis-executive",
    topic: "pivot-tables",
    level: "mid",
    question:
      "How would you build a pivot table showing monthly revenue by region from the raw sales data, given the data-quality issues this dataset has?",
    type: "task",
    steps: [
      "Trim/clean unit_price and qty: strip $, trim whitespace, cast to number.",
      "Merge with reps.csv on rep_id to get a fallback region.",
      'Add region_filled = if [region]="" then [reps.region] else [region].',
      "Add line_total = [qty_clean] * [unit_price_clean].",
      "Remove duplicate rows on order_id.",
      "Load to Data Model, then build the pivot with region_filled in Rows, order_date grouped by Month in Columns, line_total in Values.",
    ],
    answer:
      "Building the pivot directly on the raw data would misreport revenue three separate ways at once. Excel decides how to summarize a field by scanning the whole column. If even one cell in unit_price is text instead of a real number, it defaults the whole field to Count instead of Sum. That's not an error, not a partial sum, just the wrong aggregation silently applied to every row. Blank regions would also group into their own blank bucket, instead of the rep's real region. And duplicate rows would double-count whatever revenue they represent. Run the cleaning steps in Power Query first, as a repeatable query instead of one-off manual edits. Then every future refresh re-applies the exact same cleaning automatically. Grouping order_date by Month inside the pivot itself, right-click the date field, Group, is the one step fine to do directly in the pivot. That's because it's a display grouping, not a data-correctness fix.",
    lookFor: [
      "correctly states a single text value in the column flips the whole field to Count, not Sum, plus the blank-region and duplicate-row issues",
      "sequences the cleaning in Power Query as a repeatable query, not one-off manual edits",
      "correctly treats the date-grouping-by-month step as a pivot-level display step, not a cleaning step",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-piv-003",
    role: "mis-executive",
    topic: "pivot-tables",
    level: "mid",
    question:
      "What's a slicer, and why would you add one instead of just filtering the pivot table's own field list directly?",
    answer:
      "A slicer is a separate, visible filter control that sits next to the pivot table. It can filter the pivot, and any other pivot table or pivot chart connected to the same data, with one click. That beats opening the field list's filter dropdown and navigating a checkbox list of every region or status value each time. The real value isn't just convenience for the builder. A slicer makes the current filter state visibly obvious to anyone looking at the dashboard, which a collapsed field-list filter dropdown doesn't. Someone glancing at a dashboard can see at a glance that it's currently filtered to 'East, Completed,' without opening anything. That matters a lot for a report other people, not just the builder, will look at.",
    lookFor: [
      "correctly describes a slicer as a visible, clickable filter control, potentially connected to multiple pivots",
      "distinguishes this from the field list's own filter dropdown",
      "emphasizes the visibility benefit for someone other than the builder viewing the dashboard",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-piv-004",
    role: "mis-executive",
    topic: "pivot-tables",
    level: "senior",
    question:
      "A stakeholder asks why their pivot table's grand total doesn't match a SUMIFS formula computing what should be the same number, elsewhere in the same workbook. What would you check first?",
    answer:
      "The two almost never disagree about identical inputs. The first thing to check is whether they're filtering the same underlying set of rows. A pivot table respects its own filters, slicers, and report filters, independently of whatever criteria the SUMIFS formula was written with. It's easy for the two to quietly drift apart. Someone changed a slicer, or the SUMIFS criteria got updated for a different date range at some point and the pivot didn't. Second, I'd check whether the pivot is built on a stale, unrefreshed data connection, while the SUMIFS formula reads the live, current source range directly. A pivot table doesn't automatically re-aggregate when the source data changes; it needs an explicit refresh. That's a very common, completely mundane cause of exactly this kind of mismatch.",
    lookFor: [
      "checks whether both are filtering the same set of rows before assuming a calculation error",
      "checks for pivot staleness (unrefreshed) as a distinct, very common cause",
      "treats this as a normal, diagnosable mismatch rather than assuming something is fundamentally broken",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-piv-005",
    role: "mis-executive",
    topic: "pivot-tables",
    level: "senior",
    question:
      "How would you decide between building a report as a pivot table versus as a Power BI report, when either tool could technically do the job?",
    answer:
      "The deciding factors are usually audience and lifecycle, not raw capability. Both tools can produce similar aggregated views. A pivot table makes sense for a report that lives inside a workbook someone is already actively working in. It also makes sense if it gets rebuilt or adjusted frequently by hand. Or if it needs to sit next to other Excel-native content, like free-form notes or a manually built section. Power BI makes more sense once the report needs sharing with people who shouldn't have edit access to the underlying workbook. It also fits when a scheduled, automatic refresh is needed, instead of someone opening Excel and clicking refresh. Or when it needs to combine several data sources with real relationships between them, not one flat table. Choosing based on 'which tool is more powerful' misses the point. Both are powerful enough for most single-table aggregation. The real question is who's going to use it, and how it needs to update.",
    lookFor: [
      "frames the decision around audience and lifecycle, not raw tool capability",
      "gives concrete signals favoring Excel (active manual editing, mixed free-form content)",
      "gives concrete signals favoring Power BI (sharing without edit access, scheduled refresh, multi-source relationships)",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },

  // ───────────────────────── power-query (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-pq-001",
    role: "mis-executive",
    topic: "power-query",
    level: "fresher",
    question: "What's the practical difference between 'merge' and 'append' in Power Query?",
    answer:
      "Merge joins two tables side by side, based on a matching key column. Joining sales to reps on rep_id to pull in each rep's region is an example. The row count generally stays similar to the starting table, but the column count grows as columns from the second table are added. Append stacks tables on top of each other, combining rows from tables sharing the same, or a compatible, column structure. The row count grows as rows from each table combine, but the column structure stays the same. The two aren't interchangeable for the same problem. Using append when you meant merge produces a table with mismatched or missing data stacked in oddly. Append doesn't align rows by any key at all; it just stacks them.",
    lookFor: [
      "correctly describes merge as a side-by-side join on a key",
      "correctly describes append as stacking rows from compatible tables",
      "explains why using the wrong one for the wrong problem produces a visibly broken result",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "fundamentals" },
  },
  {
    id: "mis-executive-pq-002",
    role: "mis-executive",
    topic: "power-query",
    level: "mid",
    question:
      "Write out the Power Query steps that would unpivot a wide `targets.csv` layout (one column per month) back into a tall rep_id/month/target_amount layout like the real file.",
    type: "task",
    steps: [
      "Select the rep_id column.",
      'Right-click it and choose "Unpivot Other Columns".',
      'Rename the resulting "Attribute" column to month.',
      'Rename the resulting "Value" column to target_amount.',
    ],
    answer:
      "Unpivoting works by designating which column, or columns, should stay fixed. Here that's rep_id. Power Query takes every other column. It treats each one's header as a value in a new 'Attribute' column, and each cell's value as a value in a new 'Value' column. This produces exactly one row per original rep_id/month combination, instead of one row per rep_id with twelve month columns across it. This matters in practice because a tall, one-value-per-row layout is almost always what SQL, pivot tables, and most BI tools want to consume. A wide, one-column-per-period layout is friendlier for a human to eyeball directly, but much harder to aggregate or join against other tables cleanly.",
    lookFor: [
      "correctly identifies 'Unpivot Other Columns' with rep_id held fixed",
      "explains the Attribute/Value column renaming step",
      "explains why a tall layout is generally more useful for downstream aggregation/joins than a wide one",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pq-003",
    role: "mis-executive",
    topic: "power-query",
    level: "mid",
    question:
      "A Power Query refresh fails after the source CSV's column order changed (a new column was inserted in the middle). What's the robust fix, versus the fragile workaround?",
    answer:
      "The fragile workaround is re-pointing or re-ordering the query's steps to match the new column positions. That fixes the immediate failure, but leaves the query just as fragile against the next time someone reorders a column. The robust fix is referencing columns by name, not position, wherever Power Query's UI defaults to position-based steps. Also explicitly set each column's data type by name early in the query. Don't rely on an auto-detected type step that assumes a fixed column order. A query built this way survives a source file's columns being reordered, or a new column being inserted. It depends only on the column names it expects to exist, not on position at all.",
    lookFor: [
      "identifies re-pointing to match the new order as the fragile, not robust, fix",
      "proposes referencing and typing columns by name rather than position",
      "explains why a name-based query survives future column reordering, not just this one incident",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pq-004",
    role: "mis-executive",
    topic: "power-query",
    level: "senior",
    question:
      "How would you design a Power Query pipeline for this dataset so a new analyst joining the team could understand what each step does without you explaining it to them directly?",
    answer:
      "Power Query names every step automatically with a generic label, like 'Changed Type' or 'Added Custom'. That tells a new analyst almost nothing about why that step exists. Rename each step to describe its real purpose instead, like 'Clean unit_price (strip $ and trim)' or 'Fill blank region from reps'. That turns the step list into a readable, self-documenting pipeline. A new analyst can follow it top to bottom without opening a single step's formula bar. I'd also keep each step doing one clearly named thing. I would not combine several transformations into one step through the advanced editor. That's often faster to write. But a combined step is much harder to read back later, losing the self-documenting benefit of renamed, single-purpose steps.",
    lookFor: [
      "identifies Power Query's default generic step names as the real readability problem",
      "proposes renaming steps to describe their purpose, turning the step list into documentation",
      "explains why combining multiple transformations into one step, even if faster, hurts later readability",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },
  {
    id: "mis-executive-pq-005",
    role: "mis-executive",
    topic: "power-query",
    level: "senior",
    question:
      "A Power Query refresh that used to take seconds now takes several minutes as the source data has grown. What would you look at before assuming the data volume alone is the cause?",
    answer:
      "Query folding is the first thing I'd check. That's whether Power Query pushes its filtering and transformation steps back to the data source to run there. The alternative is pulling the entire raw dataset into memory first and applying every step locally. A query that folds efficiently against a database source scales very differently from one that silently stopped folding partway through its step list. Often that's caused by one specific step, a custom column with a complex formula, or certain merge patterns, that breaks folding for everything after it. For a flat-file source like a CSV, not a database, folding doesn't apply the same way. The more relevant check there is whether an early step already filters down to only the rows needed. Every transformation shouldn't run against the full unfiltered import first, narrowing down only near the end.",
    lookFor: [
      "raises query folding as the first thing to check for a database-backed source",
      "explains a single step can break folding for every step after it",
      "correctly notes folding doesn't apply the same way to a flat-file source, and gives the relevant alternative check there",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },

  // ───────────────────────── excel-governance (6: 1 fresher, 2 mid, 3 senior) ─────────────────────────
  {
    id: "mis-executive-gov-001",
    role: "mis-executive",
    topic: "excel-governance",
    level: "fresher",
    question:
      "What's the difference between data validation and conditional formatting, and why would a report use both?",
    answer:
      "Data validation restricts what can be entered into a cell in the first place. Think of a drop-down list of allowed regions, or a rule rejecting a negative quantity. It prevents bad input before it ever lands in the sheet. Conditional formatting doesn't restrict input at all. It changes how an existing value is displayed, like highlighting any row where real revenue falls short of target in red. That's about drawing attention to data already there, not preventing bad data from entering. A report commonly uses both together. Validation keeps an input sheet clean from the start. Conditional formatting visually flags patterns or exceptions in the resulting data, once it's entered or calculated.",
    lookFor: [
      "correctly describes validation as preventing bad input before entry",
      "correctly describes conditional formatting as visually flagging existing data, not restricting input",
      "explains why a report would reasonably use both together",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-gov-002",
    role: "mis-executive",
    topic: "excel-governance",
    level: "mid",
    question:
      "How would you design a dashboard's layout for a sales VP who has 30 seconds to look at it before a meeting, versus a detailed working sheet an analyst uses all day?",
    answer:
      "The VP's version needs the handful of numbers that drive a decision. Total versus target, which region or rep needs attention, trend direction. Place these where the eye lands first, with everything else removed or pushed to a secondary tab. A 30-second glance can't process a dense table of every underlying number alongside the headline figures. The analyst's working sheet is the opposite. It needs the full detail, filters, and intermediate calculations, visible and editable. The analyst's job is actively working with the data, not glancing at a conclusion. Building one sheet to serve both audiences at once usually serves neither well. The VP gets a page too dense to scan quickly. The analyst gets a page too stripped-down to work in.",
    lookFor: [
      "designs the VP view around the small number of decision-driving figures, placed prominently",
      "designs the analyst view around full detail and working flexibility",
      "explains why one sheet trying to serve both audiences tends to fail both",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-gov-003",
    role: "mis-executive",
    topic: "excel-governance",
    level: "mid",
    question:
      "Write a simple VBA macro that refreshes all pivot tables and queries in the active workbook, then saves it, and explain the real risk in automating the save step.",
    type: "task",
    code: 'Sub RefreshAndSave()\n ActiveWorkbook.RefreshAll\n Application.Wait (Now + TimeValue("0:00:03"))\n ActiveWorkbook.Save\nEnd Sub',
    answer:
      "RefreshAll triggers every query and pivot table connection in the workbook to refresh. The short wait gives slower external data connections time to finish before the save happens. RefreshAll doesn't block execution until every connection completes on its own. The real risk in automating the save step is that it overwrites the file with no undo and no confirmation. Say a refresh pulls in unexpectedly wrong data, like a broken connection returning stale or empty results. The automated save immediately locks that bad state into the saved file, overwriting whatever good version existed a moment before. There is no safety net, the way a manual save-with-a-pause-to-glance would have.",
    lookFor: [
      "correctly writes RefreshAll plus a save, with an explicit wait for slower connections",
      "identifies the real risk: an automated save locks in a bad refresh result with no undo",
      "contrasts this with the safety a manual save-and-glance step would otherwise provide",
    ],
    redFlags: [
      "writes the macro with no acknowledgment that automating the save step removes any safety check",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-gov-004",
    role: "mis-executive",
    topic: "excel-governance",
    level: "senior",
    question:
      "Write a VBA macro that emails a saved report as an attachment automatically, and explain the two biggest risks of relying on this kind of automation unsupervised.",
    type: "task",
    code: 'Sub EmailReport()\n Dim OutApp As Object, OutMail As Object\n Set OutApp = CreateObject("Outlook.Application")\n Set OutMail = OutApp.CreateItem(0)\n With OutMail\n.To = "sales-leadership@company.com"\n.Subject = "Weekly Sales Report - " & Format(Date, "yyyy-mm-dd")\n.Body = "Attached is this week\'s sales report."\n.Attachments.Add ActiveWorkbook.FullName\n.Send\n End With\nEnd Sub',
    answer:
      "This creates an Outlook mail item, attaches the current workbook, and sends it immediately. No human is in the loop checking the attachment first. The first big risk: sending a report that silently failed to refresh correctly, or still has stale, pre-refresh data. The macro has no way of knowing whether the numbers it's attaching are right before it hits send. Automating the send step removes exactly the human glance that would normally catch an obviously wrong number before it reaches leadership's inbox. The second risk is scope. A recipient list and send action hardcoded into a macro is easy to accidentally run against the wrong workbook or the wrong week. It can also run with a stale recipient list nobody's reviewed in months. And since .Send fires immediately with no draft-review step, there's no chance to catch any of that before it's already gone out.",
    lookFor: [
      "correctly writes the Outlook automation macro with the attachment and immediate send",
      "identifies the stale/wrong-data risk of automating send with no human check",
      "identifies the hardcoded-recipient/no-draft-review risk as a second, distinct failure mode",
    ],
    redFlags: [
      "presents full automation of the send step as unambiguously good without naming either risk",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-gov-005",
    role: "mis-executive",
    topic: "excel-governance",
    level: "senior",
    question:
      "A VBA macro that's run reliably for two years suddenly breaks after an Excel update. How would you approach fixing it without just disabling macros as the quick workaround?",
    answer:
      "I'd first narrow down exactly which line or step fails, not assume the whole macro needs rewriting. Excel updates most often break VBA through a changed default behavior, a reference library version change, or a security setting default that changed. They rarely remove VBA capability wholesale. So the fix is frequently small and localized, once the real failing step is identified by stepping through the macro line by line. Disabling macros as a workaround isn't a fix. It's giving up the automation entirely and reverting to whatever manual process existed before, defeating the entire point of having built it. If the fix isn't quick, the right escalation path is a temporary manual substitute for this one run. Meanwhile the real root cause gets properly diagnosed. Disabling macros is not itself a solution.",
    lookFor: [
      "narrows down to the specific failing step rather than assuming a full rewrite is needed",
      "correctly identifies the likely cause category (reference library, security default) without over-specifying",
      "rejects disabling macros as a 'fix' — it's giving up the automation, not solving the problem",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-gov-006",
    role: "mis-executive",
    topic: "excel-governance",
    level: "senior",
    question:
      "How would you decide which parts of a reporting workflow are safe to automate with VBA/macros versus which parts should stay a manual, human-reviewed step?",
    answer:
      "The deciding factor is whether a step's output is easy for a human to sanity-check quickly. The alternative question: would an error in that step be hard to notice until real damage is already done? Refreshing data connections, cleaning known data-quality issues the same way every time, and formatting are generally safe to automate. Their output is either obviously right or obviously wrong at a glance, so a mistake there tends to be visible. Steps where a wrong result looks plausible, not obviously broken, are different. Deciding what to say about a number, or sending something externally with no second look, are examples. That's exactly where I'd keep a deliberate human checkpoint. That's true even if it slows the process down. The cost of an unnoticed wrong send or wrong interpretation going out is much higher than the time saved by automating that step.",
    lookFor: [
      "frames the decision around how easy an error would be to notice, not just how repetitive the task is",
      "gives concrete safe-to-automate examples (refresh, known cleaning steps, formatting)",
      "keeps a deliberate human checkpoint explicitly where a wrong result would look plausible rather than obviously broken",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── sql-joins (8: 1 fresher, 4 mid, 3 senior) ─────────────────────────
  {
    id: "mis-executive-sql-001",
    role: "mis-executive",
    topic: "sql-joins",
    level: "fresher",
    question:
      "What's the difference between INNER JOIN and LEFT JOIN, and which one would you use to list every rep alongside their total sales, including reps with zero sales?",
    answer:
      "An INNER JOIN only returns rows where a match exists on both sides of the join condition. So a rep with zero matching sales rows simply disappears from the result entirely. A LEFT JOIN keeps every row from the left-hand table, regardless of whether a match exists on the right. It fills in NULLs for the right-hand table's columns when there's no match. That's exactly what's needed to list every rep, including one with zero sales. That rep's row needs to show up with a zero or NULL sales total, not be silently dropped. For 'every rep including zero-sales reps,' reps has to be the left-hand table in a LEFT JOIN to sales, not the other way around.",
    lookFor: [
      "correctly describes INNER JOIN as dropping unmatched rows entirely",
      "correctly describes LEFT JOIN as keeping every left-table row with NULLs for no match",
      "correctly identifies reps must be the left table for this specific requirement",
    ],
    lesson: { academy: "data", technology: "sql", section: "fundamentals" },
  },
  {
    id: "mis-executive-sql-002",
    role: "mis-executive",
    topic: "sql-joins",
    level: "mid",
    question:
      "Write a SQL query (anti-join) finding every rep with zero sales in the dataset, and explain how it was run against the real dataset.",
    type: "task",
    code: "SELECT r.rep_id, r.rep_name\nFROM reps r\nLEFT JOIN sales s ON r.rep_id = s.rep_id\nWHERE s.rep_id IS NULL;",
    answer:
      "The LEFT JOIN keeps every rep row, regardless of whether a sales row matches. WHERE s.rep_id IS NULL then filters down to only the rows where no match existed at all. That's the anti-join pattern. It finds rows in the left table with nothing matching in the right table. Run against this track's real dataset, this returns exactly one row: rep_id R017, Tanvi Bhatt. That's confirmed by executing this exact query against the practice dataset loaded into SQLite, not asserted by hand.",
    lookFor: [
      "correctly writes the LEFT JOIN + WHERE NULL anti-join pattern",
      "explains why this specific combination isolates unmatched rows",
      "states the real, verified result against this dataset (rep R017)",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-sql-003",
    role: "mis-executive",
    topic: "sql-joins",
    level: "mid",
    question:
      "Write a SQL query showing total completed revenue by region, cleaning the dirty columns inline, and only showing regions above $100,000.",
    type: "task",
    code: "SELECT\n COALESCE(NULLIF(TRIM(region), ''), (SELECT region FROM reps WHERE reps.rep_id = sales.rep_id)) AS region,\n ROUND(SUM(\n CAST(TRIM(qty) AS INTEGER) *\n CAST(REPLACE(TRIM(unit_price), '$', '') AS REAL) *\n (1 - discount_pct / 100.0)\n ), 2) AS revenue\nFROM sales\nWHERE status = 'Completed'\nGROUP BY region\nHAVING revenue > 100000\nORDER BY revenue DESC;",
    answer:
      "The region cleanup happens inline in the SELECT. TRIM removes stray whitespace. NULLIF turns an empty string into a real NULL. COALESCE can then fall back to the rep's own region from a correlated subquery, when the sales row's region was blank. The qty and unit_price cleanup similarly strips whitespace and a leading $ before casting to real numeric types, and the discount is applied before summing. HAVING, not WHERE, filters on the aggregated revenue total, since WHERE can't reference an aggregate result. Executed against the real dataset, this returns exactly three regions above $100,000: West ($171,849.15), North ($163,828.77), and East ($120,649.55). South falls below the threshold and correctly doesn't appear.",
    lookFor: [
      "correctly cleans region (TRIM/NULLIF/COALESCE with a rep-region fallback), qty, and unit_price inline",
      "correctly uses HAVING rather than WHERE to filter on the aggregated revenue",
      "states the real, verified three-region result and that South is correctly excluded",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-sql-004",
    role: "mis-executive",
    topic: "sql-joins",
    level: "mid",
    question:
      "Write a SQL query using CASE to bucket each cleaned order's revenue into 'Small' (<$100), 'Medium' ($100-$999.99), or 'Large' ($1000+), and count orders in each bucket.",
    type: "task",
    code: "SELECT\n CASE\n WHEN qty * unit_price < 100 THEN 'Small'\n WHEN qty * unit_price < 1000 THEN 'Medium'\n ELSE 'Large'\n END AS bucket,\n COUNT(*) AS order_count\nFROM sales_clean\nGROUP BY bucket\nORDER BY order_count DESC;",
    answer:
      "CASE evaluates its WHEN conditions top to bottom, and stops at the first one that's true. That's exactly why Small has to be checked first, and Large is the ELSE catch-all, not its own explicit condition. Writing the conditions in the wrong order, checking Large's threshold first, for instance, would silently misclassify rows rather than error. This assumes a sales_clean view or CTE already applying the qty/unit_price cleanup from the earlier question. That's the right habit once that cleanup logic is needed in more than one query. Defining it once as a view avoids repeating the same cleaning expressions in every query touching these columns. Run against the real dataset: Large 261 orders, Medium 110, Small 9.",
    lookFor: [
      "correctly orders the CASE conditions from narrowest to widest with ELSE as the catch-all",
      "explains why condition order matters for CASE's top-to-bottom evaluation",
      "states the real, verified bucket counts (Large 261, Medium 110, Small 9)",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-sql-005",
    role: "mis-executive",
    topic: "sql-joins",
    level: "mid",
    question:
      "Write a SQL query bucketing orders by month using date functions, and note what the equivalent would look like in SQL Server and MySQL.",
    type: "task",
    code: "SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS order_count\nFROM sales\nGROUP BY month\nORDER BY month;",
    answer:
      "strftime('%Y-%m', order_date) extracts a year-month string SQLite can group by directly. order_date is already stored as an ISO-format text string in this dataset. On SQL Server, the equivalent is typically FORMAT(order_date, 'yyyy-MM'), or a DATEADD/DATEDIFF-based truncation to the first of the month. On MySQL, it's DATE_FORMAT(order_date, '%Y-%m'). All three accomplish the same month-bucketing. But the function name and exact syntax differ across engines. That's worth stating explicitly, instead of assuming SQLite's syntax is universal. Run against the real dataset, January through March return 32, 35, and 35 orders respectively.",
    lookFor: [
      "correctly uses strftime for SQLite month bucketing",
      "names the correct SQL Server and MySQL equivalents (FORMAT/DATEADD-based, and DATE_FORMAT)",
      "states real, verified counts for at least the first few months",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-sql-006",
    role: "mis-executive",
    topic: "sql-joins",
    level: "senior",
    question:
      "A junior analyst wrote a query joining sales to reps and got double the expected row count. What would you check first?",
    type: "scenario",
    answer:
      "A join returning more rows than expected almost always means the join key isn't unique on at least one side. So each matching row on one side is being paired with more than one matching row on the other. The first check is whether reps.rep_id is unique, it should be, one row per rep. The second check is whether sales itself has duplicate rows for the same order, which this exact dataset does have on purpose. A join doesn't deduplicate anything; it multiplies matches. Two duplicate sales rows for the same rep_id, joined against that rep's one row in reps, produce two output rows, not one. That exactly doubles the count if roughly half the sales rows are duplicates of the other half. The fix here is de-duplicating sales on order_id before the join, not changing the join logic itself. The join was never the real bug.",
    lookFor: [
      "correctly diagnoses a non-unique join key as the general cause of row-count inflation",
      "connects this explicitly to the dataset's known duplicate sales rows",
      "correctly places the fix at de-duplication before the join, not the join logic itself",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
  {
    id: "mis-executive-sql-007",
    role: "mis-executive",
    topic: "sql-joins",
    level: "senior",
    question:
      "How would you decide between cleaning the dirty columns inline in every query versus creating a cleaned view once and querying that instead?",
    answer:
      "Inline cleaning in every query is fine for a one-off, throwaway question. But it has a real maintenance cost the moment more than one query needs the same cleanup. Say the cleaning logic needs to change, a new data-quality issue shows up, or the $-stripping needs to handle a comma-formatted number too. Every query repeating that logic inline has to be found and updated individually. That's exactly the kind of drift that produces two reports quietly using slightly different cleaning logic, with no one noticing. A view defined once, queried everywhere downstream, means a cleaning-logic fix happens in exactly one place. Every dependent query picks it up automatically on its next run. The tradeoff is a small amount of upfront structure, for a query or two that might never be reused. That's a reasonable cost for the reliability it buys, once a cleaning pattern is shared across more than one report.",
    lookFor: [
      "identifies the maintenance-drift risk of repeating cleaning logic inline across multiple queries",
      "explains a shared view means a fix happens in one place, not many",
      "fairly weighs the tradeoff rather than treating views as free or inline cleaning as always wrong",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
  {
    id: "mis-executive-sql-008",
    role: "mis-executive",
    topic: "sql-joins",
    level: "senior",
    question:
      "A stakeholder asks for 'total revenue' with no further qualification. What ambiguities would you resolve before writing a single line of SQL?",
    answer:
      "'Total revenue' hides several real decisions that change the real number. Do Pending and Cancelled orders count at all, or only Completed ones? Is revenue gross, before discount, or net, after discount? Is it before or after subtracting returned value? And what date range does 'total' mean: all time, this fiscal year, this calendar year? Two analysts asked the same vague question can produce different, both individually defensible numbers. That's exactly the kind of mismatch that turns into a 'my number doesn't match yours' conversation later, if it isn't resolved upfront. Asking these questions before writing the query is the real senior skill here. The alternative, silently picking reasonable-sounding defaults and finding out later they weren't what the stakeholder meant, is the trap. It is not the SQL syntax itself.",
    lookFor: [
      "names at least three concrete ambiguities (status filter, gross vs. net, returns, date range)",
      "explains why silently picking defaults risks a later 'numbers don't match' conflict",
      "frames resolving the ambiguity upfront as the real senior skill, not the SQL itself",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── sql-window-functions (8: 1 fresher, 4 mid, 3 senior) ─────────────────────────
  {
    id: "mis-executive-win-001",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "fresher",
    question: "What does a window function do differently from a regular GROUP BY aggregate?",
    answer:
      "A GROUP BY aggregate collapses every row in a group down into a single summary row. That loses the individual row-level detail in the process. A window function computes an aggregate-style result, like a running total or a rank, while keeping every individual row intact in the output. Each row gets its own calculated value based on a defined 'window' of related rows, the whole table, or a partition of it. It isn't merged away into one summary row per group. That's the core reason window functions exist. They cover exactly the cases where you need both the detail and an aggregate-based calculation on the same row at once. A plain GROUP BY can't do that.",
    lookFor: [
      "correctly describes GROUP BY as collapsing rows into one summary row per group",
      "correctly describes a window function as computing an aggregate-style value while keeping every row",
      "explains the core use case: needing both detail and an aggregate value on the same row",
    ],
    lesson: { academy: "data", technology: "sql", section: "fundamentals" },
  },
  {
    id: "mis-executive-win-002",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "mid",
    question:
      "Write a SQL query showing a running total of cleaned, completed East-region revenue ordered by date.",
    type: "task",
    code: "SELECT order_date,\n ROUND(qty * unit_price * (1 - discount_pct / 100.0), 2) AS revenue,\n ROUND(SUM(qty * unit_price * (1 - discount_pct / 100.0)) OVER (ORDER BY order_date), 2) AS running_total\nFROM sales_clean\nWHERE region = 'East' AND status = 'Completed'\nORDER BY order_date;",
    answer:
      "SUM(...) OVER (ORDER BY order_date) computes a cumulative sum as it moves through the rows in date order. A plain SUM() without OVER would give one single total across all rows instead. Each row's running_total reflects every row's revenue up to and including that row's own date. That's exactly the shape of a running-total report. Run against the real dataset, the first row, 2026-01-01, shows revenue 1,132.40 with a running total of the same 1,132.40, since it's the first row. By the fifth row, 2026-02-03, the running total has grown to 8,381.55, as each prior day's revenue accumulates.",
    lookFor: [
      "correctly writes SUM() OVER (ORDER BY...) for a running total",
      "explains the difference from a plain SUM() without a window",
      "states the real, verified running-total values for at least the first couple of rows",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-win-003",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "mid",
    question: "Write a SQL query using a CTE and RANK to find the top 5 reps by completed revenue.",
    type: "task",
    code: "WITH rep_revenue AS (\n SELECT rep_id,\n ROUND(SUM(qty * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue\n FROM sales_clean\n WHERE status = 'Completed'\n GROUP BY rep_id\n)\nSELECT rep_id, revenue, RANK() OVER (ORDER BY revenue DESC) AS rnk\nFROM rep_revenue\nORDER BY rnk\nLIMIT 5;",
    answer:
      "The CTE, the WITH clause, computes each rep's total completed revenue first, as a named, reusable intermediate result. That keeps the final SELECT simple. It just ranks and limits what the CTE already aggregated. Nesting the aggregation as an inline subquery instead would read less clearly for anyone coming back to this query later. RANK() OVER (ORDER BY revenue DESC) assigns rank 1 to the highest revenue. Ties would share the same rank, skipping the next rank number entirely. That's worth calling out, since RANK, DENSE_RANK, and ROW_NUMBER handle ties three different ways. Run against the real dataset, the top rep is R001 with $72,184.10, followed by R012 ($61,012.32), R004 ($58,361.82), R015 ($54,410.47), and R005 ($49,950.85).",
    lookFor: [
      "correctly structures the CTE for the aggregation, with RANK applied in the outer query",
      "explains RANK's specific tie-handling behavior (shared rank, skipped next number)",
      "states the real, verified top-5 rep revenue figures",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-win-004",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "mid",
    question: "Write a SQL query computing month-over-month revenue growth percentage using LAG.",
    type: "task",
    code: "WITH monthly AS (\n SELECT strftime('%Y-%m', order_date) AS month,\n ROUND(SUM(qty * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue\n FROM sales_clean\n WHERE status = 'Completed'\n GROUP BY month\n)\nSELECT month, revenue,\n ROUND((revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0 / LAG(revenue) OVER (ORDER BY month), 1) AS mom_growth_pct\nFROM monthly\nORDER BY month;",
    answer:
      "LAG(revenue) OVER (ORDER BY month) pulls the previous row's revenue value into the current row. That's exactly what a month-over-month comparison needs: this month's value minus last month's, divided by last month's, times 100 for a percentage. The first month in the result necessarily has no prior month to compare against, so LAG correctly returns NULL there. That NULL should stay NULL, not be coalesced to 0. A 0% growth figure for the first month would misleadingly claim 'no change'. The real answer is 'not applicable, no prior period exists'. Run against the real dataset: January $36,976.43, no prior; February $60,521.65, +63.7%; March $43,534.88, -28.1%; April $41,388.57, -4.9%; May $33,460.82, -19.2%; June $85,108.88, +154.4%.",
    lookFor: [
      "correctly uses LAG for the prior-period comparison in the growth-percentage formula",
      "explains why the first period's NULL should stay NULL, not be coalesced to a misleading 0%",
      "states real, verified month-over-month figures for several months",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-win-005",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "mid",
    question:
      "Write a SQL query de-duplicating the raw sales table using ROW_NUMBER, keeping exactly one row per order_id.",
    type: "task",
    code: "WITH ranked AS (\n SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY order_id) AS rn\n FROM sales\n)\nSELECT * FROM ranked WHERE rn = 1;",
    answer:
      "PARTITION BY order_id restarts the row-numbering separately for each distinct order_id. Every genuine duplicate of the same order gets numbered 1, 2, 3, and so on within its own group. It's not one continuous count across the whole table. Filtering to rn = 1 then keeps exactly one row per order_id and discards the rest. The ORDER BY inside the window matters less here, since the duplicate rows are identical. But on a dataset where duplicates aren't perfectly identical, that ORDER BY decides which specific duplicate survives. That's worth being deliberate about, not leaving arbitrary. Run against the real dataset, this reduces the raw 400-row sales table to exactly 380 rows, removing the 20 duplicate rows seeded into the dataset.",
    lookFor: [
      "correctly uses PARTITION BY order_id with ROW_NUMBER filtered to rn = 1",
      "explains the ORDER BY inside the window decides which duplicate survives when duplicates aren't identical",
      "states the real, verified row-count reduction (400 to 380)",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-win-006",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "senior",
    question:
      "Why would RANK, DENSE_RANK, and ROW_NUMBER give three different results on the same tied data, and why does that choice matter for a real report like 'top 5 reps'?",
    answer:
      "ROW_NUMBER assigns a strictly increasing, unique number to every row regardless of ties. It arbitrarily breaks any tie by whatever the ORDER BY otherwise resolves to. RANK gives tied rows the same rank number, then skips ahead by however many rows were tied. Two reps tied for 1st both get rank 1, and the next rep gets rank 3, not 2. DENSE_RANK also gives tied rows the same number, but doesn't skip afterward. The next distinct value gets the very next rank, so that same scenario gives the next rep rank 2. For a 'top 5 reps' report, this changes who makes the list. ROW_NUMBER with a tie at the cutoff arbitrarily drops one of the tied reps. RANK with a tie at the cutoff can produce a list with fewer or more than 5 names, depending on how LIMIT interacts with it. DENSE_RANK changes how many distinct rank values show up in a 'top 5 by rank' filter, versus a straight LIMIT 5. The right choice depends on what the stakeholder means by 'top 5' when there's a tie. That's worth clarifying, not picking one silently.",
    lookFor: [
      "correctly distinguishes all three functions' tie-handling behavior",
      "explains the concrete consequence for a 'top 5' report when a tie occurs at the cutoff",
      "frames the right choice as depending on stakeholder intent, worth clarifying rather than assuming",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
  {
    id: "mis-executive-win-007",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "senior",
    question:
      "A report built on window functions runs noticeably slower after the sales table grew past a few hundred thousand rows. What would you check before assuming window functions themselves don't scale?",
    answer:
      "Window functions do scale to large tables in most production databases. A slowdown at a few hundred thousand rows is far more often an indexing or partition-scope problem, not a fundamental limit of the feature itself. I'd check whether the columns used in PARTITION BY and ORDER BY within the window are indexed. An unindexed window calculation forces a full sort or scan across the relevant data every time it runs. I'd also check whether the window is unnecessarily computing over the entire table, when the report only needs a specific date range or region. Filter the underlying query down to what the report needs, before the window function runs. That's often the single biggest lever available, well ahead of computing the window over everything and filtering afterward. That's well before concluding window functions themselves are the bottleneck.",
    lookFor: [
      "rejects the premise that window functions themselves don't scale",
      "checks indexing on PARTITION BY/ORDER BY columns",
      "proposes filtering the underlying data before the window computation runs, not after",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
  {
    id: "mis-executive-win-008",
    role: "mis-executive",
    topic: "sql-window-functions",
    level: "senior",
    question:
      "How would you explain to a stakeholder why their month-over-month growth report shows 'no data' (NULL) for the very first month, and why that's correct rather than a bug?",
    answer:
      "The NULL in the first month isn't a bug or a missing-data gap. It's the mathematically honest answer to a question with no answer. 'What's the percentage change from the prior month' has no valid answer when there is no prior month in the dataset at all. Forcing a 0% or any placeholder value into that cell would be stating a false fact, not acknowledging the real limitation. I'd explain it to a stakeholder in exactly those terms. It's not a technical artifact of how LAG works. The report is correctly saying 'this specific number isn't calculable here,' instead of quietly guessing at one. That's a sign the report is behaving correctly, not a defect to go fix.",
    lookFor: [
      "explains the NULL is the mathematically correct answer, not a data gap or bug",
      "rejects substituting a placeholder value (like 0%) as actively worse than the honest NULL",
      "frames the explanation in plain terms a stakeholder can follow, not technical LAG mechanics",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── reconciliation-kpi (6: 1 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-rec-001",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "fresher",
    question:
      "What does 'reconciliation' mean in an MIS context, and why does it matter even when nothing looks obviously wrong?",
    answer:
      "Reconciliation means comparing two independently produced numbers that should theoretically agree. Think of a report's total against a source system's total, or this month's number against the sum of its own underlying components. It means confirming they match, or understanding exactly why they don't if they don't. It matters even when nothing looks obviously wrong, because a silent mismatch doesn't announce itself. Duplicate rows quietly inflating a total by a small, plausible-looking amount is a good example. The report still looks reasonable, just subtly wrong. Reconciliation is the deliberate practice of checking for that, instead of trusting a number just because it doesn't look alarming on its face.",
    lookFor: [
      "correctly defines reconciliation as comparing two independently derived numbers for agreement",
      "explains this matters explicitly because a wrong number can still look plausible",
      "gives a concrete example (duplicate rows inflating a total) rather than staying abstract",
    ],
    lesson: { academy: "data", technology: "sql", section: "fundamentals" },
  },
  {
    id: "mis-executive-rec-002",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "mid",
    question:
      "Write a SQL query that flags any return record whose order_id doesn't exist in the sales table at all.",
    type: "task",
    code: "SELECT r.return_id, r.order_id\nFROM returns r\nWHERE NOT EXISTS (\n SELECT 1 FROM sales s WHERE s.order_id = r.order_id\n);",
    answer:
      "NOT EXISTS checks, for each return row, whether any matching sales row exists at all. This is a referential-integrity check. It's the SQL version of asking 'does every return point back to a real order'. This matters because a return record with no matching order signals a real problem. It's either a data-entry error, a mistyped order_id, or a sign that an order was deleted after a return was already logged against it. Either deserves investigation, not being silently included in a returns report as if normal. Run against the real dataset, this returns exactly one orphaned record: RET0036, pointing at order_id ORD99999, which doesn't exist anywhere in sales.",
    lookFor: [
      "correctly uses NOT EXISTS (or an equivalent anti-join) for the referential-integrity check",
      "explains what an orphaned return record signals (data-entry error or deleted order)",
      "states the real, verified orphaned record found in this dataset",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-rec-003",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "mid",
    question:
      "Write a SQL query computing net revenue (gross minus returned value) per product, for completed orders.",
    type: "task",
    code: "WITH gross AS (\n SELECT product,\n ROUND(SUM(qty * unit_price * (1 - discount_pct / 100.0)), 2) AS gross_revenue\n FROM sales_clean\n WHERE status = 'Completed'\n GROUP BY product\n),\nret AS (\n SELECT s.product, SUM(r.qty_returned * s.unit_price) AS returned_value\n FROM returns r\n JOIN sales_clean s ON r.order_id = s.order_id\n GROUP BY s.product\n)\nSELECT g.product, g.gross_revenue,\n ROUND(COALESCE(ret.returned_value, 0), 2) AS returned_value,\n ROUND(g.gross_revenue - COALESCE(ret.returned_value, 0), 2) AS net_revenue\nFROM gross g\nLEFT JOIN ret ON g.product = ret.product\nORDER BY net_revenue DESC;",
    answer:
      "The gross CTE computes each product's revenue the same way earlier questions did. The ret CTE separately computes each product's total returned value, joining returns to the cleaned sales table to find each returned order's unit price. The outer query LEFT JOINs gross to ret, not an INNER JOIN. A product with gross revenue but zero returns should still show up with a returned_value of 0, not disappear from the report. COALESCE handles exactly that case. Run against the real dataset, the top net-revenue products are these. Component Z: $82,342.10 net after $428.00 in returns. Support Contract: $80,091.95 net after $2,661.50 in returns. Gadget X: $59,117.57 net after $571.50 in returns.",
    lookFor: [
      "correctly structures the two CTEs and joins them with LEFT JOIN, not INNER JOIN",
      "explains why LEFT JOIN explicitly is needed (a no-returns product shouldn't disappear)",
      "states the real, verified net-revenue figures for at least a couple of products",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-rec-004",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "mid",
    question: "What makes a KPI 'well-designed' versus just 'a number someone decided to track'?",
    answer:
      "A well-designed KPI has a clear, unambiguous definition. Anyone could compute it the same way independently and get the same answer. That's exactly the kind of ambiguity resolved earlier around what 'total revenue' even means. A well-designed KPI is also actionable: someone looking at it knows roughly what to do differently if it moves in a bad direction. A KPI vaguely defined isn't doing the job it's supposed to do. The same for a KPI that's purely descriptive, with no connection to a decision. Two people computing a vague KPI can get different numbers. It may still be interesting, but that's not the same thing. Picking fewer, well-defined, actionable KPIs over a long list of loosely defined, merely interesting metrics is usually the better call for a real dashboard.",
    lookFor: [
      "requires a clear, unambiguous, independently reproducible definition",
      "requires the KPI to be actionable, not just descriptive or interesting",
      "prefers fewer well-defined KPIs over a long list of loosely defined ones",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-rec-005",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "senior",
    question:
      "A monthly report is scheduled to auto-refresh and email itself at 6 AM, but the source system sometimes finishes its own overnight batch late. How would you design the scheduling to avoid shipping a report built on an incomplete refresh?",
    answer:
      "A fixed 6 AM schedule with no awareness of whether the upstream batch finished is a setup for trouble. It eventually ships a report on a half-finished refresh. The real fix makes the report's own schedule depend on a signal that the upstream batch is done. A clock time that's usually, but not always, late enough is not enough. Where that kind of dependency signal isn't available, a pragmatic middle ground is a validation check before the email goes out. Compare today's row count or total against a sane recent baseline. Hold the send, with an alert to a human, if the numbers look implausibly low in a way a late, incomplete batch would produce. Don't trust the clock alone to guarantee the data's ready every single day.",
    lookFor: [
      "identifies the fixed-clock schedule as the real underlying problem, not a one-off bad day",
      "proposes a dependency signal on the real upstream batch completion where available",
      "proposes a validation/sanity check before sending as the fallback where a true dependency isn't available",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
  {
    id: "mis-executive-rec-006",
    role: "mis-executive",
    topic: "reconciliation-kpi",
    level: "senior",
    question:
      "How would you build an ongoing reconciliation check, rather than a one-time query, to catch future data-quality regressions like the ones in this dataset before they reach a report?",
    answer:
      "A one-time query answers 'is today's data clean,' but doesn't catch a regression introduced next month by an upstream system change. An ongoing check needs to run automatically on every refresh, checking the same specific things this dataset is known to have problems with. A duplicate-order_id count should be zero after de-duplication. A blank-region count should be zero after the fallback fill. An orphaned-return count should also be zero. I'd set each of these as an automated assertion. It should fail loudly, an alert, not a silent log line, the moment any of them stops being zero. The whole value of this kind of check is catching a regression the same day it's introduced. It should not be discovered weeks later when someone finally notices a number looks slightly off.",
    lookFor: [
      "distinguishes a one-time query from an ongoing, automated check that runs on every refresh",
      "names specific, concrete assertions to automate (zero duplicates, zero unfilled blanks, zero orphaned returns)",
      "insists on loud failure (an alert) rather than a silent log line for catching regressions immediately",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── power-bi-basics (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-pbi-001",
    role: "mis-executive",
    topic: "power-bi-basics",
    level: "fresher",
    question: "What's the difference between a DAX measure and a calculated column?",
    answer:
      "A calculated column computes its value once per row at refresh time. That value is stored in the model exactly like an imported column. It doesn't change based on whatever filters or slicers a report viewer applies afterward. A measure computes its value dynamically at query time, in the context of whatever filters are currently active. That's why a measure like total revenue correctly recalculates to show just the filtered region's total, when someone clicks a region slicer. A calculated column holding a per-row value wouldn't change at all based on that same slicer click. It was already fixed at refresh time.",
    lookFor: [
      "correctly describes a calculated column as fixed per row at refresh time",
      "correctly describes a measure as recalculating dynamically based on the current filter context",
      "gives a concrete example of a slicer interaction that shows the practical difference",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "fundamentals" },
  },
  {
    id: "mis-executive-pbi-002",
    role: "mis-executive",
    topic: "power-bi-basics",
    level: "mid",
    question:
      "Write a DAX measure for total revenue that correctly accounts for the discount, and explain why it's written as a measure rather than a calculated column.",
    type: "task",
    code: "Total Revenue = SUMX(Sales, Sales[qty] * Sales[unit_price] * (1 - Sales[discount_pct] / 100))",
    answer:
      "SUMX iterates row by row over the Sales table. It computes qty times unit_price times the discount factor for each row individually, then sums those per-row results. This is the DAX equivalent of a per-row revenue calculation followed by a sum. It's the same ordering that avoids the aggregate-then-multiply trap the pivot-table calculated-field question covered earlier. Writing this as a measure, not a calculated column, means it recalculates correctly whenever a report viewer filters by region, status, or date range. It shows the revenue for exactly whatever's currently filtered. A calculated column storing a fixed per-row revenue value would still need to be summed by something. The measure wrapping that sum is what responds to filter context.",
    lookFor: [
      "correctly uses SUMX to compute per-row revenue before summing, including the discount factor",
      "connects this to the same aggregate-then-multiply ordering trap from the pivot-table question",
      "explains why this needs to be a measure to respond correctly to report-level filters",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pbi-003",
    role: "mis-executive",
    topic: "power-bi-basics",
    level: "mid",
    question:
      "Why might a beginner's first DAX measure give a plausible-looking but wrong number, and what's the most common cause?",
    answer:
      "The most common cause is an implicit measure, just dragging a numeric column into a visual and letting Power BI auto-sum it. That works fine until a relationship or filter context makes the simple sum wrong. Think of double-counting revenue across a many-to-many relationship, or summing a column that needs the SUMX-style per-row calculation instead of a flat sum. A wrong DAX result is often more dangerous than an Excel error. Power BI doesn't visibly flag it as broken the way a formula error does. The visual just renders a number that looks entirely normal. That's exactly why checking a few DAX measures against an independently computed known-correct total matters. It's the same reconciliation discipline covered earlier, just as needed in Power BI as in Excel or SQL.",
    lookFor: [
      "names an implicit, auto-summed measure as the most common cause of a plausible-but-wrong number",
      "explains why a wrong DAX result doesn't visibly announce itself the way a formula error does",
      "connects this back to the same reconciliation discipline covered for Excel/SQL",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pbi-004",
    role: "mis-executive",
    topic: "power-bi-basics",
    level: "senior",
    question:
      "How would you decide whether a given calculation belongs in Power Query (as a transformation) versus in DAX (as a measure or calculated column)?",
    answer:
      "The general rule: push as much cleaning and shaping as possible upstream into Power Query. That runs once at refresh time and keeps the data model simple and fast to query afterward. DAX should be reserved for calculations that need to respond to the report's filter context at query time. A measure like total revenue has to be DAX, because it needs to recalculate per slicer click. But something like stripping a $ from a price column has no business being a DAX measure at all. That's a one-time cleaning step that should already be done by the time the model loads. Doing cleaning logic in DAX that belongs in Power Query tends to make the model slower and the report's DAX harder to read. It mixes data-shaping logic in with the real analytical calculations.",
    lookFor: [
      "gives the general rule: push cleaning upstream to Power Query, reserve DAX for filter-context-dependent logic",
      "correctly identifies total revenue as a case that must be DAX (filter-context dependent)",
      "correctly identifies basic cleaning as a case that shouldn't be DAX, and explains the cost of doing it there",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },

  // ───────────────────────── stakeholder-handling (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-stk-001",
    role: "mis-executive",
    topic: "stakeholder-handling",
    level: "fresher",
    question:
      "A stakeholder says your number 'looks wrong' with no further detail. What's your first response?",
    answer:
      "The first move is asking what specifically looks wrong to them. Does the number seem too high, too low, or just different from what they expected based on some other source? Don't immediately defend the number, and don't immediately assume it's wrong and start digging before understanding the real concern. 'Looks wrong' can mean anything from a genuine calculation error, to the stakeholder comparing against a different time period or filter without realizing it. Those need completely different responses. Asking one clarifying question upfront is far faster than guessing at what they meant and investigating the wrong thing first.",
    lookFor: [
      "asks a clarifying question rather than immediately defending or immediately assuming error",
      "recognizes 'looks wrong' can have multiple different underlying causes",
      "explains why clarifying first is faster than guessing and investigating the wrong thing",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-stk-002",
    role: "mis-executive",
    topic: "stakeholder-handling",
    level: "mid",
    question:
      "Two departments present conflicting numbers for what should be the same metric in a meeting, and you're asked on the spot which one is right. How do you handle this in the moment?",
    type: "scenario",
    answer:
      "In the moment, the honest answer is rarely 'I can tell you right now with certainty'. That's unless the discrepancy is something I've already seen and diagnosed before. Committing to one number as definitively correct on the spot, without comparing the two methodologies, risks being wrong. That's in front of the exact audience watching the two departments disagree. The better answer in the room is naming the likely category of discrepancy out loud, if I can see one. Different date ranges, gross versus net, a different filter, for example. Then commit to a specific, fast follow-up with the real reconciled answer, instead of a guess dressed up as confidence. Credibility comes from being right once I've checked, not from sounding certain immediately under pressure.",
    lookFor: [
      "avoids committing to a definitive answer on the spot without having checked",
      "names a likely category of discrepancy if one is visible, rather than staying silent",
      "commits to a specific, fast follow-up rather than a confident-sounding guess",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-stk-003",
    role: "mis-executive",
    topic: "stakeholder-handling",
    level: "mid",
    question:
      "A stakeholder sends an urgent ad-hoc request for a one-off number 'in the next 10 minutes' while you're in the middle of the monthly reporting cycle. How do you triage this?",
    type: "scenario",
    answer:
      "The real triage question is whether this specific request can be answered correctly in 10 minutes without cutting a corner that would matter. A simple, well-defined lookup against already-clean data might be fine to produce fast. A request that needs the same cleaning and reconciliation discipline as any other number doesn't become safe to skip just because it's urgent. If 10 minutes isn't enough to get a correct answer, say so directly, with a realistic timeline. That's a better response than quietly rushing through the cleaning steps and handing over a number that might be wrong under time pressure. A fast wrong answer to an urgent request causes more damage than a slightly slower correct one. The requester has no way to tell which they got.",
    lookFor: [
      "assesses whether the specific request can be answered correctly in the given time, not just agrees to the deadline",
      "refuses to skip cleaning/reconciliation steps just because the request is urgent",
      "is willing to push back on the timeline directly rather than quietly rushing and risking a wrong answer",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-stk-004",
    role: "mis-executive",
    topic: "stakeholder-handling",
    level: "senior",
    question:
      "A senior stakeholder keeps requesting the same ad-hoc cut of data every week, each time as a fresh urgent request. How would you handle this pattern rather than just fulfilling each request as it comes in?",
    answer:
      "A recurring 'urgent one-off' is a standing report nobody's formally recognized as one yet. Fulfilling it manually every week, every time as if it were a fresh emergency, is both a waste of effort and a quiet risk. A manually rebuilt report is more likely to drift, or have a small inconsistency creep in between occurrences, than an automated one. I'd raise this directly with the stakeholder, not as a complaint, but as a genuine offer. Turning this into a scheduled, automated report that lands in their inbox before they even ask would save both of us the back-and-forth. I'd frame it around their own benefit, reliability, no more waiting on a manual request, rather than purely my own workload. That's usually the framing that gets a stakeholder to say yes to the change.",
    lookFor: [
      "recognizes a recurring 'urgent one-off' as a de facto standing report worth formalizing",
      "names the real risk of repeated manual rebuilding, not just the time cost",
      "proposes the automation as a benefit to the stakeholder, not framed as a personal workload complaint",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-stk-005",
    role: "mis-executive",
    topic: "stakeholder-handling",
    level: "senior",
    question:
      "How would you push back on a stakeholder's request for a number you believe is being asked for the wrong reasons — for example, a metric that would reward exactly the wrong behavior if acted on?",
    answer:
      "I'd still produce the number if asked to. Withholding a requested, accurate number because I disagree with how it might be used isn't my call to make unilaterally. But I'd separately and explicitly flag the concern about what acting on it might incentivize, in plain terms. I wouldn't stay silent about a concern I have, and I wouldn't refuse the request outright either. The goal is making sure the stakeholder makes an informed decision with the full picture, including a consequence they might not have considered. It is not making the decision for them. That would mean quietly shaping or withholding what I deliver, based on my own judgment about what they should want. Those are two very different things. Only the first one is my job here.",
    lookFor: [
      "still provides the accurate requested number rather than unilaterally withholding it",
      "explicitly flags the behavioral/incentive concern rather than staying silent",
      "clearly distinguishes 'informing the decision' from 'making the decision for them', and commits to only the former",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── ai-era (8: 1 fresher, 4 mid, 3 senior) ─────────────────────────
  {
    id: "mis-executive-ai-001",
    role: "mis-executive",
    topic: "ai-era",
    level: "fresher",
    question:
      "Copilot in Excel writes a formula for you instantly. Why would you still want to understand what it wrote, rather than just trusting the output?",
    answer:
      "Whoever presents the number is accountable for it being correct. That's true regardless of whether a person or an AI tool wrote the formula behind it. If a Copilot-written formula is wrong and it ends up in front of a stakeholder, 'the AI wrote it' isn't a defense. A wrong number still went out under your name. Understanding what the formula does also means being able to catch a subtly wrong result on an edge case. This dataset's dirty columns are one such case the AI wasn't necessarily reasoning carefully about. Don't accept a plausible-looking formula at face value just because it was generated instantly and looks syntactically correct.",
    lookFor: [
      "states accountability for a wrong number stays with the person presenting it, regardless of who wrote the formula",
      "explains understanding the formula is what lets you catch a subtly wrong edge case",
      "rejects accepting a plausible-looking AI-generated formula purely because it's syntactically correct",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-ai-002",
    role: "mis-executive",
    topic: "ai-era",
    level: "mid",
    question:
      "An AI tool writes a SQL query for you that runs without error and returns a plausible-looking number. What would you check before trusting it?",
    answer:
      "Running without error only confirms the SQL is syntactically valid. It says nothing about whether the logic is correct. A plausible-looking number is exactly the risk here. An obviously wrong number would at least get caught, while a plausible one might not. I'd check the query's filtering logic directly against this dataset's known issues. Does it handle the text-formatted prices and blank regions correctly, or does it silently drop or miscount those rows the way a naive query would? I'd also independently verify the result against a number computed a different way, even a rough manual spot-check on a handful of rows. I wouldn't trust a single AI-generated query's output just because it executed cleanly.",
    lookFor: [
      "explains running without error only confirms syntax, not logical correctness",
      "explicitly checks the query against this dataset's known dirty-data issues",
      "independently verifies the result rather than trusting a single query's clean execution",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-ai-003",
    role: "mis-executive",
    topic: "ai-era",
    level: "mid",
    question:
      "You ask an AI tool to clean a dataset for you and it reports 'all data cleaned successfully.' What explicitly would you verify before believing that claim?",
    type: "task",
    code: "SELECT\n SUM(CASE WHEN region IS NULL OR TRIM(region) = '' THEN 1 ELSE 0 END) AS unfilled_region,\n SUM(CASE WHEN unit_price LIKE '%$%' THEN 1 ELSE 0 END) AS unstripped_dollar,\n (SELECT COUNT(*) - COUNT(DISTINCT order_id) FROM sales) AS duplicate_count\nFROM sales;",
    answer:
      "A success message from an AI tool is a claim, not a verification. The only way to confirm cleaning worked is checking the specific known issues directly. Count any remaining blank or unfilled region values. Count any unit_price values still containing a stray $. Compare the total row count against the distinct order_id count, to confirm duplicates were removed, not just reported as handled. Run against the raw, uncleaned sales table, this returns the genuine counts still present. 21 unfilled blank regions, 41 unstripped $-prefixed prices, and 20 duplicate rows. That's exactly the check that catches an AI tool's confident but inaccurate 'all cleaned' claim. It catches it before it propagates into a report built on data that was never fixed.",
    lookFor: [
      "treats an AI tool's success claim as unverified until independently checked",
      "writes a concrete query checking for each specific known issue (region, $, duplicates)",
      "explains this explicitly catches a confident-but-wrong claim before it propagates downstream",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-ai-004",
    role: "mis-executive",
    topic: "ai-era",
    level: "mid",
    question:
      "Why should confidential sales or HR data never be pasted into a general public AI chatbot to get help with a formula, even if it would save real time?",
    answer:
      "Confidential business data, real sales figures, headcount, compensation data, pasted into a general public AI tool leaves the company's own controlled environment. It isn't covered by whatever data-handling agreement the company has with its approved tools. That's a real confidentiality exposure, no matter how small the pasted snippet is or how innocent the intent. The right alternative is using a sanitized, structurally identical sample. Fake numbers in the same shape as the real data, the same column names and row structure, help with the formula or query logic itself. That solves the real problem, getting help with the logic, without the real, confidential data ever leaving an approved system.",
    lookFor: [
      "correctly identifies this as a real confidentiality exposure outside the company's approved data-handling agreements",
      "rejects the idea that a small snippet or innocent intent makes it acceptable",
      "proposes a sanitized, structurally identical sample as the real solution",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-ai-005",
    role: "mis-executive",
    topic: "ai-era",
    level: "senior",
    question:
      "An AI-written DAX measure passes a quick visual check — the dashboard number looks reasonable — but is subtly wrong due to a filter-context issue the AI didn't account for. How would you catch this systematically, not just by eyeballing numbers?",
    answer:
      "A subtle filter-context bug in DAX often shows up as a number that's correct in the default, unfiltered view. It's wrong once a specific slicer combination is applied. A single visual check in the default view would never catch that. I'd deliberately test the measure against two or three different filter combinations, including edge cases like a single-region, single-month filter. Then I'd compare each result against an independently computed value for that exact filtered slice, using SQL or Excel as a cross-check. I wouldn't trust the DAX measure to grade its own homework. This is the same reconciliation discipline covered earlier, applied directly to catching a filter-context bug that a plausible-looking default view would otherwise hide entirely.",
    lookFor: [
      "explains a filter-context bug can hide behind a correct-looking default, unfiltered view",
      "proposes deliberately testing multiple filter combinations, not just the default view",
      "cross-checks against an independently computed value using a different tool, not just re-running the same DAX",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },
  {
    id: "mis-executive-ai-006",
    role: "mis-executive",
    topic: "ai-era",
    level: "senior",
    question:
      "Leadership wants to reduce the MIS team's headcount because AI tools now write most of the formulas and queries that used to take analysts hours. What would you want leadership to understand before making that call?",
    answer:
      "AI tools speed up writing the formula or query itself. But writing the code was never the part of the job that took the most judgment. Knowing which question is worth asking. Resolving a stakeholder's ambiguous request into a precise, correct definition. Catching a plausible-looking but wrong AI-generated result before it reaches a decision-maker. Being accountable when a number turns out to be wrong. All of these are still entirely human responsibilities an AI tool doesn't take on, no matter how good it gets at syntax. Reducing headcount on the assumption that AI absorbed the job's hardest parts gets it backwards. It absorbed the part that was already easiest and fastest for a competent analyst. That risks leaving fewer people responsible for exactly the judgment and accountability work that was always the real value, not less of it.",
    lookFor: [
      "distinguishes writing the code (sped up by AI) from the real judgment/accountability work (not replaced)",
      "names concrete still-human responsibilities (ambiguity resolution, catching wrong results, accountability)",
      "names the real risk of the headcount reduction — fewer people for the same amount of judgment work",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-ai-007",
    role: "mis-executive",
    topic: "ai-era",
    level: "senior",
    question:
      "How would you build a habit of validating AI-written formulas and queries into a team's workflow without slowing the team down to the point nobody uses the AI tools at all?",
    answer:
      "The validation habit has to be proportional to risk, not uniform. A quick, low-stakes formula used for a one-off personal check doesn't need the same scrutiny as a query feeding a report leadership will act on. Treating every single AI-assisted output with maximum ceremony is exactly what makes a team quietly stop bothering to validate anything at all. The overhead becomes a tax on using the tool, not a safeguard. I'd build a lightweight default: a quick sanity check against a known value, every time. I'd also build a heavier standard for anything reaching a stakeholder or feeding a recurring report. That beats one uniform process applied regardless of stakes. That's the only version of a validation habit that survives real caseload pressure, instead of getting silently skipped the first time someone's in a hurry.",
    lookFor: [
      "makes validation effort proportional to risk/stakes, not uniform across every use",
      "names the real failure mode of over-ceremony: people quietly stop validating anything",
      "proposes a lightweight default plus a heavier standard for stakeholder-facing/recurring work explicitly",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-ai-008",
    role: "mis-executive",
    topic: "ai-era",
    level: "senior",
    question:
      "What's a concrete type of mistake an AI coding assistant is especially likely to make on a dataset like this one, based on how these tools generally work?",
    answer:
      "An AI assistant trained broadly on clean, well-formed sample data is especially likely to assume columns are already the type they claim to be. It might sum unit_price directly without checking it's stored as text with a stray $ in some rows. A generically reasonable-looking query for 'sum this price column' doesn't know this dataset's quirks, unless explicitly told. That's exactly why checking an AI-generated query against this dataset's three known issues is a more useful validation habit. Reviewing AI output in the abstract is not. Those issues are region blanks, text-formatted prices, and duplicate rows. The mistake is predictable once you know what the tool tends to assume. It is not random.",
    lookFor: [
      "names a concrete, predictable failure type (assuming columns are the clean type they claim to be)",
      "explains why this happens (trained broadly, doesn't know this dataset's specific quirks unprompted)",
      "connects this to checking against the dataset's three specific known issues as the practical validation habit",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── google-sheets (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-gs-001",
    role: "mis-executive",
    topic: "google-sheets",
    level: "fresher",
    question:
      "Why do many Indian employers run their MIS reporting in Google Sheets rather than Excel, and what does that mean for your own skill set as a candidate?",
    answer:
      "Cost and real-time multi-user editing are the two biggest draws, over Excel's licensing and file-locking limits. Example: a 10-person team edits the same budget sheet at once in Google Sheets, with no file-locking conflicts to work around. Common mistake: assuming Excel fluency alone covers every MIS job, and skipping Sheets entirely. Fix: learn QUERY, IMPORTRANGE, and ARRAYFORMULA too, Sheets' own equivalents to a lot of Excel's formula power. Say this in the interview: 'I know Excel and Sheets both, since a lot of real MIS jobs run on Sheets, not Excel.'",
    lookFor: [
      "names concrete reasons employers choose Sheets (cost, licensing, native real-time collaboration)",
      "frames this as a real, practical skill gap for a candidate who only knows Excel",
      "names at least the three specific Sheets functions this topic covers",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-gs-002",
    role: "mis-executive",
    topic: "google-sheets",
    level: "mid",
    question:
      "Write a Google Sheets QUERY formula returning every completed order above $400 in the West region, sorted by revenue descending.",
    type: "task",
    code: "=QUERY(Sales, \"SELECT * WHERE Col10 = 'Completed' AND Col3 = 'West' AND Col6*Col7 > 400 ORDER BY Col6*Col7 DESC\")",
    answer:
      "QUERY uses a real SQL-like language directly inside the formula, filtering and sorting in one step. Example: WHERE filters on status, region, and the computed revenue threshold together, and ORDER BY sorts the result, the same way SQL would. Common mistake: expecting to reference columns by header name, the way SQL normally works. Fix: remember QUERY references columns by position, Col1, Col2, and so on, not by name by default. Say this in the interview: 'QUERY feels like SQL, but columns are Col1, Col2 by position, not by header name.'",
    lookFor: [
      "correctly writes the QUERY formula with the SQL-like WHERE and ORDER BY clauses",
      "explicitly calls out the column-by-position (Col1, Col2...) convention as the key adjustment from SQL/Excel",
      "connects the SQL-like syntax to why it feels familiar to someone who already knows SQL",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-gs-003",
    role: "mis-executive",
    topic: "google-sheets",
    level: "mid",
    question:
      "What does IMPORTRANGE do, and what's the real-world gotcha that trips up a first-time user?",
    answer:
      "IMPORTRANGE pulls a range of cells from a different Google Sheets file, which is how most multi-team Sheets reporting works without copying data by hand. Example: one team's raw data sheet feeds several other teams' reports, pulled in live through IMPORTRANGE. Common mistake: panicking at the #REF! error IMPORTRANGE shows the very first time it runs, thinking the formula itself is broken. Fix: click the cell showing #REF! and use the 'Allow access' prompt it offers, a one-time step linking the two files. Say this in the interview: 'The first-run #REF! isn't a broken formula'. Add that it's Google asking for a one-time click on Allow access. One more real requirement worth naming: whoever's signed in needs at least view access to the source file. Without that, clicking Allow access still won't pull any data through.",
    lookFor: [
      "correctly describes IMPORTRANGE as pulling data from a different Sheets file",
      "names the real multi-team use case this supports",
      "correctly identifies the one-time cross-file authorization step as the real gotcha, not a formula bug",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-gs-004",
    role: "mis-executive",
    topic: "google-sheets",
    level: "senior",
    question:
      "When would building a small Apps Script automation make sense in Google Sheets, versus staying with formulas and manual steps?",
    answer:
      "Apps Script earns its place once the job needs something no formula can do at all. Example: sending an email when a condition is met, or running on a schedule with nobody having the sheet open. Common mistake: reaching for Apps Script for something a formula could already handle, just because it feels more capable. Fix: check whether a formula really can't do it first, before writing any script at all. Say this in the interview: 'I'd only reach for Apps Script once a formula really can't do the job'. One more thing worth saying: a script that sends something externally, or writes data permanently, still needs the same human-checkpoint caution as a VBA macro. Don't give it blind trust just because the code is short.",
    lookFor: [
      "names the genuine limits of formulas that Apps Script is needed for (triggers, external actions, email)",
      "doesn't recommend Apps Script for something a formula could already do",
      "connects the same human-checkpoint caution from the VBA discussion to Apps Script automations",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── power-bi-depth (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-pbd-001",
    role: "mis-executive",
    topic: "power-bi-depth",
    level: "fresher",
    question:
      "Explain a star schema to someone who's only ever worked with one big flat spreadsheet, and why Power BI performs and behaves better once the model is built around one.",
    answer:
      "A star schema organizes data into fact tables, surrounded by dimension tables. Fact tables are the transactional data, like sales, each with a measurable number. Dimension tables are reps, products, and dates, the descriptive context those facts relate to. These connect by relationships, instead of all getting mashed into one wide table repeating the same rep name or product category on every row. This performs better because dimension tables are small, and filtering by them is fast. It behaves more predictably because Power BI's relationship and filter-context model is built around exactly this fact-and-dimension shape. A single giant flat table can still work for small data. But it loses the clean filter propagation a star schema gives for free, once relationships are set up correctly.",
    lookFor: [
      "correctly describes fact tables and dimension tables and the relationship between them",
      "explains the performance benefit (small dimension tables, fast filtering)",
      "explains the behavioral benefit (predictable filter propagation Power BI is built around)",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "fundamentals" },
  },
  {
    id: "mis-executive-pbd-002",
    role: "mis-executive",
    topic: "power-bi-depth",
    level: "mid",
    question:
      "Write a DAX measure using CALCULATE to show total revenue for the West region explicitly, overriding whatever region filter a report viewer might otherwise have applied.",
    type: "task",
    code: 'West Revenue = CALCULATE([Total Revenue], Sales[region] = "West")',
    answer:
      "CALCULATE takes an existing measure and modifies its filter context. Here, it forces the region filter to West, regardless of whatever slicer or filter the report viewer has applied elsewhere on the page. That's exactly the behavior needed for a measure that should always show one specific region's number. It stays a fixed point of comparison, next to whatever region is currently selected. This is the DAX pattern underlying a lot of 'this versus a fixed benchmark' visuals. It shows the currently filtered region's revenue next to a fixed West-region reference point, both on the same visual at once.",
    lookFor: [
      "correctly writes CALCULATE wrapping the existing Total Revenue measure with a fixed region filter",
      "explains CALCULATE overrides whatever filter context the viewer's own slicers have applied",
      "connects this to the real use case of a fixed-benchmark-vs-filtered-selection visual",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pbd-003",
    role: "mis-executive",
    topic: "power-bi-depth",
    level: "mid",
    question:
      "What's the difference between a 'month-to-date' and a 'same period last year' time-intelligence calculation, and when does either one need a date table explicitly marked as the model's official date table?",
    answer:
      "Month-to-date sums a measure from the start of the current month up to whatever date is currently in context. That's useful for tracking an in-progress month against where it should be by this point. Same-period-last-year shifts the entire current filter context back exactly one year, and recomputes the same measure. That's useful for a seasonally sensible comparison, rather than against last month, which might be naturally slower or busier for unrelated seasonal reasons. Marking a table as the official date table isn't universally required for either. Power BI's default calendar-based time intelligence can work without it. It becomes necessary in two cases. One is using the older 'Classic' DAX time-intelligence functions. The other is when the fact-to-date-table relationship is built on a column not typed as a Date. In either of those two cases, skipping the marking step produces an error or a wrong result, not time intelligence in general.",
    lookFor: [
      "correctly distinguishes month-to-date from same-period-last-year",
      "explains why same-period-last-year is a more seasonally meaningful comparison than month-over-month",
      "doesn't overclaim marking as universally required — names the two specific cases where it matters (Classic functions, non-Date relationship key)",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-pbd-004",
    role: "mis-executive",
    topic: "power-bi-depth",
    level: "senior",
    question:
      "What is row-level security (RLS) in Power BI, and when would a Senior MIS Executive need to configure it rather than leaving that to IT?",
    answer:
      "RLS restricts which rows of data a given user can see within the same shared report, tied to who that viewer is. Picture a regional sales manager seeing only their own region's data, in the exact same published report a national sales director views in full. There's no need for a separate report built for each audience. A Senior MIS Executive often ends up owning this configuration, not just IT. Defining the real security rule means deciding which column maps to which user, and by what logic. That requires knowing the data model and the business's organizational structure well enough to get the mapping right. That's closer to an MIS/analytics skill than a pure IT task, even though the underlying workspace permissions and user provisioning might stay with IT.",
    lookFor: [
      "correctly explains RLS as restricting visible rows per user within one shared report",
      "gives a concrete example (regional manager vs. national director on the same report)",
      "explains why the MIS executive, not just IT, often owns the real rule definition",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },
  {
    id: "mis-executive-pbd-005",
    role: "mis-executive",
    topic: "power-bi-depth",
    level: "senior",
    question:
      "A scheduled Power BI refresh through an on-premises gateway starts failing intermittently. What would you check, and why does the gateway explicitly matter here?",
    answer:
      "The gateway is the bridge letting a cloud-hosted Power BI service reach an on-premises data source it otherwise has no network path to. So an intermittent failure often isn't about the report or the data model at all. It's about that bridge's own health. Is the gateway machine up, with enough resources during the scheduled refresh window? Have its credentials to the source system expired or changed? Was network connectivity between the gateway machine and the source briefly interrupted at exactly the scheduled time? I'd check the gateway's own refresh history and error logs, separate from the report's own refresh logs. That's before assuming the problem is in the DAX model or Power Query steps. An intermittent, gateway-specific pattern points away from the report itself entirely. Failing at the same time of day, or alongside other scheduled jobs on the same machine, is that kind of pattern.",
    lookFor: [
      "correctly explains the gateway's role as the bridge to an on-premises source",
      "names concrete gateway-specific causes (machine health, expired credentials, network interruption)",
      "checks the gateway's own logs before assuming the report/DAX model is the problem",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },

  // ───────────────────────── python-for-mis (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-py-001",
    role: "mis-executive",
    topic: "python-for-mis",
    level: "fresher",
    question:
      "What's the pandas equivalent of an Excel VLOOKUP/XLOOKUP, and why is it usually faster for a large dataset?",
    answer:
      "pandas' merge() is the equivalent. It joins two DataFrames on a shared key column. That's the same conceptual operation as a lookup, just applied to the whole table at once, not one lookup formula per row. It's faster on a large dataset because pandas performs the join as a single, optimized bulk operation across the entire table. An Excel lookup formula recalculates row by row. With tens of thousands of rows each running its own lookup, that per-row recalculation overhead adds up. A single bulk merge operation doesn't carry that same overhead.",
    lookFor: [
      "correctly identifies merge() as the pandas equivalent of a lookup",
      "explains the row-by-row vs. bulk-operation distinction",
      "connects this explicitly to why it matters more as data size grows",
    ],
    lesson: { academy: "data", technology: "pandas", section: "fundamentals" },
  },
  {
    id: "mis-executive-py-002",
    role: "mis-executive",
    topic: "python-for-mis",
    level: "mid",
    question:
      "Write pandas code that cleans the unit_price and qty columns and fills blank regions from reps.csv, the same cleaning this track's SQL and Excel answers do.",
    type: "task",
    code: "import pandas as pd\n\n# keep_default_na=False is required here -- without it, pandas reads an\n# empty region cell as NaN (a float), not an empty string, and.strip()\n# on a NaN then crashes with AttributeError instead of just finding ''.\nsales = pd.read_csv('sales.csv', dtype=str, keep_default_na=False)\nreps = pd.read_csv('reps.csv', dtype=str, keep_default_na=False)\n\nsales['unit_price'] = sales['unit_price'].str.strip().str.replace('$', '', regex=False).astype(float)\nsales['qty'] = sales['qty'].str.strip().astype(int)\n\nregion_map = dict(zip(reps['rep_id'], reps['region']))\nsales['region'] = sales.apply(\n lambda r: region_map.get(r['rep_id'], '') if r['region'].strip() == '' else r['region'],\n axis=1,\n)\n\nsales = sales.drop_duplicates(subset=['order_id'])",
    answer:
      "The cleaning logic is conceptually identical to the SQL and Excel versions covered earlier. Strip whitespace and a leading $ before casting unit_price to a real number. Strip and cast qty. Build a rep-to-region lookup dictionary and use it to fill any blank region. Then drop duplicate rows by order_id. This is just expressed in pandas' vectorized string and apply operations, instead of SQL expressions or Excel formulas. keep_default_na=False on the initial read is required, not optional, on this exact dataset. Without it, pandas reads an empty region cell as NaN, a float, not an empty string. Calling .strip() on that NaN crashes with an AttributeError, instead of cleanly finding an empty string to fill. This is confirmed by running this exact code against the real CSV, which fails without that argument and succeeds with it.",
    lookFor: [
      "correctly writes the cleaning steps (strip/replace/cast, region fill via a lookup dict, de-dup)",
      "includes keep_default_na=False and explains why it's required, not optional, on this dataset",
      "explains the logic is conceptually the same as the SQL/Excel versions, just in pandas syntax",
    ],
    lesson: { academy: "data", technology: "pandas", section: "intermediate" },
  },
  {
    id: "mis-executive-py-003",
    role: "mis-executive",
    topic: "python-for-mis",
    level: "mid",
    question:
      "Once cleaned in pandas, how would you write the result back out as an Excel file a non-technical stakeholder can open directly, rather than handing them a CSV?",
    answer:
      "DataFrame.to_excel('report.xlsx', index=False, sheet_name='Cleaned Sales') writes the cleaned DataFrame straight to a real .xlsx file. index=False avoids writing pandas' own internal row index as an extra, meaningless first column. A stakeholder opening the file would otherwise have to ignore or wonder about it. A CSV would technically contain the same data. But handing a non-technical stakeholder a .xlsx file that opens directly into a familiar, already-formatted Excel view is a real usability difference. It's worth the one extra line of code. The alternative makes them open a CSV and deal with Excel's own import quirks on text-formatted columns themselves.",
    lookFor: [
      "correctly uses to_excel with index=False",
      "explains why index=False matters explicitly (avoiding a meaningless extra column)",
      "explains the real usability reason to prefer.xlsx over CSV for this specific audience",
    ],
    lesson: { academy: "data", technology: "pandas", section: "intermediate" },
  },
  {
    id: "mis-executive-py-004",
    role: "mis-executive",
    topic: "python-for-mis",
    level: "senior",
    question:
      "When would you recommend a team move a recurring report from Excel/VBA to a scheduled Python script, and when would that be over-engineering?",
    answer:
      "Python earns its place once the logic outgrows what VBA or Power Query comfortably expresses. Think real branching complexity, calling an external API, or needing a proper scheduler. The alternative is depending on someone's desktop Excel being open at the right time. It also needs the team to have someone who can maintain the Python code going forward. A script nobody on the team can read or debug is a worse long-term position than a slightly clunkier VBA macro the team understands. It's over-engineering when the existing VBA or Power Query solution already works reliably. The main appeal of rewriting it in Python might just be that Python feels more modern. There's no real capability gap or maintenance problem driving the change. Rewriting a working thing for its own sake, with no team member who'll own the new version, is a bad trade. It swaps a known-working tool for a new one nobody's fully equipped to keep running.",
    lookFor: [
      "gives concrete signals favoring Python (real complexity, external APIs, scheduler-driven reliability)",
      "requires real team capability to maintain the Python code, not just technical appeal",
      "names over-engineering explicitly as rewriting a working solution with no real capability gap driving it",
    ],
    lesson: { academy: "data", technology: "pandas", section: "advanced" },
  },

  // ───────────────────────── domain-modules: sales (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-dom-sales-001",
    role: "mis-executive",
    topic: "domain-modules-sales",
    level: "fresher",
    question: "What's 'run-rate,' and why is it a risky number to present without context?",
    answer:
      "Run-rate takes a partial period's results and projects them forward, as if the rest of the period, or a future period, will perform identically. A week's sales multiplied out to an annual figure is one example. It's risky to present without context because it silently assumes the partial period is representative. That's often false, for exactly the reasons that make a number interesting in the first place. A strong week might include a one-time bulk order that won't repeat. A weak week might reflect a holiday slowdown, not a genuine trend. Presenting a run-rate number without naming that assumption invites a mix-up. A listener can mistake 'if this pace holds' for 'this is what will happen.' Those are very different claims.",
    lookFor: [
      "correctly defines run-rate as projecting a partial period forward",
      "names a concrete reason the partial period might not be representative",
      "explains the risk of presenting it without naming the underlying assumption explicitly",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-dom-sales-002",
    role: "mis-executive",
    topic: "domain-modules-sales",
    level: "mid",
    question:
      "Write a formula computing each rep's achievement percentage against their monthly target, using this dataset's `sales.csv` and `targets.csv`.",
    type: "task",
    code: '=SUMIFS(Sales[line_total], Sales[rep_id], A2, Sales[month], B2, Sales[status], "Completed") / XLOOKUP(A2&B2, Targets[rep_id]&Targets[month], Targets[target_amount])',
    answer:
      "The numerator sums this rep's completed revenue for the specific month using SUMIFS, the same cleaned-revenue pattern used throughout this track. The denominator looks up that rep and month's target from targets.csv, using a concatenated-key XLOOKUP, rep_id and month joined together as one lookup value. The target table's natural key is the combination of both, not either column alone. Concatenating both into one lookup value is the standard Excel pattern for a lookup matching on more than one column. It avoids building a full two-way INDEX/MATCH structure. Dividing the two gives achievement as a decimal, which would typically be formatted as a percentage for display.",
    lookFor: [
      "correctly builds the SUMIFS numerator for the rep/month completed revenue",
      "correctly uses a concatenated-key lookup for the two-column match against the target table",
      "explains why concatenation is the standard pattern here rather than a full two-way INDEX/MATCH",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-sales-003",
    role: "mis-executive",
    topic: "domain-modules-sales",
    level: "mid",
    question:
      "A rep's achievement percentage looks unusually high this month. Before congratulating them, what would you check explicitly given this dataset's known issues?",
    answer:
      "Given this dataset's known issues, the first check is whether any of this rep's orders this month are duplicates double-counted into revenue. An unusually high number is exactly the pattern a duplicate-row inflation would produce. It looks like genuine over-performance, not an obvious error. The second check is whether the target itself for this rep-month combination was correctly looked up. A lookup failure returning a wrong or much smaller target would also inflate the achievement percentage, even with a completely correct revenue numerator. Both checks are fast and specific. If either one is the real cause, the real story isn't over-performance at all.",
    lookFor: [
      "explicitly checks for duplicate-row inflation in this rep's revenue, tied to this dataset's known issue",
      "explicitly checks whether the target lookup itself resolved correctly for this rep-month",
      "frames both as fast, specific checks before accepting the number as genuine over-performance",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-sales-004",
    role: "mis-executive",
    topic: "domain-modules-sales",
    level: "senior",
    question:
      "How would you design a sales leaderboard that motivates healthy competition without encouraging reps to game the specific metric being measured?",
    answer:
      "Any single metric a leaderboard ranks on will eventually get optimized for exactly as written, not for what it was meant to represent. Ranking purely on revenue can incentivize pushing deep discounts to close more volume at the expense of margin. Or it can incentivize front-loading deals into the current period, at the expense of the next one. A leaderboard pairing the headline metric with at least one guardrail metric shown alongside it makes the gaming behavior visible instead of hidden. Margin, or a measure of deal quality, are good guardrail examples. A rep optimizing the headline number at the guardrail's expense shows up clearly in the combined view. It no longer looks like a clean win in isolation. The real design skill is anticipating which behavior a given metric would reward if optimized for literally. Decide whether that behavior is worth incentivizing before publishing the leaderboard, not after noticing the gaming months later.",
    lookFor: [
      "explains any single metric will eventually get gamed as literally written",
      "proposes a guardrail metric shown alongside the headline one to make gaming visible",
      "frames anticipating the literal-optimization behavior upfront as the real design skill, not a reaction after the fact",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── domain-modules: finance (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-dom-fin-001",
    role: "mis-executive",
    topic: "domain-modules-finance",
    level: "fresher",
    question:
      "What's an AR (accounts receivable) ageing bucket, and why does a finance team track it instead of just tracking total outstanding receivables?",
    answer:
      "An AR ageing bucket groups outstanding invoices by how long they've been unpaid: current, 30 days, 60 days, 90+ days overdue. That's instead of reporting one combined total. This matters because a single total treats a $50,000 invoice one day overdue the same as a $50,000 invoice 120 days overdue. Those represent very different collection risk and urgency. The ageing breakdown tells a finance team where to focus collection effort, and how much bad-debt risk is building up in the oldest bucket. The combined total alone completely hides that.",
    lookFor: [
      "correctly defines AR ageing buckets as grouping by how long an invoice has been outstanding",
      "explains why a single combined total hides meaningfully different risk levels",
      "connects this to real collection-effort prioritization, not just a reporting preference",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-dom-fin-002",
    role: "mis-executive",
    topic: "domain-modules-finance",
    level: "mid",
    question:
      "Write a formula that buckets each order into an ageing category based on days since order date, assuming 'unpaid' tracking for Pending orders explicitly.",
    type: "task",
    code: '=IFS([@status]<>"Pending", "", TODAY()-[@order_date]<=30, "Current", TODAY()-[@order_date]<=60, "30-60 days", TODAY()-[@order_date]<=90, "60-90 days", TRUE, "90+ days")',
    answer:
      "The first IFS condition filters out anything that isn't Pending, returning a blank for Completed or Cancelled orders. Ageing buckets only make sense for unpaid, still-open orders. From there, each subsequent condition checks an increasingly wider day-count threshold. IFS evaluates top to bottom and stops at the first true condition. So the order of these thresholds, smallest to largest, has to be correct. It's the same way the earlier CASE-bucket SQL question's condition order mattered. The final TRUE condition catches everything beyond 90 days, as the open-ended oldest bucket.",
    lookFor: [
      "correctly filters to Pending-only orders first before bucketing",
      "correctly orders the day-count thresholds from smallest to largest",
      "connects the ordering requirement to the same principle covered in the earlier SQL CASE bucket example",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-fin-003",
    role: "mis-executive",
    topic: "domain-modules-finance",
    level: "mid",
    question:
      "What's the difference between a budget-vs-real variance report and simply showing this month's actuals alongside last month's actuals?",
    answer:
      "Budget-vs-real compares real performance against a deliberate plan set in advance. It tells you whether the business is executing against its own stated expectations. A budget variance report answers 'are we doing what we said we'd do'. It doesn't answer 'are we doing better or worse than before'. Actuals-vs-actuals, this month against last month, answers a different question about trend and momentum. A month can look fine against last month's actuals, while still badly missing its own budget, or vice versa. The prior month's real performance and this month's planned target are two completely independent reference points. They can diverge from each other in either direction.",
    lookFor: [
      "correctly distinguishes the two as answering different questions",
      "explains budget-vs-real measures execution against a stated plan",
      "gives the concrete example of a month that could look fine against one comparison but miss the other",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-fin-004",
    role: "mis-executive",
    topic: "domain-modules-finance",
    level: "senior",
    question:
      "Finance's revenue number and your MIS revenue number don't match for the same month. How would you lead the reconciliation rather than just re-running your own query and hoping it matches theirs?",
    answer:
      "I'd start by getting finance's real definition and methodology on the table, not just their number. Are they recognizing revenue on an accrual basis tied to invoicing? Or a different recognition point than the order-completion basis an operational sales report typically uses? A genuine accounting-versus-operational revenue-recognition difference is one of the most common reasons two individually correct numbers for 'the same month's revenue' legitimately differ. No amount of re-running my own query would ever converge on their number if that's the real cause. Once both methodologies are on the table side by side, the reconciliation becomes a specific, answerable question. Which line items recognize differently, and by how much? That beats an open-ended 'why don't these match,' which invites each side to just keep re-checking their own number in isolation.",
    lookFor: [
      "proactively gets finance's real definition/methodology, not just their number",
      "names revenue-recognition timing as a common, legitimate cause of two correct-but-different numbers",
      "converts the reconciliation into a specific, line-item-level question rather than an open-ended mismatch",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── domain-modules: hr (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-dom-hr-001",
    role: "mis-executive",
    topic: "domain-modules-hr",
    level: "fresher",
    question:
      "What's the standard way to calculate an attrition rate, and what's a common mistake in how the denominator gets chosen?",
    answer:
      "Attrition rate is typically the number of employees who left during a period, divided by the average headcount over that period. It's expressed as a percentage. Using an average, rather than a single point-in-time headcount, smooths out the effect of headcount itself changing during the measured period. A common mistake is using the headcount at the end of the period as the denominator instead of an average. That can meaningfully distort the rate in either direction, during a period of fast hiring or fast departures. The ending headcount might look very different from what the workforce looked like, on average, during the period attrition is being measured against.",
    lookFor: [
      "correctly describes the standard formula (departures over average headcount)",
      "explains why an average, not a single point-in-time count, is used",
      "names using end-of-period headcount as the specific common mistake",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-dom-hr-002",
    role: "mis-executive",
    topic: "domain-modules-hr",
    level: "mid",
    question:
      "Write a formula computing headcount by region, using the `reps.csv` file as a stand-in for an HR headcount table.",
    type: "task",
    code: '=COUNTIFS(Reps[region], "East")',
    answer:
      "This is a straightforward COUNTIFS on the region column, the same pattern used throughout this track. The only thing worth flagging for a headcount report is whether every row in the source table represents a current, active employee or rep. A headcount table that still includes departed reps, with no status flag to filter on, would overstate current headcount. It's the same way an un-filtered sales table overstates current revenue. A real HR headcount table would typically need a status or active-flag column this simplified reps.csv stand-in doesn't have. That's worth naming as a real gap between this practice dataset and a real HR system.",
    lookFor: [
      "correctly writes the COUNTIFS for region-based headcount",
      "raises the active/departed-employee filtering concern a real headcount table would need",
      "explicitly names the gap between this simplified dataset and a real HR system's headcount table",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-hr-003",
    role: "mis-executive",
    topic: "domain-modules-hr",
    level: "mid",
    question:
      "A headcount report by region looks stable month over month, but attrition and new hires are both happening. Is a stable headcount number alone good evidence that nothing concerning is happening?",
    answer:
      "No. A stable net headcount can hide a lot of underlying churn. Departures and new hires can offset each other in the raw count, while still representing a real problem. Think of a team replacing experienced people with new hires faster than is healthy. It loses institutional knowledge the stable headcount number doesn't reflect at all. Look past a stable total by also tracking attrition and new-hire counts as their own separate numbers, not just netted against each other. Two very different underlying situations, genuine stability, and high churn that happens to balance out, can produce the exact same stable headcount total. The total alone doesn't distinguish between them.",
    lookFor: [
      "correctly rejects a stable net headcount as sufficient evidence of underlying stability",
      "gives a concrete example of what a stable total could be hiding (high churn balancing out)",
      "recommends tracking attrition and new hires as separate numbers, not just the net total",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-hr-004",
    role: "mis-executive",
    topic: "domain-modules-hr",
    level: "senior",
    question:
      "HR data is more sensitive than sales data. How would you handle an ad-hoc request for a headcount-and-attrition cut broken down by a small team, where individual employees could potentially be identified from the aggregated numbers?",
    answer:
      "The real risk with HR data is that aggregation itself can fail to anonymize anything once a group gets small enough. A 'department attrition rate' for a team of three people effectively reveals exactly who left. That's true even though the report technically only shows a percentage, not a name. Before producing a cut like this, I'd check whether the requested breakdown is granular enough to functionally identify an individual, despite being nominally aggregated. If it is, I'd raise that with whoever requested it, and with HR. I would not produce the cut as requested and treat 'it's just a percentage, not a name' as sufficient cover. The aggregation level, not just the absence of a literal name column, is what determines whether a cut is anonymized or just technically so.",
    lookFor: [
      "identifies that aggregation can fail to anonymize once a group is small enough",
      "checks the requested granularity against this risk before producing the cut",
      "raises the concern proactively rather than treating 'no name column' as sufficient cover",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── domain-modules: operations (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-dom-ops-001",
    role: "mis-executive",
    topic: "domain-modules-operations",
    level: "fresher",
    question:
      "What's the difference between TAT (turnaround time) and SLA (service level agreement) compliance, as two related but distinct operational metrics?",
    answer:
      "TAT measures how long something took. It's the real, observed duration from a process starting to it finishing, like how long an order took from placement to fulfillment. SLA compliance measures whether that observed duration met a pre-agreed commitment, like 'ship within 3 business days.' TAT is a raw measurement. SLA compliance is a pass/fail judgment of that measurement against a target. A process can have a perfectly reasonable average TAT, while still having a meaningful number of individual SLA breaches hiding inside that average. That's exactly why both numbers matter together, not either one alone.",
    lookFor: [
      "correctly distinguishes TAT as a raw measurement from SLA compliance as a pass/fail judgment against a target",
      "explains both are needed since a reasonable average can hide individual breaches",
      "gives a concrete example of each",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-dom-ops-002",
    role: "mis-executive",
    topic: "domain-modules-operations",
    level: "mid",
    question:
      "This dataset has no separate fulfillment-date column to measure true SLA turnaround against — write a SQL query that at least shows each completed order's age in days relative to the most recent order date in the whole dataset, as a simple recency measure, and explain what a real SLA query would need beyond what's available here.",
    type: "task",
    code: "SELECT order_id, order_date,\n CAST(julianday((SELECT MAX(order_date) FROM sales_clean)) - julianday(order_date) AS INTEGER) AS days_before_latest_order\nFROM sales_clean\nWHERE status = 'Completed'\nORDER BY days_before_latest_order DESC\nLIMIT 5;",
    answer:
      "julianday() converts a date string into a numeric day count SQLite can subtract directly. That's how a day-difference between two dates gets computed in SQLite. On SQL Server this would typically be DATEDIFF(day, order_date, reference_date). On MySQL, it's DATEDIFF(reference_date, order_date). Both have a different argument order and function name than SQLite's julianday subtraction. This specific query only measures recency relative to the dataset's own latest order, not true SLA turnaround, because sales.csv has no fulfillment-date column. A real SLA compliance query needs a real fulfillment or ship-date timestamp to compare against order_date, which this practice dataset doesn't carry. Naming that real limitation is a better answer than quietly writing a query that looks like it measures SLA compliance, but measures something else.",
    lookFor: [
      "correctly uses julianday for the date-difference calculation in SQLite",
      "names the correct SQL Server (DATEDIFF) and MySQL (DATEDIFF, different argument order) equivalents",
      "explicitly names what a real SLA query would need that this dataset doesn't have, rather than quietly overstating what the query measures",
    ],
    lesson: { academy: "data", technology: "sql", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-ops-003",
    role: "mis-executive",
    topic: "domain-modules-operations",
    level: "mid",
    question:
      "An operations dashboard shows SLA compliance improving every month for six months straight. Is that unambiguously good news?",
    answer:
      "Not necessarily on its own. A steadily improving compliance rate is worth checking against whether the SLA threshold itself stayed the same over those six months. A target quietly loosened at some point would produce the same improving-looking trend line, with no real operational improvement behind it. It's also worth checking whether order volume or mix changed in a way that made the existing SLA easier to hit. A shift toward simpler, faster-to-fulfill order types isn't the same kind of genuine improvement. Fulfilling the same order mix faster, through a real process change, is the real thing. A good trend, and a trend that only looks good because the measuring stick or the inputs changed, can produce an identical-looking chart.",
    lookFor: [
      "checks whether the SLA threshold itself changed during the period before trusting the trend",
      "checks whether order volume/mix shifted in a way that made the existing SLA easier, not operations improving",
      "explains both could produce an identical-looking improving trend without genuine operational improvement",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-ops-004",
    role: "mis-executive",
    topic: "domain-modules-operations",
    level: "senior",
    question:
      "How would you design an operations dashboard that surfaces a developing SLA problem early, rather than only showing it once the monthly compliance number has already dropped?",
    answer:
      "A monthly compliance percentage is a lagging indicator by construction. It only moves once enough individual breaches have already accumulated within the month. So a developing problem is invisible until it's already partly baked into that month's number. I'd pair the lagging monthly metric with a leading indicator tracked at a finer time grain. Think of a rolling 7-day compliance rate, or a count of orders currently approaching the SLA threshold but not yet breached. That surfaces a developing problem, a specific product category or region starting to slip, while there's still time to intervene within the same month. It beats discovering it for the first time once the whole month's number has already dropped.",
    lookFor: [
      "correctly identifies the monthly compliance rate as a lagging indicator by construction",
      "proposes a finer-grain leading indicator (rolling window, at-risk-but-not-yet-breached count)",
      "explains why this allows intervention within the same period rather than discovering the problem after the fact",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── governance-scale (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-govs-001",
    role: "mis-executive",
    topic: "governance-scale",
    level: "fresher",
    question:
      "What's a data dictionary, and why would a team maintain one even for a dataset as small as this track's practice files?",
    answer:
      "A data dictionary is a document listing every table and column a team works with. It covers what each one means, where it comes from, and any known quirks. This track's Fundamentals page does exactly this informally for the practice dataset. It describes what region and unit_price mean, and the specific data-quality issues each has. Even a small dataset benefits from this the moment more than one person works with it. 'What does this column mean, and is it clean' is a question that otherwise gets answered differently by each person who encounters it. It gets answered through word of mouth or trial and error, instead of one written, shared, authoritative answer everyone can check.",
    lookFor: [
      "correctly describes a data dictionary's purpose and contents",
      "connects it directly to this track's own Fundamentals page as a concrete, informal example",
      "explains why even a small dataset benefits once more than one person works with it",
    ],
    lesson: { academy: "data", technology: "sql", section: "fundamentals" },
  },
  {
    id: "mis-executive-govs-002",
    role: "mis-executive",
    topic: "governance-scale",
    level: "mid",
    question:
      "A workbook with dozens of SUMIFS formulas across many sheets has started taking noticeably longer to open and recalculate. What would you check for performance, beyond just the formulas themselves?",
    answer:
      "Volatile functions, TODAY(), NOW(), RAND(), OFFSET(), and a few others, recalculate on essentially every single change to the workbook. They don't just recalculate when their own direct inputs change. So even one or two of these, scattered across a large workbook, can force a full recalculation storm on every edit. That holds regardless of how efficient the other formulas are. I'd search the workbook for volatile function usage first. Replace an unnecessary TODAY() reference used for display purposes with a value that doesn't need to recalculate constantly. That can meaningfully speed up a sluggish workbook with very little real formula rewriting. That's often more effective than optimizing the SUMIFS formulas themselves, which usually aren't the real bottleneck once a volatile function is scattered through the sheet.",
    lookFor: [
      "correctly names volatile functions and explains why they trigger full recalculation on any edit",
      "names specific examples (TODAY, NOW, RAND, OFFSET)",
      "recommends checking for volatile functions before assuming the SUMIFS formulas themselves are the bottleneck",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-govs-003",
    role: "mis-executive",
    topic: "governance-scale",
    level: "mid",
    question:
      "What's the difference between the Data Model/Power Pivot and just having several separate pivot tables each built on their own copy of the data?",
    answer:
      "The Data Model, Power Pivot, holds one shared, relationship-aware copy of the data. Multiple pivot tables and visuals can all reference it at once, with relationships between tables defined once centrally. Several separate pivot tables, each built on their own independent range or copy of the source data, have no awareness of each other at all. A correction or refresh to one doesn't propagate to the others, unless each one is separately rebuilt or re-pointed. This matters directly for consistency. A workbook with several independent pivot-table copies of similar data is exactly the kind of setup that invites drift. Two of them can quietly fall out of sync over time. The shared Data Model approach prevents that by construction, since there's only one underlying copy for all of them to reference.",
    lookFor: [
      "correctly describes the Data Model as one shared, relationship-aware source multiple visuals reference",
      "correctly describes independent pivot tables as having no awareness of each other",
      "connects this to the real consistency risk of drift between separate copies over time",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-govs-004",
    role: "mis-executive",
    topic: "governance-scale",
    level: "senior",
    question:
      "How would you design access control for a shared reporting workbook so that people with view-only needs can't accidentally break a formula, without locking it down so tightly that nobody can maintain it either?",
    answer:
      "The right design separates roles, instead of treating 'can open the file' as one binary permission. Protect sheets or cells for the calculation and formula layer. Add explicit, narrow unlocked input ranges for whatever needs manual entry. That lets a view-only user interact with exactly the parts of the sheet meant for them. They can't accidentally overwrite a formula they didn't even know was there. The maintainer role needs a separate, less restricted path to edit the protected formula layer, when a real change is needed. That path has to exist and be documented, not improvised each time. Otherwise, protection meant to prevent accidental damage ends up preventing legitimate maintenance too. It gets quietly worked around, defeating the whole point of setting it up.",
    lookFor: [
      "separates roles rather than treating access as one binary permission",
      "proposes protected formula layers with narrow, explicit unlocked input ranges",
      "insists the maintainer path must be documented and real, not improvised, or the protection gets worked around",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-govs-005",
    role: "mis-executive",
    topic: "governance-scale",
    level: "senior",
    question:
      "A critical reporting workbook has no version history beyond whatever's in the file's own save history, and a formula broke two weeks ago with nobody noticing until now. How would you build an audit trail that would have caught this sooner?",
    answer:
      "Relying on a file's own save history as the only record of change leaves no way to see what changed between any two versions. Manually comparing them cell by cell is the only option. That's exactly why a break two weeks old went unnoticed. Nobody was actively diffing versions; they were just trusting the sheet kept working. A real audit trail needs two things this setup lacked. First, a deliberate changelog: even a simple dated note of what changed and why, kept alongside the file. That lets a human reviewing history understand what happened without reverse-engineering it from raw version diffs. Second, an automated validation check that runs on a schedule and alerts on an unexpected result. That's the same kind of ongoing check covered earlier for data-quality regressions. It's what catches a break the same week it happens, not two weeks later when someone finally notices by chance.",
    lookFor: [
      "identifies the real gap: no way to understand what changed without manual diffing",
      "proposes a deliberate, human-readable changelog alongside raw version history",
      "proposes an automated validation check as what catches the break promptly, connecting to the earlier regression-check discussion",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── senior-responsibilities (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-sr-001",
    role: "mis-executive",
    topic: "senior-responsibilities",
    level: "fresher",
    question:
      "What's the real purpose of writing a SOP (standard operating procedure) for a recurring report, beyond just 'documentation for its own sake'?",
    answer:
      "A SOP's real purpose is making a recurring report survivable past the one person who currently knows how to build it. Say the person who normally produces a monthly report is out sick or leaves the team. A written SOP lets someone else reproduce the report correctly. That includes the cleaning steps and known quirks that aren't obvious just from the finished output. Without one, that knowledge lives only in one person's head. That is a real single point of failure for something the business depends on every single month. It is not an abstract documentation nicety.",
    lookFor: [
      "correctly frames the real purpose as survivability beyond one specific person",
      "connects this to a concrete scenario (the usual person being unavailable)",
      "rejects 'documentation for its own sake' as the real justification",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-sr-002",
    role: "mis-executive",
    topic: "senior-responsibilities",
    level: "mid",
    question:
      "A junior analyst's report has the right final numbers but was built in a fragile, hard-to-maintain way (hardcoded values, formulas that would break if a row were inserted). How do you give feedback on this?",
    answer:
      "I'd separate the two things clearly, not treat them as one verdict. The numbers being right is real, genuine credit. Conflating 'this has a structural problem' with 'this is wrong' would be both inaccurate and discouraging in a way that doesn't help. The structural fragility is still worth raising directly, with a concrete example of what would break and why. What happens the first time someone inserts a row, or the source data shifts slightly? Frame it as 'here's what happens next time the data changes'. Don't use a vague 'this isn't built well'. A specific, concrete failure scenario teaches the lesson. A general comment about code quality doesn't point at anything the junior analyst can act on directly.",
    lookFor: [
      "separates 'numbers are right' (genuine credit) from 'structure is fragile' (a real, separate issue)",
      "gives the feedback with a concrete example of what would break and why",
      "frames the fix around what to do differently, not a vague quality judgment",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-sr-003",
    role: "mis-executive",
    topic: "senior-responsibilities",
    level: "mid",
    question:
      "You get three urgent ad-hoc requests from three different stakeholders at the same time, each claiming theirs is the priority. How do you decide what to work on first?",
    type: "scenario",
    answer:
      "Everyone claiming top priority at once usually means priority hasn't been arbitrated by anyone with the standing to decide between competing claims. The first move is surfacing that directly, not silently picking one by gut feel and hoping the other two don't notice or mind. A quick message to whoever can weigh the three requests against each other resolves this far faster, with less resentment. A shared manager, or the stakeholders themselves briefly looped in together, can do that weighing. That beats guessing wrong and redoing the prioritization after already starting on the wrong one. Without that kind of quick arbitration available in the moment, a reasonable fallback is transparency. Tell all three the real constraint: one person, three urgent asks. Give a realistic, specific sequence and timing for each. Don't quietly work on one while the other two assume theirs is already in progress.",
    lookFor: [
      "surfaces the conflicting-priority problem directly rather than silently guessing",
      "proposes real arbitration (a shared manager or looping stakeholders together) as the first move",
      "falls back to transparent, specific sequencing and timing if no arbitration is available in the moment",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-sr-004",
    role: "mis-executive",
    topic: "senior-responsibilities",
    level: "senior",
    question:
      "How would you structure a request-intake process for an MIS team so that ad-hoc requests stop constantly interrupting the team's planned work, without becoming so bureaucratic that urgent requests get stuck in a queue?",
    answer:
      "The real design problem is that most intake processes fail by picking one extreme. Either every request goes through the same heavyweight ticket-and-approval process, which urgent requests can't tolerate. Or every request can interrupt anyone at any time, causing the constant-interruption problem in the first place. A workable middle ground separates requests by real urgency and size at intake. Build a quick, lightweight path for small, time-sensitive asks, that doesn't need the same ceremony as a larger recurring-report request. Build a queued, planned path for anything not truly urgent. Add a clear, published definition of what counts as each category. That stops stakeholders from being tempted to mislabel a non-urgent request as urgent, just to skip the queue. That published definition matters as much as the two paths themselves. Without it, the lightweight path quietly becomes the default path everyone routes through, regardless of real urgency.",
    lookFor: [
      "identifies the failure mode of picking one extreme (all heavyweight or all interrupt-driven)",
      "proposes separating requests into a lightweight urgent path and a queued planned path",
      "insists on a clear, published definition of urgency, explaining why its absence would undermine the whole system",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-sr-005",
    role: "mis-executive",
    topic: "senior-responsibilities",
    level: "senior",
    question:
      "What does it mean to be accountable for a number, as a senior MIS executive, beyond just 'making sure the formula is correct'?",
    answer:
      "Being accountable for a number means standing behind it under real scrutiny. It means explaining exactly where it came from, and what assumptions and cleaning decisions went into it. It means explaining what it does and doesn't include, when a stakeholder challenges it in a meeting. That's more than just having privately checked the formula was syntactically correct before sending it. It also means being the one who raises a concern proactively. That applies when a number might be misunderstood, or might incentivize the wrong behavior if acted on, as covered earlier. Don't treat 'I calculated it correctly' as the full scope of the responsibility. Don't let however it gets used afterward be someone else's problem entirely. The formula being right is necessary. But it's the smaller part of what accountability for a number requires.",
    lookFor: [
      "defines accountability as standing behind the number under real scrutiny, not just formula correctness",
      "connects this to proactively raising misunderstanding/misuse concerns, consistent with the earlier stakeholder-handling answer",
      "explicitly frames formula correctness as necessary but the smaller part of the real responsibility",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── additional hands-on tasks ─────────────────────────
  {
    id: "mis-executive-gov-007",
    role: "mis-executive",
    topic: "excel-governance",
    level: "mid",
    question:
      "Set up data validation restricting a 'region' input cell to only the four real region values, and explain what happens if someone pastes an invalid value in anyway.",
    type: "task",
    code: "Data > Data Validation > Allow: List > Source: =Regions (a named range containing East, West, North, South)",
    answer:
      "Data validation with a List source restricts what a user can type or select through the drop-down to exactly the named range's values. That source should point at a maintained list, a named range or table column, not a hardcoded, typed-out list of the four region names. Adding a fifth region later then only means updating the named range once, not hunting down every cell with the validation rule applied. The real gap worth naming: data validation only stops typing or selecting an invalid value through the normal UI. It does not stop a pasted value from a different source. That can bypass the validation rule entirely, landing an invalid region in the cell with no warning. That's exactly the kind of gap a reconciliation or validation check elsewhere in the workbook needs to catch separately.",
    lookFor: [
      "correctly sets up List validation sourced from a maintained named range, not a hardcoded list",
      "explains why a named range source is better than hardcoding the four values directly",
      "names the real gap: pasting can bypass validation entirely, unlike typing or selecting",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-hr-005",
    role: "mis-executive",
    topic: "domain-modules-hr",
    level: "mid",
    question:
      "Write a formula computing attrition rate for a region, given a count of departures in one cell and headcount at the start and end of the period in two others.",
    type: "task",
    code: "=Departures / AVERAGE(HeadcountStart, HeadcountEnd)",
    answer:
      "AVERAGE of the start and end headcount is a simple approximation of the average headcount over the period. Divide departures by that average, not by either the start or end count alone. That matches the standard attrition-rate definition covered earlier, which calls for an average, not a single point-in-time headcount. This simple two-point average is a reasonable approximation for a short period like a month. A longer period with more volatile headcount changes within it would benefit from a more granular average across more than just the two endpoints. That's worth noting as a real limitation of this formula, not treating the two-point average as exact for every situation.",
    lookFor: [
      "correctly divides departures by the average of start and end headcount, not either endpoint alone",
      "connects this to the standard attrition-rate definition's average-headcount requirement",
      "names the real limitation of a two-point average over a longer or more volatile period",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-dom-sales-005",
    role: "mis-executive",
    topic: "domain-modules-sales",
    level: "senior",
    question:
      "Write a SQL query showing revenue and number of distinct selling reps per product category, for completed orders, to check whether any category's revenue is concentrated in too few reps.",
    type: "task",
    code: "SELECT category,\n COUNT(DISTINCT rep_id) AS reps_selling,\n ROUND(SUM(qty * unit_price * (1 - discount_pct / 100.0)), 2) AS revenue\nFROM sales_clean\nWHERE status = 'Completed'\nGROUP BY category\nORDER BY revenue DESC;",
    answer:
      "COUNT(DISTINCT rep_id) alongside the revenue total answers a different question than revenue alone. Is a category's revenue spread across many reps, or concentrated in just one or two? That matters for business-continuity risk, since losing one rep shouldn't mean losing most of a category's revenue. The revenue number alone can't show that. Run against the real dataset, all three categories, Hardware at $233,434.58, Services at $168,090.15, Electronics at $149,061.70, show all 16 reps selling into them. That's a healthy, low-concentration-risk result here. It's worth stating plainly when a check comes back clean, not only reporting when something looks concerning.",
    lookFor: [
      "correctly adds COUNT(DISTINCT rep_id) alongside the revenue aggregation",
      "explains the business-continuity reasoning behind checking concentration, not just revenue",
      "states the real, verified result and explicitly notes it came back healthy rather than only reporting problems",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },

  // ───────────────────────── banking-mis (6: 2 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-bnk-001",
    role: "mis-executive",
    topic: "banking-mis",
    level: "mid",
    type: "task",
    question:
      "Write an approximate-match formula returning an RM's incentive rate from a slab table (0% achievement -> 0%, 80% -> 1%, 100% -> 2%, 120% -> 3.5%), given their achievement percentage in A2.",
    code: "=XLOOKUP(A2, IncentiveSlabs[achievement_pct], IncentiveSlabs[incentive_rate], 0, -1)",
    answer:
      "The -1 match mode finds the highest slab the achievement percentage clears. Example: 95% clears the 80% slab but not the 100% one, so the rate is 1%. 105% clears 100%, so the rate is 2%. Common mistake: using exact match, which returns an error for any percentage that isn't exactly 0, 80, 100, or 120. Fix: match mode -1 always picks the band below, not an exact hit. Say this in the interview: 'I use -1 match mode because achievement rarely lands exactly on a slab boundary.'",
    lookFor: [
      "correctly uses XLOOKUP's -1 match mode for an approximate, band-based lookup",
      "gives a concrete example of a percentage landing inside a band, not on a boundary",
      "explains why exact match would fail for almost every real achievement number",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-bnk-002",
    role: "mis-executive",
    topic: "banking-mis",
    level: "mid",
    type: "task",
    question: "Write the same incentive-slab lookup using SUMPRODUCT instead of XLOOKUP, for a version of Excel that doesn't have it.",
    code: "=INDEX(IncentiveSlabs[incentive_rate], SUMPRODUCT((A2>=IncentiveSlabs[achievement_pct])*1))",
    answer:
      "SUMPRODUCT counts how many slab thresholds the achievement percentage clears, and INDEX uses that count as a row position. Example: at 105%, it clears 3 thresholds, 0, 80, and 100, so INDEX returns the 3rd rate, 2%. Common mistake: assuming SUMPRODUCT alone returns the rate, when it only returns the count. INDEX does the real retrieval. Fix: always pair SUMPRODUCT's count with INDEX to pull the matching rate. Say this in the interview: 'SUMPRODUCT counts matching slabs, INDEX turns that count into the real rate.'",
    lookFor: [
      "correctly uses SUMPRODUCT to count cleared thresholds, and INDEX to retrieve the rate",
      "gives a concrete worked example (105% clearing 3 thresholds)",
      "explains SUMPRODUCT alone only returns a count, not the final rate",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-bnk-003",
    role: "mis-executive",
    topic: "banking-mis",
    level: "mid",
    type: "task",
    question: "Write a goal-sheet % achievement formula that doesn't crash when a rep's target is 0.",
    code: '=IFERROR(C2/D2, "No target set")',
    answer:
      "Dividing by a zero target produces a #DIV/0! error, and IFERROR catches it with a clear message instead. Example: run against the real dataset, rep R001's March target was $91,895 against $5,817.50 completed. That's a real 6.33% achievement. A target of 0 instead correctly returns 'No target set'. Common mistake: leaving the formula unprotected, so one rep with no target set breaks the whole sheet with a visible error. Fix: wrap every target-based division in IFERROR with a specific message. Say this in the interview: 'A zero target shouldn't crash the sheet. IFERROR turns it into a clear, readable message.'",
    lookFor: [
      "correctly wraps the division in IFERROR with a specific, readable message",
      "states the real, verified example from the dataset (R001, 6.33%)",
      "explains why an unprotected formula would break the whole sheet on one bad row",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-bnk-004",
    role: "mis-executive",
    topic: "banking-mis",
    level: "fresher",
    question: "What's a DPD bucket, and why does a banking MIS report group accounts into buckets instead of just one overdue count?",
    answer:
      "DPD means days past due, and a bucket groups accounts by how overdue they are, as a reporting category. Example: a 1-30 DPD bucket and a 90+ DPD bucket represent very different risk levels. Both are technically 'overdue,' but that word alone hides a lot. Common mistake: reporting one combined overdue total, which hides how serious the overdue accounts really are. Fix: always break overdue accounts into buckets for reporting, not one flat number. Say this in the interview: 'DPD buckets show how overdue, not just whether overdue. That's what the business really needs to see.'",
    lookFor: [
      "correctly defines a DPD bucket as a days-overdue reporting category",
      "explains why a single combined overdue total hides real risk differences",
      "treats this purely as a reporting category, with no regulatory claim attached",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-bnk-005",
    role: "mis-executive",
    topic: "banking-mis",
    level: "fresher",
    question: "What's the difference between a branch-wise MIS report and an RM-wise (relationship manager) one?",
    answer:
      "Branch-wise groups numbers by physical branch location. RM-wise groups the same numbers by the individual relationship manager handling the account. Example: one branch might have five RMs, each with a very different individual performance hidden inside the branch's combined total. Common mistake: only building the branch-wise view, which can hide one underperforming RM behind four strong ones. Fix: build both views, since each answers a different real question. Say this in the interview: 'Branch-wise shows location performance. RM-wise shows individual performance. Neither view replaces the other.'",
    lookFor: [
      "correctly distinguishes branch-wise (location) from RM-wise (individual) grouping",
      "explains how a branch total can hide individual RM variation",
      "states both views are needed, since they answer different questions",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-bnk-006",
    role: "mis-executive",
    topic: "banking-mis",
    level: "senior",
    question: "A branch manager asks you to combine the DPD buckets into one simplified 'overdue' flag for a quick weekly summary. How do you respond?",
    answer:
      "Build the simplified view they asked for, but keep the real buckets available right alongside it, not replaced entirely. Example: a one-line 'overdue' flag for the weekly glance works well. Add a link, or a second tab, holding the real bucket breakdown for anyone who needs it. Common mistake: deleting the bucket detail entirely because the simplified version was requested. Fix: add a summary view, don't remove the underlying detail that real risk decisions still depend on. Say this in the interview: 'I'd add the simple view they asked for, but never delete the bucket detail underneath it.'",
    lookFor: [
      "builds the requested simplified view without removing the underlying bucket detail",
      "explains why the detailed buckets still matter for real risk decisions",
      "proposes a concrete way to keep both views available side by side",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── erp-crm-data (8: 3 fresher, 3 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-erp-001",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "fresher",
    question: "In SAP, what's the practical difference between viewing a report through an ALV screen versus pulling the same table via SE16N?",
    answer:
      "An ALV screen shows a formatted, report-style view, often already filtered or summarized for a specific purpose. SE16N shows a raw table view, built for looking up records directly, not for a polished report layout. Example: a sales report might be viewed through its own ALV transaction. Checking one specific record's raw field values is more of an SE16N job. Common mistake: trying to export a raw table through an ALV-style report when SE16N is the simpler, more direct path. Fix: match the tool to the task, report layout versus raw lookup. Say this in the interview: 'ALV is for a formatted report. SE16N is for a raw table lookup.'",
    lookFor: [
      "correctly distinguishes ALV (formatted report view) from SE16N (raw table viewer)",
      "gives a concrete example of when each is the right tool",
      "avoids any specific feature claim beyond this generic distinction",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-erp-002",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "fresher",
    question: "What's the Day Book in Tally Prime, and why would an MIS analyst pull from it rather than a single ledger?",
    answer:
      "The Day Book shows every voucher entry for a period in one chronological list, across all ledgers at once. A single ledger only shows entries for that one account. Example: reconciling a full day's transactions needs the Day Book's complete view, not one ledger at a time. Common mistake: pulling individual ledgers one by one to rebuild a full day's picture manually. Fix: start from the Day Book when the real question spans more than one ledger. Say this in the interview: 'Day Book gives me the full chronological picture. A single ledger only gives me one account's slice of it.'",
    lookFor: [
      "correctly describes the Day Book as a chronological, all-ledger view",
      "explains why rebuilding a full-day view from individual ledgers is the wrong approach",
      "makes no specific feature claim beyond this generic distinction",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-erp-003",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "fresher",
    question: "What are GSTR-1 and GSTR-3B, as report names you might see referenced in Tally Prime exports?",
    answer:
      "They're two different GST return report names, each covering a different scope. Example: one tracks outward supplies in detail, the other is a summary return. An analyst pulling GST data needs to know which one a request is really asking for. Common mistake: treating the two report names as interchangeable just because both relate to GST. Fix: always confirm with the requester which specific report they mean before pulling data. Say this in the interview: 'I'd confirm which specific GST report is meant, since the two serve different purposes.'",
    lookFor: [
      "correctly names GSTR-1 and GSTR-3B as distinct GST return reports",
      "explains why treating them as interchangeable is a real mistake",
      "makes no claim about specific GST compliance rules, only the report names",
    ],
    lesson: { academy: "data", technology: "excel", section: "fundamentals" },
  },
  {
    id: "mis-executive-erp-004",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "mid",
    question: "A CRM export has obvious duplicate lead records. What's your real approach to de-duplicating it before analysis?",
    answer:
      "Pick a real matching key first, like email or phone, not just an exact full-row match. Example: two leads with the same email but a slightly different spelled name are still the same real person. An exact-row dedupe would miss that entirely. Common mistake: deduplicating only on perfectly identical rows, which misses near-duplicates with small formatting differences. Fix: normalize the key field first, trim whitespace, lowercase email, then dedupe on that cleaned key. Say this in the interview: 'I'd dedupe on a cleaned key field, not a perfect full-row match, since real-world data rarely matches perfectly.'",
    lookFor: [
      "proposes deduplicating on a real matching key (email/phone), not a perfect full-row match",
      "gives a concrete example of a near-duplicate an exact match would miss",
      "proposes cleaning the key field first before comparing",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-erp-005",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "mid",
    question: "A CRM export has timestamps in UTC, but the sales team reports in IST. Why does this matter for a daily report?",
    answer:
      "A lead logged late at night IST can show up as the next calendar day once converted from UTC, or vice versa. Example: a lead at 11:45 PM IST on the 1st could appear as the 2nd in UTC, shifting which day's report it counts toward. Common mistake: running daily totals directly on the raw UTC timestamp without converting it first. Fix: convert every timestamp to the reporting time zone before grouping by day. Say this in the interview: 'I always convert to the real reporting time zone before grouping by date, or the daily totals drift.'",
    lookFor: [
      "explains how a time zone mismatch can shift which calendar day a record counts toward",
      "gives a concrete example of a record crossing the day boundary",
      "proposes converting time zones before any date-based grouping",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-erp-006",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "mid",
    question: "A CRM picklist field (like 'Lead Status') shows several near-identical values, like 'Qualified' and 'qualified ' with a trailing space. How does this affect a report, and what's the fix?",
    answer:
      "A pivot or group-by sees these as different values entirely, splitting one real category into two or three smaller ones. Example: a status breakdown shows 'Qualified' at 40 and 'qualified ' at 12, when the real total is 52 leads in one category. Common mistake: reporting the split totals as if they were really different statuses. Fix: trim and standardize case on picklist fields before any grouping or reporting. Say this in the interview: 'I'd clean the picklist field first, since case and whitespace differences silently split one real category into several.'",
    lookFor: [
      "explains how whitespace/case differences silently split one category into several",
      "gives a concrete example of the resulting undercount in a single category",
      "proposes cleaning the picklist field before grouping",
    ],
    lesson: { academy: "data", technology: "excel", section: "intermediate" },
  },
  {
    id: "mis-executive-erp-007",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "senior",
    question: "Finance's ERP-derived revenue number and your CRM-derived sales number don't match for the same month. How do you lead the reconciliation?",
    answer:
      "Get both sides' real definitions on the table before comparing numbers further. Example: finance might recognize revenue at invoice. The CRM counts a deal as 'closed-won' the moment it's marked that way, well before any invoice exists. Common mistake: assuming one system must be wrong, instead of checking whether they're measuring two really different moments. Fix: name the exact timing difference, then decide which one really answers the real question being asked. Say this in the interview: 'I'd check whether they're measuring the same event at different times, before assuming either number is simply wrong.'",
    lookFor: [
      "gets both sides' real definitions before comparing the numbers",
      "names a concrete, realistic timing difference (invoice vs closed-won)",
      "doesn't assume either system is simply wrong without checking definitions first",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },
  {
    id: "mis-executive-erp-008",
    role: "mis-executive",
    topic: "erp-crm-data",
    level: "senior",
    question: "How would you build a repeatable monthly process for pulling and cleaning ERP/CRM exports, so it doesn't depend on you remembering every cleaning step by hand?",
    answer:
      "Write the cleaning steps down once, as a real, repeatable sequence, not something held only in memory. Example: a short written checklist, dedupe key, time zone conversion, picklist cleanup, in a fixed order every month. Common mistake: redoing the cleanup from memory each month, which drifts slightly every time someone new runs it. Fix: document the exact steps once, and treat any change to that process as a deliberate update, not a one-off improvisation. Say this in the interview: 'I'd write the steps down once, so the process doesn't quietly drift depending on who's running it that month.'",
    lookFor: [
      "proposes writing the cleaning steps down as a fixed, repeatable sequence",
      "explains the real risk of redoing cleanup from memory each month",
      "treats any process change as deliberate, not an improvised one-off",
    ],
    lesson: { academy: "data", technology: "excel", section: "advanced" },
  },

  // ───────────────────────── tableau (8: 2 fresher, 4 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-tbl-001",
    role: "mis-executive",
    topic: "tableau",
    level: "fresher",
    question: "Tableau auto-classifies a field as a dimension or a measure when you connect to data. When does that auto-classification go wrong for an MIS analyst?",
    answer:
      "It goes wrong on a numeric field that's really a label, not a quantity to sum. Example: a rep_id or a year column is numeric, but Tableau may still try to sum it by default, which produces a meaningless total. Common mistake: dragging a field onto a shelf and trusting the default aggregation without checking it first. Fix: manually convert a numeric-but-categorical field to a dimension before using it. Say this in the interview: 'I always check a numeric field's real role before trusting Tableau's default classification.'",
    lookFor: [
      "names a concrete field type Tableau misclassifies (numeric ID or year)",
      "explains the real consequence (a meaningless sum on a label field)",
      "commits to manually checking and converting the field's role",
    ],
    lesson: { academy: "data", technology: "tableau", section: "fundamentals" },
  },
  {
    id: "mis-executive-tbl-002",
    role: "mis-executive",
    topic: "tableau",
    level: "fresher",
    question: "An MIS dashboard built on a live connection is slow for everyone opening it each morning. What's the first thing you'd check?",
    answer:
      "Whether it really needs to-the-minute freshness, or whether an extract refreshed once overnight would serve the same real purpose. Example: a daily sales dashboard checked once each morning doesn't need a live query running on every single open. Common mistake: assuming live is always 'better' because it sounds more current. Fix: switch to a scheduled extract wherever true live data isn't really required. Say this in the interview: 'I'd check whether live freshness is really needed before assuming a live connection is the right choice.'",
    lookFor: [
      "questions whether true live freshness is really needed for this use case",
      "proposes a scheduled extract as the likely fix",
      "rejects 'live is always better' as the default assumption",
    ],
    lesson: { academy: "data", technology: "tableau", section: "fundamentals" },
  },
  {
    id: "mis-executive-tbl-003",
    role: "mis-executive",
    topic: "tableau",
    level: "mid",
    question: "Write an LOD expression returning each rep's total revenue, fixed at the rep level, regardless of what other filters a dashboard view applies.",
    code: "{FIXED [Rep ID] : SUM([Revenue])}",
    answer:
      "FIXED computes its result at exactly the dimension named, here rep, ignoring whatever other filters or grouping the current view applies on top of it. Example: even if the view is also sliced by month, each rep's FIXED total still reflects their real full-period revenue, not just that month's slice. Common mistake: using a regular SUM(), which recalculates per visible row and changes as filters change. Fix: use FIXED when a number needs to stay anchored at one dimension, regardless of view-level filtering. Say this in the interview: 'FIXED anchors the calculation at one dimension, no matter what else the view filters by.'",
    lookFor: [
      "correctly writes the FIXED LOD expression at the rep level",
      "explains FIXED ignores other view-level filtering/grouping",
      "contrasts this with a regular SUM() that recalculates per visible row",
    ],
    lesson: { academy: "data", technology: "tableau", section: "intermediate" },
  },
  {
    id: "mis-executive-tbl-004",
    role: "mis-executive",
    topic: "tableau",
    level: "mid",
    question: "What's the real difference between an INCLUDE and an EXCLUDE level-of-detail expression?",
    answer:
      "INCLUDE adds a dimension's detail into the calculation beyond what the view shows. EXCLUDE removes a dimension's detail the view would otherwise include. Example: viewing revenue by region, an INCLUDE on rep computes something at the rep level first, then aggregates up to region. An EXCLUDE on month collapses month-level detail the view might otherwise be sliced by. Common mistake: treating INCLUDE and EXCLUDE as opposites of FIXED, rather than understanding what each really adds or removes. Fix: ask whether you need finer detail (INCLUDE) or coarser detail (EXCLUDE) than the view itself shows. Say this in the interview: 'INCLUDE adds detail the view doesn't show. EXCLUDE removes detail the view would otherwise have.'",
    lookFor: [
      "correctly distinguishes INCLUDE (adds finer detail) from EXCLUDE (removes detail)",
      "gives a concrete example of each",
      "frames the choice around needing finer or coarser detail than the current view",
    ],
    lesson: { academy: "data", technology: "tableau", section: "intermediate" },
  },
  {
    id: "mis-executive-tbl-005",
    role: "mis-executive",
    topic: "tableau",
    level: "mid",
    question: "A regular filter and a context filter both narrow a view. Why would an MIS analyst deliberately add one filter to context instead of leaving it as a regular filter?",
    answer:
      "Context filters run first, before any other filter or calculation, creating a smaller working set everything else then operates on. Example: filter to one region first, as a context filter, before a Top-5-reps calculation runs. The Top 5 is then computed only within that region, not across the whole dataset. Common mistake: leaving every filter as a regular filter and getting a Top N result that ignores an intended narrowing step entirely. Fix: move the narrowing filter into context whenever a later calculation depends on it running first. Say this in the interview: 'I'd use context when a later calculation needs an earlier filter already applied first.'",
    lookFor: [
      "explains context filters run first and create a smaller working set",
      "gives a concrete example of an ordering dependency (region filter before Top N)",
      "ties the decision to whether a later calculation depends on this ordering",
    ],
    lesson: { academy: "data", technology: "tableau", section: "intermediate" },
  },
  {
    id: "mis-executive-tbl-006",
    role: "mis-executive",
    topic: "tableau",
    level: "mid",
    question: "What's a dashboard action in Tableau, and how does it change the way a stakeholder really uses an MIS dashboard?",
    answer:
      "A dashboard action lets clicking or hovering on one view filter or highlight another view, without the stakeholder touching a separate filter control. Example: clicking a region on a map filters the revenue table below it to just that region automatically. Common mistake: building every interaction as a separate filter control, which clutters the dashboard with controls nobody needs to think about. Fix: use actions to make the dashboard feel direct, click what you care about, see the rest update. Say this in the interview: 'Actions let the dashboard respond to what someone clicks, not just what they manually filter.'",
    lookFor: [
      "correctly describes a dashboard action as click/hover-driven filtering or highlighting",
      "gives a concrete example (clicking a map region filters a table)",
      "explains why this reduces clutter versus a separate filter control for everything",
    ],
    lesson: { academy: "data", technology: "tableau", section: "intermediate" },
  },
  {
    id: "mis-executive-tbl-007",
    role: "mis-executive",
    topic: "tableau",
    level: "senior",
    question: "Your org already has Power BI licenses for everyone, but a new hire strongly prefers Tableau. How do you decide which tool a new MIS dashboard should use?",
    answer:
      "Weigh the real switching cost against the real benefit, not personal preference alone. Example: a new, standalone dashboard with no dependency on existing Power BI reports might reasonably use Tableau. One that needs to sit alongside an existing Power BI suite probably shouldn't. Common mistake: picking the tool based on who happens to prefer it, ignoring the cost of maintaining two separate BI tools long-term. Fix: weigh integration needs and long-term maintenance cost before personal preference. Say this in the interview: 'I'd weigh integration and maintenance cost first. Preference alone isn't enough reason to run two BI tools.'",
    lookFor: [
      "weighs integration needs and long-term maintenance cost, not just preference",
      "gives a concrete example of when a second tool might still be reasonable",
      "doesn't treat personal preference alone as sufficient justification",
    ],
    lesson: { academy: "data", technology: "tableau", section: "advanced" },
  },
  {
    id: "mis-executive-tbl-008",
    role: "mis-executive",
    topic: "tableau",
    level: "senior",
    question: "A dashboard has grown to 8 filters and several dashboard actions, and stakeholders say they can no longer find the view they want. How would you redesign it?",
    answer:
      "Cut the filters down to the 2 or 3 that stakeholders really use regularly, and remove the rest, rather than just rearranging all 8. Example: tracking which filters really get changed in real use often shows most of the 8 are set once and never touched again. Common mistake: adding more structure, like grouping filters into collapsible sections, instead of removing the ones nobody really uses. Fix: measure real usage first, then cut, don't just reorganize clutter. Say this in the interview: 'I'd cut unused filters based on real usage data, not just reorganize the clutter into tidier sections.'",
    lookFor: [
      "proposes cutting unused filters based on real usage, not just reorganizing them",
      "proposes measuring real filter usage before deciding what to cut",
      "rejects adding more structure as a substitute for actually removing clutter",
    ],
    lesson: { academy: "data", technology: "tableau", section: "advanced" },
  },

  // ───────────────────────── power-pivot (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-ppv-001",
    role: "mis-executive",
    topic: "power-pivot",
    level: "fresher",
    question: "What is Power Pivot, in plain terms, and how is it different from a regular Excel pivot table?",
    answer:
      "Power Pivot is Excel's own built-in data model. It lets several tables sit together with real relationships between them, instead of one flat range behind a regular pivot. Example: Sales, Reps, and Targets can live in the model as three related tables, instead of being merged into one wide sheet first with formulas. Common mistake: assuming Power Pivot is just a fancier pivot table, missing that the real difference is the relational model underneath it. Fix: think of it as a small database living inside Excel, not a pivot table feature. Say this in the interview: 'Power Pivot is a real data model inside Excel, not just a bigger pivot table.'",
    lookFor: [
      "correctly describes Power Pivot as a relational data model, not just a bigger pivot",
      "gives a concrete example of related tables living in the model",
      "frames it as a small database inside Excel, not a pivot table feature",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "fundamentals" },
  },
  {
    id: "mis-executive-ppv-002",
    role: "mis-executive",
    topic: "power-pivot",
    level: "fresher",
    question: "Why would you build a relationship between two tables in the data model, instead of using VLOOKUP or XLOOKUP to merge them into one sheet first?",
    answer:
      "A relationship keeps both tables separate but lets them work together, without duplicating every rep's name onto every single sales row. Example: a Sales table with 10,000 rows doesn't need Rep Name repeated 10,000 times once a real relationship links it to Reps. Common mistake: merging everything into one wide sheet first, out of habit, even when the model would handle it more cleanly. Fix: build the relationship instead of merging, once more than one related table is involved. Say this in the interview: 'A relationship avoids duplicating data across every row. A VLOOKUP merge doesn't.'",
    lookFor: [
      "explains a relationship avoids duplicating related data across every row",
      "gives a concrete example (10,000 sales rows vs one small Reps table)",
      "frames this as the real reason to prefer the model over a VLOOKUP merge",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "fundamentals" },
  },
  {
    id: "mis-executive-ppv-003",
    role: "mis-executive",
    topic: "power-pivot",
    level: "mid",
    question: "In Power Pivot, what's the real difference between a calculated column and a measure, and when would you reach for each?",
    answer:
      "A calculated column computes once per row and is stored in the model, like a regular column. A measure computes on the fly, based on whatever filters a pivot table currently applies. Example: a full name built from first and last name is a calculated column. A total revenue that should change as a region slicer is clicked is a measure. Common mistake: building a measure for something that's really a fixed per-row value, which adds needless recalculation. Fix: match the choice to whether the value should respond to filters or stay fixed per row. Say this in the interview: 'A calculated column is fixed per row. A measure responds to whatever the pivot is currently filtered by.'",
    lookFor: [
      "correctly distinguishes a stored, per-row calculated column from a dynamically computed measure",
      "gives a concrete example of each",
      "ties the choice to whether the value should respond to filters",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-ppv-004",
    role: "mis-executive",
    topic: "power-pivot",
    level: "mid",
    question: "Write a basic CALCULATE measure for total revenue in the North region only, that still shows up correctly no matter what a pivot table's own filters do.",
    code: 'North Revenue = CALCULATE([Total Revenue], Sales[region] = "North")',
    answer:
      "CALCULATE modifies the filter context a measure runs in, here forcing region to North regardless of whatever else the pivot is sliced by. Example: even if the pivot is currently filtered to a different region entirely, this measure still shows North's number as a fixed reference point. Common mistake: expecting this measure to change when the pivot's own region filter changes, since CALCULATE is explicitly overriding that. Fix: use CALCULATE exactly when you need a fixed comparison point independent of the pivot's own filters. Say this in the interview: 'CALCULATE lets me pin one specific slice as a fixed reference, no matter what else the pivot filters by.'",
    lookFor: [
      "correctly writes the CALCULATE measure with the region condition",
      "explains CALCULATE overrides the pivot's own filter context for this measure",
      "gives the real use case: a fixed comparison point regardless of other filtering",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "intermediate" },
  },
  {
    id: "mis-executive-ppv-005",
    role: "mis-executive",
    topic: "power-pivot",
    level: "senior",
    question: "How do you decide when a team should move from VLOOKUP-merging everything into one sheet, to building a real Power Pivot data model?",
    answer:
      "Watch for the real signs of outgrowing the merge-everything approach, not a fixed row-count rule. Example: formulas slowing down noticeably, or the same lookup repeated across many sheets. A new related table needing yet another round of merging every time it's added is another sign. Common mistake: waiting until the workbook is in real trouble before considering the model at all. Fix: move to the model once lookups are repeated across multiple sheets or reports, not just once performance visibly suffers. Say this in the interview: 'I'd watch for repeated lookups across sheets and growing merge complexity, not just wait for the workbook to slow down.'",
    lookFor: [
      "names concrete real signs of outgrowing the merge approach, not a fixed row-count rule",
      "proposes moving to the model proactively, before performance visibly suffers",
      "gives a concrete example of a growing-complexity signal",
    ],
    lesson: { academy: "data", technology: "power-bi", section: "advanced" },
  },

  // ───────────────────────── presentations (6: 2 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "mis-executive-pres-001",
    role: "mis-executive",
    topic: "presentations",
    level: "fresher",
    question: "Why does 'one message per slide' matter for an MIS review deck, beyond just looking cleaner?",
    answer:
      "A slide trying to carry three messages usually ends up with none of them landing clearly. Example: a slide showing revenue, headcount, and customer complaints together forces the viewer to guess which number really matters right now. Common mistake: cramming everything related onto one slide because it feels efficient to the builder. Fix: split it into separate slides, one clear takeaway each. Say this in the interview: 'One message per slide isn't about looking cleaner. It's about making sure the one thing that matters really lands.'",
    lookFor: [
      "explains why multiple messages on one slide usually means none land clearly",
      "gives a concrete example of a slide trying to carry too much",
      "frames this as a communication issue, not just a visual-design preference",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-pres-002",
    role: "mis-executive",
    topic: "presentations",
    level: "fresher",
    question: "You have a trend over 12 months and a comparison across 4 regions for the same deck. Why would you use two different chart types, not one for both?",
    answer:
      "A trend over time and a comparison across categories are two different visual tasks, and no single chart type is best at both. Example: a line chart suits the 12-month trend, while a bar chart suits comparing 4 regions side by side. Common mistake: forcing both into one chart type because it feels simpler to build just one. Fix: pick the chart shape that matches each specific task, not one default for everything. Say this in the interview: 'I pick the chart type based on the real task, trend versus comparison, not one default for both.'",
    lookFor: [
      "correctly identifies trend-over-time and category-comparison as different visual tasks",
      "names the right chart type for each (line for trend, bar for comparison)",
      "rejects forcing one chart type to serve both tasks",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-pres-003",
    role: "mis-executive",
    topic: "presentations",
    level: "mid",
    question: "What's a sensible structure for a monthly business review deck, beyond just 'put all the numbers in'?",
    answer:
      "Lead with the headline numbers and what they mean, then go into supporting detail, not the reverse order. Example: slide one shows revenue versus target and the one-line takeaway, with detailed breakdowns by region or product following after. Common mistake: opening with raw detail and making the audience wait for the real takeaway. Fix: put the conclusion first, then the evidence supporting it. Say this in the interview: 'I lead with the takeaway, then the supporting detail. Not the other way around.'",
    lookFor: [
      "proposes leading with headline numbers and the takeaway, not raw detail first",
      "gives a concrete example of the right slide-one content",
      "explains why opening with detail makes the audience wait too long for the point",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-pres-004",
    role: "mis-executive",
    topic: "presentations",
    level: "mid",
    question: "What goes into a one-slide executive summary, when leadership won't read the full 20-slide deck?",
    answer:
      "The 2 or 3 numbers that would really change what leadership does next, not a condensed version of every slide. Example: 'Revenue is 8% under target, driven mainly by one region. Here's the one action already underway.' Common mistake: trying to summarize all 20 slides into one, which just produces a smaller, equally dense slide. Fix: pick only what demands a decision or action, and leave the rest in the full deck. Say this in the interview: 'An executive summary isn't a shrink of everything. It's only what demands a decision.'",
    lookFor: [
      "focuses on the few numbers that would really change a decision, not a condensed everything",
      "gives a concrete example of a tight, action-oriented summary",
      "rejects compressing all 20 slides into one as the wrong approach",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-pres-005",
    role: "mis-executive",
    topic: "presentations",
    level: "senior",
    question: "You have to present a real miss, like revenue well below target, to senior leadership. How do you structure that slide without either hiding the number or sounding like you're making excuses?",
    answer:
      "State the real number plainly first, then the real cause, then what's already being done about it, in that order. Example: 'Revenue is 12% under target, driven by a slower-than-expected product launch. Here are the two changes already in motion.' Common mistake: leading with context and excuses before the number itself, which reads as avoidance. Fix: number first, cause second, action third, every time, with no exceptions. Say this in the interview: 'I lead with the real number, then the cause, then the action. Never bury the number in context first.'",
    lookFor: [
      "leads with the real number first, not context or excuses",
      "follows with a real cause and a concrete action already underway",
      "explains why leading with context instead reads as avoidance",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-pres-006",
    role: "mis-executive",
    topic: "presentations",
    level: "senior",
    question: "A stakeholder asks you to make a chart 'look better' by removing a data point that makes the trend look worse. How do you handle this?",
    answer:
      "Push back on removing real data, but stay open to real improvements in presentation that don't hide anything. Example: offering a clearer chart type or adding context for an unusual month is fine. Deleting the inconvenient data point itself is not. Common mistake: quietly complying to avoid an uncomfortable conversation with a stakeholder. Fix: separate 'make it clearer' from 'make it look better by hiding something,' and only agree to the first. Say this in the interview: 'I'll improve clarity, but I won't remove real data just to make a trend look better than it is.'",
    lookFor: [
      "refuses to remove real data, even under pressure from a stakeholder",
      "stays open to genuine clarity improvements that don't hide anything",
      "clearly separates 'clearer presentation' from 'hiding inconvenient data'",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── screening-call (8: 4 fresher, 3 mid, 1 senior) ─────────────────────────
  {
    id: "mis-executive-scr-001",
    role: "mis-executive",
    topic: "screening-call",
    level: "fresher",
    question: "What's your notice period, and could you start sooner if we needed you to?",
    answer:
      "Give the real number, and say plainly whether it's flexible at all. Example: 'My notice period is 30 days'. Add that you could discuss handing over early if that helps. Common mistake: being vague, like saying 'not too long,' which sounds evasive rather than direct. Fix: state the real number first, then add any flexibility right after it, in one short line. Say this in the interview: give the exact period, then one sentence on flexibility, nothing more than that.",
    redFlags: ["gives a vague, non-numeric answer instead of the real notice period"],
    lookFor: [
      "gives a direct, specific answer rather than a vague one",
      "states flexibility honestly rather than over-promising",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-scr-002",
    role: "mis-executive",
    topic: "screening-call",
    level: "fresher",
    question: "We'll give you a practical Excel test before the next round. Are you comfortable with that, and what would you want to know beforehand?",
    answer:
      "Say yes plainly, and ask one real clarifying question instead of just agreeing blindly to anything. Example: 'Yes, that's fine.' Ask whether it's a live test or a take-home file, and roughly how long to plan for it. Common mistake: agreeing without asking anything at all, then being caught off guard by the format. Fix: ask about format and time upfront, so you can prepare properly beforehand. Say this in the interview: accept plainly, then ask one real, useful clarifying question about it.",
    redFlags: ["agrees without asking anything about format or time, then seems unprepared"],
    lookFor: [
      "accepts the test plainly and confidently",
      "asks one real, useful clarifying question about format or timing",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-scr-003",
    role: "mis-executive",
    topic: "screening-call",
    level: "fresher",
    question: "How would you rate your SQL skills, honestly?",
    answer:
      "Give a real, specific self-rating tied to what you've really built, not a vague 'intermediate' label. Example: 'I'm comfortable with joins, GROUP BY, and basic window functions.' Add that you haven't worked much with CTEs yet, but understand the concept. Common mistake: inflating your level to sound stronger, then struggling visibly in the technical round. Fix: name specific things you can and can't yet do, honestly. Say this in the interview: name concrete skills you have, and one honest gap.",
    redFlags: ["inflates their skill level, then struggles visibly once tested on it"],
    lookFor: [
      "gives specific, concrete skills rather than a vague label",
      "honestly names at least one real gap instead of overstating ability",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-scr-004",
    role: "mis-executive",
    topic: "screening-call",
    level: "fresher",
    question: "Why MIS, rather than a pure data analyst or a pure finance role?",
    answer:
      "Give a real, specific reason, not a generic 'I like working with data' answer. Example: 'I like that MIS sits between the raw numbers and the people deciding things with them'. It's not just producing the number, and not just using it either. Common mistake: giving an answer that would apply equally to any data-adjacent job. Fix: name something specific about the MIS role itself that interests you. Say this in the interview: name one real thing about MIS, not a generic data-job answer.",
    redFlags: ["gives a generic answer that would fit any data-related job equally"],
    lookFor: [
      "names something specific to MIS, not a generic data-job answer",
      "shows real understanding of what makes MIS distinct from pure analytics or finance",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "fundamentals" },
  },
  {
    id: "mis-executive-scr-005",
    role: "mis-executive",
    topic: "screening-call",
    level: "mid",
    question: "Walk me through your experience building and maintaining recurring reports.",
    answer:
      "Give a short, chronological summary: where, how long, what you really built and maintained. Example: '2 years building and maintaining a weekly sales MIS report'. Add the next real step too: automating part of the cleanup with Power Query. Common mistake: a long, unstructured answer that wanders without a clear timeline anyone can follow. Fix: keep it to tools, duration, and real responsibilities, in order. Say this in the interview: give a tight, chronological summary in well under a minute.",
    redFlags: ["gives a long, unstructured answer with no clear timeline"],
    lookFor: [
      "gives a tight, chronological summary of real experience",
      "names concrete tools and responsibilities, not vague descriptions",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-scr-006",
    role: "mis-executive",
    topic: "screening-call",
    level: "mid",
    question: "How many recurring reports do you currently own, and how do you keep them all on schedule?",
    answer:
      "Give the real number, and name one real habit that keeps them on track, not just 'I'm organized.' Example: 'I own 5 recurring reports'. Add that you keep a simple tracker with each one's schedule and last-run date. Common mistake: claiming to manage a large number of reports with no concrete system behind that claim. Fix: name a specific tracking habit, not just a general claim of being organized. Say this in the interview: give the real number, then one concrete tracking habit.",
    redFlags: ["claims to manage many reports with no concrete system described"],
    lookFor: [
      "gives a real, specific number rather than a vague estimate",
      "names a concrete tracking habit, not just a general claim of being organized",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-scr-007",
    role: "mis-executive",
    topic: "screening-call",
    level: "mid",
    question: "Tell me about a time a stakeholder asked for a number, and your own first calculation turned out wrong.",
    answer:
      "Give a real example, name what really went wrong, and say what you changed because of it. Example: 'I once summed a text-formatted price column and silently undercounted revenue. I now always check column types before summing.' Common mistake: claiming you've never made a real mistake, which sounds unbelievable rather than impressive. Fix: name one real mistake honestly, and the concrete habit it led to. Say this in the interview: name a real mistake, briefly, then the habit it created.",
    redFlags: ["claims to have never made a real mistake, which sounds evasive"],
    lookFor: [
      "gives a real, specific example rather than deflecting the question",
      "names a concrete habit the mistake led to, not just an apology",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-scr-008",
    role: "mis-executive",
    topic: "screening-call",
    level: "senior",
    question: "What are your salary expectations?",
    answer:
      "Give a real range you'd accept, based on your own research, not a specific number pulled from nowhere. Example: 'Based on what I've seen for this role, I'm looking at a range'. Add that you'd be glad to discuss it once you understand the full package offered. Common mistake: naming one exact figure with no flexibility, or dodging the question entirely instead of answering. Fix: give a reasoned range, and stay open to discussing the full package, not just the base number. Say this in the interview: give a reasoned range, tied to your own research, not a blind guess.",
    redFlags: ["dodges the question entirely, or gives one rigid number with zero flexibility"],
    lookFor: [
      "gives a reasoned range rather than a rigid single figure or a dodge",
      "ties the range to real research, not an arbitrary guess",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },

  // ───────────────────────── managerial-round (6: 2 mid, 4 senior) ─────────────────────────
  {
    id: "mis-executive-mgr-001",
    role: "mis-executive",
    topic: "managerial-round",
    level: "mid",
    question: "Two departments bring conflicting numbers for what should be the same metric into a meeting. How do you handle this in the room?",
    answer:
      "Name the likely category of discrepancy out loud if one is visible, and commit to a fast follow-up with the reconciled answer. Example: 'This looks like a gross-versus-net difference'. Add that you'll confirm and get back to both of them within the hour. Common mistake: picking a side on the spot without having really compared the two methodologies. Fix: avoid committing to one number as definitively correct until it's been checked. Say this in the interview: name the likely discrepancy category, then commit to a fast, specific follow-up.",
    lookFor: [
      "names a likely discrepancy category rather than staying silent or guessing a winner",
      "commits to a fast, specific follow-up instead of a confident-sounding guess",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-mgr-002",
    role: "mis-executive",
    topic: "managerial-round",
    level: "mid",
    question: "You get an urgent ad-hoc request in the middle of your scheduled monthly reporting cycle. How do you triage it?",
    answer:
      "Check whether the request can really be answered correctly in the time given, not just agree to the deadline outright. Example: a simple lookup against already-clean data might be fine fast. A request needing the same cleaning discipline as any other number doesn't become safe to rush, though. Common mistake: quietly rushing through cleaning steps just because the request sounds urgent. Fix: push back on the timeline directly if it isn't realistic, rather than risking a wrong answer. Say this in the interview: assess whether the real timeline is realistic, and push back if it isn't.",
    lookFor: [
      "assesses whether the specific request can be answered correctly in the given time",
      "refuses to skip cleaning steps just because the request is urgent",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "intermediate" },
  },
  {
    id: "mis-executive-mgr-003",
    role: "mis-executive",
    topic: "managerial-round",
    level: "senior",
    question: "How would you decide whether to automate a manual report your team has been building by hand for years?",
    answer:
      "Weigh the real effort of automating against the real time it currently costs every single cycle, not just whether automation sounds like the modern choice. Example: a report taking 4 hours every week for years is worth real investment. A report run once a quarter may not justify the same automation effort. Common mistake: automating everything by default, even reports that rarely run or barely cost any time. Fix: calculate the real recurring cost first, then decide if automation pays for itself. Say this in the interview: weigh real recurring cost against real automation effort, not a default assumption either way.",
    lookFor: [
      "weighs the real recurring time cost against the real automation effort",
      "rejects automating everything by default regardless of real frequency or cost",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-mgr-004",
    role: "mis-executive",
    topic: "managerial-round",
    level: "senior",
    question: "A team member no longer has the data access they need after an IT change, and it's blocking a report due today. How do you handle this?",
    answer:
      "Escalate the access issue immediately through the right channel, and find a real, temporary workaround for today's deadline in parallel. Example: 'I'd raise the access ticket right away'. Add that you'd pull today's data yourself in the meantime, so the report still goes out on time. Common mistake: waiting on the access fix alone and missing today's deadline as a result. Fix: separate the urgent deadline from the real underlying access fix, and handle both at once. Say this in the interview: escalate the real fix, and find a temporary workaround for today, in parallel.",
    lookFor: [
      "escalates the access issue through the right channel immediately",
      "finds a real, temporary workaround for today's deadline rather than just waiting",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-mgr-005",
    role: "mis-executive",
    topic: "managerial-round",
    level: "senior",
    question: "You disagree with how a senior stakeholder wants a sensitive number presented. How do you raise it?",
    answer:
      "Raise the real concern directly and clearly, with the exact consequence you're worried about, while still being ready to follow their final call. Example: 'Presenting it this way could make the trend look better than it really is'. Add that you wanted to flag that before finalizing it. Common mistake: staying quiet to avoid friction, then feeling uncomfortable with how it was presented after the fact. Fix: raise the concern once, clearly, then respect their decision once it's made. Say this in the interview: raise the real concern once, clearly, then respect the final decision.",
    lookFor: [
      "raises the real concern directly and clearly, not vaguely",
      "respects the stakeholder's final decision once it's made, rather than relitigating it",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
  {
    id: "mis-executive-mgr-006",
    role: "mis-executive",
    topic: "managerial-round",
    level: "senior",
    question: "How would you train a junior analyst who keeps producing technically correct numbers that stakeholders can't act on?",
    answer:
      "Separate the two real skills involved, correctness and communication, and treat the second as something that needs its own deliberate practice. Example: have them present the same correct number two ways, raw and plain-language, and compare which one a non-technical stakeholder could really use. Common mistake: assuming correctness alone is the whole job and communication will follow naturally over time. Fix: coach communication as its own skill, with real practice, not an assumed side effect of experience. Say this in the interview: treat communication as its own skill needing real practice, not an automatic side effect of correctness.",
    lookFor: [
      "separates correctness from communication as two distinct skills",
      "proposes a concrete practice method, not just more time on the job",
    ],
    lesson: { academy: "data", technology: "dashboarding", section: "advanced" },
  },
];
