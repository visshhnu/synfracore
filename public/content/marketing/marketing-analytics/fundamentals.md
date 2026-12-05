# Marketing Analytics & GA4 — Fundamentals

## UTM Parameters: Build One

**One-line idea:** UTM parameters are small tags added to a URL that tell analytics tools exactly which campaign, source, and medium sent a visitor.

**Everyday comparison:** A UTM tag is like writing "brought in by the Tuesday flyer, dropped at the train station" on a coupon — without it, you'd only know someone redeemed a coupon, not which specific flyer actually worked.

**Worked example — building one step by step:**

| Parameter | Purpose | Example value |
|---|---|---|
| `utm_source` | Where the traffic came from | `newsletter` |
| `utm_medium` | What kind of channel it was | `email` |
| `utm_campaign` | Which specific campaign | `december_sale` |

Put together: `https://example.com/sale?utm_source=newsletter&utm_medium=email&utm_campaign=december_sale` — a normal link to the sale page, with three tags attached that tell analytics exactly where this specific click came from.

**Common mistake + fix:** Using inconsistent naming across campaigns, like `Newsletter` in one link and `newsletter` in another. Fix: UTM values are case-sensitive in most analytics tools — agree on a consistent naming convention up front, or the same real source ends up split into several different-looking rows in your reports.

**Memory line:** `utm_source` says where it came from, `utm_medium` says what kind of channel, `utm_campaign` says which specific push — tag every link consistently, or the data fragments.

## Reading a Metric with a Spreadsheet Formula

**One-line idea:** Every marketing metric in this technology can be calculated with one simple spreadsheet formula — no special software required to check the numbers yourself.

**Everyday comparison:** Just as a shop owner can check their own till receipts with a pocket calculator instead of trusting a dashboard blindly, a marketer can verify any analytics number with a basic spreadsheet formula.

**Worked example:** A click-through rate reported by a dashboard as 2% can be checked directly in a spreadsheet with `=clicks/impressions`, formatted as a percentage — if the spreadsheet gives a different number than the dashboard, that's worth investigating, not ignoring.

**Common mistake + fix:** Trusting a dashboard number without ever learning the underlying formula. Fix: knowing the formula behind every metric means you can spot an obviously wrong number immediately, and explain exactly how any number was produced if someone asks.

**Memory line:** Every metric in marketing analytics is just a formula over raw numbers — know the formula, and no dashboard number is a mystery.

## Choosing What to Track

**One-line idea:** Decide which specific actions actually matter to the business before setting up tracking, rather than tracking everything and sorting it out later.

**Everyday comparison:** A shop owner who only counts footfall learns much less than one who also tracks who actually buys — deciding what counts as a meaningful action matters more than just counting activity.

**Worked example:** An online store tracking "add to cart" clicks as its main success metric might be celebrating a number that never actually turns into revenue, if most of those carts are abandoned before checkout — the wrong action was chosen as the thing to care about.

**Common mistake + fix:** Treating every trackable action as equally important, without deciding which ones actually reflect business success. Fix: pick a small number of actions that genuinely matter (a purchase, a signed-up lead) and track those specifically, rather than drowning in every click a page offers.

**Memory line:** Not every trackable click matters — decide what genuinely reflects success before building a dashboard around it.

## Naming Events Consistently

**One-line idea:** Using the same event name for the same action everywhere prevents the same real action from splitting into several differently-named, under-counted rows in a report.

**Everyday comparison:** It's like a shop recording some sales as "sale," others as "Sale," and others as "purchase" — the till total still shows all the revenue, but any report broken down by label undercounts every single one of those three.

**Worked example:** A site that tracks a newsletter signup as "newsletter_signup" on one page and "signup_newsletter" on another ends up with two separate rows in its reports for what is really one single action, undercounting the true total for either name.

**Common mistake + fix:** Letting different team members name similar events differently, with no shared convention. Fix: agree on one naming convention for events up front, and stick to it everywhere the event might be tracked.

**Memory line:** One real action deserves one consistent event name everywhere it's tracked — inconsistent naming quietly splits and undercounts the same real number.

## Checking Tracking Actually Works

**One-line idea:** New tracking should be tested by actually performing the action yourself and confirming it shows up correctly, not just assumed to work because it was set up correctly on paper.

**Everyday comparison:** A new door lock should be tested by actually trying to open the door, not just trusted because the installer said it was fitted correctly.

**Worked example:** After setting up tracking for a new signup form, completing a real test signup and checking that exactly one matching event appears confirms the tracking actually works — skipping this step risks silently losing every real signup's data for weeks before anyone notices.

**Common mistake + fix:** Assuming new tracking works simply because it was configured without any visible errors. Fix: always test new tracking with a real action before trusting the numbers it produces going forward.

**Memory line:** Untested tracking is a guess dressed up as data — always confirm a new tracking setup with a real test action first.

**Worked example (a testing routine):** Keep a short checklist item — "test this event with a real action" — for every new tracking setup, before trusting any report built from it. This catches broken tracking early, rather than months later when the gap is much harder to explain.

**Common mistake + fix:** Skipping the test step because the setup "looked right" in the configuration screen. Fix: a configuration that looks correct on screen can still fail silently in practice — only a real test action actually proves it works.
