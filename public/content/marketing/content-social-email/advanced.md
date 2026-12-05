# Content, Social & Email Marketing — Advanced

## Why Open Rate Misleads

**One-line idea:** Email open rates have been unreliable since Apple's Mail Privacy Protection (2021) started pre-loading emails automatically, which can register as an "open" even if the person never actually looked at the email.

**Everyday comparison:** It's like a system that marks a letter as "read" the moment it's dropped into a mailbox, regardless of whether anyone has actually taken it out and opened the envelope yet.

**Common mistake + fix:** Treating open rate as the main measure of an email campaign's success. Fix: since Apple Mail Privacy Protection can inflate opens automatically, clicks and conversions are the more reliable signals of real engagement — track those as the primary measure instead.

**Memory line:** An "open" can be triggered automatically, not by a real person reading it — clicks and conversions are the signals that actually reflect real engagement.

## Click Rate

**One-line idea:** Click rate is the share of sent emails that resulted in an actual click — a far more reliable engagement signal than open rate.

**Everyday comparison:** If a flyer's "open" can be faked just by it landing in a mailbox, the real signal of interest is whether someone actually acted on what was inside — like calling the number or visiting the shop it mentioned.

**Worked example:** An email sent to 1,000 people results in 40 clicks.

- **Click rate:** <!-- example: email-click-rate --> 40 ÷ 1,000 × 100 = 4%.

Spreadsheet formula: `=clicks/emails_sent`, formatted as a percentage.

**Common mistake + fix:** Comparing click rate directly against a historical open rate to judge improvement. Fix: since open rate itself can be inflated, compare click rate only against past click rates. Comparing two differently-reliable metrics against each other doesn't tell you anything real.

**Memory line:** Click rate reflects real action — it's the number to track and compare over time, not open rate.

## Unsubscribe Rate

**One-line idea:** Unsubscribe rate is the share of recipients who chose to stop receiving your emails after one specific send.

**Everyday comparison:** It's like counting how many people, after one specific flyer, asked to be taken off your mailing list entirely — a direct signal that something about that particular send didn't land well with them.

**Worked example:** The same email sent to 1,000 people results in 5 unsubscribes.

- **Unsubscribe rate:** <!-- example: email-unsubscribe-rate --> 5 ÷ 1,000 × 100 = 0.5%.

Spreadsheet formula: `=unsubscribes/emails_sent`, formatted as a percentage.

**Common mistake + fix:** Ignoring a rising unsubscribe rate as long as click rate still looks fine. Fix: a rising unsubscribe rate is an early warning sign of content or frequency problems, even while clicks still look acceptable — watch it as its own metric, not just as a footnote to click rate.

**Memory line:** Unsubscribe rate is a direct signal of recipient dissatisfaction — worth watching on its own, not just alongside clicks.

## A/B Testing a Subject Line

**One-line idea:** A/B testing a subject line means sending two different subject lines to similar, randomly split groups, and comparing which one performs better — the exact same statistical idea covered in this platform's Statistics academy.

**Everyday comparison:** It's like testing two different shop-window signs on two similar days, then comparing how many people walked in — the same comparison idea, just applied to an email subject line instead of a physical sign.

**Worked example:** Half a mailing list gets subject line A, the other half gets subject line B, under otherwise identical conditions. Whichever version gets a meaningfully higher click rate is the one to use going forward — checked for real statistical significance the same way this platform's [A/B Testing, End to End](/academies/data/statistics/advanced) page checks it, not just eyeballed.

**Common mistake + fix:** Declaring a "winner" after a tiny sample, or peeking at results and stopping the moment one version looks ahead. Fix: the same sample-size and peeking-problem cautions from the Statistics academy's A/B testing chapter apply directly here. A subject-line test needs a real sample size and a pre-decided stopping point, not a snap judgment from the first few opens.

**Memory line:** Testing a subject line is a real A/B test — the same sample-size and peeking cautions that apply to any A/B test apply here too.

## Deliverability, Briefly

**One-line idea:** Deliverability is whether an email actually reaches the inbox at all, a separate question from whether it gets opened or clicked once it arrives.

**Everyday comparison:** A letter that never leaves the post office never gets a chance to be read, no matter how well it's written — deliverability is about whether the message arrives at all, before anything else can even be judged.

**Worked example:** A sender whose emails are frequently marked as spam by recipients can see their overall deliverability decline over time. Fewer of their emails reach any inbox at all — a problem no amount of better subject-line writing can fix on its own.

**Common mistake + fix:** Assuming a low open rate is always a subject-line problem. Fix: first check whether the emails are actually reaching inboxes at all. A deliverability problem can look identical to a weak subject line, but needs a completely different fix.

**Memory line:** An email has to actually reach the inbox before a subject line can even be tested — deliverability and subject-line quality are two separate problems.

## Building an Email Testing Habit

**One-line idea:** Treating every email send as a small opportunity to learn something, not just to deliver a message, builds better emails over time.

**Everyday comparison:** A cook who tastes and adjusts a recipe slightly every time they make it improves gradually, while one who never changes anything stays exactly as good as their very first attempt.

**Worked example:** A team that tests one small change — a subject line, a send time, a call-to-action wording — on nearly every send accumulates real, tested knowledge over months. That steady accumulation reveals far more than any single test alone ever could.

**Common mistake + fix:** Running one big test and then assuming the lesson applies forever, with no further testing. Fix: keep testing small changes regularly — audiences and what works for them can shift over time, and a single old test result eventually goes stale.

**Memory line:** One test teaches one lesson for one moment in time — an ongoing testing habit keeps learning what actually works as things change.
