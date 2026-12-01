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
      "VLOOKUP only searches the leftmost column of a range and returns a value from a column to its right, counted by a fixed column number — which breaks the moment a column gets inserted or the lookup column isn't the leftmost one. XLOOKUP searches any column and returns from any other column, specified by referencing the real return range rather than a counted offset, so inserting a column doesn't silently shift which column gets returned. XLOOKUP also defaults to an exact match without needing a fourth FALSE argument, and it can search right-to-left or bottom-to-top, which VLOOKUP can't do at all. On current Excel (Microsoft 365), XLOOKUP is the right default; VLOOKUP still matters for reading older workbooks or when writing a formula that has to open correctly in an older Excel version.",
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
      "XLOOKUP(A2, Reps[rep_id], Reps[region]) does the real lookup, matching A2 against the rep_id column and returning the matching region. Wrapping it in IFERROR catches the #N/A XLOOKUP would otherwise return for a rep_id that doesn't exist in the table, replacing it with a message a non-technical user reading the sheet can understand, rather than a raw error code that looks like something broke. This matters on a real MIS report because a report that just shows #N/A next to a bad ID looks like the whole report is broken, when the real issue is a single mismatched or mistyped ID — IFERROR turns that into a legible signal instead of a scary one.",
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
      "The two MATCH calls each find a position independently — one finds which row matches the rep_id in A2 against the row headers, the other finds which column matches the month in B2 against the column headers — and INDEX uses both positions together to pull the single cell at that row-and-column intersection out of the data grid. This is the two-way lookup pattern XLOOKUP alone can't do directly, since XLOOKUP matches on one axis at a time; INDEX/MATCH/MATCH, or XLOOKUP nested inside another XLOOKUP along the other axis, is how a two-dimensional lookup like a pivoted rep-by-month table gets solved.",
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
      "An approximate-match lookup is for finding which range or band a value falls into — a commission tier, a discount band, a price bracket — rather than finding one exact matching value. Where an exact-match lookup returns nothing (or an error) when there's no identical value, an approximate-match lookup deliberately returns the nearest value below (or above, depending on direction) the one being searched for, which is exactly the behavior needed for 'which tier does $47,000 of sales fall into' rather than 'is there a row for exactly $47,000.' Whether the band table needs to be sorted ascending for this to work depends on which function and mode is doing the lookup — VLOOKUP's approximate match always needs ascending order, while XLOOKUP's default approximate-match mode doesn't, which the next question covers.",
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
      "The fifth argument, -1, tells XLOOKUP to use 'exact match, or next smaller item' when there's no exact match, which is exactly the approximate-match-band behavior needed here — a sales total of $120,000 doesn't exactly equal any of the four listed lower bounds, so XLOOKUP finds the largest lower bound that's still less than or equal to $120,000 (the $100,000 band) and returns its rate, 6%. Unlike VLOOKUP's approximate match (its fourth argument TRUE or omitted), which always does a binary search internally and needs the lookup column sorted ascending to work correctly, XLOOKUP's default search mode (the sixth argument defaults to 1, a sequential search from the first item) finds the correct next-smaller item regardless of whether BandLowerBounds is sorted — sorting only matters for XLOOKUP if the sixth argument is explicitly set to the binary-search modes, 2 or -2, which this formula doesn't use. That's a real, practical difference worth knowing: a band table built or edited by someone else, in whatever order they left it, still resolves correctly here, where the same table would silently give VLOOKUP a wrong answer if it wasn't sorted.",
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
      "Intermittent, row-dependent wrongness almost never means the formula's logic is wrong — a logic error would be wrong on every row consistently — it almost always points to a data issue the formula is innocently exposing: a trailing space on some rep_id values but not others, inconsistent casing, or a duplicate key in the lookup table that an exact-match lookup resolves to whichever instance happens to come first. I'd check the lookup table for duplicate keys first, since that's the single most common cause of intermittent-looking lookup errors, then check for whitespace or casing inconsistency in the key column explicitly on the rows that are failing versus the rows that aren't, rather than assuming the formula itself needs to be rebuilt from scratch before confirming it isn't a clean, correct formula exposing a dirty lookup table.",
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
      "Beyond supporting multiple conditions, SUMIF and SUMIFS order their arguments differently, which is a common source of mistakes when switching between them — SUMIF takes the condition range first, then the range to sum, while SUMIFS takes the range to sum first, then each condition range and its condition in pairs. A formula copied from SUMIF into SUMIFS without re-checking the argument order can silently sum the wrong column rather than erroring, since both ranges are usually the same size and shape, so Excel has no way to catch the swap on its own. The two also disagree on range sizing itself, which is its own trap: SUMIFS requires every criteria_range and sum_range to be the exact same size and shape and throws #VALUE! if they aren't, while SUMIF tolerates a sum_range of a different size by silently resizing it — anchored at sum_range's own top-left cell, stretched to range's shape — which can sum the wrong cells with no error at all if that resize wasn't intended. Getting used to SUMIFS's 'sum range first' order, even for a single-condition case, avoids both traps by just always using SUMIFS and never switching between the two.",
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
      "Each condition range/criterion pair narrows the sum independently: the region condition filters to East, and the two date conditions together bound the range to June 2026, using DATE(2026,6,1) and DATE(2026,6,30) rather than typed date strings. A typed date string has two different failure modes depending on regional settings, and the DATE() function sidesteps both: if the typed pattern doesn't match the system's short-date format, Excel stores it as literal text instead of a date, which at least looks different (left-aligned) and would make this SUMIFS quietly return 0 rather than erroring; if the pattern happens to be ambiguous but still parseable (like 03/04/2026), Excel can parse it as a real date using the wrong day/month order, which is the truly silent failure — a wrong date value with no visible sign anything's off. DATE() always produces an unambiguous real date value, avoiding both. This also assumes `region_filled` is the cleaned, blank-filled region column from Intermediate, not the raw `region` column straight from the CSV — running this against the raw column would quietly miss any East-region order that happened to have a blank region value in the original export.",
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
      "The asterisk is a wildcard matching any sequence of characters after 'Service', so this counts every row whose cleaned product name starts with that word, covering both 'Service Plan Basic' and 'Service Plan Pro' in one condition rather than needing an OR of two exact-match conditions. This depends on using the trimmed `product_clean` column rather than the raw `product` column, since a handful of rows have a trailing space on the product name — a wildcard match on 'Service*' would still work the same either way, since the wildcard only cares about the start of the string, but it's worth using the cleaned column as the default habit so every other formula on the same sheet stays consistent.",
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
      "First, whether the criteria value's type matches the column's type — comparing a number criterion against a column that's secretly stored as text (exactly the `unit_price`-as-text issue from this dataset) fails silently rather than erroring, since SUMIFS just finds zero numeric matches against a text column. Second, whether there's hidden whitespace or inconsistent casing in a text criterion, like matching 'East' against a region column that has 'East ' with a trailing space in some rows, which also fails silently rather than throwing an error. Third, whether the conditions, combined, are simply more restrictive than intended — an AND across every criteria range in SUMIFS, so two conditions that can't both be true for the same row (a date range that doesn't overlap with when that status occurred, for instance) correctly sum to 0, not a bug to chase. One thing this 0 specifically rules out: mismatched range sizes — per Microsoft's own documentation, SUMIFS requires every criteria_range and sum_range to be the exact same size and shape, and throws #VALUE! if they aren't, so a real size mismatch would show up as an error, not a quiet 0.",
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
      "SUMIFS makes sense when the exact set of combinations is fixed and small, like a 12-cell region-by-quarter grid that needs to sit in a specific, fixed layout alongside other non-tabular content on a report — a pivot table is more rigid about its own layout and less convenient to drop into an arbitrary spot on a dashboard sheet next to other elements. A pivot table makes more sense once the number of combinations grows, or the breakdown itself needs to change over time (a new region added, a different grouping requested next quarter), since rebuilding or extending 12 individual SUMIFS formulas by hand doesn't scale the way dragging a new field into a pivot table's row or column area does. For a fixed 12-cell layout feeding a specific report design, SUMIFS staying as-is is a reasonable, deliberate choice, not a sign the analyst doesn't know pivot tables exist.",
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
      "The real fix is structural, not a cleverer formula — using a proper Excel Table (not just a cell range) for the source data means every SUMIFS referencing that table's columns automatically includes new rows as they're added, and building the report's region/status breakdown from a dynamic list (a UNIQUE() spill or a pivot table's own row labels) rather than a fixed, manually typed list of region names means a new region value shows up in the report automatically instead of silently being excluded until someone remembers to add a new formula for it. The failure mode this explicitly prevents is a report that looks complete and correct for months, then quietly starts excluding a newly added category with no visible error, which is exactly the kind of gap a stakeholder catches by noticing a total that doesn't add up, not something the spreadsheet itself ever flags.",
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
      "IFS lets you list several condition-result pairs in a flat sequence, evaluated in order until one condition is true, which stays readable even with four or five conditions — a nested IF doing the same thing wraps each new condition inside the previous one's FALSE branch, and by the third or fourth level of nesting it becomes hard to read and easy to misplace a parenthesis in. The tradeoff is that IFS has no built-in 'else' the way a nested IF's final FALSE branch provides automatically; a common pattern is adding a final TRUE condition as the catch-all default, since IFS returns an error if none of its conditions match and there's no TRUE fallback listed.",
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
      "NETWORKDAYS counts calendar days between two dates while excluding weekends by default, which is the right measure for 'how many working days has this order been sitting pending' rather than a raw calendar-day count that would overstate how long it's been sitting during business operations. Wrapping it in an IF that checks status first means the formula only runs, and only shows a number, for Pending orders — returning an empty string for anything else keeps a report column from being cluttered with a meaningless working-days count next to orders that are already Completed or Cancelled.",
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
      "EOMONTH's first argument is the starting date, and the second is how many months forward (or back, with a negative number) from that date to move before finding the end of that month — passing 1 here means 'the end of the month after the order date's month,' which is exactly the 'due at the end of next month' billing pattern this column needs. EOMONTH handles the varying number of days per month and leap years automatically, which is the whole reason to use it instead of manually adding roughly 30 or 31 days to a date and hoping it lands on the right day.",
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
      "Blanket IFERROR with a silent fallback value doesn't fix the underlying error — it hides it, and a hidden error in a report is worse than a visible one, because a visible #N/A or #VALUE! at least tells someone looking at the sheet that something is wrong, while a silently substituted 0 looks like a legitimate, intentional zero value, which can quietly understate a total with no visible sign anything's off. The defensible use of IFERROR is targeted: wrapping one specific, expected, and understood failure mode (a lookup that might have no match, as in the earlier XLOOKUP example) with a message that explains what happened, not reflexively wrapping every formula on the sheet with a fallback that erases the distinction between 'this value is legitimately zero' and 'this formula failed.'",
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
      "The functions themselves behave consistently — what varies by regional settings is how a typed date string gets interpreted when it's entered as text rather than built with a date function, since '03/04/2026' means a different date on a sheet set to US regional settings versus one set to UK regional settings, and that ambiguity feeds into any date function built on top of a misread date, including NETWORKDAYS and EOMONTH. The practical fix isn't learning locale-specific date string formats — it's building dates with DATE(year, month, day) or referencing a real date-typed cell rather than typing a date as a text string into a formula, which sidesteps the locale-interpretation problem entirely rather than trying to remember which format a given workbook or machine expects.",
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
      "A spilling formula, like FILTER or UNIQUE, returns an array of results that automatically fills as many cells below and to the right as the result needs, rather than being entered into one cell and copied down manually — the formula lives in just the top-left cell of that range, and every other cell in the spill is a live, calculated result of that one formula, not a separate formula of its own. This matters because referencing the whole spilled range from another formula means referencing just that top-left cell with a trailing `#`, and because any non-empty cell already sitting inside the range the spill needs — typed text, a stray value, even an empty-looking cell with leftover formatting — blocks the spill entirely with a #SPILL! error, which is a different failure mode than a normal formula error and confuses people seeing it for the first time.",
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
      "Each condition inside FILTER is its own boolean array, and multiplying them together works as an AND across all three conditions, since TRUE/FALSE multiply as 1/0 — a row only survives if all three conditions are 1 at once. Wrapping the whole FILTER in SORT, with the column position of `line_total` and -1 for descending, orders the surviving rows by revenue without needing a separate step; nesting SORT directly around FILTER like this avoids creating an intermediate spilled range just to sort it afterward.",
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
      "LET names the result of an expression — here, the discounted line total — as a variable that can be referenced multiple times within the same formula, computed only once rather than being recalculated every time it's referenced, which matters both for readability and for performance on a large sheet with an expensive calculation repeated many times over. Without LET, the same discounted-total expression would need to be typed out twice inside the IF, which is both more error-prone (a typo in one copy but not the other) and, on a sufficiently large or complex calculation, slower since Excel would compute it twice.",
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
      "Dynamic array formulas recalculate their entire result set from scratch whenever any input changes, so a dashboard with several independent FILTER/SORT formulas each scanning the full, growing source range is doing that same full scan repeatedly, once per formula, every time anything changes — the fix isn't necessarily abandoning dynamic arrays, it's reducing redundant scanning, often by having one upstream FILTER produce a shared filtered base that several downstream formulas reference via its spill, rather than each one independently re-filtering the same full source range from scratch. I'd also check whether the source range itself has grown far beyond what the dashboard needs to consider, since filtering five years of history down to the current quarter for a filtered base first, before any of the dashboard's own formulas run, can meaningfully shrink what they're each scanning.",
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
      "UNIQUE as a spilled, live array formula updates automatically and immediately as new region values appear in the source data, and it can feed directly into a data-validation drop-down list's source range without any manual refresh step — a pivot table's row labels would also show the current unique values, but using a pivot table purely to generate a drop-down list's source range is a heavier, more indirect tool for a job UNIQUE does directly and more transparently, and it still needs a manual or VBA-triggered refresh to reflect new data rather than updating live the way a dynamic array formula does. The pivot table remains the better tool when the real goal is aggregation and cross-tabulation, not simply enumerating a column's distinct values for a filter control.",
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
      "A calculated field is defined inside the pivot table itself and computes its result from the pivot's own aggregated values — summed quantity times summed price, for instance — after the aggregation has already happened, which can produce a different, often wrong-looking result than multiplying quantity by price per row and then summing, since those two orders of operation aren't mathematically the same in general. A helper column on the source data computes the per-row value first, before any aggregation, and the pivot table then just sums that already-correct per-row value — for a revenue calculation explicitly, the helper-column approach is almost always the more reliable one, since it avoids the aggregate-then-multiply ordering trap a calculated field can fall into.",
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
    code: 'Power Query steps: 1) Trim/clean unit_price and qty (strip $, trim whitespace, cast to number) 2) Merge with reps.csv on rep_id to get a fallback region 3) Add region_filled = if [region]="" then [reps.region] else [region] 4) Add line_total = [qty_clean] * [unit_price_clean] 5) Remove duplicate rows on order_id 6) Load to Data Model -> build pivot with region_filled in Rows, order_date grouped by Month in Columns, line_total in Values',
    answer:
      "Building the pivot directly on the raw data would misreport revenue three separate ways at once: Excel decides how to summarize a field by scanning the whole column, and if even one cell in `unit_price` is text instead of a real number, it defaults the whole field to Count instead of Sum — not an error, not a partial sum, just the wrong aggregation silently applied to every row; blank regions would group into their own blank bucket instead of the rep's real region; and duplicate rows would double-count whatever revenue they represent. Running the cleaning steps in Power Query first, as a repeatable query rather than one-off manual edits to the source file, means every future refresh re-applies the exact same cleaning automatically — grouping `order_date` by Month inside the pivot itself (right-click the date field, Group) is the one step that's fine to do directly in the pivot rather than in Power Query, since it's a display grouping, not a data-correctness fix.",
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
      "A slicer is a separate, visible filter control that sits next to the pivot table and can filter it, and any other pivot table or pivot chart connected to the same data, with one click, rather than requiring someone to open the field list's filter dropdown and navigate a checkbox list of every region or status value every time they want to change the view. The real value isn't just convenience for the builder — it's that a slicer makes the current filter state visibly obvious to anyone looking at the dashboard, which a collapsed field-list filter dropdown doesn't; someone glancing at a dashboard can see at a glance that it's currently filtered to 'East, Completed' without having to open anything, which matters a lot for a report other people, not just the builder, are going to look at.",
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
      "The two almost never disagree about identical inputs — the first thing to check is whether they're filtering the same underlying set of rows, since a pivot table respects its own filters, slicers, and report filters independently of whatever criteria the SUMIFS formula was written with, and it's easy for the two to have quietly drifted apart (someone changed a slicer, or the SUMIFS criteria were updated for a different date range at some point and the pivot wasn't). Second, I'd check whether the pivot is built on a stale, unrefreshed data connection while the SUMIFS formula reads the live, current source range directly — a pivot table doesn't automatically re-aggregate when the source data changes, it needs an explicit refresh, which is a very common and completely mundane cause of exactly this kind of mismatch.",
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
      "The deciding factors are usually audience and lifecycle, not raw capability, since both tools can produce similar aggregated views — a pivot table makes sense for a report that lives inside a workbook someone is already actively working in, gets rebuilt or adjusted frequently by hand, or needs to sit next to other Excel-native content like free-form notes or a manually built section. Power BI makes more sense once the report needs to be shared with people who shouldn't have edit access to the underlying workbook, needs a scheduled, automatic refresh rather than someone opening Excel and clicking refresh, or needs to combine several different data sources with real relationships between them rather than one flat table. Choosing based on 'which tool is more powerful' misses the point — both are powerful enough for most single-table aggregation; the real question is who's going to use it and how it needs to update.",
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
      "Merge joins two tables side by side based on a matching key column, like joining `sales` to `reps` on `rep_id` to pull in each rep's region — the row count generally stays similar to the starting table, but the column count grows as columns from the second table are added. Append stacks tables on top of each other, combining rows from tables that share the same (or a compatible) column structure — the row count grows as rows from each table are combined, but the column structure stays the same. The two aren't interchangeable for the same problem: using append when you meant merge produces a table with mismatched or missing data stacked in oddly, since append doesn't align rows by any key at all, it just stacks them.",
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
    code: 'Select the rep_id column -> right-click -> "Unpivot Other Columns" -> rename the resulting "Attribute" column to month and "Value" column to target_amount',
    answer:
      "Unpivoting works by designating which column (or columns) should stay fixed — here, rep_id — and Power Query takes every other column, treats each one's header as a value in a new 'Attribute' column and each cell's value as a value in a new 'Value' column, producing exactly one row per original rep_id/month combination instead of one row per rep_id with twelve month columns across it. This matters in practice because a tall, one-value-per-row layout is almost always what SQL, pivot tables, and most BI tools want to consume, while a wide, one-column-per-period layout is friendlier for a human to eyeball directly but much harder to aggregate or join against other tables cleanly.",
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
      "The fragile workaround is just re-pointing or re-ordering the query's steps to match the new column positions, which fixes the immediate failure but leaves the query exactly as fragile against the next time someone reorders a column in the source file. The robust fix is referencing columns by name rather than position wherever Power Query's UI defaults to position-based steps, and explicitly setting each column's data type by name early in the query rather than relying on an auto-detected type step that assumes a fixed column order — a query built this way survives a source file's columns being reordered or a new column being inserted, since it's not depending on position at all, only on the column names it expects to exist.",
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
      "Power Query names every step automatically with a generic label like 'Changed Type' or 'Added Custom,' which tells a new analyst almost nothing about why that step exists — renaming each step to describe its real purpose, like 'Clean unit_price (strip $ and trim)' or 'Fill blank region from reps,' turns the query's step list itself into a readable, self-documenting pipeline a new analyst can follow top to bottom without opening a single step's formula bar. I'd also keep each step doing one clearly named thing rather than combining several transformations into one step through the advanced editor, even though that's often faster to write, since a combined step is much harder to read back later and loses the self-documenting benefit the renamed, single-purpose steps provide.",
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
      "Query folding — whether Power Query is pushing its filtering and transformation steps back to the data source itself to run there, versus pulling the entire raw dataset into memory first and then applying every step locally — is the first thing I'd check, since a query that folds efficiently against a database source scales very differently from one that's silently stopped folding partway through its step list, often because of one specific step (a custom column with a complex formula, certain merge patterns) that breaks folding for everything after it. For a flat-file source like a CSV rather than a database, folding doesn't apply the same way, so the more relevant check there is whether an early step is already filtering down to only the rows needed, rather than every transformation running against the full unfiltered import first and only narrowing down near the end of the step list.",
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
      "Data validation restricts what can be entered into a cell in the first place — a drop-down list of allowed regions, or a rule rejecting a negative quantity — and it prevents bad input before it ever lands in the sheet. Conditional formatting doesn't restrict input at all; it changes how an existing value is displayed, like highlighting any row where real revenue falls short of target in red, which is about drawing attention to data that's already there, not preventing bad data from entering. A report commonly uses both together: validation to keep an input sheet clean from the start, and conditional formatting to visually flag patterns or exceptions in the resulting data once it's been entered or calculated.",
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
      "The VP's version needs the handful of numbers that drive a decision — total versus target, which region or rep needs attention, trend direction — placed where the eye lands first, with everything else either removed or pushed to a secondary tab, since a 30-second glance can't process a dense table of every underlying number alongside the headline figures. The analyst's working sheet is the opposite: it needs the full detail, filters, and intermediate calculations visible and editable, because the analyst's job is actively working with the data, not glancing at a conclusion. Building one sheet trying to serve both audiences at once usually serves neither well — the VP gets a page too dense to scan quickly, and the analyst gets a page too stripped-down to work in.",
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
      "RefreshAll triggers every query and pivot table connection in the workbook to refresh, and the short wait gives slower external data connections time to finish before the save happens, since RefreshAll doesn't block execution until every connection completes on its own. The real risk in automating the save step explicitly is that it overwrites the file with no undo and no confirmation — if a refresh pulls in unexpectedly wrong data, say a broken connection returning stale or empty results, the automated save immediately locks that bad state into the saved file, overwriting whatever good version existed a moment before, with no safety net the way a manual save-with-a-pause-to-glance-at-the-result would have.",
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
      "This creates an Outlook mail item, attaches the current workbook, and sends it immediately with no human in the loop checking the attachment first. The first big risk is sending a report that silently failed to refresh correctly or still has stale, pre-refresh data, since the macro has no way of knowing whether the numbers it's attaching are right before it hits send — automating the send step removes exactly the human glance that would normally catch an obviously wrong number before it reaches leadership's inbox. The second risk is scope: a recipient list and send action hardcoded into a macro is easy to accidentally run against the wrong workbook, the wrong week, or with a stale recipient list nobody's reviewed in months, and because `.Send` fires immediately with no draft-review step, there's no chance to catch any of that before it's already gone out.",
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
      "I'd first narrow down exactly which line or step fails rather than assuming the whole macro needs rewriting — Excel updates most often break VBA through a changed default behavior (a reference library version change, a security setting default that changed), not by removing VBA capability wholesale, so the fix is frequently small and localized once the real failing step is identified through stepping through the macro line by line. Disabling macros as a workaround isn't a fix, it's giving up the automation entirely and reverting to whatever manual process existed before it, which defeats the entire point of having built it — the right escalation path if the fix isn't quick is finding a temporary manual substitute for this one run while the real root cause gets properly diagnosed, not disabling macros as if that were itself a solution.",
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
      "The deciding factor is whether a step's output is easy for a human to sanity-check quickly versus whether an error in that step would be hard to notice until real damage is already done — refreshing data connections, cleaning known data-quality issues the same way every time, and formatting are generally safe to automate because their output is either obviously right or obviously wrong at a glance, and a mistake there tends to be visible. Steps where a wrong result looks plausible rather than obviously broken — deciding what to say about a number, or sending something externally with no second look — are exactly where I'd keep a deliberate human checkpoint, even if it slows the overall process down, since the cost of an unnoticed wrong send or wrong interpretation going out is much higher than the time saved by automating that specific step.",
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
      "An INNER JOIN only returns rows where a match exists on both sides of the join condition, so a rep with zero matching sales rows simply disappears from the result entirely. A LEFT JOIN keeps every row from the left-hand table regardless of whether a match exists on the right, filling in NULLs for the right-hand table's columns when there's no match — which is exactly what's needed to list every rep, including one with zero sales, since that rep's row needs to show up with a zero or NULL sales total rather than being silently dropped. For 'every rep including zero-sales reps,' reps has to be the left-hand table in a LEFT JOIN to sales, not the other way around.",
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
      "The LEFT JOIN keeps every rep row regardless of whether a sales row matches, and WHERE s.rep_id IS NULL then filters down to only the rows where no match existed at all — that's the anti-join pattern for 'rows in the left table with nothing matching in the right table.' Run against this track's real dataset, this returns exactly one row: rep_id R017 (Tanvi Bhatt), confirmed by executing this exact query against the practice dataset loaded into SQLite, not asserted by hand.",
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
      "The region cleanup happens inline in the SELECT: TRIM removes stray whitespace, NULLIF turns an empty string into a real NULL so COALESCE can then fall back to the rep's own region from a correlated subquery when the sales row's region was blank. The qty and unit_price cleanup similarly strips whitespace and a leading $ before casting to real numeric types, and the discount is applied before summing. HAVING, not WHERE, filters on the aggregated revenue total, since WHERE can't reference an aggregate result. Executed against the real dataset, this returns exactly three regions above $100,000: West ($171,849.15), North ($163,828.77), and East ($120,649.55) — South falls below the threshold and correctly doesn't appear.",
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
      "CASE evaluates its WHEN conditions top to bottom and stops at the first one that's true, which is exactly why Small has to be checked first and Large is the ELSE catch-all rather than its own explicit condition — writing the conditions in the wrong order (checking Large's threshold first, for instance) would silently misclassify rows rather than erroring. This assumes a `sales_clean` view or CTE already applying the qty/unit_price cleanup from the earlier question, which is the right habit once that cleanup logic is needed in more than one query — defining it once as a view avoids repeating the same cleaning expressions in every single query that touches these columns. Run against the real dataset: Large 261 orders, Medium 110, Small 9.",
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
      "strftime('%Y-%m', order_date) extracts a year-month string SQLite can group by directly, since order_date is already stored as an ISO-format text string in this dataset. On SQL Server, the equivalent is typically FORMAT(order_date, 'yyyy-MM') or a DATEADD/DATEDIFF-based truncation to the first of the month; on MySQL, it's DATE_FORMAT(order_date, '%Y-%m'). All three accomplish the same month-bucketing, but the function name and exact syntax differ across engines, which is worth stating explicitly in any answer rather than assuming SQLite's syntax is universal. Run against the real dataset, January through March return 32, 35, and 35 orders respectively.",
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
      "A join returning more rows than expected almost always means the join key isn't unique on at least one side of the join, so each matching row on one side is being paired with more than one matching row on the other — the first check is whether `reps.rep_id` is unique (it should be, one row per rep) or whether `sales` itself has duplicate rows for the same order, which this exact dataset does have on purpose. A join doesn't deduplicate anything; it multiplies matches, so two duplicate sales rows for the same rep_id joined against that rep's one row in reps produces two output rows, not one — exactly doubling the count if roughly half the sales rows are duplicates of the other half. The fix here is de-duplicating sales on order_id before the join, not changing the join logic itself, since the join was never the real bug.",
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
      "Inline cleaning in every query is fine for a one-off, throwaway question, but it has a real maintenance cost the moment more than one query needs the same cleanup — if the cleaning logic ever needs to change (a new data-quality issue shows up, or the $-stripping needs to handle a comma-formatted number too), every single query repeating that logic inline has to be found and updated individually, which is exactly the kind of drift that produces two reports quietly using slightly different cleaning logic without anyone noticing. A view defined once, queried everywhere downstream, means a cleaning-logic fix happens in exactly one place and every dependent query picks it up automatically on its next run — the tradeoff is a small amount of upfront structure for a query or two that might never be reused, which is a reasonable cost for the reliability it buys once a cleaning pattern becomes shared across more than one report.",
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
      "'Total revenue' hides several real decisions that change the real number: whether Pending and Cancelled orders count at all, or only Completed ones; whether revenue is gross (before discount) or net (after discount); whether it's before or after subtracting returned value; and what date range 'total' means — all time, this fiscal year, this calendar year. Two analysts asked the same vague question can produce different, both individually defensible numbers, which is exactly the kind of mismatch that turns into a 'my number doesn't match yours' conversation later if it isn't resolved upfront — asking these specific questions before writing the query, rather than picking reasonable-sounding defaults silently and finding out later they weren't what the stakeholder meant, is the real senior skill here, not the SQL syntax itself.",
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
      "A GROUP BY aggregate collapses every row in a group down into a single summary row, losing the individual row-level detail in the process. A window function computes an aggregate-style result, like a running total or a rank, while keeping every individual row intact in the output — each row gets its own calculated value based on a defined 'window' of related rows (the whole table, or a partition of it) rather than being merged away into one summary row per group. That's the core reason window functions exist: for exactly the cases where you need both the detail and an aggregate-based calculation on the same row at once, which a plain GROUP BY can't do.",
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
      "SUM(...) OVER (ORDER BY order_date) computes a cumulative sum as it moves through the rows in date order, rather than one single total across all rows the way a plain SUM() without OVER would — each row's running_total reflects every row's revenue up to and including that row's own date, which is exactly the shape of a running-total report. Run against the real dataset, the first row (2026-01-01) shows revenue 1,132.40 with a running total of the same 1,132.40 since it's the first row, and by the fifth row (2026-02-03) the running total has grown to 8,381.55 as each prior day's revenue accumulates.",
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
      "The CTE (the WITH clause) computes each rep's total completed revenue first, as a named, reusable intermediate result, which keeps the final SELECT simple — it just ranks and limits what the CTE already aggregated, rather than nesting the aggregation as a subquery inline, which would read less clearly for anyone coming back to this query later. RANK() OVER (ORDER BY revenue DESC) assigns rank 1 to the highest revenue and ties would share the same rank, skipping the next rank number entirely — which matters to call out since RANK, DENSE_RANK, and ROW_NUMBER handle ties three different ways. Run against the real dataset, the top rep is R001 with $72,184.10, followed by R012 ($61,012.32), R004 ($58,361.82), R015 ($54,410.47), and R005 ($49,950.85).",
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
      "LAG(revenue) OVER (ORDER BY month) pulls the previous row's revenue value into the current row, which is exactly what a month-over-month comparison needs — this month's value minus last month's, divided by last month's, times 100 for a percentage. The first month in the result necessarily has no prior month to compare against, so LAG correctly returns NULL there, which should be left as NULL rather than coalesced to 0, since a 0% growth figure for the first month would misleadingly claim 'no change' when the real answer is 'not applicable, no prior period exists.' Run against the real dataset: January $36,976.43 (no prior), February $60,521.65 (+63.7%), March $43,534.88 (-28.1%), April $41,388.57 (-4.9%), May $33,460.82 (-19.2%), June $85,108.88 (+154.4%).",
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
      "PARTITION BY order_id restarts the row-numbering separately for each distinct order_id, so every genuine duplicate of the same order gets numbered 1, 2, 3, and so on within its own group, rather than one continuous count across the whole table — filtering to rn = 1 then keeps exactly one row per order_id and discards the rest. The ORDER BY inside the window matters less here since the duplicate rows are identical, but on a dataset where duplicates aren't perfectly identical, that ORDER BY decides which specific duplicate survives, which is worth being deliberate about rather than leaving arbitrary. Run against the real dataset, this reduces the raw 400-row sales table to exactly 380 rows, removing the 20 duplicate rows seeded into the dataset.",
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
      "ROW_NUMBER assigns a strictly increasing, unique number to every row regardless of ties, arbitrarily breaking any tie by whatever the ORDER BY otherwise resolves to. RANK gives tied rows the same rank number, then skips ahead by however many rows were tied — two reps tied for 1st both get rank 1, and the next rep gets rank 3, not 2. DENSE_RANK also gives tied rows the same number, but doesn't skip afterward — the next distinct value gets the very next rank, so that same scenario gives the next rep rank 2. For a 'top 5 reps' report explicitly, this changes who makes the list: ROW_NUMBER with a tie at the cutoff arbitrarily drops one of the tied reps, RANK with a tie at the cutoff can produce a list with fewer than 5 or more than 5 names depending on how LIMIT interacts with it, and DENSE_RANK changes how many distinct rank values show up in a 'top 5 by rank' filter versus a straight LIMIT 5. The right choice depends on what the stakeholder means by 'top 5' when there's a tie, which is worth clarifying rather than picking one silently.",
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
      "Window functions do scale to large tables in most production databases; a slowdown at a few hundred thousand rows is far more often an indexing or partition-scope problem than a fundamental limit of the feature itself. I'd check whether the columns used in PARTITION BY and ORDER BY within the window are indexed, since an unindexed window calculation forces a full sort or scan across the relevant data every time it runs, and whether the window is unnecessarily computing over the entire table when the report only needs a specific date range or region — filtering the underlying query down to what the report needs before the window function runs, rather than computing the window over everything and filtering afterward, is often the single biggest lever available, well before concluding window functions themselves are the bottleneck.",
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
      "The NULL in the first month isn't a bug or a missing-data gap — it's the mathematically honest answer to a question that doesn't have one: 'what's the percentage change from the prior month' has no valid answer when there is no prior month in the dataset at all, and forcing a 0% or any other placeholder value into that cell would be stating a false fact rather than acknowledging the real limitation. I'd explain it to a stakeholder in exactly those terms — not as a technical artifact of how LAG works, but as the report correctly saying 'this specific number isn't calculable here' rather than quietly guessing at one, which is a sign the report is behaving correctly, not a defect to go fix.",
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
      "Reconciliation means comparing two independently produced numbers that should theoretically agree — a report's total against a source system's total, or this month's number against the sum of its own underlying components — and confirming they match, or understanding exactly why they don't if they don't. It matters even when nothing looks obviously wrong because a silent mismatch, like duplicate rows quietly inflating a total by a small, plausible-looking amount, doesn't announce itself; the report still looks reasonable, just subtly wrong, and reconciliation is the deliberate practice of checking for that instead of trusting a number just because it doesn't look alarming on its face.",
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
      "NOT EXISTS checks, for each return row, whether any matching sales row exists at all — this is a referential-integrity check, the SQL version of asking 'does every return point back to a real order,' which matters because a return record with no matching order is either a data-entry error (a mistyped order_id) or a sign that an order was deleted from the sales system after a return was already logged against it, either of which deserves investigation rather than being silently included in a returns report as if it were normal. Run against the real dataset, this returns exactly one orphaned record: RET0036, pointing at order_id ORD99999, which doesn't exist anywhere in sales.",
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
      "The gross CTE computes each product's revenue the same way earlier questions did; the ret CTE separately computes each product's total returned value by joining returns to the cleaned sales table to find each returned order's unit price. The outer query LEFT JOINs gross to ret explicitly (not an INNER JOIN) because a product with gross revenue but zero returns should still show up with a returned_value of 0, not disappear from the report — COALESCE handles exactly that case. Run against the real dataset, the top net-revenue products are Component Z ($82,342.10 net, after $428.00 in returns), Support Contract ($80,091.95 net, after $2,661.50 in returns), and Gadget X ($59,117.57 net, after $571.50 in returns).",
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
      "A well-designed KPI has a clear, unambiguous definition anyone could compute the same way independently and get the same answer — exactly the kind of ambiguity resolved earlier around what 'total revenue' even means — and it's actionable, meaning someone looking at it knows roughly what to do differently if it moves in a bad direction. A KPI that's vaguely defined (so two people computing it get different numbers) or purely descriptive with no connection to a decision anyone would make differently based on it isn't doing the job a KPI is supposed to do, even if it's an interesting number to look at. Picking fewer, well-defined, actionable KPIs over a long list of loosely defined, merely interesting metrics is usually the better call for a real dashboard.",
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
      "A fixed 6 AM schedule with no awareness of whether the upstream batch finished is exactly the setup that eventually ships a report built on a half-finished refresh — the real fix is making the report's own schedule depend on a signal that the upstream batch is done, not just on a clock time that's usually, but not always, late enough. Where that kind of dependency signal isn't available, a pragmatic middle ground is building in a validation check before the email goes out — comparing today's row count or total against a sane recent baseline, and holding the send (with an alert to a human) if the numbers look implausibly low in a way a late, incomplete batch would produce — rather than trusting the clock alone to guarantee the data's ready every single day.",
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
      "A one-time query answers 'is today's data clean,' but doesn't catch a regression introduced next month by an upstream system change — an ongoing check needs to run automatically on every refresh, checking the same specific things this dataset is known to have problems with: a duplicate-order_id count that should be zero after de-duplication, a blank-region count that should be zero after the fallback fill, and an orphaned-return count that should also be zero. I'd set each of these as an automated assertion that fails loudly (an alert, not a silent log line) the moment any of them stops being zero, since the whole value of this kind of check is catching a regression the same day it's introduced, not discovering it weeks later when someone finally notices a number looks slightly off.",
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
      "A calculated column computes its value once per row at refresh time, and that value is stored in the model exactly like an imported column — it doesn't change based on whatever filters or slicers a report viewer applies afterward. A measure computes its value dynamically at query time, in the context of whatever filters are currently active, which is why a measure like total revenue correctly recalculates to show just the filtered region's total when someone clicks a region slicer, while a calculated column holding a per-row value wouldn't change at all based on that same slicer click, since it was already fixed at refresh time.",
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
      "SUMX iterates row by row over the Sales table, computing qty times unit_price times the discount factor for each row individually, then sums those per-row results — this is the DAX equivalent of a per-row revenue calculation followed by a sum, the same ordering that avoids the aggregate-then-multiply trap the pivot-table calculated-field question covered earlier. Writing this as a measure, not a calculated column, means it recalculates correctly whenever a report viewer filters by region, status, or date range, showing the revenue for exactly whatever's currently filtered — a calculated column storing a fixed per-row revenue value would still need to be summed by something, and the measure wrapping that sum is what responds to filter context.",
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
      "The most common cause is an implicit measure — just dragging a numeric column into a visual and letting Power BI auto-sum it — which works fine until a relationship or filter context makes the simple sum wrong, like double-counting revenue across a many-to-many relationship, or summing a column that needs the SUMX-style per-row calculation rather than a flat sum. A wrong DAX result is often more dangerous than an Excel error explicitly because Power BI doesn't visibly flag it as broken the way a formula error does — the visual just renders a number that looks entirely normal, which is exactly why checking a few DAX measures against an independently computed known-correct total, the same reconciliation discipline covered earlier, matters just as much in Power BI as it does in Excel or SQL.",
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
      "The general rule is to push as much cleaning and shaping as possible upstream into Power Query, since that runs once at refresh time and keeps the data model itself simple and fast to query afterward, while DAX should be reserved for calculations that need to respond to the report's filter context at query time — a measure like total revenue has to be DAX, because it needs to recalculate per slicer click, but something like stripping a `$` from a price column has no business being a DAX measure at all, since that's a one-time cleaning step that should already be done by the time the model loads. Doing cleaning logic in DAX that belongs in Power Query tends to make the model slower and the report's DAX harder to read, mixing data-shaping logic in with the real analytical calculations.",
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
      "The first move is asking what explicitly looks wrong to them — a number that seems too high, too low, or just different from what they expected based on some other source — rather than immediately defending the number or immediately assuming it's wrong and starting to dig before understanding the real concern. 'Looks wrong' can mean anything from a genuine calculation error to the stakeholder comparing against a different time period or a different filter without realizing it, and those need completely different responses; asking one clarifying question upfront is far faster than guessing at what they meant and investigating the wrong thing first.",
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
      "In the moment, the honest answer is rarely 'I can tell you right now with certainty' unless the discrepancy is something I've already seen and diagnosed before — committing to one number as definitively correct on the spot, without having compared the two methodologies, risks being wrong in front of the exact audience watching the two departments disagree. The better answer in the room is naming the likely category of discrepancy out loud if I can see one (different date ranges, gross versus net, a different filter), and committing to a specific, fast follow-up with the real reconciled answer rather than a guess dressed up as confidence — credibility comes from being right once I've checked, not from sounding certain immediately under pressure.",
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
      "The real triage question is whether this specific request can be answered correctly in 10 minutes without cutting a corner that would matter — a simple, well-defined lookup against already-clean data might be fine to produce fast, while a request that needs the same cleaning and reconciliation discipline as any other number doesn't become safe to skip just because it's urgent. If 10 minutes isn't enough to get a correct answer, saying so directly, with a realistic timeline, is a better response than quietly rushing through the cleaning steps and handing over a number that might be wrong under time pressure — a fast wrong answer to an urgent request causes more damage than a slightly slower correct one, especially since the requester has no way to tell which they got.",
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
      "A recurring 'urgent one-off' is a standing report that nobody's formally recognized as one yet, and fulfilling it manually every single week, every time as if it were a fresh emergency, is both a waste of effort and a quiet risk, since a manually rebuilt report is more likely to drift or have a small inconsistency creep in between occurrences than an automated one. I'd raise this directly with the stakeholder — not as a complaint, but as a genuine offer: turning this into a scheduled, automated report that lands in their inbox before they even ask would save both of us the back-and-forth, and I'd frame it around their own benefit (reliability, no more waiting on a manual request) rather than purely my own workload, since that's usually the framing that gets a stakeholder to say yes to the change.",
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
      "I'd still produce the number if asked to — withholding a requested, accurate number because I disagree with how it might be used isn't my call to make unilaterally — but I'd separately and explicitly flag the concern about what acting on it might incentivize, in plain terms, rather than either staying silent about a concern I have or refusing the request outright. The goal is making sure the stakeholder is making an informed decision with the full picture, including a consequence they might not have considered, not making the decision for them by quietly shaping or withholding what I deliver based on my own judgment about what they should want — those are two very different things, and only the first one is my job here.",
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
      "Whoever presents the number is accountable for it being correct, regardless of whether a person or an AI tool wrote the formula behind it — if a Copilot-written formula is wrong and it ends up in front of a stakeholder, 'the AI wrote it' isn't a defense that changes the fact that a wrong number went out under your name. Understanding what the formula does also means being able to catch a subtly wrong result the formula might produce on an edge case the AI wasn't necessarily reasoning carefully about, like this dataset's dirty columns, rather than accepting a plausible-looking formula at face value just because it was generated instantly and looks syntactically correct.",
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
      "Running without error only confirms the SQL is syntactically valid — it says nothing about whether the logic is correct, and a plausible-looking number is exactly the risk, since an obviously wrong number would at least get caught, while a plausible one might not. I'd check the query's filtering logic explicitly against this dataset's known issues — does it handle the text-formatted prices and blank regions correctly, or does it silently drop or miscount those rows the way a naive query would — and I'd independently verify the result against a number computed a different way, even a rough manual spot-check on a handful of rows, rather than trusting a single AI-generated query's output just because it executed cleanly.",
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
      "A success message from an AI tool is a claim, not a verification — the only way to confirm cleaning worked is to check the specific known issues directly: counting any remaining blank or unfilled region values, counting any unit_price values that still contain a stray '$', and comparing the total row count against the distinct order_id count to confirm duplicates were removed rather than just reported as handled. Run against the raw, uncleaned sales table, this returns the genuine counts still present — 21 unfilled blank regions, 41 unstripped $-prefixed prices, and 20 duplicate rows — which is exactly the check that would catch an AI tool's confident but inaccurate 'all cleaned' claim before it propagates into a report built on data that was never fixed.",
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
      "Confidential business data — real sales figures, headcount, compensation data — pasted into a general public AI tool leaves the company's own controlled environment and isn't covered by whatever data-handling agreement the company has with its approved tools, which is a real confidentiality exposure regardless of how small the pasted snippet is or how innocent the intent behind pasting it. The right alternative is using a sanitized, structurally identical sample — fake numbers in the same shape as the real data, the same column names and row structure — to get help with the formula or query logic itself, which solves the real problem (getting help with the logic) without the real, confidential data ever leaving an approved system.",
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
      "A subtle filter-context bug in DAX often shows up as a number that's correct in the default, unfiltered view but wrong once a specific slicer combination is applied, which a single visual check in the default view would never catch — I'd deliberately test the measure against at least two or three different filter combinations, including edge cases like a single-region, single-month filter, and compare each result against an independently computed value for that exact same filtered slice, using SQL or Excel as a cross-check rather than trusting the DAX measure to grade its own homework. This is the same reconciliation discipline covered earlier, just applied explicitly to catching a filter-context bug that a plausible-looking default view would otherwise hide entirely.",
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
      "AI tools speed up writing the formula or query itself, but writing the code was never the part of the job that took the most judgment — knowing which question is worth asking, resolving a stakeholder's ambiguous request into a precise, correct definition, catching a plausible-looking but wrong AI-generated result before it reaches a decision-maker, and being accountable when a number turns out to be wrong are all still entirely human responsibilities an AI tool doesn't take on, no matter how good it gets at syntax. Reducing headcount on the assumption that AI has absorbed the job's hardest parts, when it's absorbed the part that was already the easiest and fastest part for a competent analyst, risks leaving fewer people responsible for exactly the judgment and accountability work that was always the real value, not less of it.",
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
      "The validation habit has to be proportional to risk, not uniform — a quick, low-stakes formula used for a one-off personal check doesn't need the same scrutiny as a query feeding a report leadership will act on, and treating every single AI-assisted output with maximum ceremony is exactly what makes a team quietly stop bothering to validate anything at all, since the overhead becomes a tax on using the tool rather than a safeguard. I'd build a lightweight default (a quick sanity check against a known value, every time) and a heavier standard explicitly for anything that reaches a stakeholder or feeds a recurring report, rather than one uniform process applied regardless of stakes — that's the only version of a validation habit that survives real caseload pressure rather than getting silently skipped the first time someone's in a hurry.",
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
      "An AI assistant trained broadly on clean, well-formed sample data is especially likely to write a query or formula that assumes columns are already the type they claim to be — summing `unit_price` directly without noticing or checking that it's stored as text with a stray `$` in some rows, since a generically reasonable-looking query for 'sum this price column' doesn't know this specific dataset's quirks unless it's explicitly told or shown them. That's exactly why checking an AI-generated query or formula against this dataset's three known issues explicitly — region blanks, text-formatted prices, duplicate rows — is a more useful validation habit than trying to review AI output in the abstract; the mistake is predictable once you know what the tool tends to assume, not random.",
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
      "Google Sheets is free, requires no license management across a whole team, and makes real-time multi-user collaboration native — several people editing the same sheet at once without the file-locking conflicts Excel's shared-workbook features have historically struggled with — which matters a lot for a smaller company or team that doesn't want to manage Excel licenses and Office infrastructure for everyone. For a candidate, this means Excel fluency alone isn't a complete MIS skill set in a lot of real job markets — QUERY, IMPORTRANGE, and ARRAYFORMULA are Google Sheets' own equivalents to a lot of Excel's formula and Power Query functionality, and not knowing them at all can be a real, practical gap depending on which employers you're interviewing with.",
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
      "QUERY uses a real SQL-like query language directly inside the formula, referencing columns by position (Col1, Col2,...) rather than by header name by default, which is the single biggest adjustment coming from Excel or SQL, where columns are referenced by name — this is a different mental model, not just different syntax for the same idea. The WHERE clause filters on status, region, and the computed revenue threshold all at once, and ORDER BY sorts the result the same way SQL would, which is exactly why QUERY feels immediately familiar to anyone who already knows SQL, once the column-by-position quirk is internalized.",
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
      "IMPORTRANGE pulls a range of cells from a different Google Sheets file into the current one, which is how a lot of real multi-team Google Sheets reporting works — one team's raw data sheet feeding several other teams' reports without copying and pasting data around manually. The gotcha almost everyone hits the first time is that IMPORTRANGE requires an explicit one-time authorization step connecting the two specific files before it will pull any data, and until that authorization is granted, the formula shows a permission error that looks like the formula itself is broken, when it's just waiting on that one-time access grant.",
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
      "Formulas and manual steps cover a lot of ground, but Apps Script makes sense once the automation needs to do something formulas fundamentally can't — sending an email when a condition is met, running on a time-based trigger with nobody having the sheet open, or reaching out to an external API or another Google service, none of which a formula alone can do regardless of how clever it gets. The same caution that applies to VBA macros applies here too: Apps Script that sends something externally or writes data somewhere permanent needs the same deliberate human-checkpoint thinking covered earlier, not blanket trust just because the automation is convenient and the code is short.",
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
      "A star schema organizes data into fact tables (the transactional data — sales, each with a measurable number) surrounded by dimension tables (reps, products, dates — the descriptive context those facts relate to), connected by relationships rather than all mashed into one wide table repeating the same rep name or product category on every single row. This performs better because dimension tables are small and filtering by them is fast, and it behaves more predictably because Power BI's relationship and filter-context model is built around exactly this fact-and-dimension shape — a single giant flat table can still work for small data, but it loses the clean filter propagation a star schema gives for free once relationships are set up correctly.",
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
      "CALCULATE takes an existing measure and modifies its filter context — here, forcing the region filter to West regardless of whatever slicer or filter the report viewer currently has applied elsewhere on the page, which is exactly the behavior needed for a measure that should always show one specific region's number as a fixed point of comparison next to whatever region is currently selected. This is the DAX pattern underlying a lot of 'this vs. a fixed benchmark' visuals — showing the currently filtered region's revenue next to a fixed West-region reference point, for instance, both on the same visual at once.",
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
      "Month-to-date sums a measure from the start of the current month up to whatever date is currently in context, useful for tracking an in-progress month against where it should be by this point. Same-period-last-year shifts the entire current filter context back exactly one year and recomputes the same measure, useful for a seasonally sensible comparison rather than against last month, which might be a naturally slower or busier period for unrelated seasonal reasons. Marking a table as the official date table isn't universally required for either — Power BI's default calendar-based time intelligence can work without it. It becomes necessary specifically when using the older 'Classic' DAX time-intelligence functions, or when the relationship between the fact table and the date table is built on a column that isn't typed as a Date — in either of those two cases, skipping the marking step is what produces an error or a wrong result, not time intelligence in general.",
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
      "RLS restricts which rows of data a given user can see within the same shared report, based on their identity — a regional sales manager seeing only their own region's rows in the exact same published report a national sales director sees in full, without needing a separate report built for each audience. A Senior MIS Executive often ends up owning this configuration, not just IT, because defining the real security rule — which column maps to which user, and by what logic — requires knowing the data model and the business's organizational structure well enough to get the mapping right, which is closer to an MIS/analytics skill than a pure IT administration task, even though the underlying workspace permissions and user provisioning might stay with IT.",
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
      "The gateway is the bridge letting a cloud-hosted Power BI service reach an on-premises data source it otherwise has no network path to, so an intermittent failure often isn't about the report or the data model at all — it's about that bridge's own health: whether the gateway machine itself is up and has enough resources during the scheduled refresh window, whether its credentials to the source system have expired or changed, and whether network connectivity between the gateway machine and the source was briefly interrupted at exactly the scheduled time. I'd check the gateway's own refresh history and error logs explicitly, separate from the report's own refresh logs, before assuming the problem is in the DAX model or the Power Query steps, since an intermittent, gateway-specific pattern (failing at the same time of day, or alongside other scheduled jobs on the same machine) points away from the report itself entirely.",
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
      "pandas' `merge()` is the equivalent — joining two DataFrames on a shared key column, the same conceptual operation as a lookup, just applied to the whole table at once rather than one lookup formula per row. It's faster on a large dataset because pandas performs the join as a single, optimized bulk operation across the entire table, while an Excel lookup formula recalculates row by row, and with tens of thousands of rows each running its own lookup, that per-row recalculation overhead adds up in a way a single bulk merge operation doesn't.",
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
      "The cleaning logic is conceptually identical to the SQL and Excel versions covered earlier — strip whitespace and a leading $ before casting unit_price to a real number, strip and cast qty, build a rep-to-region lookup dictionary and use it to fill any blank region, then drop duplicate rows by order_id — just expressed in pandas' vectorized string and apply operations instead of SQL expressions or Excel formulas. `keep_default_na=False` on the initial read is required, not optional, on this exact dataset: without it, pandas reads an empty region cell as NaN, a float, not an empty string, and calling.strip() on that NaN crashes with an AttributeError rather than cleanly finding an empty string to fill — confirmed by running this exact code against the real CSV, which fails without that argument and succeeds with it.",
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
      "`DataFrame.to_excel('report.xlsx', index=False, sheet_name='Cleaned Sales')` writes the cleaned DataFrame straight to a real.xlsx file, with `index=False` explicitly to avoid writing pandas' own internal row index as an extra, meaningless first column a stakeholder opening the file would otherwise have to ignore or wonder about. A CSV would technically contain the same data, but handing a non-technical stakeholder a.xlsx file that opens directly into a familiar, already-formatted Excel view is a real usability difference worth the one extra line of code, rather than making them open a CSV and deal with Excel's own import quirks on text-formatted columns themselves.",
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
      "Python earns its place once the logic outgrows what VBA or Power Query comfortably expresses — real branching complexity, calling an external API, or needing to be triggered and run reliably from a proper scheduler rather than depending on someone's desktop Excel being open at the right time — and once the team has someone who can maintain Python code going forward, since a script nobody on the team can read or debug is a worse long-term position than a slightly clunkier VBA macro the team understands. It's over-engineering when the existing VBA or Power Query solution already works reliably and the main appeal of rewriting it in Python is just that Python feels more modern, with no real capability gap or maintenance problem driving the change — rewriting a working thing for its own sake, with no team member who'll own the new version, trades a known-working tool for a new one nobody's fully equipped to keep running.",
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
      "Run-rate takes a partial period's results and projects them forward as if the rest of the period, or a future period, will perform identically — a week's sales multiplied out to an annual figure, for instance. It's risky to present without context because it silently assumes the partial period is representative, which is often false for exactly the reasons that make a number interesting in the first place: a strong week might include a one-time bulk order that won't repeat, or a weak week might reflect a holiday slowdown rather than a genuine trend. Presenting a run-rate number without naming that underlying assumption lets a listener mistake 'if this pace holds' for 'this is what will happen,' which are very different claims.",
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
      "The numerator sums this rep's completed revenue for the specific month using SUMIFS, the same cleaned-revenue pattern used throughout this track. The denominator looks up that rep and month's target from `targets.csv` using a concatenated-key XLOOKUP (rep_id and month joined together as one lookup value), since the target table's natural key is the combination of both, not either column alone — concatenating both into one lookup value is the standard Excel pattern for a lookup that needs to match on more than one column without building a full two-way INDEX/MATCH structure. Dividing the two gives achievement as a decimal, which would typically be formatted as a percentage for display.",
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
      "Given this dataset's own known issues, the first specific check is whether any of this rep's orders for the month are duplicates that got double-counted into their revenue total, since an unusually high number is exactly the pattern a duplicate-row inflation would produce — it looks like genuine over-performance rather than an obvious error. The second check is whether the target itself for this specific rep-month combination was correctly looked up, since a lookup failure returning a wrong or much smaller target would also inflate the achievement percentage even with a completely correct revenue number on the numerator side. Both checks are fast and specific, and either one being the real cause means the real story isn't over-performance at all.",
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
      "Any single metric a leaderboard ranks on will eventually get optimized for exactly as written, not for what it was meant to represent — ranking purely on revenue, for instance, can incentivize pushing deep discounts to close more volume at the expense of margin, or front-loading deals into the current period at the expense of the next one. A leaderboard that pairs the headline metric with at least one guardrail metric shown alongside it, like margin or a measure of deal quality, makes the gaming behavior visible rather than hidden, since a rep who's optimizing the headline number at the guardrail's expense shows up clearly in the combined view rather than looking like a clean win in isolation. The real design skill is anticipating which specific behavior a given metric would reward if someone optimized for it literally, then deciding whether that behavior is one worth incentivizing before publishing the leaderboard, not after noticing the gaming months later.",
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
      "An AR ageing bucket groups outstanding invoices by how long they've been unpaid — current, 30 days, 60 days, 90+ days overdue — rather than reporting one combined total. This matters because a single total treats a $50,000 invoice that's one day overdue the same as a $50,000 invoice that's 120 days overdue, when those represent very different collection risk and urgency; the ageing breakdown is what tells a finance team where to focus collection effort and how much bad-debt risk is building up in the oldest bucket explicitly, which the combined total alone completely hides.",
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
      "The first IFS condition filters out anything that isn't Pending, returning a blank for Completed or Cancelled orders since ageing buckets only make sense for unpaid, still-open orders. From there, each subsequent condition checks an increasingly wider day-count threshold, and because IFS evaluates top to bottom and stops at the first true condition, the order of these thresholds — smallest to largest — has to be correct the same way the earlier CASE-bucket SQL question's condition order mattered, with the final TRUE condition catching everything beyond 90 days as the open-ended oldest bucket.",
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
      "Budget-vs-real compares real performance against a deliberate plan set in advance, which tells you whether the business is executing against its own stated expectations — a budget variance report answers 'are we doing what we said we'd do,' not 'are we doing better or worse than before.' Actuals-vs-actuals (this month against last month) answers a different question about trend and momentum, and a month can look fine against last month's actuals while still badly missing its own budget, or vice versa, since the prior month's real performance and this month's planned target are two completely independent reference points that can diverge from each other in either direction.",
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
      "I'd start by getting finance's real definition and methodology on the table, not just their number — whether they're recognizing revenue on an accrual basis tied to invoicing or a different recognition point than the order-completion basis an operational sales report typically uses, since a genuine accounting-versus-operational revenue-recognition difference is one of the most common reasons two individually correct numbers for 'the same month's revenue' legitimately differ, and no amount of re-running my own query would ever converge on their number if that's the real cause. Once both methodologies are on the table side by side, the reconciliation becomes a specific, answerable question — which line items recognize differently and by how much — rather than an open-ended 'why don't these match' that invites each side to just keep re-checking their own number in isolation.",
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
      "Attrition rate is typically calculated as the number of employees who left during a period divided by the average headcount over that same period, expressed as a percentage — using an average rather than a single point-in-time headcount smooths out the effect of headcount itself changing during the period being measured. A common mistake is using the headcount at the end of the period as the denominator instead of an average, which can meaningfully distort the rate in either direction during a period of fast hiring or fast departures, since the ending headcount might look very different from what the workforce looked like, on average, during the period attrition is being measured against.",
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
      "This is a straightforward COUNTIFS on the region column, the same pattern used throughout this track — the only thing worth flagging explicitly for a headcount report is whether every row in the source table represents a current, active employee or rep, since a headcount table that still includes departed reps without a status flag to filter on would overstate current headcount the same way an un-filtered sales table overstates current revenue. A real HR headcount table would typically need a status or active-flag column this simplified `reps.csv` stand-in doesn't have, which is worth naming explicitly as a real gap between this practice dataset and a real HR system.",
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
      "No — a stable net headcount can hide a lot of underlying churn, since departures and new hires can offset each other in the raw count while still representing a real problem, like a team that's replacing experienced people with new hires faster than is healthy, losing institutional knowledge the stable headcount number doesn't reflect at all. A stable total is worth looking past explicitly by also tracking attrition and new-hire counts as their own separate numbers, not just netted against each other — two very different underlying situations (genuine stability, and high churn that happens to balance out) can produce the exact same stable headcount total, so the total alone doesn't distinguish between them.",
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
      "The real risk with HR data explicitly is that aggregation itself can fail to anonymize anything once a group gets small enough — a 'department attrition rate' for a team of three people effectively reveals exactly who left, even though the report technically only shows a percentage, not a name. Before producing a cut like this, I'd check whether the requested breakdown is granular enough to functionally identify an individual despite being nominally aggregated, and if it is, I'd raise that explicitly with whoever requested it and with HR rather than producing the cut as requested and treating 'it's just a percentage, not a name' as sufficient cover — the aggregation level, not just the absence of a literal name column, is what determines whether a cut is anonymized or just technically so.",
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
      "TAT measures how long something took — the real, observed duration from a process starting to it finishing, like how long an order took from placement to fulfillment. SLA compliance measures whether that observed duration met a pre-agreed commitment, like 'ship within 3 business days' — TAT is a raw measurement, while SLA compliance is a pass/fail judgment of that measurement against a target. A process can have a perfectly reasonable average TAT while still having a meaningful number of individual SLA breaches hiding inside that average, which is exactly why both numbers matter together rather than either one alone telling the full story.",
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
      "julianday() converts a date string into a numeric day count SQLite can subtract directly, which is how a day-difference between two dates gets computed in SQLite explicitly — on SQL Server this would typically be DATEDIFF(day, order_date, reference_date), and on MySQL, DATEDIFF(reference_date, order_date), both with a different argument order and function name than SQLite's julianday subtraction. This specific query only measures recency relative to the dataset's own latest order, not true SLA turnaround, because `sales.csv` has no fulfillment-date column — a real SLA compliance query needs a real fulfillment or ship-date timestamp to compare against order_date, which this practice dataset doesn't carry; naming that real limitation explicitly is a better answer than quietly writing a query that looks like it measures SLA compliance but measures something else.",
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
      "Not necessarily on its own — a steadily improving compliance rate is worth checking against whether the SLA threshold itself stayed the same over those six months, since a target quietly loosened at some point would produce the same improving-looking trend line without any real operational improvement behind it. It's also worth checking whether order volume or mix changed in a way that made the existing SLA easier to hit — a shift toward simpler, faster-to-fulfill order types wouldn't represent the same kind of genuine operational improvement as the same order mix being fulfilled faster through a real process change. A good trend and a trend that only looks good because the measuring stick or the inputs changed can produce an identical-looking chart.",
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
      "A monthly compliance percentage is a lagging indicator by construction — it only moves once enough individual breaches have already accumulated within the month, which means a developing problem is invisible until it's already partly baked into that month's number. I'd pair the lagging monthly metric with a leading indicator tracked at a finer time grain, like a rolling 7-day compliance rate or a count of orders currently approaching the SLA threshold but not yet breached, since that surfaces a developing problem — a specific product category or region starting to slip — while there's still time to intervene within the same month, rather than discovering it for the first time once the whole month's number has already dropped.",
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
      "A data dictionary is a document listing every table and column a team works with, what each one means, where it comes from, and any known quirks — exactly the kind of thing this track's Fundamentals page does informally for the practice dataset, describing what `region` and `unit_price` mean and the specific data-quality issues each one has. Even a small dataset benefits from this the moment more than one person works with it, since 'what does this column mean, and is it clean' is a question that otherwise gets answered differently by each person who encounters it, through word of mouth or trial and error, rather than having one written, shared, authoritative answer everyone can check.",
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
      "Volatile functions — TODAY(), NOW(), RAND(), OFFSET(), and a few others — recalculate on essentially every single change to the workbook, not just when their own direct inputs change, so even one or two of these scattered across a large workbook can force a full recalculation storm on every edit, regardless of how efficient the other formulas are. I'd explicitly search the workbook for volatile function usage first, since replacing an unnecessary TODAY() reference used for display purposes with a value that doesn't need to recalculate constantly can meaningfully speed up a sluggish workbook with very little real formula rewriting, often more effectively than optimizing the SUMIFS formulas themselves, which usually aren't the real bottleneck once a volatile function is scattered through the sheet.",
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
      "The Data Model (Power Pivot) holds one shared, relationship-aware copy of the data that multiple pivot tables and visuals can all reference at once, with relationships between tables defined once centrally — several separate pivot tables each built on their own independent range or copy of the source data have no awareness of each other at all, and a correction or refresh to one doesn't propagate to the others unless each one is separately rebuilt or re-pointed. This matters directly for consistency: a workbook with several independent pivot-table copies of similar data is exactly the kind of setup where two of them can quietly drift out of sync with each other over time, which the shared Data Model approach prevents by construction, since there's only one underlying copy for all of them to reference.",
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
      "The right design separates roles rather than treating 'can open the file' as one binary permission — protected sheets or cells for the calculation and formula layer, with explicit, narrow unlocked input ranges for whatever needs manual entry, lets a view-only user interact with exactly the parts of the sheet meant for them without being able to accidentally overwrite a formula they didn't even know was there. The maintainer role needs a separate, less restricted path to edit the protected formula layer when a real change is needed, which has to exist and be documented, not improvised each time, or the protection meant to prevent accidental damage ends up preventing legitimate maintenance too and gets quietly worked around in a way that defeats the whole point of having set it up.",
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
      "Relying on a file's own save history as the only record of change means there's no way to see what explicitly changed between any two versions without manually comparing them cell by cell, which is exactly why a break two weeks old went unnoticed — nobody was actively diffing versions, they were just trusting the sheet kept working. A real audit trail needs two things this setup lacked: a deliberate changelog (even a simple one, a dated note of what changed and why, kept alongside the file) so a human reviewing history can understand what happened without reverse-engineering it from raw version diffs, and an automated validation check that runs on a schedule and alerts on an unexpected result, the same kind of ongoing check covered earlier for data-quality regressions, since that's what catches a break the same week it happens rather than two weeks later when someone finally notices by chance.",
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
      "A SOP's real purpose is making a recurring report survivable past the one person who currently knows how to build it — if the person who normally produces a monthly report is out sick or leaves the team, a written SOP is what lets someone else reproduce the report correctly, including the cleaning steps and known quirks that aren't obvious just from looking at the finished output. Without one, that knowledge lives only in one person's head, which is a real single point of failure for something the business depends on every single month, not an abstract documentation nicety.",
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
      "I'd separate the two things clearly rather than treating them as one verdict — the numbers being right is real, genuine credit, and conflating 'this has a structural problem' with 'this is wrong' would be both inaccurate and discouraging in a way that doesn't help. The structural fragility is still worth raising directly and explicitly, with a concrete example of what would break and why (what happens the first time someone inserts a row, or the source data shifts slightly), framed as 'here's what happens next time the data changes' rather than a vague 'this isn't built well,' since a specific, concrete failure scenario is what teaches the lesson, not a general comment about code quality that doesn't point at anything the junior analyst can act on directly.",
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
      "Everyone claiming top priority simultaneously usually means priority hasn't been arbitrated by anyone with the standing to decide between competing claims, so the first move is surfacing that directly rather than silently picking one by gut feel and hoping the other two don't notice or mind — a quick message to whoever can weigh the three requests against each other (a shared manager, or the stakeholders themselves briefly looped in together) resolves this far faster and with less resentment than guessing wrong and redoing the prioritization after already starting on the wrong one. Absent that kind of quick arbitration being available in the moment, a reasonable fallback is being transparent with all three about the real constraint (one person, three urgent asks) and giving a realistic, specific sequence and timing for each, rather than quietly working on one while the other two assume theirs is already in progress.",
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
      "The real design problem is that most intake processes fail by picking one extreme — either every request goes through the same heavyweight ticket-and-approval process, which urgent requests can't tolerate, or every request can interrupt anyone at any time, which is what causes the constant-interruption problem in the first place. A workable middle ground separates requests by real urgency and size at intake — a quick, lightweight path for small, time-sensitive asks that doesn't require the same ceremony as a larger recurring-report request, and a queued, planned path for anything that isn't truly urgent, with a clear, published definition of what counts as each category so stakeholders aren't incentivized to mislabel a non-urgent request as urgent just to skip the queue. The published definition matters as much as the two paths themselves, since without it, the lightweight path quietly becomes the default path everyone routes through regardless of real urgency.",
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
      "Being accountable for a number means standing behind it under real scrutiny — being able to explain exactly where it came from, what assumptions and cleaning decisions went into it, and what it does and doesn't include, when a stakeholder challenges it in a meeting, not just having privately checked the formula was syntactically correct before sending it. It also means being the one who raises a concern proactively when a number might be misunderstood or might incentivize the wrong behavior if acted on, as covered earlier, rather than treating 'I calculated it correctly' as the full scope of the responsibility and letting however it gets interpreted or used afterward be someone else's problem entirely. The formula being right is necessary, but it's the smaller part of what accountability for a number requires.",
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
      "Data validation with a List source restricts what a user can type or select through the drop-down to exactly the named range's values, which should point at a maintained list (a named range or table column) rather than a hardcoded, typed-out list of the four region names, so adding a fifth region later only means updating the named range once rather than hunting down every cell that has the validation rule applied. The real gap worth naming: data validation only stops typing or selecting an invalid value through the normal UI — it does not stop a pasted value from a different source, which can bypass the validation rule entirely and land an invalid region in the cell with no warning, which is exactly the kind of gap a reconciliation or validation check elsewhere in the workbook needs to catch separately.",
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
      "AVERAGE of the start and end headcount is a simple approximation of the average headcount over the period, dividing departures by that average rather than by either the start or end count alone, consistent with the standard attrition-rate definition covered earlier that explicitly calls for an average, not a single point-in-time headcount. This simple two-point average is a reasonable approximation for a short period like a month, though a longer period with more volatile headcount changes within it would benefit from a more granular average across more than just the two endpoints — worth noting as a real limitation of this formula rather than treating the two-point average as exact for every situation.",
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
      "COUNT(DISTINCT rep_id) alongside the revenue total answers a different question than revenue alone — whether a category's revenue is spread across many reps or concentrated in just one or two, which matters for business-continuity risk (losing one rep shouldn't mean losing most of a category's revenue) in a way the revenue number by itself can't show. Run against the real dataset, all three categories (Hardware at $233,434.58, Services at $168,090.15, Electronics at $149,061.70) show all 16 reps selling into them, which is a healthy, low-concentration-risk result here — worth stating plainly when a check comes back clean, rather than only ever reporting when something looks concerning.",
    lookFor: [
      "correctly adds COUNT(DISTINCT rep_id) alongside the revenue aggregation",
      "explains the business-continuity reasoning behind checking concentration, not just revenue",
      "states the real, verified result and explicitly notes it came back healthy rather than only reporting problems",
    ],
    lesson: { academy: "data", technology: "sql", section: "advanced" },
  },
];
