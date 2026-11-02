# syntax=docker/dockerfile:1.7
# ============================================================================
# OutPaws storefront — Next.js 15 (App Router, SSR) production image
#
# Build context = monorepo root (my-store-backend/outpaws), NOT deploy/.
# Local build (the PUBLISHABLE_KEY build arg is REQUIRED — see check-env-variables.js):
#   docker build -f deploy/storefront.Dockerfile \
#     --build-arg NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxx \
#     -t outpaws/storefront my-store-backend/outpaws
#
# IMPORTANT build-gate: apps/storefront/check-env-variables.js is invoked from
# next.config.js during `next build` and does process.exit(1) if
# NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is missing. All NEXT_PUBLIC_* values are
# INLINED into the client bundle at build time, so they must be provided as
# build args here (CI passes them from GitHub *Variables*, see build-images.yml).
#
# Port: the app's `next start` script defaults to 8000; we override to 3000 to
# match docker-compose.yml / Caddyfile. Change all three together if you change it.
# ============================================================================

# ---------------------------------------------------------------------------
# Stage 1 — install the full workspace
# ---------------------------------------------------------------------------
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
# .npmrc sets legacy-peer-deps / auto-install-peers for the mixed-React
# workspace; it must be present before `npm ci` or the install can fail.
COPY .npmrc ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2 — build Next.js (bakes in all NEXT_PUBLIC_* build args)
# ---------------------------------------------------------------------------
FROM node:22-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY apps/storefront apps/storefront

# Build-time arguments (inlined into the client bundle). Optional ones may be
# empty; NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is REQUIRED for the build to pass.
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_DEFAULT_REGION
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_STRIPE_KEY
ARG NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID
# NOTE: NEXT_PUBLIC_SHOW_PLACEHOLDERS / NEXT_PUBLIC_ALLOW_INDEXING are
# intentionally left unset (the storefront's code defaults apply).
ENV NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_MEDUSA_BACKEND_URL=${NEXT_PUBLIC_MEDUSA_BACKEND_URL} \
    NEXT_PUBLIC_DEFAULT_REGION=${NEXT_PUBLIC_DEFAULT_REGION} \
    NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL} \
    NEXT_PUBLIC_STRIPE_KEY=${NEXT_PUBLIC_STRIPE_KEY} \
    NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY=${NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID=${NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID}

# Build via the workspace `build` script (resolves `next` from node_modules/.bin)
# rather than a bare `next`, which is not on PATH in this stage.
WORKDIR /app/apps/storefront
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 3 — runtime
# ---------------------------------------------------------------------------
FROM node:22-slim AS runtime
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=build /app ./

# Non-root runtime user.
RUN useradd -m -u 1001 app \
  && chown -R app:app /app/apps/storefront

ENV NODE_ENV=production \
    PORT=3000 \
    PATH="/app/node_modules/.bin:${PATH}" \
    NODE_OPTIONS=--max-old-space-size=300
WORKDIR /app/apps/storefront
USER app
EXPOSE 3000

# Next serves SSR pages on :3000; `/` is a reliable liveness target.
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=5 \
  CMD curl -fsS http://localhost:3000/ >/dev/null || exit 1

CMD ["next", "start", "-p", "3000"]
