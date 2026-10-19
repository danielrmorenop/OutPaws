# OutPaws — Vercel (storefront) production env vars

Set these in the Vercel project → **Settings → Environment Variables** (apply to
Production at minimum; Preview/Development as needed).

> All `NEXT_PUBLIC_*` values are **inlined at build time** — changing any of them
> requires a Vercel **redeploy** to take effect.

---

## Vercel project settings

| Setting | Value |
|---|---|
| Framework | Next.js |
| Root Directory | `my-store-backend/outpaws/apps/storefront` |
| Install command | `npm ci`  *(run from the `my-store-backend/outpaws` root so npm workspaces resolve)* |
| Build command | `next build` |
| Node version | 22+ (from root `package.json` `engines`; Vercel picks it up automatically) |

---

## Required

| Variable | Value / where to get it |
|---|---|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | `pk_...` — the **production** publishable key from the deployed Render backend (Dashboard → Settings → API Keys → **New Publishable Key**). ⚠️ This is *not* the local dev key in `.env.local`. |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `https://<your-backend>.onrender.com` |
| `NEXT_PUBLIC_DEFAULT_REGION` | `us` — a country code present in the seeded region. The Worldwide/USD region includes `us`, so this resolves. (Code falls back to `dk`; `us` is the correct USD choice.) |
| `NEXT_PUBLIC_BASE_URL` | `https://<your-store>.vercel.app` |

## Optional

| Variable | Value / notes |
|---|---|
| `NEXT_PUBLIC_STRIPE_KEY` | Stripe publishable key (`pk_live_...`) once Stripe is enabled for the region. |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` | Medusa Payments fallback key (used if `NEXT_PUBLIC_STRIPE_KEY` is absent). |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID` | Medusa Payments account id. |
| `NEXT_PUBLIC_SHOW_PLACEHOLDERS` | **Leave unset / false in production.** (Dev `.env.local` has it `true` to show design placeholder frames.) |
| `NEXT_PUBLIC_ALLOW_INDEXING` | **Leave `false`/unset until go-live** — the site is `noindex, nofollow` by default. Set `true` and **rebuild** to enable indexing. |
| `MEDUSA_CLOUD_S3_HOSTNAME` / `MEDUSA_CLOUD_S3_PATHNAME` | Only if using Medusa Cloud media; leave empty otherwise. |
| `NEXT_PUBLIC_VERCEL_URL` | Set automatically by Vercel at build time (used by `next-sitemap.js`). Don't set manually. |

---

## CORS — set on the RENDER backend, not Vercel

Once the storefront domain is known, set on the backend (in `render.yaml` or the
Render dashboard):

| Variable | Value |
|---|---|
| `STORE_CORS` | `https://<your-store>.vercel.app` |
| `ADMIN_CORS` | `https://<your-backend>.onrender.com` |
| `AUTH_CORS` | `https://<your-backend>.onrender.com` |
