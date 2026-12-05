# Marketing Analytics & GA4 — Overview

## Why This Matters

**One-line idea:** Marketing analytics turns raw activity — visits, clicks, purchases — into numbers that tell you whether your marketing is actually working.

**Everyday comparison:** Running a campaign without analytics is like cooking a dish and never tasting it — you might be doing everything right, or everything wrong, and you'd have no way to tell either way.

**Common mistake + fix:** Collecting data but never actually looking at it to make a decision. Fix: analytics only has value once it changes a real decision — set a specific question (like "which channel brings paying customers?") before diving into the numbers.

**Memory line:** Data without a decision attached to it isn't really analytics — it's just numbers sitting unused.

## GA4 Replaced Universal Analytics

**One-line idea:** Google Analytics 4 (GA4) is the current version of Google's analytics platform — the older version, Universal Analytics, stopped processing new data on 1 July 2023.

**Everyday comparison:** It's like a city replacing its entire traffic-counting system with a new one that counts differently — the old counters were switched off for good, not just upgraded in place.

**Common mistake + fix:** Referencing or relying on old Universal Analytics reporting concepts as if they still apply today. Fix: GA4 measures activity differently from Universal Analytics (see events vs. sessions below) — any analytics guidance should be checked against GA4's current model, not assumed to carry over.

**Memory line:** Universal Analytics is retired. GA4, with its own different way of counting activity, is the current standard.

## Events vs. Sessions, in GA4 Terms

**One-line idea:** In GA4, an event is one specific action (a click, a page view, a purchase); a session is a group of events from one visitor within one continuous visit.

**Everyday comparison:** A session is like one single visit to a shop. Every single thing you did during that visit — picking up an item, asking a question, paying at the counter — is its own event within that one session.

**Worked example:** A visitor who lands on a page (one event: page_view), clicks a button (another event: click), and completes a purchase (another event: purchase) during one continuous visit generates 3 events inside 1 session.

**Common mistake + fix:** Assuming GA4 counts "visits" the same way Universal Analytics did. Fix: GA4's model is built around events first, with sessions derived from grouping events together — a genuinely different foundation, not just a renamed version of the old model.

**Memory line:** In GA4, everything is an event first. A session is just a bundle of events from one continuous visit.

## Why Marketing Needs Analytics at All

**One-line idea:** Without analytics, a marketing team is guessing at what's working — with it, every claim about performance can actually be checked against real numbers.

**Everyday comparison:** Running marketing without analytics is like cooking without ever tasting the food — you might be doing everything right, or everything wrong, with no way to actually know which.

**Worked example:** A team that "feels like" social media is driving most of its signups might discover, once UTM-tagged links and GA4 are actually checked, that email is quietly doing most of the real work — a feeling corrected by a number.

**Common mistake + fix:** Trusting gut feeling over the actual data when the two disagree. Fix: when a confident guess and the real numbers conflict, trust the numbers — and investigate why the guess felt so convincing in the first place.

**Memory line:** A gut feeling about what's working is a hypothesis, not a fact — analytics is what turns the guess into something you can actually check.

**Worked example (checking a hypothesis):** Before assuming social media drives most signups, pull the actual UTM-tagged numbers for each channel over the same period and compare them side by side — the comparison either confirms the hypothesis or replaces it with a better, evidence-based one.

## Setting Up Analytics Before You Need It

Analytics is not a report that gets pulled after the fact — it's infrastructure that has to exist before the first visitor arrives, the same way a till has to be running before the first sale happens. Treat its setup as part of launching anything, not as an afterthought to add once results already matter.

**One-line idea:** Analytics has to be set up correctly before a campaign runs, since you can't go back and measure traffic that was never tracked in the first place.

**Everyday comparison:** It's like trying to install a security camera after a break-in already happened — the measurement has to be in place before the thing you want to measure occurs, not after.

**Worked example:** A business that launches a big campaign without any UTM tagging or conversion tracking set up has no reliable way to know, after the fact, which channel actually drove the results — the data that would have answered that question was simply never collected.

**Common mistake + fix:** Treating analytics setup as something to add later, once a campaign is already live. Fix: set up tracking (UTM parameters, conversion events) before a campaign launches, not after — missed tracking windows can rarely be recovered.

**Memory line:** Analytics has to be in place before a campaign runs — there's no way to retroactively measure traffic that was never tracked.

**Common mistake + fix:** Assuming the default analytics setup already tracks everything that matters. Fix: check specifically whether the actions you actually care about — a signup, a purchase, a download — are being tracked as real, named events, not just generic page views that say nothing about what actually happened.
