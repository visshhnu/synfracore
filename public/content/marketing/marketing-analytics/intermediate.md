# Marketing Analytics & GA4 — Intermediate

## The Marketing Funnel, With Real Conversion Percentages

**One-line idea:** The marketing funnel tracks how many people move from simply seeing your marketing, to clicking, to becoming a lead, to actually becoming a paying customer — and the conversion percentage at each step shows exactly where people are dropping off.

**Everyday comparison:** It's like a shop tracking how many passers-by looked at the window, how many came inside, how many asked a staff member a question, and how many actually bought something — four different counts, each smaller than the last.

**Worked example:** A campaign generates 10,000 impressions, 500 clicks, 50 leads, and 10 paying customers.

| Step | Count | Conversion from previous step |
|---|---|---|
| Impressions | 10,000 | — |
| Clicks | 500 | <!-- example: funnel-impressions-to-clicks --> 500 ÷ 10,000 × 100 = 5% |
| Leads | 50 | <!-- example: funnel-clicks-to-leads --> 50 ÷ 500 × 100 = 10% |
| Customers | 10 | <!-- example: funnel-leads-to-customers --> 10 ÷ 50 × 100 = 20% |

Spreadsheet formula for any step: `=this_step_count/previous_step_count`, formatted as a percentage.

**Common mistake + fix:** Looking only at the final conversion percentage (impressions to customers) and ignoring the steps in between. Fix: a weak overall conversion rate could come from any single step — checking each step separately shows exactly where the real problem is, instead of guessing.

**Memory line:** Each step in the funnel has its own conversion percentage — the overall number alone can't tell you which step is actually broken.

## CAC (Customer Acquisition Cost)

**One-line idea:** CAC is how much it costs, on average, to acquire one paying customer — total marketing spend divided by the number of customers acquired.

**Everyday comparison:** If a shop spent a fixed amount on flyers and ended up with a certain number of new regular customers because of them, dividing the spend by that customer count gives the average cost of winning just one of them.

**Worked example:** The same campaign above spent ₹20,000 in total and acquired 10 paying customers.

- **CAC:** <!-- example: marketing-cac --> ₹20,000 ÷ 10 customers = ₹2,000 per customer.

Spreadsheet formula: `=total_marketing_spend/customers_acquired`.

**Common mistake + fix:** Judging CAC in isolation, without comparing it to what a customer is actually worth. Fix: a ₹2,000 CAC means nothing on its own — it has to be compared against customer lifetime value (see the Advanced page) to know whether acquiring customers at that cost is actually a good trade.

**Memory line:** CAC is the average cost of winning one customer — it only means something once it's compared to what that customer is actually worth.

## CAC by Channel

**One-line idea:** Calculating CAC separately for each marketing channel reveals which channel is actually efficient, instead of one blended average hiding big differences between them.

**Everyday comparison:** A restaurant judging all its dishes by one average profit margin might not notice that one dish is highly profitable while another is quietly losing money — the average hides both.

**Worked example:** A business spending ₹30,000 on search ads to win 20 customers (<!-- example: ma-cac-search --> ₹1,500 CAC) and ₹30,000 on social ads to win 5 customers (<!-- example: ma-cac-social --> ₹6,000 CAC) has a blended CAC of <!-- example: ma-cac-blended --> ₹2,400 overall — but that single blended number hides that search is four times more efficient than social for this business.

**Common mistake + fix:** Looking only at one overall, blended CAC across all channels combined. Fix: calculate CAC separately per channel, using `=channel_spend/channel_customers`, to see which channels are actually earning their budget.

**Memory line:** One blended CAC can hide a huge efficiency gap between channels — break it out by channel to see what's actually working.

**Common mistake + fix:** Shifting all future budget toward whichever channel currently has the lowest CAC, without checking if it can actually scale. Fix: a cheap channel with limited reach may not absorb a much bigger budget at the same efficiency — check scalability carefully before reallocating heavily toward it.

**Worked example (testing scalability):** Increasing a cheap channel's budget gradually, in small steps, while watching whether its CAC stays roughly the same at each step, shows whether it can genuinely absorb more spend before a much larger commitment is made.

**Common mistake + fix:** Doubling a winning channel's budget overnight based on one strong week. Fix: scale gradually in smaller steps instead, since a sudden jump makes it much harder to tell whether any resulting change in CAC came from the bigger budget or from something else entirely.

**Common mistake + fix:** Judging a channel's scalability from a single good week alone. Fix: watch the trend across several weeks of gradual scaling, since one unusually strong or weak week can mislead a decision made too quickly from it, before the real pattern has had time to show itself.

## Why the Funnel's Early Steps Still Matter

**One-line idea:** A weak early funnel step (like a low click rate) limits everything downstream, even if every later step converts well on the traffic it does get.

**Everyday comparison:** A narrow doorway limits how many people can enter a building, no matter how spacious and welcoming everything is once they're actually inside.

**Worked example:** A funnel with an excellent 20% lead-to-customer rate still produces very few total customers if only 50 people ever reach the lead stage in the first place — the bottleneck is upstream, not in the step that looks the strongest.

**Common mistake + fix:** Focusing optimisation effort only on the funnel's final, most visible step. Fix: check every step's volume and conversion rate, since a bottleneck early in the funnel limits everything that comes after it, no matter how well later steps perform.

**Memory line:** A strong final step can't make up for a narrow entrance — check every step's volume, not just the one that converts best.

**Common mistake + fix:** Assuming a bottleneck must be at whichever step has the lowest conversion percentage. Fix: look at the raw counts lost at each step, not just the percentages, since the lowest percentage step isn't always where the most people are actually being lost in absolute terms.
