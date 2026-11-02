# syntax=docker/dockerfile:1.7
# ============================================================================
# OutPaws backend — Medusa 2 production image
#
# Build context = monorepo root (my-store-backend/outpaws), NOT deploy/.
# Local build:
#   docker build -f deploy/backend.Dockerfile -t outpaws/backend my-store-backend/outpaws
# CI build (see .github/workflows/build-images.yml):
#   context: my-store-backend/outpaws   file: deploy/backend.Dockerfile
#
# The repo's own Render deploy (apps/backend/render.yaml) runs:
#   npm ci && npm run build && npx medusa db:migrate && npx medusa start
# from apps/backend. This Dockerfile mirrors that exact, known-good sequence
# so the container behaves identically.
#
# Memory target on a t3.small (2 GB): hard-capped at 900m in docker-compose.yml.
# ============================================================================

# ---------------------------------------------------------------------------
# Stage 1 — install the full workspace (backend needs peer deps + workspace links)
# ---------------------------------------------------------------------------
FROM node:22-slim AS deps
WORKDIR /app
# Copy only the manifests first so this layer caches until the lockfile changes.
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
# `npm ci` uses the committed package-lock.json (reproducible). `.npmrc` sets
# legacy-peer-deps / auto-install-peers for the mixed-React workspace, so it
# MUST be present before `npm ci` or the install can fail on peer conflicts.
COPY .npmrc ./
RUN npm ci

# ---------------------------------------------------------------------------
# Stage 2 — build Medusa (produces apps/backend/.medusa, incl. .medusa/server)
# ---------------------------------------------------------------------------
FROM node:22-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY apps/backend apps/backend
ENV NODE_ENV=production
# `medusa build` via the workspace script (turbo filter @dtc/backend under the hood).
RUN npm run build -w apps/backend

# ---------------------------------------------------------------------------
# Stage 3 — runtime: the fully-built tree + a non-root user + healthcheck
# ---------------------------------------------------------------------------
FROM node:22-slim AS runtime
# ca-certificates: TLS for outbound calls. curl: container healthcheck.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
# Bring the complete build-stage filesystem (all node_modules + apps/backend +
# the .medusa build output). This guarantees `medusa start` has every dependency
# it used at build time (e.g. @swc/core, pulled in via @medusajs/framework).
COPY --from=build /app ./

# Admin bundle path fix (found in the local compose stack test, 2026-11-02).
# `medusa build` writes the admin UI to apps/backend/.medusa/server/public/admin
# (apps/backend/tsconfig.json sets outDir to ./.medusa/server, and the framework
# puts the admin bundle at <outDir>/public/admin). But in production the
# `medusa start` loader resolves the admin directory as <cwd>/public/admin
# (@medusajs/medusa dist/utils/admin-consts.js ADMIN_RELATIVE_OUTPUT_DIR).
# Those two paths only meet if we copy the bundle up, otherwise the server exits
# 1 with "Could not find index.html in the admin build directory" and the
# container crash-loops (verified locally: 45 restarts). After this copy,
# /health and /app both answer 200. `medusa develop` hides this because it
# compiles the admin UI on the fly.
RUN mkdir -p apps/backend/public \
  && cp -r apps/backend/.medusa/server/public/admin apps/backend/public/admin

# Non-root runtime user.
# NB: UID 1000 is already taken by the `node` user baked into node:22-slim, so
# `useradd -u 1000` fails ("UID 1000 is not unique"). 1001 is free on this base
# (the storefront image already uses it). The app is agnostic to the numeric
# UID, so this is a pure conflict-avoidance fix, not a behavior change.
RUN useradd -m -u 1001 medusa \
  && mkdir -p apps/backend/static \
  && chown -R medusa:medusa /app

# Cap the Node heap to ~640 MB so the backend fits the t3.small/t4g.small
# budget (compose mem_limit is 900m; the heap sits comfortably inside it).
ENV NODE_ENV=production \
    PORT=9000 \
    NODE_OPTIONS=--max-old-space-size=640
WORKDIR /app/apps/backend
USER medusa
EXPOSE 9000

# Medusa exposes a /health route; give the JVM... er, Node heap time to boot.
HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=5 \
  CMD curl -fsS http://localhost:9000/health || exit 1

# `db:migrate` is idempotent and runs on every start (matches render.yaml),
# then `medusa start` serves the API + admin on :9000.
CMD ["sh", "-c", "npx medusa db:migrate && npx medusa start"]
