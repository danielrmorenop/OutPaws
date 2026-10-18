# THETASK — OutPaws × Medusa wiring plan

> Read-only audit. Grounds: `MEDUSA-ENDPOINTS.md` + files actually read on 2026-10-18.
> Scanned: `my-store-frontend/` (all 7 design pages), `my-store-backend/outpaws/apps/storefront`,
> `my-store-backend/outpaws/apps/backend` (medusa-config.ts, .env, .env.template, src/, seed scripts),
> and `node_modules/@medusajs/medusa/dist/api/` (Medusa 2.21.2) for endpoint verification.
> Anything not verified in a file I read is labeled **UNVERIFIED**.

## Step 0 — MEDUSA-ENDPOINTS.md completeness check (verified against installed dist)

Verified: `node_modules/@medusajs/medusa@2.21.2/dist/api/store/` contains these route-bearing
directories (each has a `route.js`):

| Dir | Routes in dist | In MEDUSA-ENDPOINTS.md? |
|---|---|---|
| `carts` | all listed; also `[id]/transfer/*` (not in doc) | yes |
| `collections` | **`route.js` AND `[id]/route.js`** — doc omits `GET /store/collections/:id` | partial |
| `currencies` | `route.js`, `[code]/route.js` | **missing** |
| `customers` | all listed in doc | yes |
| `locales` | `route.js` | **missing** |
| `orders` | listed; also `[id]/transfer/{accept,cancel,decline,request}/route.js` (not in doc) | partial |
| `payment-collections` | `route.js` (doc only lists `[id]/payment-sessions`) | **partial — missing** |
| `payment-providers` | listed | yes |
| `product-categories` | `route.js` + `[id]/route.js` | **missing** |
| `product-options` | `route.js` + `[id]/route.js` | **missing** |
| `product-tags` | `route.js` + `[id]/route.js` | **missing** |
| `product-types` | `route.js` + `[id]/route.js` | **missing** |
| `product-variants` | listed | yes |
| `products` | listed | yes |
| `regions` | `route.js` + `[id]/route.js` | **missing** |
| `return-reasons` | `route.js` + `[id]/route.js` | **missing** |
| `returns` | `route.js` | **missing** |
| `search` | listed | yes |
| `shipping-options` | `route.js` + `[id]/calculate/route.js` | **missing** |

**Auth routes (not under `dist/api/store`):** Medusa 2.21.2 mounts auth at `dist/api/auth/`.
Verified in dist:

- `auth/[actor_type]/[auth_provider]/route.js` — **GET + POST** → `POST /auth/customer/emailpass`
  (login). Confirmed by reading the handler: `service.authenticate(auth_provider, ...)` then JWT.
  Provider allowlist is open by default (`auth-methods-per-actor.js`).
- `auth/[actor_type]/[auth_provider]/{register,reset-password,update,verify,callback}/route.js`
  → `/auth/customer/emailpass/register`, `.../reset-password`, etc.
- `auth/session/route.js`, `auth/token/refresh/route.js`,
  `auth/verification/{request,confirm}/route.js`, `auth/[auth_provider]/user/route.js`, MFA routes.
- The `emailpass` provider is registered: `dist/modules/auth-emailpass.js` re-exports
  `@medusajs/auth-emailpass`, pulled in by the backend's `@medusajs/medusa@2.21.2`
  (backend `package.json` line 32). Storefront login uses it via
  `apps/storefront/src/lib/data/customer.ts` (imports from `@medusajs/js-sdk`).
- No login route exists under `dist/api/store/customers/` — login/logout live under `/auth/*`.

**Conclusion — missing from MEDUSA-ENDPOINTS.md:** `regions`, `shipping-options`
(incl. `[id]/calculate`), `payment-collections` (GET list + single), `product-categories`,
`product-options`, `product-tags`, `product-types`, `currencies`, `locales`, `returns`,
`return-reasons`, `collections/:id`, and **all `/auth/*` customer routes**
(`auth/customer/emailpass`, `.../register`, `.../reset-password`, `auth/session`,
`auth/verification/*`). None block the 7 pages, but `regions`, `shipping-options` and
`payment-collections` are required for checkout.

## 1. Storefront inventory (what `apps/storefront` already implements)

Stack verified in `apps/storefront/package.json`: Next.js 15.5.24 (App Router, port 8000),
`@medusajs/js-sdk@2.21.2`, `@medusajs/instantsearch-adapter@2.21.2`, `@medusajs/ui-preset`.

