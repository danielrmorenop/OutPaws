# DEPLOY-NOTES — OutPaws (Vercel + Render)

**Last verified:** 2026-10-19 — Phase A (repo hygiene) + Phase B (build verification) complete and passing.
Deployment itself is a separate, later task.

---

## 1. Repo layout (important for platform config)

```
OutPaws/                          ← git root (origin/master)
├── TASKLOG.md, THETASK.md, .clinerules, .gitignore, DEPLOY-NOTES.md
└── my-store-backend/
    └── outpaws/                  ← monorepo root (npm workspaces + turbo)
        ├── package.json          ← overrides, engines (node >=22), workspaces
        ├── package-lock.json     ← npm ci entry point
        └── apps/
            ├── backend/          ← Medusa 2  → RENDER  (build: `medusa build`, start: `medusa start`)
            └── storefront/       ← Next.js 15.5 App Router → VERCEL (build: `next build`, start: `next start`, port 8000)
```

- **Set the platform root directory to `my-store-backend/outpaws`** (Vercel "Root Directory", Render "Root Directory Field"). All install/build/start commands run from there.
- **Install:** `npm ci` at the monorepo root (npm workspaces). Do **not** install per-app.
- **Node:** 22+ required (root `engines: node >=22.22.0`; local verified on Node v24.15.0 / npm 11.12.1). Vercel can pick it up from `engines`; **Render requires the Node version set explicitly in the service config** (pick 22+).
- **Dual React is intentional and lockfile-pinned:** root `package.json` `overrides` force `@dtc/storefront` → React **19.0.5**, and `@dtc/backend` / `@medusajs/medusa` / `@medusajs/dashboard` / `@medusajs/ui` → React **18.3.1**. Fresh-clone `npm ci` reproduces this exactly (verified: hoisted `react` = 19.0.5, `apps/backend/node_modules/react` = 18.3.1). Do not "fix" the two React versions to one.
- **Fonts are vendored and committed** — `apps/storefront/src/app/fonts/` (9 `.woff2` files: Bodoni Moda, Space Mono, IBM Plex Mono, Black Ops One). No `next/font/google` network fetch at build time.

## 2. Verified results (Phase B, 2026-10-19)

| Check | Result |
|---|---|
| `npm run build` in `apps/backend` (working tree) | ✅ PASS — "Backend build completed successfully" + "Frontend build completed successfully" |
| `npm run build` in `apps/storefront` (working tree) | ✅ PASS — compiled, 22/22 routes built |
| Fresh clone → `npm ci` | ✅ PASS — 1,914 packages, lockfile-driven |
| Fresh clone → `apps/backend` build | ✅ PASS (8.3s backend / 24.7s admin bundle) |
| Fresh clone → `apps/storefront` build | ✅ PASS — compiled, 22/22 routes built |
| React pinning in fresh clone | ✅ storefront 19.0.5 / backend 18.3.1 |
| Vendored fonts present in clone | ✅ all 9 `.woff2` |

