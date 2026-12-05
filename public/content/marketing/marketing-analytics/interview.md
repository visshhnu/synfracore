# Marketing Analytics & GA4 — Interview Q&A

**Q: What replaced Universal Analytics, and when did the old version stop processing data?**
Google Analytics 4 (GA4) replaced Universal Analytics. Standard UA properties stopped processing new data on 1 July 2023.

**Q: What's the difference between an event and a session in GA4?**
An event is one specific action (a page view, a click, a purchase). A session is a group of events from one visitor during one continuous visit — a session is built from events, not the other way around.

**Q: Why tag campaign links with UTM parameters?**
Without them, analytics can only show that a visit happened — not which specific campaign, source, or channel actually caused it. UTM parameters attach that exact context to each link.

**Q: A funnel shows a 5% click-through rate but only a 10% lead rate on those clicks. What does that tell you?**
The clicks that do happen aren't converting into leads very well — the bigger opportunity is likely on the page people land on after clicking, not necessarily the ad or targeting that got them to click.

**Q: How do you calculate CAC, and why isn't a low CAC automatically good?**
CAC is total marketing spend divided by customers acquired. A low CAC is only good if those customers are also worth acquiring — a cheap customer who never generates meaningful revenue is still a poor trade.

**Q: What does an LTV:CAC ratio of 5:1 mean in plain words?**
For every ₹1 spent to acquire a customer, that customer is expected to generate roughly ₹5 in revenue over their time as a customer — a healthy-looking ratio, though it should still be checked against real profit margins.

**Q: Explain last-click attribution and its main weakness.**
Last-click attribution gives 100% of the conversion credit to the final touchpoint before the sale. Its main weakness is that it ignores every earlier touchpoint that may have genuinely contributed to creating the interest in the first place.

**Q: Why might two attribution models give very different views of the same campaign's value?**
Last-click concentrates credit on whichever channel tends to appear right before conversion, while data-driven attribution spreads credit based on real contribution patterns across the whole journey — a channel that mainly works early in the journey can look far more valuable under data-driven attribution than under last-click.

**Q: Why should analytics tracking be set up before a campaign launches, rather than afterward?**
Traffic that was never tracked can't be measured retroactively — the window to capture that data closes the moment it happens. Setting up tracking in advance is the only way to actually learn from a campaign once it runs.

**Q: A team assumes social media drives most signups, based on gut feeling alone. How would you actually check this?**
Pull the real, UTM-tagged numbers for every channel over the same period and compare them directly. The comparison either confirms the assumption or reveals a more accurate picture based on real data instead of a feeling.

**Q: Why is it risky to track every possible click as an equally important event?**
Not every click reflects something that actually matters to the business — tracking everything equally can bury the few actions that genuinely indicate success under a large volume of noise. Deciding which actions matter first keeps the data meaningful.

**Q: Two teams track the same signup action under different event names. What problem does this create?**
Reports split what is really one single action into two smaller, under-counted numbers, since each differently-named event is counted separately. A shared naming convention keeps one real action as one real, accurately-counted number.

**Q: How would you confirm that newly set-up tracking for a signup form is actually working?**
Perform a real test signup yourself and confirm exactly one matching event appears in the data. Skipping this test risks silently losing real signup data for a long time before anyone notices the gap.

**Q: Why can a channel look "weak" under last-click attribution but genuinely valuable under data-driven attribution?**
Last-click only credits whichever touchpoint happened right before the sale, ignoring everything earlier. A channel that mainly introduces people early in their journey can look worthless under last-click while being essential under a model that credits the full journey.

**Q: A business has a strong LTV:CAC ratio but a very low overall funnel conversion rate. What does this combination suggest?**
Each customer the business does acquire is genuinely profitable, but very few people are making it through the funnel to become a customer at all. Growth is limited by funnel volume, not by the underlying economics of each customer.

**Q: Why might the funnel step with the lowest percentage conversion not be the biggest actual problem?**
A low percentage on a step with very few people entering it might cost fewer real customers than a slightly higher percentage lost at a much bigger, earlier step. Looking at raw counts lost, not just percentages, shows where the real damage is happening.

**Q: Why can't you simply shift all marketing budget to whichever channel currently shows the lowest CAC?**
A cheap, efficient channel at a small scale may not stay as efficient once given a much larger budget — its efficiency might depend on a limited pool of people it can currently reach. Scalability has to be checked before assuming a low CAC will hold at a bigger spend.

**Q: How would you actually test whether a cheap channel can absorb more budget before committing fully?**
Increase its budget gradually in small steps, watching whether CAC stays roughly the same at each step. A CAC that stays stable as spend grows suggests real scalability; one that rises quickly suggests the channel's cheap reach was limited all along.