| Capability | Files (all under `apps/storefront/`) |
|---|---|
| API client (js-sdk: `baseUrl` + `publishableKey`) | `src/lib/config.ts` (lines 12–14: `baseUrl: MEDUSA_BACKEND_URL`, `publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`) |
| Env access | `src/lib/util/env.ts` |
| Data fetchers | `src/lib/data/products.ts`, `collections.ts`, `categories.ts`, `variants.ts`, `cart.ts`, `orders.ts`, `customer.ts` (incl. `login()`/`register()`), `fulfillment.ts`, `payment.ts`, `regions.ts`, `locales.ts`, `cookies.ts`, `onboarding.ts` |
| Search | `src/lib/search-client.ts` + `@medusajs/instantsearch-adapter` in `src/modules/store/components/store-*` |
| Home | `src/app/[countryCode]/(main)/page.tsx`, `src/modules/home/*` |
| PDP | `src/app/[countryCode]/(main)/products/[handle]/page.tsx`, `src/modules/products/*` |
| Catalogue / store | `src/modules/store/*` (refinements, hits, pagination, search box) |
| Collections & categories | `src/app/[countryCode]/(main)/collections/[handle]/page.tsx`, `.../categories/[...category]/page.tsx`, `src/modules/collections`, `src/modules/categories` |
| Cart | `src/app/[countryCode]/(main)/cart/page.tsx` (+ `loading.tsx`, `not-found.tsx`), `src/modules/cart/*` |
| Checkout | `src/app/[countryCode]/(checkout)/checkout/page.tsx`, `src/modules/checkout/*`, `src/modules/shipping/*`, `src/app/api/payment-return/route.ts` |
| Order confirmed / transfers | `src/app/[countryCode]/(main)/order/[id]/confirmed/`, `.../transfer/[token]/...` |
| Account (login/register, profile, addresses, orders) | `src/app/[countryCode]/(main)/account/**`, `src/modules/account/*` (login, register, address-book, order-card, profile-*, verify-account) |
| Layout / header / nav | `src/modules/layout/*`, `src/app/[countryCode]/*/layout.tsx`, `src/middleware.ts` (reads `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`) |
| States | `src/modules/skeletons/*`, `loading.tsx` / `not-found.tsx` files, `src/lib/util/medusa-error.ts` |
| Money / pricing utils | `src/lib/util/money.ts`, `get-product-price.ts`, `product-option-filters.ts`, `sort-products.ts` |

**Not present anywhere in the storefront (verified by full recursive listing of `src/`):**
- No newsletter/subscriber form (no `POST` to any newsletter endpoint)
- No dog-profile ("Known accomplices") feature
- No static brand pages (Manifesto/Zine, Stockists)
- No customer-testimonials ("Witness statements") data source

---

## 2. Page-by-page map (7 designs → data → endpoint → where it plugs in)

Design pages are static HTML shells (verified: each `.dc.html` ends with a no-op
`DCLogic` class; zero `fetch`/endpoint references in any of the 7 files). All prices,
SKUs, cities, handles are `[PLACEHOLDERS]`.

### 2.1 Homepage (`my-store-frontend/Homepage-html/Main.dc.html`)
Data shown: nav (Shop / The Stash / Zine / Stockists / Cart), hero copy + photos,
editorial "evidence" block, "The Stash" 5-product strip with category tabs
(All / Toys / PAW / Merch / Gift), UGC wall, footer.
- Hero/featured products → `GET /store/products` (tag/collection filter) or
  `GET /store/collections` + `GET /store/products?collection_id=` — plugs into
  storefront **home** (`src/app/[countryCode]/(main)/page.tsx`, `src/modules/home`)
  or the static `Main.dc.html` "§ 04 — THE STASH" strip.
- Category tabs (Toys/PAW/Merch/Gift) → `GET /store/collections` (or
  `GET /store/product-categories` — both verified in dist, both absent from
  MEDUSA-ENDPOINTS.md).
- UGC wall, hero photos, stockists → **no endpoint exists** — static content or a
  custom `src/api/store/*` route (UNVERIFIED: no media/UGC entity in Medusa core).

### 2.2 The Archive (shop all) (`my-store-frontend/The Archive (shop all)-html/Archive.dc.html`)
Data shown: "N files on record" count, filter chips (ALL/TOYS/PAW/MERCH/CONFISCATED),
sort control, product cards (SKU, name, price, stock status AT LARGE/CONFISCATED,
collection line), "pull more files" pagination.
- Product grid + count → `GET /store/products` (fields: variants/prices; `count` in
  response) — storefront **store** page (`src/modules/store/*`) or static page.
