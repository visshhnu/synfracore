# SynfraCore — The Complete Tech Learning Ecosystem

> Learn → Practice → Build → Troubleshoot → Get Certified → Get Hired

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Auth:** Clerk (session/identity) + Supabase (Postgres only, RLS via Clerk JWT — see `CLAUDE.md`)
- **Styling:** Tailwind CSS v4 + custom dark design system
- **AI:** Cloudflare Workers AI — native `env.AI` binding, `llama-3.1-8b-instruct-fp8-fast` (replaced the Anthropic Claude API 2026-09-11 — free on the Workers Free plan, no per-token cost); gated behind `AI_ASSISTANT_ENABLED`, currently **live in production** (see `.env.example`)
- **Fonts:** Inter · Plus Jakarta Sans · JetBrains Mono
- **Deploy:** Cloudflare Worker via `@opennextjs/cloudflare` + `wrangler` — **not Vercel**, not `@cloudflare/next-on-pages`/Pages (migrated off Pages 2026-07-19, see `docs/audit/07-roadmap-final.md` Part 4l). No D1 binding is configured — see `docs/OPERATIONAL-GUIDE.md` §1 for the real bindings and what that means for caching.

## 22 Academies · 260 Technologies · 17 Certifications

Counts above are verified against `lib/data/academies.ts`/`lib/data/navigation.ts` directly — treat those files as the live source of truth rather than this number, since it will drift as content is added. Academies include DevOps, Cloud, Databases, AI, Data, Security, Healthcare, Essentials, Education, Exams, Law, Agriculture, Finance, Telecom, Economics, Entrepreneurship, State PSC, Central Exams, Professional Certs, Aerospace, VLSI and Web Development.

## Deploy to Cloudflare (Worker)

```bash
npm run deploy
# = npm run pages:build (opennextjs-cloudflare build) && wrangler deploy
```

Requires `wrangler` to be authenticated (`npx wrangler login`) and the Cloudflare Worker (`synfracore`) already created, with all required environment variables/secrets set in the Cloudflare dashboard (or via `wrangler secret put <NAME>`) — see `.env.example` for the full list. Public (`NEXT_PUBLIC_*`) values are baked into the client bundle from `.env.local` at build time (see `CLAUDE.md`'s deploy checklist — this is NOT read from `wrangler.jsonc`/the dashboard); secrets (`CLERK_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, etc.) must never go in `wrangler.jsonc` — add them as Cloudflare secrets instead. `npm run deploy` is a direct, one-shot `wrangler deploy` — fine for a quick local/manual deploy, but **production deploys actually use a staged version-upload-then-promote workflow** (`wrangler versions upload`, verify on its own preview URL, then `wrangler versions deploy` to go live) so a bad build never reaches production directly. See `docs/OPERATIONAL-GUIDE.md`'s §2 "Deploy Process" for that full current procedure and the mandatory pre/post-deploy checklist — this snippet alone is not the safe procedure.

## Local Development

```bash
npm install
cp .env.example .env.local   # fill in real values, never commit this file
npm run dev
# Open http://localhost:3000
```

## Project Structure

```
app/
  page.tsx                    # Homepage
  academies/[academy]/        # Academy hub pages
    [technology]/             # Tech hub page
      [section]/page.tsx      # Lesson content — pre-written markdown by default,
                               # with an optional AI-generate fallback when a
                               # section has no registered content yet
  ai-assistant/               # AI assistant UI — backing API (Cloudflare Workers AI)
                               # gated behind AI_ASSISTANT_ENABLED, currently live
  roadmaps/, certifications/
  labs/, projects/, interview/
  troubleshooting/, community/, career/

components/
  layout/  Navbar, Footer
  home/    Hero, Stats, AcademyGrid, LearningPaths, FeaturedLabs,
           AIAssistantTeaser, TroubleshootingPreview, Certs, Journey
  tech/    SectionContent (renders pre-written content; falls back to
           on-demand AI generation only when nothing is registered)

lib/data/
  academies.ts    All academies + technologies — the live source of truth
  navigation.ts   Nav, certifications, roadmaps, section-type definitions
```

## Roadmap
- Phase 1 ✅ — Knowledge base, roadmaps, AI content generation
- Phase 2 🔄 — Interactive labs, real projects
- Phase 3 📋 — Community, progress tracking
- Phase 4 📋 — AI Mentor, RAG search
- Phase 5 📋 — Career portal, job board
- Phase 6 📋 — Enterprise training platform

## Operational docs

- `CLAUDE.md` — architecture decisions, auth setup steps, env vars, content
  rules, **and the project's standing engineering/content/QA process**
  (roles, personas, QA checklist, deploy discipline). Read it before any
  work session, not just for the architecture reference.
- `docs/audit/` — a staged architecture/security/performance/data/ops audit of this codebase; read before making structural changes.
