# Marketing Analytics & GA4 — Cheatsheet

## GA4 Basics

- Event: one specific action (page_view, click, purchase).
- Session: a group of events from one visitor in one continuous visit.
- GA4 replaced Universal Analytics; UA stopped processing data on 1 July 2023.

## UTM Parameters

`?utm_source=newsletter&utm_medium=email&utm_campaign=december_sale`

| Parameter | Answers |
|---|---|
| `utm_source` | Where did it come from? |
| `utm_medium` | What kind of channel? |
| `utm_campaign` | Which specific campaign? |

## The Funnel and Its Formulas

| Metric | Formula |
|---|---|
| Step conversion % | `=this_step/previous_step` |
| CAC | `=total_spend/customers_acquired` |
| Simple LTV | `=avg_annual_revenue_per_customer*avg_lifespan_years` |
| LTV : CAC ratio | `=ltv/cac` |

## Worked Example Used Throughout

10,000 impressions → 500 clicks (5%) → 50 leads (10%) → 10 customers (20%). Spend ₹20,000 → CAC ₹2,000. LTV ₹10,000 → LTV:CAC = 5:1.

## Attribution, One Line Each

Last-click: 100% credit to the final touchpoint. Data-driven: credit split across the real journey, modeled from real conversion paths.

**Memory line:** Know the formula behind every number, and know which attribution model produced it — both change what a report actually means.
