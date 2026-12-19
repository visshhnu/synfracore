// MIS — "Power BI and DAX" (8 notes: model, date table, 4 measure sets, 2026).
// Converted 2026-12-19 from docs/source-material/prep-workbooks/mis/build/content_pbi.py (PBI_INTRO);
// this file is now the source (the build/*.py files are history).
import type { PrepSection } from "../types";
import { notExecuted, authorReviewed, sourceChecked, needsCheck, msPl300, msDaxDocs, msRefresh, msUdf, V } from "./sources";

export const powerBi: PrepSection = {
  slug: "power-bi",
  title: "Power BI and DAX",
  intro: "The lab model for the practice data, an April–March date table and four sets of measures to build, then what is new in Power BI.",
  items: [
    {
      id: "pbi-what",
      type: "note",
      level: "Basic",
      tags: ["power-bi", "pl-300"],
      title: "What a senior Power BI round checks",
      body: [
        {
          md: "For a senior MIS role, Power BI questions go beyond \"make a chart\". Expect: **data modelling** (star schema, relationships), **DAX** (filter context, CALCULATE, time intelligence on an April–March year), **performance**, **security** (RLS) and **Service administration** (workspaces, apps, gateway, refresh). The PL-300 exam weights four areas: prepare data, model data, visualize & analyze (25–30% each), and manage & secure (15–20%) — use the same structure to organise your answers.",
        },
      ],
      sources: [msPl300],
      volatile: V,
      verification: sourceChecked("PL-300 skill weights read on the Microsoft Learn study guide (skills measured as of 20 April 2026)."),
    },
    {
      id: "pbi-lab-model",
      type: "note",
      level: "Intermediate",
      tags: ["power-bi", "model"],
      title: "Lab model for the practice dataset (build this)",
      body: [
        {
          table: {
            columns: ["Table", "Type", "Relationship"],
            rows: [
              ["Claims", "Fact (one row per claim)", "—"],
              [
                "Date (DAX table below)",
                "Dimension",
                "Date[Date] 1 → \\* Claims[received_date] (**active**); Date[Date] 1 → \\* Claims[closed_date] (**inactive**, used with USERELATIONSHIP)",
              ],
              ["Hospitals", "Dimension", "hospital_id 1 → \\* Claims"],
              ["Employees", "Dimension", "emp_id 1 → \\* Claims[processed_by]"],
              ["Policies", "Dimension for claims, fact for premium", "policy_id 1 → \\* Claims"],
              ["Insurers", "Dimension", "insurer_id 1 → \\* Policies (filters flow Insurers → Policies → Claims)"],
              ["claim_payments", "Fact", "Claims[claim_id] 1 → \\* payments (single direction)"],
            ],
          },
        },
        {
          md: "All relationships single-direction (dimension filters fact). Hide the foreign-key columns in fact tables so users slice only by dimensions. Turn off *Auto date/time* (Options → Data Load) — it creates a hidden date table for every date column and bloats the model.",
        },
      ],
      sources: [],
      verification: authorReviewed("A star schema for this workbook's practice tables."),
    },
    {
      id: "pbi-date-table",
      type: "note",
      level: "Intermediate",
      tags: ["power-bi", "dax", "date-table"],
      title: "Date table with the Indian financial year",
      body: [
        {
          code: {
            label: "DAX: Date table",
            lang: "dax",
            code: `Date =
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
)`,
          },
        },
        {
          md: "Then: **Mark as date table** (Table tools → Mark as date table → Date); sort *Month* by *Month Start* (Sort by column) so Apr-26 comes before May-26 instead of alphabetical order. The date table must have one row per day with no gaps, covering all years in the facts.",
        },
      ],
      sources: [msDaxDocs],
      verification: notExecuted("DAX written from Microsoft's DAX reference"),
    },
    {
      id: "pbi-core-measures",
      type: "note",
      level: "Intermediate",
      tags: ["power-bi", "dax", "measures"],
      title: "Core measures",
      body: [
        {
          code: {
            label: "DAX: core measures",
            lang: "dax",
            code: `-- Base measures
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
CALCULATE ( [Total Claims], USERELATIONSHIP ( Claims[closed_date], 'Date'[Date] ) )`,
          },
        },
      ],
      sources: [msDaxDocs],
      verification: notExecuted("DAX written from Microsoft's DAX reference"),
    },
    {
      id: "pbi-tat-sla",
      type: "note",
      level: "Intermediate",
      tags: ["power-bi", "dax", "tat", "sla"],
      title: "TAT and SLA",
      body: [
        {
          code: {
            label: "DAX: TAT and SLA",
            lang: "dax",
            code: `-- Calculated columns (better: create these in Power Query)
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
)`,
          },
        },
      ],
      sources: [msDaxDocs],
      verification: notExecuted("DAX written from Microsoft's DAX reference"),
    },
    {
      id: "pbi-time-intelligence",
      type: "note",
      level: "Advanced",
      tags: ["power-bi", "dax", "time-intelligence"],
      title: "Time intelligence on an April–March year",
      body: [
        {
          code: {
            label: "DAX: time intelligence",
            lang: "dax",
            code: `Settled FYTD   = TOTALYTD ( [Settled Amt], 'Date'[Date], "3/31" )     -- year ends 31 March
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
    )`,
          },
        },
        {
          md: "Moving average = total of the last 3 months ÷ 3. A common mistake is AVERAGEX over DATESINPERIOD, which averages over *days*, not months. The `\"3/31\"` year-end text in TOTALYTD is read in the file's locale, so the \"safe\" version based on the Fin Year column is useful on Indian-locale PCs.",
        },
      ],
      sources: [msDaxDocs],
      verification: notExecuted("DAX written from Microsoft's DAX reference"),
    },
    {
      id: "pbi-senior-measures",
      type: "note",
      level: "Advanced",
      tags: ["power-bi", "dax", "point-in-time", "icr"],
      title: "Senior-level measures",
      body: [
        {
          code: {
            label: "DAX: senior measures",
            lang: "dax",
            code: `-- Point-in-time: open claims AS ON the last date in the filter (matches SQL S25 / Python P12)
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
Report Title = "Claims MIS – " & SELECTEDVALUE ( 'Date'[Fin Year], "All Years" )`,
          },
        },
        {
          md: "Why `ISBLANK(…) || … > AsOn` is allowed directly in CALCULATE: a boolean filter may reference only **one column** — both parts use Claims[closed_date]. A condition comparing two different columns needs `FILTER ( Claims, Claims[a] > Claims[b] )`.",
        },
      ],
      sources: [msDaxDocs],
      verification: notExecuted("DAX written from Microsoft's DAX reference"),
    },
    {
      id: "pbi-current-2026",
      type: "note",
      level: "Intermediate",
      tags: ["power-bi", "2026"],
      title: "What's current in Power BI (2026)",
      body: [
        {
          md: `- **DAX user-defined functions (UDFs)** — reusable, parameterised DAX functions, generally available from the June 2026 release.
- **TMDL view** — edit the model as code inside Desktop; **PBIP** project format + Git integration for version control.
- **Visual calculations**, **field parameters**, **calculation groups** (now creatable in Desktop model view) — fewer duplicate measures.
- **Copilot** in reports and DAX query view; **Direct Lake** storage mode on Microsoft Fabric (reads Delta tables in OneLake without import refresh).
- Scheduled refresh limits: **8/day on Pro**, **48/day on Premium Per User / Premium / Fabric capacity**.`,
        },
      ],
      sources: [msUdf, msRefresh],
      volatile: V,
      verification: needsCheck("DAX UDFs (generally available from the June 2026 release) and the 8 / 48 scheduled refreshes a day were read on Microsoft Learn; the other features in this list are from the source workbook."),
    },
  ],
};
