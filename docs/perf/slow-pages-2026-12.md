# PERF1 — why live pages are slow (investigation, 2026-12-16)

Investigation and report only. Nothing on the live site, in Cloudflare or in
the deploy was changed. Every live measurement below is a plain public GET
(same as any visitor), from the owner's machine in India, 2026-12-16
~14:40–15:10 UTC. Re-run with `bash scripts/perf/measure.sh`.

Versions read: `@opennextjs/cloudflare` 1.20.19, `@opennextjs/aws` 4.2.1,
Next 16.4.6, wrangler 4.169.1 (`node_modules`, matches `package.json`).

## Summary

1. **The biggest cost is the network path, not the Worker and not the
   database.** From this connection, synfracore.com is served from
   **European data centres (CDG Paris, MAD Madrid, FRA Frankfurt)**, while
   cloudflare.com is served from **BLR (Bangalore)** at the same moment, over
   IPv4 and IPv6 alike. `/cdn-cgi/trace` on synfracore.com — which Cloudflare
   answers at the edge and **never runs the Worker** — already takes
   0.85–3.0 s to first byte on a new connection, with TLS handshakes from
   0.4 s to 10 s and one 72 s stall. The owner's "baseline" (cloudflare.com
   trace, 0.25 s) was measured against a different, nearby data centre, so
   it is not the same path.
2. **The incremental cache works.** Every prerendered page tested returns
   `x-opennext-cache: HIT`: it is served from the prerendered cache, not
   rendered by React per request.
3. **The Worker's own share is small.** On one reused connection (no TCP/TLS
   in the number) prerendered pages answer in **0.26–0.43 s**, against
   **0.22–0.32 s** for the edge-only trace on the same connection — about one
   round trip to Paris (TCP connect = 0.18–0.20 s). The Worker adds roughly
   0.05–0.2 s, with occasional outliers that the edge-only trace shows too.
4. **The 360 KB is uncompressed.** The owner's curl did not send
   `Accept-Encoding`; a browser receives the homepage Brotli-compressed:
   **~47 KB** on the wire (25 KB for /academies). Over a lossy long path the
   uncompressed transfer is what took 3–5 s.
5. The HTML is still heavy (360 KB home, 160 KB even for /privacy) and that
   costs Worker CPU on every hit (see Q4/Q5), but it is not why first byte
   takes seconds.

## Evidence

### Live measurements (2026-12-16)

New connection per request (`Accept-Encoding: br, gzip`):

| URL | TCP | TLS done | First byte | Total | Wire bytes | Cache |
|---|---|---|---|---|---|---|
| synfracore.com/cdn-cgi/trace (edge only) | 0.19–0.20 | 0.52–1.97 | 0.84–3.05 | same | 0.2 KB | — |
| www.cloudflare.com/cdn-cgi/trace | 0.02–0.08 | 0.07–0.29 | 0.11–0.32 | same | 0.2 KB | — |
| / | 0.20 | 0.54 | 0.92–2.05 | 1.6–5.4 | 47 KB | HIT |
| /academies | 0.19 | 0.53–10.3 | 1.47–11.4 | 1.5–11.8 | 25 KB | HIT |
| /roadmaps/cybersecurity-ethical-hacking | 0.19 | — | 1.85 | 2.5 | 22 KB | HIT |
| /_next/static/… .js (static asset, 2 KB) | 0.19–0.20 | 0.51–1.95 | 1.0–6.6 | 1.0–20.4 | 2 KB | — |

One reused connection (handshake paid once, by the first request):

| Request on the warm connection | First byte (3 runs) |
|---|---|
| /cdn-cgi/trace (edge only) | 0.22 / 0.24 / 0.32 (outliers 1.0–2.1) |
| /academies | 0.26 / 0.29 / 0.33 / 0.34 / 0.37 / 0.39 |
| / | 0.28 / 0.43 / 0.72 |
| /roadmaps/cybersecurity-ethical-hacking | 0.27 / 0.40 / 0.71 |

Data centre (`colo=` from `/cdn-cgi/trace`, `CF-RAY` suffix): synfracore.com
CDG / MAD / FRA on every request; cloudflare.com BLR. `loc=IN`.

