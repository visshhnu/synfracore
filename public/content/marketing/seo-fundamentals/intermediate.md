# SEO Fundamentals — Intermediate

## Technical Basics: Sitemap, Robots.txt, Canonical

**One-line idea:** A sitemap lists your pages for search engines, robots.txt tells crawlers which paths not to bother with, and a canonical tag says which version of a page is the "real" one.

**Everyday comparison:** A sitemap is like handing the librarian a full list of every book in your shop, so nothing gets missed. Robots.txt is a sign on certain shelves saying "staff only, skip this aisle." A canonical tag is a note clipped to two near-identical copies of the same book, saying "this one's the official edition."

**Worked example:** A site with `?sort=price` and `?sort=name` versions of the same product list page can mark one of them as canonical, telling search engines these are duplicates of a single real page — avoiding wasted crawling and confused rankings split across near-identical URLs.

**Common mistake + fix:** Blocking an important page in robots.txt by mistake, or forgetting a sitemap entirely for a large site. Fix: check robots.txt doesn't accidentally block real content, and keep the sitemap current — both are simple files, but a mistake in either can hide real pages from search engines.

**Memory line:** Sitemap says "here's everything." Robots.txt says "skip this." Canonical says "this one's the original."

**Worked example (robots.txt gone wrong):** A developer accidentally adds a rule blocking an entire `/blog/` folder meant only to block a `/blog/drafts/` subfolder, hiding every real published post from search engines by mistake — a single overly broad rule with a large, invisible cost.

**Common mistake + fix:** Writing a robots.txt rule broader than intended, without checking what it actually blocks. Fix: test any new robots.txt rule against the specific paths it's meant to affect before publishing it, since a mistake here can silently hide real content for a long time.

## Core Web Vitals

**One-line idea:** Core Web Vitals are three measurable page-experience metrics — LCP, INP, and CLS — that describe how fast and stable a page feels to a real visitor.

**Everyday comparison:** LCP (Largest Contentful Paint) is how long you wait for the main dish to actually arrive at the table. INP (Interaction to Next Paint) is how quickly the waiter responds when you ask for something. CLS (Cumulative Layout Shift) is whether the table keeps wobbling and resettling while you're trying to eat.

Per web.dev's Core Web Vitals documentation, the three metrics and their "good" thresholds, measured at the 75th percentile of real page loads, are:

| Metric | Measures | "Good" threshold |
|---|---|---|
| LCP (Largest Contentful Paint) | How soon the main content appears | ≤ 2.5 seconds |
| INP (Interaction to Next Paint) | How quickly the page responds to a click or tap | ≤ 200 milliseconds |
| CLS (Cumulative Layout Shift) | How much the layout unexpectedly shifts while loading | ≤ 0.1 |

INP replaced an older metric called FID (First Input Delay) as an official Core Web Vital on 12 March 2024, per web.dev's own launch announcement, because INP measures responsiveness across an entire page visit, not just the very first interaction.

**Common mistake + fix:** Treating Core Web Vitals as one single score. Fix: each of the three measures a genuinely different thing — a page can pass LCP and CLS while still failing INP, and each one needs its own specific fix.

**Memory line:** LCP is how fast content shows up. INP is how fast the page responds. CLS is how stable the layout stays. Three separate things, three separate fixes.

## A Real Learning Site, 28 Days

**One-line idea:** A page can be seen often in search results and still get very few clicks — ranking and clicking are two different outcomes, each needing its own fix.

**Everyday comparison:** A shop window seen by thousands of passers-by each day, but with a dull, unclear sign, gets looked at far more than it gets walked into. The window needs a better sign, not a bigger crowd.

**Worked example:** Over 28 days, a real page on this learning site received 10,578 impressions (it showed up in search results that many times) and 51 clicks. Its click-through rate (CTR):

- **CTR:** <!-- example: seo-real-ctr --> 51 ÷ 10,578 ≈ 0.48%

**Worked example (what a better title could do):** If a stronger title and meta description raised that same page's CTR to 1.0%, on the same 10,578 impressions, that works out to:

- **Clicks at 1.0% CTR:** <!-- example: seo-real-ctr-improved --> 10,578 × 0.01 ≈ 106 clicks — roughly double the original 51.

**Common mistake + fix:** Assuming a low-CTR page needs completely new content to rank higher. Fix: a page that's already getting lots of impressions is already ranking reasonably well — the fastest fix for that specific problem is usually a clearer, more compelling title and meta description, not a content rewrite. Content quality is what helps a page rank in the first place; title and description are what get someone who already sees it to actually click.

**Memory line:** A page can be seen often and still not be clicked. A better title and meta description fix the click; content fixes the ranking — know which problem you actually have before fixing it.

**Worked example (the other direction):** A different page on the same site gets very few impressions at all. No title rewrite can fix that — a page nobody sees has a visibility problem, not a click problem, and needs stronger content, better internal links, or both before a title rewrite would even matter.

**Common mistake + fix:** Rewriting a title repeatedly on a page that barely gets any impressions in the first place. Fix: a page that isn't being seen needs a content or technical fix first — a better title only helps once there's real visibility worth improving on.

**Common mistake + fix:** Treating robots.txt as a fire-and-forget file, written once and never checked again. Fix: re-check it whenever the site structure changes, since a rule written for an old folder layout can quietly block something it was never meant to.