- Filter chips → `GET /store/collections` or `GET /store/product-categories`.
- Stock status (AT LARGE vs CONFISCATED/SOLD OUT) → variant inventory fields on the
  product (relation names UNVERIFIED against installed dist — standard js-sdk fields).
- Pagination → `limit`/`offset` on `GET /store/products` (storefront already paginates:
  `src/modules/store/templates/paginated-products.tsx`).

### 2.3 Product page / PDP (`my-store-frontend/Product page — clean dossier-html/PDP.dc.html`)
Data shown: case-file header (title, SKU, price), spec table, option chips (size/pack),
keycap "ADD" button, "witness statements" (3 customer+dog testimonial cards),
2 related case files.
- Single product → `GET /store/products/:id` (variants via `?fields=*variants`) —
  storefront PDP `src/app/[countryCode]/(main)/products/[handle]/page.tsx`.
- Add to cart → `POST /store/carts` then `POST /store/carts/:id/line-items` —
  storefront `src/modules/cart` + `src/lib/data/cart.ts`.
- Related files → `GET /store/products` filtered by collection/category.
- Witness statements → **no endpoint** — needs a custom store route/module (e.g.
  `src/api/store/witnesses`) or hardcoded content.
- Spec table rows → can be mapped from product `metadata`/option values
  (design decision, not an endpoint gap).

### 2.4 Cart (`my-store-frontend/Cart-html/Cart.dc.html`)
Data shown: line items (photo, SKU, name, size/pack, qty stepper, line price, remove),
free-shipping progress bar, subtotal / shipping ("CALC AT CHECKOUT") / total,
promo code field, PROCEED button.
- Cart read/create → `GET /store/carts/:id` / `POST /store/carts` — storefront cart page.
- Qty update / remove → `POST`/`DELETE /store/carts/:id/line-items/:line_id`.
- Promo → `POST`/`DELETE /store/carts/:id/promotions`.
- Free-shipping threshold → shipping option prices from `GET /store/shipping-options`
  (verified in dist; missing from MEDUSA-ENDPOINTS.md) — the bar is UI logic.
- Totals incl. tax → `POST /store/carts/:id/taxes`.

### 2.5 Checkout (`my-store-frontend/Checkout-html/Checkout.dc.html`)
Data shown: contact + shipping address form, delivery-method radios (STANDARD/EXPRESS
with prices), card payment fields, order summary (subtotal/shipping/tax/total),
EXECUTE PLACE ORDER.
- Shipping methods → `POST /store/carts/:id/shipping-methods` (needs a method id from
  `GET /store/shipping-options`, seeded per region — see §3).
- Payment → `GET /store/payment-providers`, then
  `POST /store/payment-collections/:id/payment-sessions` (provider must be real:
  only `pp_system_default` seeded today).
- Place order → `POST /store/carts/:id/complete`.
- Order summary → same cart object (`GET /store/carts/:id` with `shipping_methods`,
  `payment_collections` relations).
- All of this **already exists** in the storefront:
  `src/app/[countryCode]/(checkout)/checkout/page.tsx`, `src/modules/checkout`,
  `src/modules/shipping`, `src/lib/data/{fulfillment,payment,cart}.ts`,
  `src/app/api/payment-return/route.ts`.