### Why Indian visitors may land in Europe — (needs verification)

Cloudflare has not published a statement on this. A public report describes
the same symptom (free-plan sites from India, notably Airtel, served from
Marseille/Paris while Cloudflare's own sites are served from Mumbai) and
attributes it to Indian ISP peering costs and plan-based routing
([deepakness.com](https://deepakness.com/blog/cloudflare-india-routing/),
a personal blog — not a Cloudflare source).
To verify for our users: owner checks `colo=` from another ISP (mobile data,
Jio/Airtel/BSNL) and Cloudflare Web Analytics by country (below).

## Answers

### Q1. Does the deploy fill the cache the live Worker reads?

**Yes.**
- `open-next.config.ts` sets `incrementalCache: staticAssetsIncrementalCache`
  and `enableCacheInterception: true`. There is no KV/R2 incremental cache
  (`wrangler.jsonc` has only `BLOG_KV`, unrelated, and no R2).
- `populateCache` for that cache (`node_modules/@opennextjs/cloudflare/dist/cli/commands/populate-cache.js`,
  `populateCache()` → `case STATIC_ASSETS_CACHE_NAME` →
  `populateStaticAssetsIncrementalCache`) is a local file copy:
  `.open-next/cache` → `.open-next/assets/cdn-cgi/_next_cache`. `local` vs
  `remote` makes no difference for this cache: it writes into the assets
  folder, which `wrangler versions upload` uploads with the version
  (`wrangler.jsonc` `assets.directory = ".open-next/assets"`). The deploy
  order in `docs/OPERATIONAL-GUIDE.md` §2 (lines 153–155) is build →
  `populateCache local` → `versions upload`, in the same folder.
- The live Worker reads it through the `ASSETS` binding
  (`.../overrides/incremental-cache/static-assets-incremental-cache.js`,
  `get()`: `assets.fetch("http://assets.local/cdn-cgi/_next_cache/<buildId>/<key>.cache")`).
  It is read-only (`set()` only logs an error): a miss is never written back.
- Proof it hits: live `x-opennext-cache: HIT` and
  `cache-control: s-maxage=31536000, stale-while-revalidate=2592000` on
  /, /academies, /roadmaps/…, /practice, /privacy. That pair is set only by
  the interceptor's cache-hit path for SSG entries
  (`node_modules/@opennextjs/aws/dist/core/routing/cacheInterceptor.js`,
  `computeCacheControl()`, last return).
- On a miss (a route not prerendered, or a build-ID mismatch) the request
  falls through to the Next server and renders per request; the
  `scripts/check-build-id.mjs` guard in `pages:build` exists to prevent the
  mismatch case.

### Q2. Which cache, and is anything in front of the Worker?

- Cache: Workers **static assets** (the `ASSETS` binding) holding OpenNext's
  prerendered entries. No KV, R2, D1 tag cache or regional Cache API wrapper
  is configured.
- Nothing caches the HTML in front of the Worker. Workers run before the
  zone cache ([How the cache works](https://developers.cloudflare.com/workers/reference/how-the-cache-works/)),
  so the `s-maxage` header is not used by Cloudflare and there is no
  `cf-cache-status`. Every page view invokes the Worker (routing, middleware,
  cache read, response).
- `_next/static/*`, fonts and images are matched as static assets and served
  without the Worker; static asset requests are "free and unlimited"
  ([static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)).
- `proxy.ts`: `/` and every `PUBLIC_STATIC_PREFIXES` path skip Clerk
  (`isPublicStaticPath`, lines 148–159), so Clerk does not run on these
  pages.

### Q3. CPU and wall time per request — owner steps (read-only)

1. Cloudflare dashboard → **Workers & Pages** → select **synfracore** →
   **Metrics**. Charts: **CPU Time per execution** and **Wall Time per
   execution** (quantiles), Requests, and **Errors** → **Invocation
   Statuses**: "Exceeded CPU Time Limits" = error 1102. Range: up to 3 months
   back, one week per view
   ([metrics docs](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)).
   Record p50 and p99 CPU and wall time for the last 24 h and 7 days, and the
   count of "Exceeded resources" — in the PR or in
   `docs/perf/slow-pages-2026-12.md`.
2. Same Worker → **Observability** (if listed): whether Workers Logs is on.
   `wrangler.jsonc` has no `observability` key; the docs say newly created
   Workers have it on by default, so whether this older Worker has it is
   (needs verification).
3. Real visitors: Cloudflare dashboard → **Analytics & Logs** → **Web
   Analytics** → synfracore.com (beacon already installed via
   `NEXT_PUBLIC_CF_BEACON_TOKEN`, `app/layout.tsx`) → Core Web Vitals and
   page-load time by country/browser. This shows what Indian visitors get,
   not one laptop.

**Proposal only (config change, not made):** enable Workers Logs to get
`$workers.cpuTimeMs` and `$workers.wallTimeMs` per invocation
([Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)):
```jsonc
"observability": { "enabled": true, "head_sampling_rate": 0.1 }
```
Free accounts get 0.5 GB/day ingestion, 7-day retention; 10 % sampling keeps
well inside that. Rollback: remove the key and redeploy. Goes through the
normal deploy (wrangler.jsonc diff reviewed, CLAUDE.md checklist).

### Q4. Why is `/` 360 KB of HTML?

Measured on the live homepage (uncompressed bytes; 47 KB with Brotli):

| Part | Bytes | Where it comes from |
|---|---|---|
| Inline RSC payload (`self.__next_f.push`) | 179 KB | React Server Components data for hydration — a second copy of the page as JSON |
| — of which `AcademyExplorer` props | ~34 KB | `app/page.tsx:422` passes 6 full academy objects (every domain → every technology with description, level, tags) to the client component `components/home/AcademyExplorer.tsx`, which uses only `slug, title, subtitle, icon, color, description` and `domains.length` |
| Markup | 171 KB | of which 131 inline SVG icons (57 KB, lucide) and ~515 inline `style` objects, each sent twice (HTML attribute + RSC JSON) |
| Shared layout on every page | ~110–150 KB | `/privacy`, a short text page, is 160 KB: 62 KB of markup before `<main>` (navbar: the desktop Academies mega-menu and the mobile drawer, both server-rendered with every academy, 361 inline style attributes, 47 SVGs), 16 KB footer, plus their RSC copy |
| Inline font CSS, head, JSON-LD | ~12 KB | `@font-face` block appears in HTML and RSC |

Safe ways to cut, smallest risk first:
- Pass `AcademyExplorer` only what it renders (a `domainCount` instead of
  `domains`): ~30 KB off `/`.
- Render the Academies mega-menu and the mobile drawer contents only when
  opened (client-side from a small list), or as one shared static fragment:
  ~50–60 KB off **every** page.
- Replace repeated inline `style` objects in the big server components
  (home sections, navbar, footer) with CSS classes: removes both copies.

### Q5. Is 10 ms CPU realistic on Workers Free? Cheapest fix?

- Free plan: 10 ms CPU per request, error 1102 when exceeded, with some
  per-isolate burst flexibility; 100,000 requests/day; static assets free
  ([limits](https://developers.cloudflare.com/workers/platform/limits/)).
- A cache-hit request still does: routing + middleware (no Clerk on these
  paths) + `ASSETS.fetch` of the cache entry + `JSON.parse` of the whole
  entry + an MD5 of the body for the ETag (`computeCacheControl`). For the
  homepage the entry is ~616 KB (HTML + RSC); on a warm desktop Node 24 that
  parse + hash alone is ~3 ms (1.7 + 1.3 ms). On the Worker it is likely more,
  so the homepage is the page most at risk of 10 ms; small pages have room.
  Actual p50/p99 are (needs verification) from Q3 step 1.
- CPU time does not include waiting on the network; the seconds measured
  here are network, not CPU. A CPU overrun shows as error 1102, not slowness.
- Cheapest fixes that keep Workers Free: cut page weight (fixes 3–4 below —
  less to parse, hash and send) and reduce round trips on the long path
  (fix 2). Neither changes the plan or the deploy command.

## Ranked fix list

| # | Fix | Expected gain | Risk | Deploy command changes? | Rollback |
|---|---|---|---|---|---|
| 1 | **Measure real users first**: Q3 steps 1 and 3 (Worker metrics + Web Analytics by country), `scripts/perf/measure.sh` from a second ISP | Confirms how many visitors land in Europe and the true CPU p99; decides 2–6 | None (read-only) | No | — |
| 2 | **Zone settings for the long path** (dashboard, propose only): HTTP/3 (QUIC), 0-RTT Connection Resumption, TLS 1.3 confirmed on (Speed / SSL tabs; availability on Free: (needs verification)) | One fewer round trip (~0.2 s) per resumed connection; QUIC recovers from packet loss better than TCP — the 1–10 s handshake spikes are loss on the India–Europe path | Low; 0-RTT allows replay of the first request (safe for GET pages, CF only applies it to safe methods (needs verification)) | No | Toggle off |
| 3 | **Trim `AcademyExplorer` props** (`app/page.tsx:422`, pass slug/title/subtitle/icon/color/description + `domainCount`) | ~30 KB raw / a few KB br off `/`; less JSON to parse and hash per hit | Low (one component, visual check of the homepage explorer) | No | `git revert` |
| 4 | **Navbar menus rendered on open** (`components/layout/Navbar.tsx`) | ~50–60 KB raw off every page (e.g. /privacy 160 → ~100 KB), both HTML and RSC copy; less CPU per hit on every route | Medium: navbar is on every page; CLAUDE.md requires the "Academies dropdown expands" browser check after deploy; crawlers lose nav links (every academy is linked from /academies and the sitemap anyway) | No | `git revert` |
| 5 | **Inline styles → CSS classes** in home sections and footer | 10–30 % of markup + matching RSC on those pages | Low per component, but wide; do it in small batches | No | `git revert` |
| 6 | **Workers Logs** (`observability`, 10 % sampling) | Per-request CPU/wall time; finds slow routes | Low; config change in `wrangler.jsonc` (review the diff per CLAUDE.md) | No (same commands; config file changes) | Remove key |
| 7 | **Workers Cache in front of the Worker** (`"cache": {"enabled": true}`, wrangler ≥ 4.69) — evaluate only, do not enable yet | Cache HITs skip the Worker: no CPU billed for them ([Workers Cache](https://developers.cloudflare.com/workers/cache/)) | **High on Workers Free**: "every request to your Worker is charged at the standard Workers request rate, including requests that are normally free" — static asset requests may then count toward 100,000/day (needs verification); every non-static response must send `private`/`no-store` or it gets cached; our pages already send `Vary: RSC, Next-Router-State-Tree, …`, which it honours verbatim; cache resets on every deploy | No (config) | Set `enabled: false`; note "disabling caching does not purge previously cached responses" — purge too |
| 8 | Paid plan / regional routing to get Indian visitors served in India | Possibly the largest gain for India | Cost; whether a higher plan changes routing is (needs verification) — not recommended without Cloudflare confirmation | No | Downgrade |

Not recommended: serving prerendered HTML as plain static assets to bypass
the Worker. It breaks Next's RSC variant handling (`Vary`, `_rsc`), needs a
custom build step, and the measured Worker share is already small.

## Flagged / needs verification

- Why this zone is served from Europe for Indian connections (ISP- or
  plan-based) — no official Cloudflare source found.
- Real CPU p50/p99 and any 1102 errors — owner reads Worker Metrics (Q3).
- Whether Workers Logs is already on for this Worker.
- Whether hits under Workers Cache count toward the Free daily request
  limit, and whether static asset requests would.
- HTTP/3 and 0-RTT availability/defaults on this zone's plan.

## PERF2 results (2026-12-16, branch perf/lighter-pages) — fixes #3 and #4

Measured from two local `next build` runs (before = main 33ea56f, after =
this branch), both with `SYNFRA_BUILD_TARGET=node` so no Cloudflare API
token is needed; the prerendered pages are the same as the Cloudflare
build's (no page branches on the target). Raw, uncompressed bytes — what
the Worker parses on every cache hit — read by
`node scripts/check-page-weight.mjs --measure` from
`.next/server/app/<page>.html|.rsc`.

| Page | HTML before → after (KB) | Δ | inline RSC before → after (KB) | Δ | .rsc before → after (KB) | Δ |
|---|---|---|---|---|---|---|
| / | 351.7 → 273.9 | -22 % | 175.3 → 140.2 | -20 % | 151.7 → 120.7 | -20 % |
| /academies | 220.1 → 177.4 | -19 % | 89.2 → 89.2 | 0 % | 77.2 → 77.2 | 0 % |
| /privacy | 156.5 → 113.8 | -27 % | 51.3 → 51.3 | 0 % | 46.4 → 46.4 | 0 % |
| /academies/devops/linux/fundamentals | 198.1 → 155.4 | -22 % | 63.5 → 63.5 | 0 % | 56.4 → 56.4 | 0 % |
| /roadmaps/cybersecurity-ethical-hacking | 189.8 → 147.1 | -22 % | 73.2 → 73.2 | 0 % | 63.8 → 63.8 | 0 % |

- **Navbar** (`components/layout/Navbar.tsx`): the Academies mega-menu and
  the phone drawer mount their contents on first open. −42.7 KB of HTML on
  every page. Navbar is a client component with no props, so its markup was
  only in the HTML, not in the RSC payload. Crawlable links stay: the footer
  links 8 academies + "View all academies", the header's "Start Learning"
  links /academies, and the sitemap lists every page.
- **AcademyExplorer** (`app/page.tsx`, `lib/home/academyExplorer.ts`):
  only the 7 fields it renders. −35 KB of RSC on `/` (inline and .rsc).
- Accessibility kept and improved: the Academies trigger opens on hover,
  click, Enter/Space or ArrowDown (keyboard open focuses the first item),
  Escape closes and returns focus, outside click closes; `aria-haspopup`,
  `aria-expanded`, `aria-controls`. The closed drawer is `inert` and
  `aria-hidden` (before, its links were tabbable off-screen); open, it is a
  labelled dialog with focus on its close button and back to the hamburger.
- Budget: `scripts/perf/page-weight-budget.json` = the "after" column;
  `check:page-weight` fails a build whose budgeted page grows past it + 10 %.
- Build ID: still deterministic (two recomputations equal); its value
  changes with any code change by design.
- `check:static-no-auth`: PASS (no auth import reachable from static pages).

### Menu not clickable / React #418

- **Not reproduced.** Headless Chromium, signed out, 1366 px and 390 px, on
  `/`, `/privacy` and a lesson page: live production, a local production
  build and a dev build (full React messages) — no hydration error, and every
  top-menu item is the element hit at its centre. Also no #418 on live with a
  saved light theme, a chosen Google Translate language (`googtrans`), or
  both. All 23 open mega-menu links on live are clickable.
- **Navbar/layout code review:** no `Date`, random, storage, cookie or
  auth-dependent output in the first render of any root-layout client
  component (Navbar, Footer, TopUtilityBar, ThemeProvider/ThemeToggle,
  AuthStateSync, ProgressSync, ErrorLogListener, CopyProtection). Theme starts
  "dark" on server and client and changes in an effect; Clerk's `isLoaded` is
  false in both for a static page.
- **Not tested:** signed in (no credentials, by rule). Other common real-world
  #418 causes outside our code: browser extensions or Chrome's own page
  translation changing text before hydration (needs verification).
- **Why it could not be traced before:** `ErrorLogListener` attached its
  listener in `useEffect`, after the commit in which React reports
  recoverable errors. Proof: a mismatch forced in the browser (one navbar
  word changed in the served HTML; the log request intercepted, nothing
  written) produced **0** log posts on live and **1** post with "Minified
  React error #418" on this branch, which uses `useLayoutEffect`. After
  deploy, real #418s land in `error_logs` with route, user agent and user id
  — owner query in OPERATIONAL-GUIDE §4 ("Measuring page speed").
- **Likely "not clickable" for slow visitors (needs verification):** the
  Academies menu needs JavaScript; PERF1 measured 1–20 s for a 2 KB JS file
  from India to the European data centre, so the menu does nothing until
  hydration. Plain links (Roadmaps, Labs, …) work before hydration.
- **Bug caught by the new test and fixed before commit:** a first version
  toggled the menu on click, which closed it again after hover opened it.
  Pointer clicks now only open.
