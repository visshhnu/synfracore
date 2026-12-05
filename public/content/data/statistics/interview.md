# Statistics for Analysts — Interview Q&A

**Q1. When would you report a median instead of a mean?**

When outliers could pull the mean away from what's "typical" — salary, house prices, deal size. Example: 7 salaries of 25-38 (₹ thousands) plus one at 120 give a mean of 44 but a median of 32; six of seven people earn below the mean. Common mistake: reporting the mean by default without checking for outliers first. Fix: check both, and lead with the median whenever they disagree noticeably. Say this in the interview: "I check both and lead with whichever one actually describes what a typical case looks like — usually the median when outliers exist."

**Q2. What's the difference between `STDEV.S` and `STDEV.P`, and when would you use each?**

`STDEV.S` divides by n−1 (sample); `STDEV.P` divides by n (full population). Example: 7 sampled salaries use `STDEV.S` because they're a sample of a bigger group, not everyone's salary. Common mistake: defaulting to `STDEV.P` out of habit. Fix: ask "do I have literally everyone, or just some of them?" — almost always, the honest answer is "just some." Say this in the interview: "Unless I genuinely have the entire population and nothing is missing, I use `STDEV.S`."

**Q3. What does a 95% confidence interval actually mean?**

It describes the reliability of the *method*, not the probability of this one interval. Example: "95% confident the true mean is between 2.13 and 2.43 seconds" means if you repeated this sampling process many times, about 95% of the intervals built that way would contain the true value. Common mistake: saying "there's a 95% chance the true value is in this specific interval." Fix: reframe around the method's long-run track record, not this one interval's odds. Say this in the interview: "It's a statement about how often the method gets it right across repeated sampling, not a probability about this one interval."

**Q4. Explain correlation vs. causation with a concrete example.**

Correlation measures whether two things move together; it says nothing about why. Example: ice cream sales and sunscreen sales both rise in summer — correlated, but neither causes the other; hot weather causes both. Common mistake: assuming a strong correlation (like ad spend vs. sales at r = 0.999) proves cause. Fix: treat a strong correlation as a reason to investigate further (ideally with an experiment), not proof on its own. Say this in the interview: "A strong correlation tells me where to look. It never tells me why on its own — only a controlled experiment does that."

**Q5. Walk through what a p-value actually tells you.**

It's the probability of seeing a result this extreme *if the null hypothesis were true* — not the probability the null hypothesis is true. Example: p = 0.0015 on an A/B test means, if there were truly no difference between the two groups, a gap this large would appear only about 0.15% of the time by chance. Common mistake: saying "there's a 0.15% chance this result is due to chance," which reverses the logic. Fix: always frame it as "under the assumption of no effect, how surprising is this data" — not a statement about the hypothesis's truth. Say this in the interview: "A p-value measures how surprising my data is if nothing real were going on — it's not a probability that my hypothesis is correct."

**Q6. How would you decide the sample size for an A/B test before running it?**

Estimate it from the baseline rate/variance and the smallest effect size worth detecting — don't just run it for a fixed number of days and hope. Example: detecting a huge gap (75% vs. 25%) needs far fewer samples than detecting a small one (51% vs. 49%) — the required sample size grows fast as the true effect shrinks. Common mistake: running a test for a short, arbitrary period and concluding "no effect" when the sample was simply too small to detect anything but a huge difference. Fix: use a sample-size calculator with the baseline metric and minimum detectable effect before starting, not after. Say this in the interview: "I estimate the sample size from the effect size I actually care about detecting, before the test starts — not from a fixed number of days."

**Q7. What's the "peeking problem" in A/B testing, and how do you avoid it?**

Checking a test's p-value repeatedly and stopping the moment it first dips below 0.05 inflates the real false-positive rate well above 5%. Example: checking daily and stopping at the first lucky-looking dip is like declaring a coin "rigged" the first moment a fair coin happens to be ahead in a long run of flips. Common mistake: treating every daily dashboard check as a legitimate stopping decision. Fix: pre-commit to a sample size or duration and only evaluate significance once, at that point — or use a sequential-testing method built for safe early stopping. Say this in the interview: "I decide the stopping point before the test starts, and I don't treat a mid-test dip below 0.05 as a result."

**Q8. What's the difference between statistical significance and practical significance?**

Statistical significance means "probably a real effect, not random noise." Practical significance means "big enough to actually matter for the business." Example: a huge sample can detect a real but tiny 0.1-second load-time improvement — statistically real, but probably not worth the engineering cost to ship. Common mistake: reporting only "p < 0.05, significant!" without the actual effect size. Fix: always report the effect size next to the p-value, and let a business stakeholder judge whether it's worth acting on. Say this in the interview: "Significant tells me it's probably real. It doesn't tell me it's worth doing anything about — I always pair it with the actual effect size."

**Q9. Explain Simpson's paradox with an example.**

A trend true in every subgroup can reverse when the subgroups are combined. Example: a hospital team can have a better success rate than a rival on both easy and hard cases individually, yet a worse *combined* rate, if it simply handles far more hard cases overall. Common mistake: comparing two groups only on an aggregated total. Fix: check whether the groups being compared differ in composition (case mix, region, time period) and look at the trend within each subgroup before trusting the total. Say this in the interview: "Before trusting a combined number, I check whether the underlying subgroups are actually comparable in size and mix."

**Q10. Why is IQR often preferred over range for describing spread?**

Range uses only the two most extreme points, so one outlier wrecks it. IQR only looks at the middle 50% of the data. Example: 7 salaries with one ₹1,20,000 outlier give a range of ₹95,000 (dominated by that one value) but an IQR of only ₹7,500 — a far more honest description of how spread out the typical cases actually are. Common mistake: reporting range as "the spread" when outliers exist. Fix: use IQR whenever outliers are a realistic possibility. Say this in the interview: "Range is wrecked by a single extreme value the same way the mean is — IQR describes the typical spread far more honestly."

**Q11. How would you explain overfitting a regression line to someone non-technical — specifically, why you wouldn't trust a prediction far outside your data's range?**

A regression line is only proven to fit within the range of x-values it was built on. Example: an ad-spend-vs-sales line built on ₹10,000-₹35,000 of spend shouldn't be trusted to predict sales at ₹200,000 of spend — the relationship might not stay linear that far out. Common mistake: extrapolating a regression line far beyond the data used to build it, and presenting the result as a confident forecast. Fix: flag any prediction outside (or even near the edge of) the original data's range as a rough guess, not a forecast. Say this in the interview: "I trust the line within the range I built it on. Outside that range, I call it a guess, not a prediction."

**Q12. How do you decide whether a dataset's mean or median better represents "typical"?**

Check whether the distribution is roughly symmetric or skewed — a histogram or a quick comparison of mean vs. median tells you fast. Example: the salary data's mean (44) and median (32) disagree by a lot, which itself is the signal that the data is skewed and the median is the more honest summary. Common mistake: picking one and never checking the other. Fix: always glance at both — if they're close, either works; if they're far apart, that gap is itself useful information about the shape of the data. Say this in the interview: "If the mean and median are far apart, that gap tells me the data's skewed, and I lead with the median."
