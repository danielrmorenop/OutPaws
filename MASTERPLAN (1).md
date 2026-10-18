# OutPaws Master Plan

Port the OutPaws designs into `apps/storefront` (Next.js), wired to the Medusa backend, and launch.
Sources of truth: `THETASK.md` (audit and build order), `MEDUSA-ENDPOINTS.md` (verified routes), `TOKENS.md` (design tokens), the design files in `my-store-frontend/`.

## Where we are (end of session 1)

- Done: local stack (Ollama + Lester in Cline, Medusa on :9000, Next.js storefront on :8000), audit (THETASK.md, MEDUSA-ENDPOINTS.md), design tokens (Lester finished, TOKENS.md written).
- Needs your check: Lester can't run servers, so "verified" only means the config parses. Start the storefront, confirm it loads with no build errors, and confirm fonts render (Inspect > Computed > Rendered Fonts).
- Phase 1 is complete (tokens verified and committed).
- In progress: Phase 2 in the admin dashboard (you). Next for Lester: P3.1 header.
- Decided: v1 scope (static witness statements and Manifesto; dynamic features move to v1.1), hosting on Vercel + Render (see "Deployment strategy").
- Still open: the image/content approach in "Images and content".

## How we work (rules for every task)

1. One task = one fresh Cline session. Never continue an old session for a new task.
2. `git commit` before starting each task, and again after it passes review. Commit message starts with the step number (e.g. `P4.2 Archive page`).
3. Every task prompt uses the template below. Read-only audits come before big write tasks.
4. After each task: run backend (`:9000`) and storefront (`:8000`), look at the page in the browser, then commit.
5. Two-strikes rule: if the agent fails the same task twice, stop. Bring the error or diff to a stronger reviewer instead of looping.
6. Lester updates `TASKLOG.md` at the end of every task: step number, what changed, files touched, anything left unverified.
7. Never paste real secrets (Stripe secret key, DB passwords) into a chat. Secrets live in `.env` files only and are never committed.

### Task prompt template

```
Task: <step number and name>
Mode: read-only | write
Allowed to touch: <exact files/folders>
Do not: start/stop servers, install packages, or edit anything else.
Read first: <THETASK.md section, MEDUSA-ENDPOINTS.md, TOKENS.md, the design file>
Steps: <numbered, small>
Done when: <observable result, e.g. "page renders products from the API">
Finish: append a short entry to TASKLOG.md.
```

### Suggested additions to `.clinerules`

- THETASK.md and MASTERPLAN.md are the plan. Work on one numbered step at a time and stop when it is done.
- For any Medusa API usage, consult MEDUSA-ENDPOINTS.md only. If an endpoint is not listed, stop and ask.
- Use the design tokens in TOKENS.md. Do not copy absolute-positioned 1440px layouts; build responsive flex/grid layouts.

---

## Scope for v1 (decision needed from you)

**Suggested v1:** Homepage, Archive, PDP, Cart, Checkout, account basics (login, orders, addresses), Manifesto/Zine as a static page, newsletter via a third-party sign-up form, contact via a simple third-party form or mailto, witness statements as static copy.

**Suggested v1.1 (after launch):** dynamic dog profiles ("Known accomplices"), witness statements from the backend, custom newsletter/contact routes.

Why: the custom backend modules are the riskiest part and none of them block selling a product. Decision made: [x] accept this cut line. Dog profiles, dynamic witness statements, and custom newsletter/contact routes move to v1.1. Witness statements and reviews are static copy; the Manifesto page is static with a simple email contact form (use a third-party form service or mailto, no custom backend).

---

## Phase 1: Foundation (in progress)

- [x] Local stack running: Ollama + Lester (Cline), Medusa backend, Next.js storefront
- [x] Audit and plan: THETASK.md, MEDUSA-ENDPOINTS.md
- [x] Design tokens: two palettes (zine for Homepage, dossier for the other pages, kept separate), four fonts (Space Mono and IBM Plex Mono kept as separate tokens), grain/tape/stamp utilities, TOKENS.md (files: tailwind.config.js, layout.tsx, globals.css)
- [x] Verify: storefront loads at :8000 with no build errors, fonts render correctly
- [ ] Optional, can wait until the first page needs a muted label: `#6B5440` (the muted label brown) was absorbed into `dossier.ink`, so muted labels lose their softer shade. Add a separate `dossier.ink-soft` token
- [x] Commit baseline (include THETASK.md, MEDUSA-ENDPOINTS.md, TOKENS.md, MASTERPLAN.md)

## Phase 2: Store setup (you, in the Medusa admin at `localhost:9000/app`)

Goal: the backend sells USD to the world and has real products. Runs in parallel with Phase 1 and 3.

