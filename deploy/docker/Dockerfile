# syntax=docker/dockerfile:1
# SynfraCore E1 — portable Node image (any Linux VPS / on-prem server).
#
# NOT the production deploy. Production stays on Cloudflare Workers via
# `npm run pages:build` + wrangler (docs/OPERATIONAL-GUIDE.md §2); this
# image is never uploaded there. Build it through docker compose
# (deploy/docker/docker-compose.yml, profile "app") or:
#
#   docker build -f deploy/docker/Dockerfile \
#     --build-arg NEXT_PUBLIC_SUPABASE_URL=... \
#     --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY=... \
#     --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=... \
#     -t synfracore-app:local .
#
# NEXT_PUBLIC_* values are compiled into the browser bundle, so they are
# build arguments. They are public values (they are in wrangler.jsonc too).
# Server secrets (CLERK_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, ...) are
# given only at run time (env_file), never baked into the image.

ARG NODE_IMAGE=node:22.23.2-bookworm-slim

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
# --ignore-scripts: no install script is needed for the build (native
# binaries such as esbuild/sharp come as optional platform packages).
RUN npm ci --ignore-scripts --no-audit --no-fund

FROM deps AS build
COPY . .
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_CF_BEACON_TOKEN
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY} \
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_CF_BEACON_TOKEN=${NEXT_PUBLIC_CF_BEACON_TOKEN} \
    NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in \
    NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--max-old-space-size=6144
RUN npm run build:node

FROM ${NODE_IMAGE} AS run
WORKDIR /app
ENV NODE_ENV=production \
    SYNFRA_BUILD_TARGET=node \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
