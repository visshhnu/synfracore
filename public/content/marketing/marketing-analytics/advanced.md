# Marketing Analytics & GA4 — Advanced

## Simple Customer Lifetime Value (LTV)

**One-line idea:** Customer lifetime value (LTV) estimates the total revenue one customer is likely to bring in over the whole time they stay a customer, not just their first purchase.

**Everyday comparison:** A customer who buys from the same shop every year for several years is worth far more to that shop than their first purchase alone suggests — LTV tries to put a number on that full relationship, not just the first sale.

**Worked example:** A customer spends an average of ₹5,000 per year, and stays a customer for an average of 2 years.

- **Simple LTV:** <!-- example: marketing-ltv --> ₹5,000 per year × 2 years = ₹10,000.

Spreadsheet formula: `=average_annual_revenue_per_customer*average_customer_lifespan_years`.

**Worked example (comparing LTV to CAC):** With the CAC of ₹2,000 calculated on the Intermediate page, and this ₹10,000 LTV:

- **LTV : CAC ratio:** <!-- example: marketing-ltv-cac-ratio --> ₹10,000 ÷ ₹2,000 = 5, often written as "5:1."

**Common mistake + fix:** Treating any positive LTV as automatically good news. Fix: LTV only becomes meaningful next to CAC — a high LTV with an even higher CAC can still be a losing trade. A commonly cited healthy rule of thumb is an LTV well above CAC (several times over), not just barely higher.

**Memory line:** LTV estimates the full value of a customer relationship, not just one purchase — and it only tells you something useful once it's compared against CAC.

## Attribution, in Plain Words

**One-line idea:** Attribution is the method used to decide which marketing touchpoint gets the "credit" for a conversion, when a customer interacted with more than one before converting.

**Everyday comparison:** If a customer saw a social ad, then later clicked a search ad, then bought — attribution is the rule for deciding which of those two moments gets the credit for the sale, since both happened before it.

**Last-click attribution:** gives 100% of the credit to the very last touchpoint before the conversion — simple to understand, but it ignores everything that happened earlier in the journey.

**Data-driven attribution:** uses the platform's own modeling across many real conversion paths to split credit across multiple touchpoints, based on how much each one actually seemed to contribute — more realistic, but harder to fully audit by hand.

**Worked example:** A customer who saw a social ad, then a search ad, then bought, gets that purchase credited entirely to the search ad under last-click attribution — even though the social ad may have been what first created the interest.

**Common mistake + fix:** Assuming last-click attribution tells the whole story of what caused a sale. Fix: last-click is simple and fine for a rough first look, but it systematically under-credits earlier touchpoints in a longer customer journey — treat it as one lens, not the final word, especially when comparing channels that tend to appear earlier versus later in a typical journey.

**Memory line:** Last-click gives all the credit to the final step. Data-driven spreads credit across the real journey. Neither is automatically "correct" — know which one a report is using before trusting its conclusions.

## Why Attribution Changes What Gets Funded

**One-line idea:** Which attribution model a business uses can directly change which marketing channels look valuable, and therefore which channels keep getting budget.

**Everyday comparison:** Giving all the credit for a team's win to whoever scored the final point ignores everyone who set up that moment — the choice of "who gets credit" directly shapes who gets praised, and who gets picked again next time.

**Worked example:** A channel that mostly introduces people early in their journey, like social media, can look almost worthless under last-click attribution (since it rarely closes the sale) but genuinely valuable under data-driven attribution, which credits its real contribution earlier in the journey.

**Common mistake + fix:** Cutting a channel's budget because it looks weak under last-click attribution alone. Fix: check how that channel performs under a model that credits earlier touchpoints too — a channel that looks weak at closing may still be essential at opening the journey.

**Memory line:** The attribution model you choose can decide which channels get more budget and which get cut — a bad choice of model can defund something that was actually working.

## Combining LTV:CAC With the Funnel

**One-line idea:** A healthy LTV:CAC ratio and a healthy funnel aren't the same thing — a business can have one without the other, and both matter for a complete picture.

**Everyday comparison:** A restaurant can serve wonderful food (healthy unit economics, like LTV:CAC) while still struggling to get enough people through the door (a weak funnel) — both things have to work for the business to actually thrive.

**Worked example:** A business with an excellent LTV:CAC ratio of 6:1 but a funnel that only converts 0.1% of impressions into customers is profitable per customer, but may still struggle to grow quickly, since so few people are making it all the way through.

**Common mistake + fix:** Treating a strong LTV:CAC ratio as proof that growth will automatically follow. Fix: check the funnel's actual volume too — great unit economics on a tiny number of customers still produces a tiny business, until the funnel itself is strengthened.

**Memory line:** A good LTV:CAC ratio proves each customer is worth acquiring. It doesn't prove the funnel is bringing in enough of them.

**Worked example (checking both together):** Reviewing LTV:CAC and funnel volume side by side each quarter catches a problem either number alone would miss — a healthy ratio hides a volume problem, and strong volume can hide an unprofitable ratio.

**Common mistake + fix:** Reporting only LTV:CAC in a growth update, leaving out funnel volume entirely. Fix: report both together every time, since a reader seeing only one of the two numbers can walk away with a badly incomplete picture of the business's real health.