### 2.6 My File / profile (`my-store-frontend/My File (profile)-html/Profile.dc.html`)
Data shown: tabs (ORDERS/DOGS/PAYMENT/DETAILS + SIGN OUT), order-history table
(order #, date, status, total, view), saved addresses (add/edit/remove),
"Known accomplices" dog card (name, breed, size, chew level, photo, add).
- Account + auth → `GET/POST /store/customers/me`; login via
  `POST /auth/customer/emailpass` (storefront `src/modules/account/components/login`);
  register via `POST /store/customers`; logout via `DELETE /auth/session`.
- Order history → `GET /store/orders` · `GET /store/orders/:id` —
  storefront `src/app/[countryCode]/(main)/account/@dashboard/orders/**`.
- Addresses → `GET/POST /store/customers/me/addresses` (+ `:address_id`) —
  storefront `src/modules/account/components/address-book`.
- **Known accomplices (dog profiles) → no endpoint, no model, no module exists.**
  Needs a new Medusa module (or customer `metadata` hack) + custom store API routes
  (e.g. `src/api/store/dogs/**` in `apps/backend/src`). The only design section with
  zero backend support.
- PAYMENT tab → Medusa stores payment instruments per customer; no dedicated store
  API endpoint found under `dist/api/store` (UNVERIFIED — storefront today shows only
  the billing address: `src/modules/account/components/profile-billing-address`).

### 2.7 Manifesto & Intel (`my-store-frontend/Manifesto & Intel-html/Manifesto.dc.html`)
Data shown: manifesto copy, 4 intel channel cards (IG, TikTok, YouTube, email "the
ZINE"), "FORM OP-9" contact statement form (name, email, type radio, message, SUBMIT).
- All editorial content → **static**, no endpoint needed.
- ZINE email sign-up → **no built-in store route** (confirmed: no `subscribers`
  directory under `dist/api/store/`; MEDUSA-ENDPOINTS.md agrees). Needs a custom
  `src/api/store/newsletter/route.ts` + module (or a newsletter SaaS).
- FORM OP-9 contact submission → **no endpoint** — needs a custom store route
  (e.g. `src/api/store/contact/route.ts`) or an external form handler.
---

## 3. Missing on the backend

Verified against `apps/backend/` (medusa-config.ts, .env, .env.template, src/, package.json):

1. **Product data.** Seed (`src/migration-scripts/initial-data-seed.ts`) only creates the
   default Medusa demo products (Tee, Shorts — verified lines ~538–819).
   `src/scripts/seed-demo-products.ts` adds 50 generic clothing items (deterministic
   "demo-*" handles, optional re-run). **No OutPaws products exist** (Top Shelf Squeaker,
   PAW Cones, Last Call Rope, etc.). Need an OutPaws product seed (or import via admin).
2. **Region.** One region "Europe" seeded (EUR default, USD secondary; countries
   gb/de/dk/se/fr/es/it). Storefront `.env.local` uses `NEXT_PUBLIC_DEFAULT_REGION=dk` —
   consistent, but only one region/currency. Fine for now; UNVERIFIED whether a US/USD
   region is needed for the "$" pricing shown in the designs.
3. **Shipping options.** "Standard Shipping" + "Express Shipping" seeded
   (`createShippingOptionsWorkflow`, verified lines 208–253) on the default shipping
   profile. **Whether they have prices/requirements that make the Checkout design's
   STANDARD/EXPRESS radios real is UNVERIFIED** (price blocks were in the truncated
   middle of the seed — read lines 208–260 to confirm before wiring).
4. **Payment provider.** Region seeded with `payment_providers: ["pp_system_default"]`
   only. No `@medusajs/payment-stripe` in `apps/backend/package.json` (verified —
   dependency list has no payment plugin). Storefront `.env.local` has
   `NEXT_PUBLIC_STRIPE_KEY=` (empty). **Checkout cannot complete a real card payment
   until a provider (e.g. Stripe) is installed + configured + region-linked.**
5. **Publishable API key.** Seeded ("Default Publishable API Key", linked to default
   sales channel) and present in storefront `.env.local`
   (`pk_36cdadfe…` — verified). ✅
6. **CORS.** `STORE_CORS=http://localhost:8000,https://docs.medusajs.com` — correct for
   dev. **Adding static-page origins (e.g. a preview host, `file://` won't work for
   cookies) would require extending `STORE_CORS` in `apps/backend/.env`.**
   `AUTH_CORS` already includes 8000.
7. **Custom needs — none exist yet:**
   - Dog profiles ("Known accomplices"): no module, no model, no route. Needs
     `apps/backend/src/modules/**` + `src/api/store/dogs/**` (or customer-metadata
     shortcut).
   - Newsletter (ZINE): no store route (verified: no `subscribers` in
     `dist/api/store/`). `src/api/store/custom/route.ts` is a stub — repurpose or add
     `src/api/store/newsletter/route.ts`.
   - Contact form (FORM OP-9): no route at all.
   - Witness statements (PDP testimonials): no route/model.
8. **DB/Redis.** `DATABASE_URL=postgres://…/outpaws-db`, `REDIS_URL=redis://localhost:6379`
   (verified in .env). Local-only; no hosted DB configured.


---

## 4. Missing on the frontend

**In `apps/storefront` (the real, working frontend):**
1. **Env vars** — `.env.local` (verified) is complete except:
   - `NEXT_PUBLIC_STRIPE_KEY=` is **empty** (needed once a real payment provider is added)
   - `NEXT_PUBLIC_BASE_URL=https://localhost:8000` — "https" over localhost is odd;
     likely should be `http` (UNVERIFIED — works today, but flag it).
   - Nothing for a free-shipping threshold, testimonial source, or newsletter endpoint.
2. **API client** — exists and correct (`src/lib/config.ts`). ✅ No action.
3. **States** — skeletons (`src/modules/skeletons/*`), `loading.tsx`, `not-found.tsx`,
   `src/lib/util/medusa-error.ts` all exist. ✅
   Gaps: empty-cart state exists as `cart/not-found.tsx`; **no "0 orders" empty state
   verified** in account modules (UNVERIFIED); no offline/error fallback beyond
   `medusa-error.ts`.
4. **Design-specific UI missing in the storefront** (storefront is the generic Medusa
   starter look, not the OutPaws zine aesthetic):
   - OutPaws brand system (Bodoni Moda / Black Ops One / IBM Plex Mono, kraft-paper
     palette, noise overlay, tape/stamps) — none of it; storefront uses
     `@medusajs/ui-preset` + Tailwind.
   - Homepage editorial hero + "The Stash" strip + UGC wall (`src/modules/home` is the
     starter home).
   - Archive filter chips styled as case files; PDP spec table / witness statements /
     keycap CTA; Cart free-shipping meter + "Favor to call in" promo label; Checkout
     delivery radios in case-file style; Profile "Known accomplices" tab; Manifesto/Zine
     page + Form OP-9.
5. **No endpoint-backed features at all** (both frontend and backend absent):
   newsletter, contact form, dog profiles, witness statements.

**In the 7 static design pages (`my-store-frontend/`):**
1. No env vars, no API client, no state (loading/empty/error) — they are pure HTML +
   vendor React copies; every dynamic value is a `[PLACEHOLDER]`.
2. No cart persistence, no auth, no checkout logic — wiring them means writing the
   whole data layer (env, client, cart cookie handling, error/loading/empty states,
   payment session handling, order confirmation) from scratch in a non-Next stack.
---

## 5. Recommendation

**Port the designs INTO `apps/storefront` (Next.js + js-sdk). Do not wire the static
pages.** Reasons, all grounded in what was verified above:

1. **The data layer already exists and is wired to these exact endpoints.** `apps/storefront`
   ships cart/checkout/account/auth/search against the same `@medusajs/medusa@2.21.2`
   backend (publishable key present in both sides). The static pages have *zero* of this —
   wiring them means rebuilding env handling, the API client, cart cookie lifecycle,
   payment-session flow, order confirmation, auth session, and every loading/empty/error
   state from scratch in a stack that has no tooling for it.
2. **The designs are presentation only.** Each `.dc.html` is a fixed-size (1440×N)
   absolutely-positioned mock with `[PLACEHOLDER]` tokens and no logic (verified in all 7).
   They are perfect as *component designs* to implement as React/Tailwind, and bad as a
   runtime: no responsive breakpoints, no routing, no state.
3. **The hard parts (checkout, payments, auth, orders) are 100% in the storefront and 0%
   in the static pages.** Porting costs you theme work; wiring costs you an entire backend
   integration plus ongoing duplication of every future change (two codebases for cart,
   two for checkout, two for auth).
4. **CORS/cookies are set up for the Next origin** (`STORE_CORS` includes
   `http://localhost:8000`; cart is cookie-based). Static pages from `file://` or another
   origin would break cart cookies and auth without more env surgery.
5. **SEO/i18n/SSR come free** with the App Router routes (`[countryCode]`, products by
   handle, collections, categories) — none of the static pages have any of this.

**Where static pages still earn a role:** keep `my-store-frontend/` as the visual source of
truth (design tokens, copy, layout reference). Extract its CSS/fonts into the storefront's
Tailwind config and port page-by-page as components.

**Only exception worth considering:** Manifesto & Intel (2.7) is pure static content + 2
custom forms — if you wanted a same-day placeholder, it's the one page that could ship as
static. But even then, host it behind the storefront (e.g. `/zine`) so the forms can POST
to the custom backend routes and share the nav/cart context.

---

## 6. Build order (porting to `apps/storefront`)

Ordered so each step is shippable and the next unblocks the one after.

**Phase 0 — Backend data (parallel, no frontend work)**
0. **Seed OutPaws products.** Replace/augment `seed-demo-products.ts` output with the real
   catalogue (Top Shelf Squeaker, PAW Cones, Last Call Rope, Kibble Cans, etc.) with
   handles, options (size/pack), prices, and a collection per design tab (Toys / PAW /
   Merch / Gift / Confiscated). `initial-data-seed.ts` already builds collections +
   options infrastructure — extend it.
1. **Confirm shipping options carry prices** (read `initial-data-seed.ts` lines 208–260 —
   the price/requirement block was truncated in my read) so Checkout's STANDARD/EXPRESS
   radios have real data.
2. **Add a real payment provider** — `@medusajs/payment-stripe`, configure in
   `medusa-config.ts` + `apps/backend/.env`, link to the region, set
   `NEXT_PUBLIC_STRIPE_KEY` in storefront `.env.local`. (Without this, checkout 2.5
   cannot place a real order.)
3. **Custom store routes + modules** in `apps/backend/src`: `store/dogs/**` (dog
   profiles), `store/newsletter` (ZINE sign-up), `store/contact` (FORM OP-9),
   `store/witnesses` (PDP testimonials) — or decide which of these are hardcoded copy
   instead of data (witnesses and the manifesto are strong candidates for static).

**Phase 1 — Theme the storefront (foundation)**
4. **Design tokens.** Extract fonts (Bodoni Moda, Black Ops One, IBM Plex Mono), the
   kraft-paper palette, mono-label type scale, noise/tape/stamp treatments from
   `my-store-frontend/*/*.css` into `apps/storefront` (Tailwind config + a global
   stylesheet). Replace `@medusajs/ui-preset` defaults where they collide.
5. **Global chrome.** Rebuild header/nav (Shop / The Stash / Zine / Stockists / Cart +
   account) and the footer "CASE FILE" block as shared layout in
   `src/modules/layout/*` and `src/app/[countryCode]/*/layout.tsx`. Add the "ZINE"
   route (`/zine` → Manifesto) and "STOCKISTS" route (static content page).

**Phase 2 — Catalogue pages (pure reads, lowest risk)**
6. **Homepage.** Rebuild `src/modules/home` to the design: editorial hero, "The Stash"
   strip (data: `GET /store/collections` + `GET /store/products?collection_id=`), UGC
   wall (static image grid), stockists strip.
7. **The Archive.** Rebuild `src/modules/store` (or the `[main]/page.tsx` grid) to the
   case-file card: SKU, name, price, AT LARGE/CONFISCATED stock state, collection line;
   filter chips from collections; pagination already present — style it ("PULL MORE
   FILES").
8. **PDP.** Rebuild `src/modules/products` to the case file: spec table (from
   product `metadata`/options), witness statements (static list or custom route),
   keycap "ADD" button (existing `add-to-cart-button`), related files
   (`GET /store/products?collection_id=`).

**Phase 3 — Commerce (already functional, needs restyle only)**
9. **Cart.** Restyle `src/modules/cart` + `src/lib/data/cart.ts` to the design: line-item
   table, free-shipping meter (threshold from `GET /store/shipping-options`), "Favor to
   call in" promo field (existing `cart-promotion-form`), PROCEED → existing checkout
   link.
10. **Checkout.** Restyle `src/modules/checkout` + `src/modules/shipping` to the
    case-file form: contact/address (existing `cart-contact-form`, address), delivery
    radios (existing shipping-options list — data from step 1), payment (existing
    payment session flow — data from step 2), EXECUTE → existing `POST
    /store/carts/:id/complete` + `/order/[id]/confirmed`.
11. **Order confirmed page** → "CASE CLOSED" restyle of the existing confirmed template.

**Phase 4 — Account & auth (existing flows, new skin + one new tab)**
12. **My File.** Restyle `src/modules/account` (login/register → `POST
    /auth/customer/emailpass` + `POST /store/customers`, already wired) to the dossier
    look: ORDERS (`GET /store/orders`), ADDRESSES (existing address-book), DETAILS
    (`/store/customers/me`), SIGN OUT (`DELETE /auth/session`).
13. **Known accomplices tab.** New component hitting the `store/dogs` routes (step 3):
    list/add/edit dog cards (name, breed, size, chew level, photo).

**Phase 5 — Static content & closing**
14. **Manifesto & Zine.** New `/zine` page with the manifesto copy + 4 intel channels;
    wire ZINE email form → `store/newsletter`; FORM OP-9 → `store/contact` (step 3).
15. **States & polish.** Loading skeletons, empty states (cart, orders, dogs), error
    states using `src/lib/util/medusa-error.ts`; verify every `[PLACEHOLDER]` is now a
    real value; mobile breakpoints (the designs are 1440px-only).

**Verification gates per phase:** run backend + storefront (`pnpm run dev` in each app —
storefront on `:8000`, backend on `:9000`, per verified `.env.local`/`medusa-config.ts`),
and exercise the page against the live API; for Phase 3 complete a real card test order
(step 2 provider in test mode) to prove the full `cart → shipping → payment → complete`
loop end-to-end.

## 7. Resolved unknowns

Verified 2026-10-18 (read-only — no seed/env/config changes made). Resolves the UNVERIFIED flags in §3.2, §3.3, §6 step 1, §2.4, and the "which search engine?" / "where do the design styles live?" questions.

### 7.1 Shipping options DO carry prices — and there is NO free-shipping requirement
`my-store-backend/outpaws/apps/backend/src/migration-scripts/initial-data-seed.ts`, lines 208–287.

| Option | price_type | provider | type.code | prices (usd / eur / region) | rules |
|---|---|---|---|---|---|
| Standard Shipping | `flat` | `manual_manual` | `standard` ("Ship in 2-3 days.") | **10 / 10 / 10** | `enabled_in_store=true`, `is_return=false` |
| Express Shipping | `flat` | `manual_manual` | `express` ("Ship in 24 hours.") | **10 / 10 / 10** | `enabled_in_store=true`, `is_return=false` |

- Both are bound to the single "Europe" service zone + the default shipping profile (line 214 / 252, line 215 / 253).
- **No `requirements` array exists anywhere in the seed** (grep-confirmed) → no `min_subtotal` / free-shipping threshold is seeded. The Cart design's "free-shipping meter" is frontend-only UI logic (see §2.4).
- `amount: 10` uses the same convention as the seeded product prices (line 386/390: `eur 10` / `usd 15`). The storefront renders these with **no ÷100** (`src/lib/util/money.ts`, `get-product-price.ts`), so they read as whole currency units. Major-vs-minor confirmation still needs a live API read → §7.5.

### 7.2 Search = Medusa built-in `/store/search` — NOT Meilisearch, NOT Algolia
- **Backend**: Medusa core search module, customized by `apps/backend/src/search/product.ts` (`defineSearchIndex` from `@medusajs/framework/utils`) + `src/search/helpers/{option-values,pricing,resolve-product-ids}.ts`. Postgres-backed; serves `GET /store/search` (endpoint verified in dist, Step 0).
- **Storefront**: InstantSearch *client* (`react-instantsearch ^7.46.0`, `instantsearch.js 4.113.0`) wired to Medusa via `@medusajs/instantsearch-adapter` → `createInstantSearchAdapter({ path: "/store/search" })` using the Medusa js-sdk (`apps/storefront/src/lib/search-client.ts` lines 42–57). The InstantSearch packages are only the widget UI; the `searchClient` they receive is Medusa's adapter pointed at the backend.
- **NOT Meilisearch**: no `@medusajs/search-meilisearch` plugin; `medusa-config.ts` registers no `modules`/`plugins`; no Meilisearch env vars.
- **NOT Algolia-as-backend**: no `ALGOLIA_APP_ID` / `ALGOLIA_API_KEY` / `MEILISEARCH_*` in storefront `.env.local` or backend `.env`.
- **Configured** (storefront `.env.local`): `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000`, `NEXT_PUBLIC_DEFAULT_REGION=dk`.
- **Indexed price currencies**: `SEARCH_PRICE_CURRENCIES = ["eur","usd"]` (`search-client.ts` line 14) — must stay in sync with the backend `priceFields` in `src/search/helpers/pricing.ts`.

### 7.3 Design styles are INLINE `<style>` blocks — there are NO external CSS files
- All 7 pages keep their entire stylesheet in **one inline `<style>` block** in `<head>`; the only `<link rel="stylesheet">` in any page is the Google Fonts link. Verified: **zero** `.css/.scss/.less` files under `my-store-frontend/` (so §6 step 4's "extract from `my-store-frontend/*/*.css`" really means "from these inline blocks").

**Fonts** (Google Fonts `<link>` per page; `font-family` set in the inline `<style>`):
- `.s` → `'Bodoni Moda','Didot',serif` (serif display)
- `.k` → `'Black Ops One',Impact,sans-serif` (stencil/label)
- `.m` → `'IBM Plex Mono',monospace` (labels) — Homepage uses `'Space Mono'` instead
- Load differences: **Homepage** loads only Bodoni Moda + Space Mono (no Black Ops One); **PDP + Archive** load only Black Ops One + IBM Plex Mono (no Bodoni Moda); the other 4 pages load all three.

**Palette (hex)** — kraft "evidence file" look:
- Paper/bg: `#f8f4e7` (primary, 6/7 pages), `#fffdf6`, `#fffdf7`, `#efe8d3`, `#f3ebd3`, `#efe6d2`, `#ebe0bc`, `#e2d4a6`, `#e4d6ab`, `#ddd2b6`
- Ink/brown: `#0d0b09`, `#1a1816`, `#2a190d`, `#3b2616`, `#322d28`, `#34302b`, `#5a3d26`, `#6b5440`, `#5d564d`, `#4a3220`, `#000`
- Accents: `#b5382b` (stamp red), `#3f5f98` (navy/focus), `#8296b9`, `#7488ab`, `#4a6a9e`, `#7f94b8`, `#7d8187`, `#fff`
- Key rgba tints: `rgba(59,38,22,*)` ink, `rgba(255,253,246,*)` paper, `rgba(214,196,150,*)` tan tape, `rgba(181,56,43,*)` red, `rgba(63,95,152,*)` navy, `rgba(0,0,0,.35/.5)` shadow.

**Stamp** — `.stamp`, defined **only** in `my-store-frontend/Manifesto & Intel-html/Manifesto.dc.html` (lines 33–36): `color:#B5382B; font:44px/1 'Black Ops One'; letter-spacing:.04em; border:7px double #B5382B; padding:14px 28px; transform:rotate(-4deg); opacity:.92; text-shadow:1px 1px 0 rgba(181,56,43,.35)` + hover/active/focus. Used on the "SUBMIT STATEMENT" button (line 90).

**Tape** — `.tape` (thin rotated washi strips over photos/cards), 3 pages:
- `my-store-frontend/Homepage-html/Main.dc.html:21` → `110×30; background rgba(255,253,246,.62); border 1px solid rgba(59,38,22,.12)`
- `my-store-frontend/Manifesto & Intel-html/Manifesto.dc.html:24` → `100×27; background rgba(214,196,150,.62); border rgba(59,38,22,.14)`
- `my-store-frontend/Product page — clean dossier-html/PDP.dc.html:22` → `96×26; background rgba(214,196,150,.6); border rgba(59,38,22,.14)`

**Noise** — **not a class**; an inline full-bleed `<svg><filter>` on **all 7 pages**: `<feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2">` + `<feColorMatrix type="saturate" values="0">`, overlay `opacity:.09; mix-blend-mode:multiply; pointer-events:none`. Files: `Cart.dc.html`, `Checkout.dc.html`, `Main.dc.html`, `Manifesto.dc.html`, `Profile.dc.html`, `PDP.dc.html`, `Archive.dc.html` (one each; reuses `id="g"`, duplicated inline per page rather than shared).

### 7.4 Seed region / currencies / countries / fulfillment anatomy (reference for the later "single USD worldwide region" edit — nothing changed)
From `my-store-backend/outpaws/apps/backend/src/migration-scripts/initial-data-seed.ts`:
1. **Store** (75–96): `createStoresWorkflow` → "Default Store", `supported_currencies: [eur (is_default), usd]`.
2. **Countries** (38): `const countries = ["gb","de","dk","se","fr","es","it"]`.
3. **Region** (98–112): `createRegionsWorkflow` → **one** region, name "Europe", `currency_code: "eur"`, `countries: <the 7>`, `payment_providers: ["pp_system_default"]`.
4. **Tax regions** (114–121): `createTaxRegionsWorkflow` → per country, `provider_id: "tp_system"`.
5. **Stock location** (123–140): `createStockLocationsWorkflow` → "European Warehouse" (Copenhagen/DK); linked to `manual_manual` (142–149).
6. **Service zone** (159–197): `createFulfillmentSets` → "European Warehouse delivery" (type `shipping`), **one** zone "Europe" with `geo_zones` = the 7 countries (`{country_code, type:"country"}`).
7. **Shipping options** (208–287): Standard + Express (see §7.1), both on that zone + default profile.
8. **Links** (68–73, 290–295): publishable key ↔ sales channel; sales channel ↔ stock location.

**To make it a single USD worldwide region**, the touchpoints are exactly: store `supported_currencies` (82–91) → USD only; region `currency_code` (104) `eur → usd`; region `countries` (105) → widen/drop; tax-regions list (114–120); service-zone `geo_zones` (159–196) → empty (no geo_zones) so the zone is worldwide; shipping `prices` (211–285) → a single `usd` entry. Confirm the "worldwide" mechanics in Medusa 2.21.2 before editing (§7.5).

### 7.5 Residual (needs a running server to close)
- **Major-vs-minor price units**: seed uses `amount: 10` (products `eur 10`/`usd 15`; shipping `10`) and the storefront renders with **no ÷100**. If the API returns minor units, prices display 100× small. Verify with a live `GET /store/products` and `GET /store/shipping-options`.
- **Payment**: still no real provider (§3.4) — `NEXT_PUBLIC_STRIPE_KEY` is empty and no Stripe/other plugin is installed, so checkout cannot complete a real card order yet.