- [x] Store settings: add USD, make it the default currency
- [x] Region: one USD region containing every country you ship to (a country can only be in one region)
- [ ] Shipping: service zone covers the same countries; set real domestic and international rates in USD; rename stock location from the Copenhagen placeholder to your real ship-from address
- [x] Link `pp_system_default` to the region for testing (Stripe comes in Phase 8)
- [x] Storefront `.env.local`: set `NEXT_PUBLIC_DEFAULT_REGION` to a country code in the new region (e.g. `us`)
- [x] Update `SEARCH_PRICE_CURRENCIES` in `search-client.ts` and `priceFields` in `src/search/helpers/pricing.ts` to match USD
- [ ] Enter real products: Top Shelf Squeaker, PAW Cones, Last Call Rope, others. Handles, options (size/pack), USD prices, collections (Toys / PAW / Merch / Gift), placeholder or real images
- [ ] Remove or unpublish demo products (Tee, Shorts, the 50 demo items)
- [ ] Verify: storefront shows your products in USD with correct prices (check that a $15 item does not show as $0.15 or $1500)
- [ ] Required before P4.5: update the seed script (`initial-data-seed.ts`) so a fresh database matches this setup (see Phase 4.5). Seed edits do not change your existing local database

Done when: `localhost:8000` lists only OutPaws products, priced in USD, and a test cart can pick a shipping method.

## Phase 3: Chrome (global layout)

- [ ] P3.1 Header/nav: Shop / The Stash / Zine / Stockists / Cart (live count) + account link, restyled to the design
- [ ] P3.2 Footer: "Bureau of Contraband" footer block, ships-from text
- [ ] P3.3 Routes for `/zine` (Manifesto) and `/stockists` (static placeholder)
- [ ] P3.4 Page background, grain overlay, and base typography applied site-wide
- [ ] P3.5 `<Photo>` frame component (see "Images and content"): white border, shadow, tilt, optional tape strip, wraps a real image. Build once, use for every photo on the site

Done when: every existing storefront page wears the OutPaws header and footer without breaking.

## Phase 4: Catalogue pages (read-only data, lowest risk)

- [ ] P4.1 **Archive** (shop all): case-file cards (SKU, name, price, AT LARGE / CONFISCATED status), filter chips from collections, sort, pagination styled as "pull more files". Do this one first and time it; it sets your timeline estimate.
- [ ] P4.2 **PDP**: case-file layout, option chips, keycap "EXECUTE / BUY NOW" add-to-cart button, spec table (from product metadata), related files, witness statements (static for v1)
- [ ] P4.3 **Homepage**: hero, vice drawer featured products, manifesto band, "The Stash" grid, UGC strip, footer
- [ ] P4.4 Image handling: every product photo goes through `<Photo>` using the product's real image fields from Medusa (first image = hero, next images = extra shots), never placeholders. Check `next.config` allows images from the backend host (`images.remotePatterns` for localhost:9000)

Done when: all three pages render real data from Medusa and match the designs at desktop width.

## Phase 4.5: First deploy (staging on Vercel + Render)

Do this right after P4.1 (Archive) works locally, so infrastructure problems show up early instead of at launch. See "Deployment strategy".

- [ ] Push the repo to GitHub (no `.env` files committed)
- [ ] BEFORE deploying the backend: update `apps/backend/src/migration-scripts/initial-data-seed.ts`. Migration scripts run when `medusa db:migrate` runs, so a fresh production database would otherwise be seeded with the EUR default currency, the Europe region, European shipping options, and demo products. Lester found 24 `currency_code: "eur"` entries (store currencies line 84, region line 104, shipping options lines 227 and 265, plus the demo product prices). Change them to USD with a single worldwide region, and remove or replace the demo products. Alternative worth considering: restore a cleaned dump of your local database into the Render Postgres instead of reseeding. It carries over your region, Miami location, shipping options (including conditional pricing), collections, and products, so you would not have to rebuild them by hand. Delete demo products and test carts/orders first. A dump taken after your local migrations ran should also record the seed as already executed, so it would not run again on production (confirm this). Image URLs pointing at localhost will not work in production either way; re-upload photos after S3-compatible storage is set up
- [ ] Render: create Postgres, Redis, and the Medusa backend service (`apps/backend`); set env vars; run build and migrations; create the production admin user
- [ ] Vercel: create the storefront project (`apps/storefront`); set env vars; set the function region near the Render region
- [ ] Update backend CORS for the deployed storefront URL; allow the production image host in `next.config`
- [ ] Set up production file storage (S3-compatible) before uploading real product photos
- [ ] Redo the Phase 2 store setup (USD region, shipping, products) in the production admin
- [ ] Verify: deployed storefront shows production products in USD. Keep the site unlisted or password-protected, with Stripe in test mode, until launch
- [ ] From here on, redeploy after each phase and test on the deployed site as well as locally

