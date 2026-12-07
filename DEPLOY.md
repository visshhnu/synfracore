# SynfraCore — Deployment

This file used to describe a Cloudflare Pages-based deploy flow
(`@cloudflare/next-on-pages`, auto-deploy on `git push`). That flow is
stale — production migrated off Cloudflare Pages to a Cloudflare Worker
(`@opennextjs/cloudflare`) on 2026-07-19, and the deploy process itself
has moved again since (a staged `wrangler versions upload` → preview
check → `wrangler versions deploy` promotion, rather than a single-step
deploy on every push).

**The current, real deploy process lives in
[`docs/OPERATIONAL-GUIDE.md`](docs/OPERATIONAL-GUIDE.md) §2 "Deploy
Process"** — that's the one to follow. See also `CLAUDE.md`'s "Deploying
to production" section for the mandatory pre/post-deploy checklist
(native filesystem build, fresh `.env.local`, the full post-deploy
verification list) that still applies regardless of which exact commands
are current.

This file is intentionally kept short rather than duplicating that
content — a second copy of the deploy steps is how `CLAUDE.md`,
`docs/OPERATIONAL-GUIDE.md`, and this file drifted out of sync with each
other and with reality in the first place.
