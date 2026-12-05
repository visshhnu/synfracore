# Statistics for Analysts — Projects

Three practical projects with acceptance checks. Use your own data where you can, or the small datasets from the Fundamentals/Intermediate/Advanced pages if you don't have your own handy.

## Project 1: Salary Report — Median vs. Mean

**The task:** Take a real or realistic set of salaries (at least 7-10 values, with at least one clear outlier). Compute the mean, median, mode, range, IQR, sample standard deviation, and the 25th/75th percentiles. Write a one-paragraph summary recommending whether to lead with the mean or the median, and why.

**Acceptance checks:**
- [ ] All 7 statistics above are computed with the correct Excel/Sheets formula or Python code, not estimated.
- [ ] The summary explicitly states whether the mean and median are close or far apart, and what that gap implies about the data's shape.
- [ ] The recommendation (mean vs. median) is justified by the actual numbers, not just asserted.
- [ ] At least one value is flagged as a possible outlier, with a note on whether it looks like a real data point or a likely data-entry error.

## Project 2: A/B Test Readout for a Website Button

**The task:** Using the Advanced page's worked example (or your own two samples of a continuous metric, like load time or time-on-page), run a two-sample t-test comparing two variants. Report the t-statistic, degrees of freedom, p-value, and the actual effect size (the real difference in units, not just "significant").

**Acceptance checks:**
- [ ] The t-test is run with the correct method (Welch's, unless you've confirmed the two groups have equal variance) and the exact numbers are shown, not rounded away.
- [ ] The readout states what "significant" means here in plain words — not just "p < 0.05."
- [ ] The readout separately addresses practical significance: is the actual difference big enough to matter for the business?
- [ ] The readout notes what sample size was used and whether it was decided before or after looking at the results (the peeking problem).

## Project 3: Sales vs. Ad-Spend Regression, With a Caveats Section

**The task:** Using the Intermediate page's ad-spend/sales dataset (or your own), compute the regression slope, intercept, and R². Write a short caveats section explaining the limits of the prediction.

**Acceptance checks:**
- [ ] Slope, intercept, and R² are all computed with the correct formula (Excel `SLOPE`/`INTERCEPT`/`RSQ` or the Python equivalent) and stated with the right units (e.g. "₹ in sales per ₹1,000 of ad spend").
- [ ] The caveats section explicitly states the range of ad-spend values the line was built on, and warns against extrapolating far beyond it.
- [ ] The caveats section notes that a strong R² does not prove ad spend *causes* the sales increase — it only shows a strong linear relationship within this data.
- [ ] At least one alternative explanation for the correlation (e.g. a shared seasonal trend) is named, even if you conclude it's unlikely.

**Memory line:** A finished project here isn't just a correct number — it's a correct number paired with an honest statement of what it does and doesn't prove.