## Phase 5: Commerce (functional already, needs restyle)

- [ ] P5.1 **Cart**: line items, qty stepper, remove, promo field, free-shipping meter (UI logic; pick the threshold), totals
- [ ] P5.2 **Checkout**: contact/address form, shipping method radios with real prices, payment step, summary, EXECUTE button
- [ ] P5.3 **Order confirmed**: "case closed" page
- [ ] P5.4 Full test order end to end using the system payment provider: cart, shipping, payment, complete, confirmation, and the order visible in the admin

Done when: you can buy an item as a customer and see the order in the Medusa admin.

## Phase 6: Account and extras

- [ ] P6.1 Login/register restyle (existing flows)
- [ ] P6.2 "My File" page: orders, addresses, details, sign out
- [ ] P6.3 Manifesto & Intel page: static content, social channels, newsletter via third-party form, contact (v1 approach)
- [ ] P6.4 Empty/loading/error states across cart, orders, search
- [ ] v1.1 (only if you chose to build now): dog profiles module + store routes + account tab; witness statements route; custom newsletter/contact routes (new routes go under `apps/backend/src/api/store/...`)

## Phase 7: Mobile pass

The designs have mobile versions. Do this per page, after desktop is solid.

- [ ] P7.1 Chrome (header collapses, footer stacks)
- [ ] P7.2 Archive and PDP
- [ ] P7.3 Homepage
- [ ] P7.4 Cart and Checkout (test a real order on a phone-size viewport)
- [ ] P7.5 Account and Manifesto
- [ ] P7.6 Check at common widths (around 360, 390, 768, 1024, 1440)

## Phase 8: Go-live

Several of these have lead time. Start the non-code ones early.

- [ ] Stripe account created and approved (check restricted-business rules; make descriptions clear these are dog toys)
- [ ] Install and configure the Stripe payment plugin in the backend (secret key in backend `.env` only), set the publishable key in the storefront, link to the region; test mode first, then live
- [ ] Order emails: Medusa needs a notification provider configured to send order confirmations
- [ ] Taxes: decide and configure tax settings for where you sell
- [ ] Legal pages: terms, privacy, shipping and returns
- [ ] Hosting (decided): storefront on Vercel, Medusa backend on Render (server, worker, Postgres, Redis). Most of this is done in Phase 4.5; here you confirm paid plans, backups, custom domains, and monitoring for launch
- [ ] File storage: images you upload in the admin are stored by Medusa's file provider. In development that is typically local disk. For production, set up S3-compatible storage so uploads survive deploys, and update `next.config` image domains to match
- [ ] Production env vars, CORS (`STORE_CORS`, `AUTH_CORS`) updated to your real domain, admin user created, backups on
- [ ] Domain and HTTPS
- [ ] Final QA: full test order on production in Stripe test mode, then one real low-value order, then refund it
- [ ] Launch

---

## Deployment strategy (Vercel + Render)

- **Where things live:** Vercel hosts `apps/storefront` (Next.js). Render hosts `apps/backend` (Medusa server and worker) plus Postgres and Redis. Vercel's own Medusa guide says to run the server and worker on a host built for persistent Node.js services and deploy the storefront on Vercel.
- **Develop locally, deploy early.** Local is where you build. The first deploy happens right after P4.1, and the deployed site acts as staging until launch (Stripe in test mode, unlisted or password-protected).
- **Production is separate from local.** Use a fresh production Postgres. Redo the store setup (USD region, shipping, products) in the production admin, or use an updated seed script. Do not copy local test data or demo products.
- **Backend env vars to prepare:** `NODE_ENV=production`, `COOKIE_SECRET`, `JWT_SECRET`, `DATABASE_URL` (SSL on), `REDIS_URL`, and CORS settings (`STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS`) set to the deployed URLs. Run `medusa build` and `medusa db:migrate` against production.
- **Worker mode:** Medusa supports running the server and worker as separate processes (`MEDUSA_WORKER_MODE=server` / `worker`). Check the current Medusa docs on whether to split them from day one or start with a single shared process to save cost.
- **Storefront env vars:** backend URL, publishable API key, default region. Set Vercel's function region near your Render region (Vercel defaults to Washington, D.C.).
- **File storage:** Render's disk does not persist across deploys by default, so use S3-compatible storage for product images before uploading real photos to production.
- **Costs:** check Render's current plans. Free tiers have historically gone to sleep or expired databases, which does not work for a live store. Budget for paid instances (backend, worker, Postgres, Redis).
- **Domains:** store on Vercel (for example outpaws.com), API on Render (for example api.outpaws.com). Update CORS and env vars whenever a domain changes.
- **Stripe:** webhooks need a public URL, which is another reason to deploy early.
- **Secrets:** only in the Render and Vercel dashboards, never in git or in a chat.
- **Who does what:** you click through the dashboards. Lester prepares code and config changes in the repo. Bring deploy error logs here if you get stuck.

