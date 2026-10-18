# Task Log — Fix "Invalid currency code : [usd]" (Medusa admin)

**Date:** 2026-10-18
**Status:** Resolved & verified

## Problem
The Medusa admin panel crashed on every product / variant view and edit with:

```
RangeError: Invalid currency code : [usd]
    at new Intl.NumberFormat (<anonymous>)
    at ... VariantPricesSection ...
```

No prices (and no other fields) rendered, so the product page and the variant
edit modal were unusable.

## Root cause
- 14 rows in the `price` table had `currency_code = '[usd]'` (literal square
  brackets) instead of the valid ISO-4217 code `usd`.
- The admin renders variant prices with
  `new Intl.NumberFormat(locale, { currency: price.currency_code })`.
  `Intl.NumberFormat` requires a valid ISO-4217 code and throws
  `RangeError: Invalid currency code` for `[usd]`.
- The error propagated out of `VariantPricesSection`, blanking the whole page.

## Source of the bad data
A product CSV import (in `apps/backend/static`) contained a column literally
named **`Variant Price Usa [USD]`**. Medusa's CSV importer treated that header as
a currency label and created `price` rows with `currency_code = '[usd]'`.

## Fix applied
1. **Database repair** — `apps/backend/src/scripts/fix-invalid-currency-codes.ts`
   - Finds `price` rows whose `currency_code` is not exactly three letters.
   - Deletes a bad row **only** if its `price_set_id` still has a valid 3-letter
     sibling price (so no variant loses its price).
   - Run with `npx medusa exec ./src/scripts/fix-invalid-currency-codes.ts`.
   - Result: **14 rows deleted** (`currency_code = '[usd]'`); `usd` (60) and
     `eur` (24) counts unchanged.

2. **Source hardening** — `apps/backend/src/scripts/sanitize-import-csv.ts`
   - Removes the malformed `Variant Price …[USD]` column from the CSVs in
     `apps/backend/static` (CSV-parse aware; keeps `Variant Price EUR`/`USD`
     intact). Backs up each original to `*.csv.bak` before overwriting.
   - Affected files (bad column removed):
     - `1792350879910-outpaws-products-import-clean.csv`
     - `1792350903785-outpaws-products-import-clean.csv`
     - `private-1792349885223-1792349885223-product-exports.csv`
   - `1792347833152-outpaws-products-import (1).csv` had no such column
     (correctly skipped).

## Verification
- `SELECT currency_code, count(1) FROM price GROUP BY currency_code`
  → `{ usd: 60, eur: 24 }` (before: `{ [usd]: 14, eur: 24, usd: 60 }`).
- Invalid codes (not matching `^[a-zA-Z]{3}$`) → **0**.
- `TOTAL_PRICES` → **84** (before: 98).
- A price set that previously held a `[usd]` 17.2 row → now `[{ usd: 17.2 }]`.
- Cleaned CSVs: no bracketed price column remains, **0** ragged rows, valid
  `Variant Price EUR`/`USD` columns retained and values correctly aligned.

## Files
- **Created:** `apps/backend/src/scripts/fix-invalid-currency-codes.ts`
- **Created:** `apps/backend/src/scripts/sanitize-import-csv.ts`
- **Modified (cleaned):** the three CSVs listed above (originals kept as `*.csv.bak`)
- **Created:** `tasklog.md`

## Rollback / re-run
- Both scripts are idempotent — re-running them is safe (no-op if nothing to fix).
- To restore a cleaned CSV: copy the matching `*.csv.bak` back over the `.csv`.
- The DB change is a hard delete of the 14 malformed rows; to restore those
  prices you would re-import — and the cleaned CSVs no longer carry the bad
  column, so a re-import will not reproduce them.

## Recommendation
- Before importing any product CSV, confirm no price column header contains
  brackets (e.g. `[USD]`). Valid headers use bare codes: `Variant Price USD`,
  `Variant Price EUR`.
- If a future import introduces bad codes, re-run:
  `npx medusa exec ./src/scripts/fix-invalid-currency-codes.ts`.

## P3.4 — Page background, grain overlay, base typography (storefront)
**Date:** 2026-10-18
**Status:** Done & type-checked (`npx tsc --noEmit` → **0 errors**)