Notes from the builds:
- `medusa build` prints `redisUrl not found. A fake redis instance will be used.` — harmless at **build** time; `medusa start` needs a real `REDIS_URL`.
- `medusa build` succeeds without a live Postgres; `medusa start` needs `DATABASE_URL` + migrations applied.
- Next.js warns it detected multiple lockfiles (a stray `C:\Users\Owner\package-lock.json` exists **above** the git root on the dev machine only — it is not in the repo and won't exist on Vercel/Render). If the warning ever matters, set `outputFileTracingRoot` in `next.config.js`.
- `npm audit` in the fresh clone: 75 vulnerabilities (19 moderate, 56 high) — recorded for a later security pass; not a build blocker.
- Known npm noise: `npm warn Unknown project config "auto-install-peers"` (pre-existing `.npmrc` config; harmless).

## 3. Environment variables

### 3.1 Backend (`apps/backend`) — Render service (+ Postgres, Redis)

| Variable | Required | Purpose / notes |
|---|---|---|
| `DATABASE_URL` | **Yes** | Postgres connection string (Render Postgres instance). Used by `medusa-config.ts` and admin scripts. |
| `REDIS_URL` | **Yes** (runtime) | Render Redis instance. Medusa cache/queue. Build tolerates its absence (fake redis); `medusa start` does not. |
| `JWT_SECRET` | **Yes** | Auth token signing. Use a long random string. |
| `COOKIE_SECRET` | **Yes** | Cookie encryption. Long random string, different from JWT_SECRET. |
| `AUTH_MFA_ENCRYPTION_KEY` | **Yes** | Encrypts MFA secrets at rest. 32-byte hex value. |
| `STORE_CORS` | **Yes** | Storefront origin(s), e.g. `https://<storefront>.vercel.app`. |
| `ADMIN_CORS` | **Yes** | Where the admin panel is served from (same origin list in practice). |
| `AUTH_CORS` | **Yes** | Auth flow origins (same origin list). |
| `MEDUSA_ADMIN_ONBOARDING_TYPE` | Optional | Set `none` in production to skip first-run admin onboarding (recommended). |
| `MEDUSA_ADMIN_ONBOARDING_NEXTJS_DIRECTORY` | Optional | Only used when onboarding type is `nextjs`; leave empty otherwise. |
| `DB_NAME` | Optional | Database name (in `.env.template`); not referenced by scanned app code — likely tooling/scripts. |

Full template: `apps/backend/.env.template` (tracked in git; real `.env` is gitignored).

### 3.2 Storefront (`apps/storefront`) — Vercel project

| Variable | Required | Purpose / notes |
|---|---|---|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | **Yes** | Medusa publishable API key (`pk_...`). Hard-checked by `check-env-variables.js`; used by the js-sdk client. |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | **Yes** | `https://<backend>.onrender.com`. `middleware.ts` **throws at request time** if unset. |
| `NEXT_PUBLIC_DEFAULT_REGION` | **Yes** (in practice) | Region country code. Code falls back to `dk` — set explicitly to the production region; must match the region/currency seeded in the backend. |
| `NEXT_PUBLIC_BASE_URL` | **Yes** (in practice) | `https://<storefront>.vercel.app`. Code falls back to `https://localhost:8000` — set explicitly. |
| `NEXT_PUBLIC_STRIPE_KEY` | Optional | Stripe publishable key (`pk_live_...`) once Stripe is enabled for the region. |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` | Optional | Medusa Payments fallback key (used if `NEXT_PUBLIC_STRIPE_KEY` absent). |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID` | Optional | Medusa Payments account id. |
| `NEXT_PUBLIC_SHOW_PLACEHOLDERS` | Optional | `true` enables design placeholder frames in PDP/home sections. Default off. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Optional | Site is **`noindex, nofollow` by default** (layout `metadata.robots` + `app/robots.ts`). Set `true` **and rebuild** at go-live to flip indexing on. |
| `MEDUSA_CLOUD_S3_HOSTNAME` | Optional | Medusa Cloud media only; leave empty unless on Medusa Cloud. |
| `MEDUSA_CLOUD_S3_PATHNAME` | Optional | Medusa Cloud media only. |
| `NEXT_PUBLIC_VERCEL_URL` | Auto | Set by Vercel at build time; consumed by `next-sitemap.js`. Not needed on any other host. |

> All `NEXT_PUBLIC_*` values are **inlined at build time** — changing them requires a Vercel rebuild.

## 4. Pre-deploy prerequisites (Phase C — NOT done yet)

1. **`initial-data-seed.ts` still seeds EUR currency + demo products.** Fix to USD/worldwide **before the first production database migration** — otherwise the admin UI can crash on the bad currency and demo data lands in production.
2. **Real Stripe key + region link** — checkout cannot complete a real card order until `@medusajs/payment-stripe` (or Medusa Payments) is configured and the region is linked to a provider.
3. **Admin user** — create the production admin account before go-live.
4. **Backend uploads persistence:** `apps/backend/static/` is **gitignored** (Medusa file uploads + CSV imports live here). On Render, attach a **persistent disk** and point the media directory at it, or use an S3-based media provider. Uploaded files do not survive a Render rebuild otherwise.

## 5. Recommended platform wiring

- **Render (backend):**
  - Web service with root `my-store-backend/outpaws`; Node version 22+ set explicitly.
  - Install at the monorepo root (`npm ci`) so npm workspaces link `apps/backend` correctly; build `npm run build -w apps/backend`; start `npm run start -w apps/backend` (or the app-dir equivalents with the workspace install).
  - Add Postgres + Redis services; wire `DATABASE_URL` / `REDIS_URL`.
  - Persistent disk for `apps/backend/static/`.
- **Vercel (storefront):**
  - Framework: Next.js; **Root Directory `my-store-backend/outpaws/apps/storefront`**; install `npm ci` (from `my-store-backend/outpaws`); build `next build`.
  - Env vars per §3.2; `NEXT_PUBLIC_ALLOW_INDEXING` stays `false` until go-live (then set + rebuild).
- **CORS:** once domains are known, set `STORE_CORS` / `ADMIN_CORS` / `AUTH_CORS` on the backend to the real storefront origin(s).

## 6. Repo hygiene state (Phase A — done, commit `f3576c5`)

- Root `.gitignore` covers `.env*` (with `!.env.template`), `node_modules`, build artifacts (`.next`, `dist`, `.turbo`, `.medusa`, coverage), backend `static/` uploads, `*.bak`, `*.tsbuildinfo`.
- 31 files in `apps/backend/static/` + `tsconfig.tsbuildinfo` **removed from the git index** (kept on disk), now ignored.
- Nested `outpaws/tasklog.md` merged into root `TASKLOG.md` (currency fix + P3.4 entry + resolution note) and deleted.
- `apps/backend/.env.template` completed (`AUTH_MFA_ENCRYPTION_KEY` + onboarding vars).
- Both `Modelfile` and `Modelfle` retained intentionally (do not "fix" the typo).