## Images and content (how the angled, taped photos work)

The tilt, white border, shadow, and yellow tape are styling. The photo itself is data. In the port, one `<Photo>` component does the styling and receives the image as a prop:

- Props: `src`, `alt`, `tilt` (degrees), `tape` (none / zine / dossier, plus position), and an aspect ratio. The frame crops with `object-fit: cover`, so photos of different shapes still fit the frame.
- Tape uses the `.tape-zine` / `.tape-dossier` utilities from TOKENS.md.
- Tilt is not stored anywhere. Derive it from the product handle with a small hash so each product always gets the same angle. Do NOT use `Math.random()` in render: server and browser would pick different angles and React will throw hydration errors.

**Product images (managed in the Medusa admin):** upload them on the product's page. The first image is the hero (Exhibit A on the PDP); the next ones fill the extra-shot slots (Exhibits B to D). Swap an image in the admin and the site updates with no code change. Collections and categories also have metadata fields in the admin if you want a collection-level image.

**Non-product images (homepage hero, "caught on film" UGC strip, editorial shots):** Medusa has no content manager for these. Options:

1. Static files in the storefront's `public/` folder. Simplest and fine for v1. Changing one means replacing the file and redeploying.
2. Store the image URL in collection or product metadata and edit it in the admin. A small amount of code, no new tools.
3. A headless CMS (for example Sanity, Strapi, or Payload). Most flexible, but another service to run and wire up.

Suggested for v1: option 1 for the homepage and UGC images, product images from Medusa. Move to option 2 or 3 only if you find yourself editing homepage content often. Decision: [ ] option 1   [ ] option 2   [ ] option 3

## Design fidelity notes (from the design screenshots)

Goal: faithful to the designs at 1440px desktop, same feel at other widths. Not pixel-identical at every size.

- Build method: CSS grid/flex with negative margins and `transform: rotate()` for the collage looks. Do not copy the `position: absolute` coordinates from the `.dc.html` files. Tilts do not affect layout, so they are safe; overlaps become spacing rules, not coordinates.
- Bugs in the mockups to fix, not copy:
  1. Homepage hero: "Bad habits." wraps to two lines in the real font, so the headline runs into the intro paragraph and "Good dog." collides with it.
  2. Homepage "The Stash": the heading "Everything we've got." collides with the "All / Toys / PAW / Merch / Gift" filter text.
  3. Homepage nav items sit at staggered heights. Keep the playful offsets only if they stay readable and easy to click.
- Collage sections (Stash grid, Manifesto photos, UGC strip): the product/photo count is dynamic, so define a repeating pattern (tilt, offset, size class by index) instead of fixed positions.
- Images: photos of any shape are cropped with `object-fit: cover` inside a fixed-aspect frame. Decide aspect ratios per slot (for example hero tall, product about 4:5, macro about 4:3) and shoot or crop to match. Use high-resolution originals, especially for the hero.
- Archive: AT LARGE = in stock, CONFISCATED = sold out. The CONFISCATED filter chip and the "N files on record" count need checking against what Medusa can filter by (stock-based filtering may need custom handling).
- Accessibility: small 11-12px mono labels in blue or brown on cream may be borderline for contrast. Check with a contrast tool and darken if needed. Keep price, size selection, and the buy button plain and obvious even when everything around them is playful.
- Review step: for each page, open the design next to the built page at 1440px and compare. Screenshots of the built page can be brought for a second opinion.

## Non-code dependencies (start now, they run in parallel)

- Real product photography (the designs use placeholder gradients)
- Product copy, specs, final prices, real shipping rates
- Stripe account and business details
- Legal page text
- Domain name

## Rough timeline

Count in sessions (one Lester task plus your review, about 30-90 minutes). Rough guess only; recalibrate after P4.1.

| Phase | Sessions |
|---|---|
| 1 Foundation | 1-2 |
| 2 Store setup | 3-5 |
| 3 Chrome | 2-3 |
| 4 Catalogue | 6-8 |
| 5 Commerce | 4-6 |
| 6 Account and extras | 4-6 (more if building v1.1 features) |
| 7 Mobile | 5-7 |
| 8 Go-live | 3-5 |
| **Total** | **about 35-50** |

## Progress log

Keep `TASKLOG.md` up to date (see rules above). Update the checkboxes in this file as phases complete.