### Scope
Homepage (zine) vs. every other page (dossier) chrome: page paper background,
ONE site-wide grain overlay, base body font, and link hover color — using the
SAME variant approach as the header (a `usePathname` path check: bare
`/{countryCode}` = zine, any extra segment = dossier). No starter page
components were restyled.

### Changes
- **Modified:** `apps/storefront/src/app/layout.tsx`
  - Fixed the 5 pre-existing `font.variable` TS errors: in Next 15.5 the
    `next/font/google` types only return `NextFontWithVariable` (which has
    `.variable`) when a `variable` option is passed
    (`T extends undefined ? NextFont : NextFontWithVariable`). Each of the
    five font calls now passes its explicit name — `--font-bodoni`,
    `--font-bodoni-italic`, `--font-space-mono`, `--font-plex-mono`,
    `--font-black-ops` — the exact same CSS variable names as before, so
    runtime output is unchanged.
  - Added `<head>` with a tiny inline script that sets
    `html[data-zine]` from the URL before first paint (no wrong-paper/font
    flash on the homepage).
  - Mounted the new `<PageChrome />` client component in `<body>`.
- **Created:** `apps/storefront/src/modules/layout/components/page-chrome/index.tsx`
  - Client component, `"use client"`, same segment check as
    `components/header/index.tsx`.
  - Renders the ONE fixed, full-viewport grain overlay:
    `grain-zine` (.16) on the homepage / `grain-dossier` (.09) elsewhere,
    `pointer-events-none`, `aria-hidden`, at `z-40` — above page content
    (z-0…z-20), below the sticky header, mobile CTA bar, cart dropdown and
    modals (all z-50), so it never blocks clicks or covers interactive
    overlays.
  - `useLayoutEffect` keeps `html[data-zine]` in sync on client-side
    navigation (initial value comes from the inline script).
- **Modified:** `apps/storefront/src/styles/globals.css`
  - New P3.4 block inside `@layer components` (so existing utilities like
    `font-*`/`text-*`/`hover:text-*` still win):
    - `html` background: dossier paper by default, zine paper when
      `html[data-zine="true"]`; ink (`--dossier-ink`) as default text color.
    - `body` font: IBM Plex Mono by default, Space Mono on the zine page.
    - `a { color: inherit }` (ink); `a:hover` → dossier navy, zine cobalt on
      the homepage. No site-wide heading font (per TOKENS.md).
- **Modified:** `apps/storefront/src/modules/layout/components/footer/zine-footer.tsx`
  - Background only: removed `bg-zine-paper` from `<footer>` so the footer
    inherits the page's paper on both variants. Ink rule, text, padding,
    and hover colors untouched.
- **Not touched:** `tailwind.config.js` (all utilities — `z-40`,
  `bg-*-paper`, `font-*` — already existed).
- **Appended:** this task log entry.

### Verification
- `npx tsc --noEmit` (in `apps/storefront`) → exit 0, **zero errors**
  (before: 5 × TS2339 `Property 'variable' does not exist on type 'NextFont'`
  in `src/app/layout.tsx`).
- Grain layering audited against the storefront's z-index usage: header
  `z-50`, cart dropdown `z-50`, mobile CTA bar `z-50`, in-content layers
  `z-0`…`z-20` → overlay at `z-40` sits above content, below all overlays.
- Click-through: overlay is `pointer-events: none` (also in the shared
  `.grain-*` rule), so links, buttons, and forms are unaffected.

---
## Resolution confirmed
- **2026-10-18** — Verified end-to-end: the Medusa admin panel now loads the
  product list, the product page, and the variant editor without any
  `Invalid currency code : [usd]` error. Prices render correctly and all
  products (including La Chancla and PAW Cone) can be viewed and edited.
- Final DB state: `price` contains only valid codes — `usd` (60), `eur` (24);
  zero malformed rows.
- Remaining note: the transient upload byproduct
  `apps/backend/static/private-1792350879935-1792350879910-outpaws-products-import-clean.csv-1.json`
  still lists `[usd]` in its `variant_prices`. It is not the re-import source
  (the CSVs are, and they are cleaned), so it is harmless — remove or strip it
  only if you plan to re-import from that exact JSON payload.
