# Dashboarding — Fundamentals

## Starting from the question, not the tool

The Overview tab's Step 1 ("Define the Question") is the single most-skipped step in real dashboard building, and skipping it is the root cause of most dashboards that get built, launched, and then quietly stop being used. Before opening Power BI or Tableau, the questions that actually determine everything downstream:

```
Who is the user, specifically?             (not "the team" — a named role)
What decision do they make with this?       (if there's no decision, it's a
                                              report, not a dashboard)
What's the ONE most important metric?        (if you can't name one, the
                                              dashboard has no clear hero)
What time window matters?                    (today? this week? QTD? YTD?)
```
A dashboard built by exploring available data first ("we have this data, let's visualize it") routinely ends up with too many charts, none clearly prioritized, because no one ever forced the "what's the one most important metric" decision. Starting from the decision the dashboard needs to support, and working backward to which data actually serves that decision, produces a meaningfully more focused result than starting from the data.

:::simple
**One-line idea:** Start from the question the dashboard has to answer, not from whatever data happens to be available.

**Everyday comparison:** Like packing a suitcase for a specific trip (asking "what do I actually need there?") instead of just throwing in everything in your cupboard because it's available.

**The parts:**

| Question | Why it matters |
|---|---|
| Who is the user, specifically? | "The team" isn't specific enough — a named role is |
| What decision do they make with this? | No decision means it's a report, not a dashboard |
| What's the ONE most important metric? | No clear answer means no clear hero metric |

**Try it in 2 minutes:** Someone asks for "a sales dashboard." Before opening any BI tool, what's the very first question you should ask them back?

**Answer:** "Who is the user, specifically?" — a named role, not just "the team." That's the first of the four questions that determine everything downstream.

**Memory line:** Data-first builds clutter. Question-first builds focus.
:::

## Matching dashboard type to actual audience

| Type | Audience | Focus | Update frequency |
|---|---|---|---|
| Operational | Teams, managers | Day-to-day KPIs | Real-time/hourly |
| Strategic | C-suite, leadership | Business metrics | Daily/weekly |
| Analytical | Analysts, data scientists | Deep-dive exploration | On-demand |
| Tactical | Team leads | Progress against targets | Daily |

Building a strategic-type dashboard (few headline KPIs, daily refresh) for an operational audience (who need real-time, granular, day-to-day visibility) — or the reverse — is a common mismatch. It produces a dashboard technically showing correct data but genuinely unsuited to how its actual audience needs to use it. Confirming which type is actually needed, from the "who is the user" question above, before designing layout is what prevents this.

:::simple
**One-line idea:** The right dashboard *type* depends on who's looking at it and how often they need to check it — not just what data is available.

**Everyday comparison:** Like a car's dashboard versus a mechanic's diagnostic screen — same vehicle, completely different level of detail, because the driver and the mechanic need different things at different moments.

**The parts:**

| Type | Audience | Update frequency |
|---|---|---|
| Operational | Teams, managers | Real-time/hourly |
| Strategic | C-suite, leadership | Daily/weekly |

**Try it in 2 minutes:** A floor manager needs to react to problems within the hour, but gets a dashboard that refreshes once a day with just 3 headline numbers. What type of mismatch is this?

**Answer:** A strategic-type dashboard (few headline KPIs, daily refresh) built for an operational audience that actually needs real-time, granular, day-to-day visibility.

**Memory line:** Match the refresh speed and detail level to how the audience actually uses it, not to what's easiest to build.
:::

## Wireframing before building: the cheap step that prevents expensive rework

```
┌─────────────┬─────────────┬─────────────┐
│ KPI: Revenue│ KPI: Users  │ KPI: Churn  │ ← Top row: headline metrics
├─────────────┴─────────────┴─────────────┤
│ Revenue Trend (Line Chart - 12 months)  │ ← Main chart
├────────────────────┬────────────────────┤
│ Top Products (Bar) │ Revenue by Region  │ ← Supporting charts
└────────────────────┴────────────────────┘
```
A rough wireframe — even a hand-drawn box layout — sketched and reviewed with the actual stakeholder *before* building anything in the BI (Business Intelligence) tool catches layout and priority problems while they cost nothing to fix. Discovering during a stakeholder review, after hours of building, that the "most important metric" they actually care about isn't the one placed top-left is a genuinely avoidable cost. Five minutes of wireframe review upfront routinely saves hours of rebuild later.

## The Z/F eye-scan pattern: why placement isn't arbitrary

Eye-tracking research on how people scan a screen shows a consistent pattern — top-left first, then across, then down. That's the direct reason "most important metric top-left" (from the Overview tab) is a real, evidence-based design rule rather than an arbitrary convention. A dashboard that places its single most important number in the bottom-right corner is fighting against how viewers naturally scan a page, and that metric will be the one most often missed on a quick glance. This matters specifically because most real dashboard usage is a quick glance, not a careful top-to-bottom read.

:::simple
**One-line idea:** People scan a screen top-left first, then across, then down — so that's where the most important number belongs.

**Everyday comparison:** Like a newspaper front page — the biggest headline goes top-left because that's where a reader's eye lands first, not because of tradition.

**The parts:**

| Placement | What happens |
|---|---|
| Top-left | Seen first, even on a quick glance |
| Bottom-right | Easiest to miss on a quick glance |

**Try it in 2 minutes:** A dashboard's single most important number is placed in the bottom-right corner. On a quick glance, is a viewer more or less likely to see it than if it were top-left?

**Answer:** Less likely. People scan top-left first, then across, then down, so a number in the bottom-right is the one most often missed on a quick glance.

**Memory line:** Top-left gets seen first — put your hero metric there.
:::

## Picking a tool: Power BI vs. Tableau, as a starting decision

Both tools solve the same fundamental problem — the practical starting decision usually comes down to existing infrastructure and team skillset rather than a strict feature comparison:

- **Power BI** — the natural default in a Microsoft-centric environment (already using SQL Server, SharePoint, Azure, Excel), and its DAX formula language is conceptually closer to Excel formulas, which shortens the learning curve for teams already fluent in Excel
- **Tableau** — historically stronger for genuinely exploratory, drag-and-drop visual analysis, with a design philosophy more oriented toward analysts building complex custom views quickly

For a first dashboard, this decision matters less than actually working through the "define the question → wireframe → build" process correctly. A well-designed dashboard built in either tool outperforms a poorly-scoped one built in the "better" tool. Switching tools later is a real but bounded cost, while a dashboard built without clear purpose is a cost that repeats every time someone tries and fails to get value from it.
