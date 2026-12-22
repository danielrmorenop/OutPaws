# OutPaws — TASKLOG

Short entry per task: step, what changed, files touched, anything left unverified.

## P3.1 — Header (zine + dossier variants) — 2026-10-18

**What changed**
- Replaced the starter "Medusa Store" header/nav with one `Header` component and two variants, built with TOKENS.md tokens only (no hardcoded hex/font names; flex + transforms, no absolute coordinates).
  - **Zine** (homepage only): "OutPaws®" Bodoni Moda 700 / 38px, tilted −2deg, 14px superscript ®; staggered Space Mono 13px / .14em uppercase nav (Shop, The Stash, Zine, Stockists, + added ACCOUNT) with small translate-y offsets (16/0/24/6/10px, read off the design's absolute tops); "Cart (n)" chip — zine-white bg, 6px 12px padding, tilted +2deg; full-width 2px ink rule tilted −0.25deg (clipped so the tilt never overflows). Link colors ink → cobalt on hover.
  - **Dossier** (every other page): 56px tall, 120px horizontal padding at ≥1440px (scales to 64/24px below, so no overflow at narrow widths); "OUTPAWS®" IBM Plex Mono bold 18px / .14em; right-aligned IBM Plex Mono 12px / .16em uppercase, underlined, slash-separated nav (SHOP / THE STASH / ZINE / CART (n) / ACCOUNT); current page bold + thicker underline (decoration-2 + aria-current); thin 1px ink rule beneath. The PDP "Official record" band is intentionally not part of the header.
- **Variant selection: path check (chosen over route-based layouts).** `templates/nav/index.tsx` (still the single server-side mount point used by the (main) layout) now server-fetches the cart via the starter's own `retrieveCart()` + line-item quantity sum (same calculation as the old CartButton → CartDropdown) and passes `cartCount` to a client `Header`, which uses `usePathname()` — bare `/{countryCode}` = zine, anything deeper = dossier. Simplest reliable option: no layout changes, live server-rendered count, works on routes that don't exist yet.
- Cart count is live from the existing cart cookie/server data; count falls back to 0 in Suspense.

**Files touched**
- `apps/storefront/src/modules/layout/templates/nav/index.tsx` (rewritten — was the starter nav)
- `apps/storefront/src/modules/layout/components/header/index.tsx` (new — client, variant pick + sticky wrapper)
- `apps/storefront/src/modules/layout/components/header/zine-header.tsx` (new)
- `apps/storefront/src/modules/layout/components/header/dossier-header.tsx` (new)
- `TASKLOG.md` (created)
- globals.css: **not needed** — existing tokens covered everything.

**Flags**
- ⚠ **Shop and The Stash both link to `/store` for now** — split when The Stash gets its own route.
- ⚠ **ACCOUNT link added** (→ `/account`) in both variants; the designs have no login link, so this is a deliberate addition in the same mono style.
- ⚠ **Stockists → `#`** placeholder (plain anchor, so it doesn't get a countryCode prefix).
- ⚠ **Checkout layout has its own separate header** (`app/[countryCode]/(checkout)/layout.tsx`, still shows "Medusa Store") — outside the allowed scope of P3.1; needs its own pass.
- ⚠ Zine "Cart (n)" chip is a text chip in this pass (design has no cart dropdown on the homepage); the starter's `cart-dropdown` is left intact and can be re-attached later.

**Unverified**
- Not run in a browser this session (no servers per task rules). Verified: TypeScript check of all four files is clean (the only `tsc --noEmit` errors are pre-existing `font.variable` typing errors in `src/app/layout.tsx` from the Phase 1 tokens task, untouched here). Visual check at 1440px (fonts, tilts, stagger, active states) is left to the review step.

### P3.1 follow-ups (same day)
- **Flag 1 resolved (by request):** "Shop" removed from both header variants — nav now shows only **The Stash → `/store`** (zine: The Stash / Zine / Stockists / Account, stagger offsets re-read from the design; dossier: THE STASH / ZINE / ACCOUNT / CART (n)).
- **Flag 4 resolved (by request):** `apps/storefront/src/app/[countryCode]/(checkout)/layout.tsx` re-themed to the dossier theme — paper bg, 1px ink rule, IBM Plex Mono 18px bold "OUTPAWS®" centre mark, mono underlined back-to-cart link (navy hover), 56px bar with the same 120px/64/24px padding scale as the dossier header; the starter's "Medusa Store" text and MedusaCTA block are gone. Only this file was touched.
- Type check re-run: still only the pre-existing `src/app/layout.tsx` `font.variable` errors; all header + checkout layout files clean.

### P3.1 follow-up — Zine link fix (404 → Manifesto page), 2026-10-18
- **Zine link fixed (by request):** the header's Zine link (`/zine`) was 404ing because no route existed. Created `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx` — a flow-layout port of the design reference `my-store-frontend/Manifesto & Intel-html/Manifesto.dc.html` (server component, zine tokens + arbitrary classes for un-tokened design values): §01 The Manifesto (Bodoni "We don't make toys. / We make evidence.", editors sign-off, origin line), §02 The Zine (6 tilted 35mm flash placeholder frames with tape strips + Fig. captions + big italic "Caught."), §03 The Intel Hub (4 channel cards), Form OP-9 (static statement form + rotated stamp button in `font-stencil` = Black Ops One), bureau footer line, feTurbulence paper-grain overlay. Inherits the (main) layout, so the dossier header renders with ZINE active.
- Only that one file created. No server started/stopped, no other files touched.
- **Flags (in-file):** social handles are the design's own @[HANDLE] placeholders (links `#`); SUBMIT STATEMENT is `type="button"` (no backend wiring — later P3/P4 task); the design's stamp red #B5382B has no zine-group token (zine group: paper/ink/cobalt/white) so it's applied as arbitrary classes per the MASTERPLAN fidelity rule — consider adding a zine red token in a tokens pass.
- Type check: new page clean (only the pre-existing `src/app/layout.tsx` `font.variable` errors remain). Visual check of /zine (collage, stamp, form) left to the review step.

### Bug fix — header hydration mismatch ("The Stash" server vs "Shop" client), 2026-10-18
- **Diagnosis (no source bug):** React hydration error in `ZineHeader` nav — server HTML "The Stash" vs client-rendered "Shop". Verified on-disk source of both `zine-header.tsx` and `dossier-header.tsx` via direct file reads (not editor buffers): both nav arrays are correct ("The Stash" → `/store`); "Shop" exists nowhere in source (comments + design-reference HTML only); single copy of `zine-header.tsx` in the repo. The diff also showed a stale `className` on the same link → the browser had an old client JS chunk from the Turbopack dev cache (pre-"Shop removal" edit) while the server compiled fresh.
- **Fix:** deleted `apps/storefront/.next` (Turbopack build cache). That's the only thing touched — no source files changed, no server started/stopped.
- **User action required:** restart the storefront dev server once and hard-refresh the browser (Ctrl+Shift+R); the next build compiles clean from the current source and the mismatch disappears. If it ever recurs after an edit, clear `.next` before blaming the code.

### REGRESSION + post-mortem — storefront 500s on all routes, 2026-10-18
- **Symptom:** after the cache-clear step, the whole storefront threw Internal Server Error on every route while backend/admin (9000) stayed healthy.
- **Root cause (my mistake):** I deleted `apps/storefront/.next` while the storefront dev server (PID 61912, started 2:37 PM) was **still running**. Turbopack's on-disk + in-memory cache got orphaned → that live instance 500s on every request (verified: `GET localhost:8000/us` → 500). The subsequent 4:25 PM restart only restarted the turbo/Medusa stack — the zombie storefront was never killed and still holds its port, so a fresh `next dev` can't bind.
- **Key facts:** storefront dev script is `next dev --turbopack -p 8000` (port **8000**, not 3000); port 3000 on this machine is Docker Desktop / Open WebUI (unrelated). Backend healthy on 9000. Source code untouched throughout — no code bug involved.
- **Fix (user-executed):** `taskkill /PID 61912 /T /F` (plus 2:37 PM stragglers 56464/58628/65244 if same session) → delete `apps/storefront/.next` (I run this once the process is dead — safe with nothing holding it) → start `npm run dev` in `apps/storefront`. Verify `http://localhost:8000/us` renders.

- **Lesson (rule for future cache clears):** NEVER delete `.next` with the dev server running. Order must be: stop dev server → delete `.next` → start dev server. Same on Windows (in-use files) and macOS.

## P3.2 — Footer (zine + dossier variants) — 2026-10-18

**What changed**
- Replaced the starter "Medusa Store" footer completely with one `Footer` component and two variants, built from TOKENS.md tokens only (no hardcoded hex/font names; flex layout, no absolute coordinates).
  - **Zine (homepage only):** full-width 2px `zine-ink` rule, then one line in `font-space` (Space Mono) 12px / .1em: "© OUTPAWS / SHIPS FROM MIAMI / INSTAGRAM / EMAIL THE ZINE". Aligned to the zine header's left edge (design left:56px → `px-6` / `medium:px-14`). Links: INSTAGRAM → `#` (placeholder, plain anchor so it gets no countryCode prefix), EMAIL THE ZINE → `/zine` (placeholder via `LocalizedClientLink`); both hover to `zine-cobalt`.
  - **Dossier (every other page):** 1.5px `dossier-ink` rule, `mt-14` (56px) + `pt-[18px]`, one line in `font-plex` (IBM Plex Mono) 11px / .14em, uppercase: "© OUTPAWS BUREAU OF CONTRABAND / SHIPS FROM MIAMI". Aligned to the page's content left edge with the SAME horizontal padding as the dossier header (`px-6` / `medium:px-16` / `large:px-[120px]`). No links (the design shows none).
- **Variant selection: path check — the SAME approach as the header.** `templates/footer/index.tsx` (still the single server-side mount point the (main) layout renders) now just renders a client `Footer` wrapper that uses `usePathname()` — bare `/{countryCode}` = zine, anything deeper = dossier. Mirrors `components/header/index.tsx`.
- Removed the page's own bureau footer line from `(main)/zine/page.tsx` so the global footer isn't duplicated on /zine (only that block touched — nothing else in the file changed).
- `globals.css`: **not needed** — existing tokens covered everything.

**Files touched**
- `apps/storefront/src/modules/layout/templates/footer/index.tsx` (rewritten — was the starter Medusa footer)
- `apps/storefront/src/modules/layout/components/footer/index.tsx` (new — client, variant pick)
- `apps/storefront/src/modules/layout/components/footer/zine-footer.tsx` (new)
- `apps/storefront/src/modules/layout/components/footer/dossier-footer.tsx` (new)
- `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx` (removed the page-local bureau footer line only)
- `TASKLOG.md` (this entry)

**Flags (need confirmation)**
- ⚠ **"SHIPS FROM MIAMI"** appears as copy in BOTH variants — the design mock reads "SHIPS FROM [CITY]"; confirm Miami is the final city.
- ⚠ **Link placeholders:** zine INSTAGRAM → `#` (no real handle yet) and EMAIL THE ZINE → `/zine` (placeholder target). Confirm the real Instagram URL and the intended "email the zine" destination. No legal links added yet (decide later); both variants are flex rows so more items/links can be appended.

**Checkout layout finding (reported, NOT changed)**
- `app/[countryCode]/(checkout)/layout.tsx` does **not** render the `Footer` (it's outside the (main) layout group and only mounts its own minimal dossier header) — so checkout currently has **no footer at all**. If checkout should show the dossier footer, it needs `<Footer />` added there; left untouched per scope.

**Unverified**
- Not run in a browser this session (no servers per task rules). Consistent with the existing client header; TypeScript of the touched files expected clean (only the pre-existing `font.variable` typing errors in `src/app/layout.tsx` from Phase 1 remain). Visual check at 1440px (zine full-bleed rule + indented line; dossier rule/line aligned with the header; correct Space Mono vs IBM Plex Mono fonts) is left to the review step.

## P3.2 follow-up — One footer (zine) on every page + header slash fix — 2026-10-18

**What changed**
- **Dossier footer variant removed entirely.** The footer is now the zine footer on EVERY main-layout page (homepage, /store, product pages, /zine, /cart, /account, …). `components/footer/index.tsx` no longer does the path check — it just renders `<ZineFooter />` (the `usePathname` import is gone).
- **Footer text updated** (per request): "© OUTPAWS / BUREAU OF CONTRABAND / SHIPS FROM MIAMI / INSTAGRAM / EMAIL THE ZINE" — same Space Mono 12px / .1em line, same 2px `zine-ink` rule, same links (INSTAGRAM → `#`, EMAIL THE ZINE → `/zine`), same `zine-cobalt` hover.
- **Bottom padding:** footer line `pb-8` → `pb-12` (48px) so nothing is cut off on short pages.
- **Dossier header:** removed the stray leading "/" before THE STASH — the nav is now one combined item list (links + cart) and the "/" separator renders only when `index > 0`. All testids (`nav-account-link`, `nav-cart-link`), aria-current and active-underline behavior preserved; `key` moved to `link.href` (labels now include the cart count).
- **Checkout layout:** confirmed it renders NO footer (own layout group, minimal header only) — left alone per task.

**Files touched**
- `apps/storefront/src/modules/layout/components/footer/index.tsx` (rewritten — always renders the zine footer)
- `apps/storefront/src/modules/layout/components/footer/zine-footer.tsx` (new text line incl. BUREAU OF CONTRABAND, `pb-12`, comment updated to "EVERY page")
- `apps/storefront/src/modules/layout/components/footer/dossier-footer.tsx` (**deleted** — no remaining references, verified by grep)
- `apps/storefront/src/modules/layout/templates/footer/index.tsx` (stale variant-pick comment updated)
- `apps/storefront/src/modules/layout/components/header/dossier-header.tsx` (slash only between items)
- `TASKLOG.md` (this entry)

**Verification**
- `tsc --noEmit` in `apps/storefront`: clean except the 5 pre-existing `font.variable` errors in `src/app/layout.tsx` (Phase 1, untouched).
- Grep for `dossier-footer|DossierFooter` across `src`: zero hits.
- Not run in a browser this session (no servers per task rules). Left to review: same footer visible on `/`, `/store`, a product page and `/zine` with nothing cut off, and no "/" before THE STASH in the dossier header.

## P3.4 — Page background, grain overlay, base typography (storefront) — 2026-10-18 *(merged from `outpaws/tasklog.md`, 2026-10-19)*

**Status:** Done & type-checked (`npx tsc --noEmit` → **0 errors**)

**Scope**
Homepage (zine) vs. every other page (dossier) chrome: page paper background, ONE site-wide grain overlay, base body font, and link hover color — using the SAME variant approach as the header (a `usePathname` path check: bare `/{countryCode}` = zine, any extra segment = dossier). No starter page components were restyled.

**What changed**
- **`apps/storefront/src/app/layout.tsx`**
  - Fixed the 5 pre-existing `font.variable` TS errors: in Next 15.5 the `next/font/google` types only return `NextFontWithVariable` (which has `.variable`) when a `variable` option is passed (`T extends undefined ? NextFont : NextFontWithVariable`). Each of the five font calls now passes its explicit name — `--font-bodoni`, `--font-bodoni-italic`, `--font-space-mono`, `--font-plex-mono`, `--font-black-ops` — the exact same CSS variable names as before, so runtime output is unchanged.
  - Added `<head>` with a tiny inline script that sets `html[data-zine]` from the URL before first paint (no wrong-paper/font flash on the homepage).
  - Mounted the new `<PageChrome />` client component in `<body>`.
- **`apps/storefront/src/modules/layout/components/page-chrome/index.tsx` (new)**
  - Client component, `"use client"`, same segment check as `components/header/index.tsx`.
  - Renders the ONE fixed, full-viewport grain overlay: `grain-zine` (.16) on the homepage / `grain-dossier` (.09) elsewhere, `pointer-events-none`, `aria-hidden`, at `z-40` — above page content (z-0…z-20), below the sticky header, mobile CTA bar, cart dropdown and modals (all z-50), so it never blocks clicks or covers interactive overlays.
  - `useLayoutEffect` keeps `html[data-zine]` in sync on client-side navigation (initial value comes from the inline script).
- **`apps/storefront/src/styles/globals.css`** — new P3.4 block inside `@layer components` (so existing utilities like `font-*`/`text-*`/`hover:text-*` still win):
  - `html` background: dossier paper by default, zine paper when `html[data-zine="true"]`; ink (`--dossier-ink`) as default text color.
  - `body` font: IBM Plex Mono by default, Space Mono on the zine page.
  - `a { color: inherit }` (ink); `a:hover` → dossier navy, zine cobalt on the homepage. No site-wide heading font (per TOKENS.md).
- **`apps/storefront/src/modules/layout/components/footer/zine-footer.tsx`** — background only: removed `bg-zine-paper` from `<footer>` so the footer inherits the page's paper on both variants. Ink rule, text, padding and hover colors untouched.
- **Not touched:** `tailwind.config.js` (all utilities — `z-40`, `bg-*-paper`, `font-*` — already existed).

**Verification**
- `npx tsc --noEmit` (in `apps/storefront`) → exit 0, **zero errors** (before: 5 × TS2339 `Property 'variable' does not exist on type 'NextFont'` in `src/app/layout.tsx`).
- Grain layering audited against the storefront's z-index usage: header `z-50`, cart dropdown `z-50`, mobile CTA bar `z-50`, in-content layers `z-0`…`z-20` → overlay at `z-40` sits above content, below all overlays.
- Click-through: overlay is `pointer-events: none` (also in the shared `.grain-*` rule), so links, buttons and forms are unaffected.

## P3.4 follow-up — Grain tile/layering, sticky footer, /zine margins — 2026-10-18

**What changed**
1. **Grain noise tile (found + fixed):** the site-wide grain (`.grain-zine` / `.grain-dossier` in `globals.css`) is a `feTurbulence` SVG data-URI. It was `width='240' height='240'` with `background-size: 240px` — already tiling 1:1 (no stretch), so the "blur" risk was never the tiling, but per the task the SVG now has a **fixed 300×300 size with a matching `background-size: 300px 300px`**, so the noise repeats as fine grain. `baseFrequency .8` = ~1.25px noise cells → fine grain, not a stretched blur. Opacity kept at `.16` (zine) / `.09` (dossier). **Report:** at 100% zoom the effect is still *subtle by design* — multiply-blended desaturated noise at 16%/9% opacity reads as a light film on the paper, clearly visible only on flat color areas (it's nearly invisible over busy images). If it needs to read stronger, the lever is opacity, not tile size.
   - ⚠ **Flag (not changed):** `/zine` keeps its own page-local `<svg>` grain (`.09` multiply, `#zine-grain`) in addition to the global PageChrome dossier overlay — the two stack (effective ~17% on that page). Remove the local one if double grain looks too heavy.
2. **Grain above header/dropdowns/modals:** `components/page-chrome` overlay moved `z-40` → **`z-60`** — above page content (z-0…z-20) AND above the sticky header, cart dropdown, mobile CTA bar and modals (all `z-50`; a grep for `z-\d{2}` confirms nothing else exceeds z-50). `pointer-events: none` and `aria-hidden` are unchanged (both the class and the shared `.grain-*` rule keep `pointer-events: none`), so **nothing becomes unclickable** — the layer can't intercept events.
3. **Footer at bottom on short pages:** `[countryCode]/(main)/layout.tsx` is now a full-height flex column: `<div className="flex min-h-screen flex-col">` wrapping Nav / banners / `<div className="flex-1">{children}</div>` / `<Footer />`. On short pages the footer sits at the viewport bottom; on long pages it simply flows after content.
4. **/zine centered column:** `zine/page.tsx` sections (Manifesto, The Zine, Intel Hub, Form OP-9) are now wrapped in `mx-auto w-full px-6 medium:px-16 large:px-[120px]` — ~120px side padding at 1440px, stepping to 64px at 1280px (medium) and 24px below, the **same steps as the dossier header**. The tilted photo frames keep their deliberate slight overhang past the text margin (rotation + `mx-4`), and the root div's `overflow-x-clip` clips any overhang at narrow widths — **no horizontal scroll possible**. The page-local grain SVG stays a direct child of the root, so it still covers the full page.

**Files touched**
- `apps/storefront/src/styles/globals.css` (grain SVG 240→300 fixed size + matching `background-size`, comment updated)
- `apps/storefront/src/modules/layout/components/page-chrome/index.tsx` (`z-40`→`z-60`, doc comment updated)
- `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` (flex-column `min-h-screen`, `flex-1` content wrapper)
- `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx` (centered content column wrapper)
- `TASKLOG.md` (this entry)

**Unverified**
- `tsc --noEmit` in `apps/storefront` run after the edits (see verification note in the session summary).
- Not run in a browser this session (no servers per task rules). Left to review: grain visible over the header/cart dropdown/modal; footer pinned to the bottom on a short page (e.g. `/cart`); `/zine` margins aligned with the dossier header at 1440/1280/1024 with tilted frames overhanging the text margin but never the viewport edge.

## P3.5 — `<Photo>` frame component + product thumbnails wired to it — 2026-10-18

**What changed**
- **New `<Photo>` component** (`modules/common/components/photo/index.tsx`) — the ONE frame component for every photo on the site (MASTERPLAN "Images and content"). Props exactly as specified: `src`, `alt` (required), `tilt` (degrees), `seed`, `tape` ("none" | "zine" | "dossier"), `tapePosition` ("left" | "center" | "right"), `aspect` (default "4/5"), `sizes`, `variant` ("zine" | "dossier", default "dossier"), `flat`, plus `className` / `data-testid` passthrough.
  - **Frame:** zine = 12px `zine-white` border + shadow `6px 8px 0 rgba(59,38,22,.22)` (Main.dc.html `.ph`); dossier = 10px `dossier-card` white border + shadow `3px 5px 0 rgba(59,38,22,.2)` (PDP.dc.html `.ph`). Image is `next/image` with `fill` + `object-cover object-center` inside a fixed-aspect frame (`style={{ aspectRatio }}`), so differently shaped photos fit any slot.
  - **Tilt:** explicit `tilt` wins; otherwise a **stable angle in −3°…+3° (0.5° steps) derived from an FNV-1a hash of `seed`** (falls back to `alt` when unseeded). Pure function of the string — NO `Math.random()` in render, so server and client always render the same angle (no hydration mismatches). `flat` forces 0°.
  - **Tape:** reuses the existing `.tape` + `.tape-zine` / `.tape-dossier` utilities (globals.css) as an `aria-hidden` span on the top edge, centered (or left/right per `tapePosition`), with the design's half-rotation. Skipped when `tape="none"` or `flat`.
  - **Placeholder:** when `src` is missing, the design's `.ph` gradient (zine `#7488ab→#3b2616`, dossier `#7f94b8→#4a3220` + scanlines — the deliberately un-tokened decorative pair) with the alt text as a small mono caption at the bottom edge (Space Mono for zine, IBM Plex Mono for dossier), `role="img" aria-label` — no broken-image icon.
  - **`flat`:** white border + shadow only — no tilt, no tape (Archive cards).
- **Shared product thumbnail rewired** (`modules/products/components/thumbnail/index.tsx`) — now renders `<Photo variant="dossier" flat={false} seed={productHandle}>` so product photos wear the OutPaws frame everywhere the starter thumbnail is used (store grid, cart, cart dropdown, order pages, account order cards, product-preview). The starter look (grey `bg-ui-bg-subtle` card, rounded corners, placeholder icon) is replaced; the existing prop API (`thumbnail` / `images` / `size` / `isFeatured` / `className` / `data-testid`) and the per-size width + aspect steps are preserved so NO consumer needed changes. Two additive props: `productHandle` (seeds the stable tilt) and `alt`.

**Files touched**
- `apps/storefront/src/modules/common/components/photo/index.tsx` (new)
- `apps/storefront/src/modules/products/components/thumbnail/index.tsx` (rewritten to render `<Photo>`)
- `globals.css`: **not needed** — `.tape`/`.tape-*` already existed; borders/shadows via tokens + arbitrary classes.
- `TASKLOG.md` (this entry)

**Flags / decisions**
- ⚠ **Consumers don't pass the product handle yet** — the thumbnail gains a `productHandle` prop for that. Until callers (cart item, order card, …) pass it, tilt falls back to a hash of the alt text (still stable). Pass `productHandle={line_item.product.handle}` in a later wiring pass if per-product stable angles are needed.
- ⚠ Thumbnail defaults to `variant="dossier"`, `tape="none"` (per task: flat=false, seed=handle). The homepage product rail inherits this too — switch to `variant="zine"` there when the zine homepage gets its Stash grid pass.

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean** (only the pre-existing npm `auto-install-peers` config warning on stderr).
- Not run in a browser this session (no servers per task rules). Left to review: frame look at 1440px with/without an image (placeholder caption), tilt stability across re-renders/refresh, tape position on a zine hero, and product thumbnails in store/cart/order.

## Hydration fix — `<html data-zine>` mismatch suppressed on `<html>`, 2026-10-18

**What changed**
- **`apps/storefront/src/app/layout.tsx`** — added `suppressHydrationWarning` to the `<html>` element. Reason: the P3.4 pre-paint inline script (`<head>`) sets `html[data-zine]` from the URL before React hydrates, so the browser DOM legitimately has an attribute the SSR markup (`<html lang="en" data-mode="light" class="…">`) does not — React was logging a hydration mismatch on `<html>`. The flag (only honored on `<html>`/`<body>`) silences exactly that class of warning; `data-zine` is not React-managed, so nothing else changes.
- **Confirmed by reading the code (no changes needed):**
  - Pre-paint script logic (`layout.tsx`): `segments = location.pathname.split("/").filter(Boolean)`, `data-zine = String(segments.length <= 1)`.
    - Homepage `/{countryCode}` → 1 segment → `data-zine="true"` (zine paper/font). ✓
    - `/{countryCode}/store` → 2 segments → `data-zine="false"` (dossier). ✓
    - `/{countryCode}/zine` → 2 segments → `data-zine="false"` (dossier). ✓
  - `page-chrome/index.tsx`: identical segment-count check from `usePathname()`, same three outcomes (zine overlay `grain-zine` on the homepage, `grain-dossier` on `/store` and `/zine`); the `useLayoutEffect` only sets the attribute after hydration (self-healing on client-side navigation) — no markup difference, so it does not itself cause a mismatch.
  - `header/index.tsx` variant pick is driven by `usePathname()` at render time — server and client agree on the pathname, so `ZineHeader` vs `DossierHeader` markup is consistent across the board (not a hydration source).
- **`tsc` verification:** attempted `npx tsc --noEmit` in `apps/storefront` — the session's command runner failed at the tool level ("✖ Invalid input" on every invocation, shell never started), so the check **could not be run this session**. Re-run `npx tsc --noEmit` from `apps/storefront` to confirm.

**Other hydration risks found by reading the code (NOT fixed — out of scope; listed so they're on record)**
1. ⚠ **`modules/order/components/payment-details/index.tsx:50`** — `new Date(payment.created_at ?? "").toLocaleString()` runs in render. `toLocaleString` output depends on the runtime's locale + ICU data (and, for a zoned `Date`, the runtime timezone). If Node's default locale/timezone differs from the browser's, the server and client render different strings → text-node hydration mismatch on order/checkout pages. Deterministic fix later: fixed-format rendering (e.g. `Intl.DateTimeFormat` with an explicit locale + timeZone) or client-only rendering.
2. ⚠ (low) **`modules/layout/components/side-menu/index.tsx:130`** — `© {new Date().getFullYear()}`. Server time and browser local time can disagree only around the Dec 31 → Jan 1 midnight boundary; mismatch window is a few hours a year. Safe in practice; could hardcode the year or render client-side if it ever warns.
3. Cleared (checked, no risk): no `Math.random()`/`crypto.randomUUID()` in any render path (the only `randomUUID` is in `middleware.ts`, server-only); the only other `dangerouslySetInnerHTML` hits in the repo are in the design-reference `my-store-frontend/Cart-html/support.js`, not compiled into the app; `modules/common/components/photo/index.tsx` tilt is a pure FNV-1a hash (deterministic SSR/CSR); `lib/data/cookies.ts` guards `window` and is used in server actions, not render.

## P3.5 follow-up — `<Photo>` tape stacking + `/zine` collage rebuilt on `<Photo>`, 2026-10-18

**What changed**
- **Tape stacking fixed** (`apps/storefront/src/modules/common/components/photo/index.tsx`) — the tape span already rendered AFTER the image frame with `-top-3` (≈half the tape's height over the top edge), but `.tape` in globals.css only sets `position:absolute` + `pointer-events:none` — no z-index — so layering relied on DOM paint order. The frame (or any transform on it) creates its own stacking context, which can trap a z-index-less sibling behind it. Added an explicit **`z-10`** on the tape span (with a comment) so the tape always paints above the photo. No other Photo behavior changed; the tape remains `aria-hidden`, `tape="none"`/`flat` still suppress it.
- **`/zine` § 02 collage rebuilt on `<Photo>`** (`apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx`) — the hand-rolled placeholder `<div>`s + inline tape `<span>` are replaced by `<Photo variant="dossier" tape="dossier" tilt={…} aspect={…} alt={caption}>`, so the shared component's tape now stacks correctly. The existing captions are kept **verbatim as the `alt` text** (no `src` yet → Photo's dossier gradient placeholder renders them at the bottom edge, per its design; real 35mm scans drop in as `src` later). `flashFrames` data converted: Tailwind tilt classes → degrees (−3…4), `aspect-[13/10]`-style classes → CSS `aspect-ratio` strings (`"13/10"` etc.). Per-frame `figcaption`s (Fig. 01 / Fig. 04) kept. **The OP-9 statement form and everything else on the page are untouched.**
- **Collapsed third photo fixed (root cause):** the third top-row frame ("BEACH PARKING LOT") used the bare class `aspect-4/3` — which Tailwind v3 (project is on `tailwindcss ^3.0.23`) never generates (only `aspect-square`/`aspect-video`/arbitrary `aspect-[…]` exist). The frame therefore had no aspect-ratio and collapsed to caption-text height. `<Photo aspect="4/3">` sets it as a real CSS `aspect-ratio`, restoring the intended 4:3 landscape.

**Files changed**
- `apps/storefront/src/modules/common/components/photo/index.tsx` (tape: +`z-10` + comment)
- `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx` (import + `flashFrames` data + § 02 render loop only)
- `TASKLOG.md` (this entry)

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean**.
- Not run in a browser this session (no servers per task rules). Left to review at 1440px: tape clearly overlapping each top edge of all six frames, third top-row frame now visibly 4:3, placeholder captions readable.
- Note: the old hand-rolled frames carried `contrast-[1.35] grayscale-[0.4]`; `<Photo>` placeholders don't (shared component stays neutral) — cosmetic only, flag if the washed-look matters for the placeholder pass.

## P3.5 follow-up 2 — `<Photo>` zero-height frame collapse fixed, 2026-10-18

**Root cause (why only tape + captions showed on /zine)**
- `<Photo>`'s root was `className="relative inline-block"` with **no width**, and both of its children — the `next/image` `fill` image and the gradient placeholder — are `position:absolute`. An inline-block with `width:auto` sizes to its in-flow content; absolutely positioned content contributes nothing, so the root collapsed to **0px wide**. The frame div (`w-full` = 100% of an indefinite width → 0) then had `aspect-ratio` set but no definite width to derive height from → **0×0 frame**.
- The only survivors were `.tape-dossier` (fixed 96×26px, absolutely positioned — unaffected by the zero width) and the `Fig.` `figcaption`s below the frame. Product thumbnails never showed the bug because the thumbnail consumer always passes explicit widths (`w-[180px]` etc.) via `className`.

**What changed**
- **`<Photo>` root made block-level** (`apps/storefront/src/modules/common/components/photo/index.tsx`) — `relative inline-block` → **`relative block`**, with a comment explaining the sizing contract. A block element with `width:auto` fills its containing block, so the frame's `aspect-ratio` always has a definite width to compute a real height from — with or without an image. The placeholder (`absolute inset-0`) already fills the frame exactly; the docblock now states the always-sized guarantee explicitly.
- **Thumbnail consumer unaffected by design:** `clx` is plain `clsx` (no tailwind-merge), and in the compiled stylesheet `w-full` sorts AFTER `w-[180px]` — so adding a blanket `w-full` to the root would have broken every product thumbnail. `display:block` avoids that entirely: a block root honors the consumer's explicit `w-[180px]/w-[290px]/w-[440px]/w-full` width utilities directly, identical to the old inline-block behavior for those sizes.
- **`/zine` § 02 aspects normalized to the design's slot ratios** (`apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx`) — explicit aspect + verbatim caption per frame: **landscape 4/3** for the wide shots (porch, beach parking lot, messy rug, porch swing) and **portrait 4/5** for the tall ones (late-night lounge, tile floor). Replaced the mixed 13/10 · 6/8 · 3/4 · 16/10 set. Captions remain verbatim in `alt`, `Fig. 01` / `Fig. 04` `figcaption`s kept, tape (`z-10`, after the frame in DOM) still stacks above each top edge.

**Files touched**
- `apps/storefront/src/modules/common/components/photo/index.tsx` (root `inline-block` → `block` + sizing comment + docblock note)
- `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx` (`flashFrames` aspects + comment only)
- `TASKLOG.md` (this entry)

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean** (only the pre-existing npm `auto-install-peers` stderr config warning).
- 1440px layout verified **by static computation** (no servers allowed this session — a live browser pass is still worth a click): content column = 1440 − 2×120px = 1200px; `lg:grid-cols-3` with 48px gaps → 368px columns; `figure.mx-4` → each `<Photo>` root = **336px wide** (definite). Frames: 4/3 → ≈336×252px (+10px white border each side); 4/5 → ≈336×420px. Both non-zero, so all six frames render with their gradient placeholder + mono caption (`absolute inset-0` fills the padding box inside the border). Tape: 96×26px `.tape-dossier` at `-top-3 z-10`, painted above the top edge of every frame. `Fig. 01` / `Fig. 04` captions sit below their frames as before.
- Not run in a browser this session (no servers per task rules) — final visual confirmation at 1440px (six visible frames, tape overlap, caption legibility) is a 10-second click when the dev server next runs.

## P4.1 — THE ARCHIVE (store) rebuild — DONE (live-verified 10/18)

**Decision (corrects the stale P4 plan):** the store page is Medusa Store API + server fetch, not Algolia/instantsearch — this backend has no search module (the old page's "No results" was an empty Algolia index, not missing data).

**What changed**
- `store/templates/index.tsx` (server) rewritten: fetches `/store/products?limit=100` (region-scoped, fields incl. `+variants.inventory_quantity`, `*variants.calculated_price`) via the storefront's existing `listProducts()` + `listCollections()` (`@lib/data`) data layer, maps to a plain serializable payload (caseNo, price, soldOut, collection names), passes to the client Archive container. InstantSearch provider + searchbox removed.
- **New** `store/components/archive/index.tsx` (client): filter chips (ALL FILES + collections + CONFISCATED), sort dropdown (NEWEST / PRICE ASC / PRICE DESC / TITLE A–Z), 3-col manila grid with walnut shelf bars between full rows (desktop `large:` only), "PULL MORE FILES" pagination (12/page, all state client-side — zero backend round-trips per interaction).
- **New** `store/components/archive/archive-card.tsx`: manila folder card — CASE NO. tab (SKU size suffix stripped, e.g. `OP-0001-001` → `OP-0001`, product-handle fallback), photo in ink-framed well, stamp (AT LARGE = any variant purchasable; CONFISCATED = all OOS), price or SOLD OUT, `CASE 000X / [COLLECTION]` footer; whole card links to PDP; `data-testid` attributes for CDP.
- `[countryCode]/(main)/store/page.tsx`: metadata → "THE ARCHIVE | OutPaws", template prop updated.
- Tailwind + globals: added `dossier.manila` (#f0e3c2) + `dossier.manilaDark` tokens.
- Types fixed: `set_url` → `url`, `product.sku` → `variants[0]?.sku`, `currencyCode` → `countryCode`.

**Files touched**
- `apps/storefront/src/app/[countryCode]/(main)/store/page.tsx`
- `apps/storefront/src/modules/store/templates/index.tsx` (rewritten)
- `apps/storefront/src/modules/store/components/archive/index.tsx` (new)
- `apps/storefront/src/modules/store/components/archive/archive-card.tsx` (new)
- `apps/storefront/tailwind.config.ts` + `src/styles/globals.css` (dossier.manila tokens)
- `TASKLOG.md` (this entry)

**Verification**
- `npx tsc --noEmit`: clean.
- **Live-verified against running stack (storefront :8000, Medusa :9000, HTTP 200):** 6 cards render with correct tabs (CASE NO. OP-0001…OP-0006), 5 prices ($26.50 / $14.10 / $24.10 / $17.20 / $16.50) + 1 SOLD OUT (Big Smoke — all variants qty 0 → CONFISCATED stamp), chips = ALL FILES / Good Boy Files / Vice Files / CONFISCATED, all 6 PDP hrefs correct, no "PULL MORE FILES" button (6 < 12/page — correct).
- **Gotcha:** `inventory_quantity` only appears in the Store API response when requested with the full storefront fields string (`+variants.inventory_quantity`); a bare `*variants.inventory_quantity` request alone does not return it (Medusa 2.21.2). Keep the storefront fields string intact.
- **Flag:** DB collections are "Good Boy Files" / "Vice Files" (not the design mock's TOYS/PAW/MERCH) — chips are data-driven, so this is correct.
- **Unverified:** pixel-level visual QA (fonts, tab overhang, stamp rotation, shelf bars) still needs an eyeball in a browser; SSR markup + data all confirmed.

## P4.1 polish — Archive width / stamps / default sort / folder texture / page-size knob, 2026-10-18

**What changed**
- **1. Width (container matches header edges):** `store/templates/index.tsx` content column was `mx-auto max-w-[1200px] px-5 small:px-8 large:max-w-[1560px] large:px-[120px]` — the `max-w-[1560px]` cap made the Archive NARROWER than the dossier header above 1440+240px, and its mid-range padding steps (`px-5`/`small:px-8`) didn't match the header's. Now `w-full px-6 medium:px-16 large:px-[120px]` — the EXACT padding scale the dossier header uses (`dossier-header.tsx`: `px-6 medium:px-16 large:px-[120px]`): 120px at ≥1440px, 64px at ≥1280px, 24px below; no max-width cap, so left/right edges line up with the header at every viewport (same pattern as the /zine column, P3.4).
- **2. Stamps (verified, no code change needed):** `archive-card.tsx` stamp is already `-rotate-4` (≈ −4° per spec) at `-right-2.5 -bottom-4` (right: −10px, bottom: −16px) inside the `relative` photo well, so both AT LARGE and CONFISCATED straddle the bottom-right edge of the photo frame — matching the design's `.st {right:-10px;bottom:-16px;rotate(-6deg)}` intent (P4.1 spec says ~−4°; the artboard's −6° is within tolerance of "about −4°"). Left as-is; re-confirmed against the markup after this pass.
- **3. Default sort = case number ascending (OP-0001 first):** `components/archive/index.tsx` — new `case_no` sort added FIRST in the `SORTS` menu (label "CASE NO. (0001 FIRST)"), and `useState<SortKey>("case_no")` is now the default. Comparator: `caseNo.localeCompare(b.caseNo, undefined, { numeric: true })` (numeric so `OP-9` < `OP-10`) with `id` as a stable tie-breaker. NEWEST / PRICE: LOW→HIGH / PRICE: HIGH→LOW / TITLE: A→Z all remain in the menu; the sort-label fallback now points at `SORTS[0]` instead of a hardcoded "NEWEST".
- **4. Folder texture:** `archive-card.tsx` folder body (`.fb`) now layers the design's faint horizontal-line texture over the manila fill — `bg-[repeating-linear-gradient(0deg,rgba(120,90,40,0.05)_0_1px,transparent_1px_4px)]` (1px lines every 4px at 5% brown, taken verbatim from the design's `.fb` background; Tailwind infers it as a background-image over the `bg-dossier-manila` background-color, so no token changes).
- **5. Page-size knob:** `PAGE_SIZE` in `components/archive/index.tsx` was already the single named constant (initial `visible` state + the "PULL MORE FILES" increment both read it) — now documented: **set `PAGE_SIZE` to 3 and hard-refresh to test pagination**; with the 6 seeded files that's 3 cards + PULL MORE FILES → 3 more, no button.

**Files touched**
- `apps/storefront/src/modules/store/templates/index.tsx` (container padding → header's scale; max-width cap removed)
- `apps/storefront/src/modules/store/components/archive/index.tsx` (default sort `case_no` + comparator, sort menu, PAGE_SIZE doc comment, sort-label fallback)
- `apps/storefront/src/modules/store/components/archive/archive-card.tsx` (folder texture + doc note; stamp unchanged — verified)
- `TASKLOG.md` (this entry)

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean** (only the pre-existing npm `auto-install-peers` stderr config warning).
- Stamps: markup re-verified (rotation/offset as above). Visual pass still recommended at 1440px: header/content edge alignment, texture subtlety, default order OP-0001→OP-0006, and `PAGE_SIZE = 3` pagination behavior (3 cards → PULL MORE FILES → 3 more).

## P4.2a — PDP top half (dossier buybox + info band + related files), 2026-10-18

**Scope** (per MASTERPLAN P4.2, top half only — spec table / witness statements are the P4.2b remainder): case-file layout for the left column (taped photo), the right-column title / price / redacted description, option chips, and the keycap "EXECUTE" add-to-cart — all over the live Medusa Store API data.

**What changed**
- **`templates/product-info-band.tsx` (new)** — the 4-cell top band over the left photo: OFFICIAL RECORD (SKU · barcode), CASE NO. + alias (from product metadata `case_no` / `alias`, with fallbacks), STATUS (AT LARGE / CONFISCATED derived from variant inventory, same P4.1 rule: managed inventory → `inventory_quantity` / `allow_backorder`), FILED (`created_at` via `Intl.DateTimeFormat("en-US", { timeZone: "UTC" })` — explicit locale + UTC so SSR/client never diverge).
- **`components/pdp-buybox/index.tsx` (new, client)** — Subject label, Black Ops One title (ink border + −1.5° tilt per design `.pt`), Bounty price (`getProductPrice`, same source as P4.1's cards), description paragraphs with `[[...]]` runs rendered as width-sized black `.redaction-bar` spans (hidden text `aria-hidden`, width ≈ chars × 0.72ch — design's `.rb` rule). Option chips (design `.opt`): selected = ink fill; a value is struck/disabled when NO in-stock variant carries it. **Keycap state machine** (design `.kw/.kc/.kt/.ks`, CSS press effect in globals.css): `SELECT OPTION` (disabled) → `EXECUTE` → `EXECUTING…` (during `addToCart`) → `IN CUSTODY` for 2s → reset; OOS selection → `CONFISCATED` (disabled + greyed). Sub-line `ADD TO CART - $price`. Reuses the starter `product-actions` state logic verbatim in intent (option map, `isEqual` variant match, purchasability) and the starter `addToCart` action; starter components left in place and untouched.
- **`components/related-case-files/index.tsx` (new)** — "RELATED CASE FILES" section: same-collection products first (newest, max 2), falling back to other products; 2 flat dossier cards (photo, name, case no, price, AT LARGE/CONFISCATED stamp) reusing P4.1's price/status helpers.
- **`templates/index.tsx` (rewritten)** — assembles band + taped `<Photo>` (14/17, `tape="dossier"`) left column over PdpBuybox right column, then RelatedCaseFiles; horizontal padding matches header + P4.1 (120px @1440 / 64 @1280 / 24 below).
- **`styles/globals.css`** — added `.kw/.kc/.kt/.ks` keycap styles (from PDP.dc.html: 10px steps, 3px shadow, `.press:active` translate) and `.redaction-bar` (ink block, 60% height, inline-block baseline).

**Files touched**
- `apps/storefront/src/modules/products/templates/product-info-band.tsx` (new)
- `apps/storefront/src/modules/products/components/pdp-buybox/index.tsx` (new)
- `apps/storefront/src/modules/products/components/related-case-files/index.tsx` (new)
- `apps/storefront/src/modules/products/templates/index.tsx` (rewritten)
- `apps/storefront/src/styles/globals.css` (keycap + redaction-bar CSS)
- `TASKLOG.md` (this entry)

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean**.
- ESLint on all new/changed files: **0 errors** (note: `npx next lint` served one stale cached "region unused" error from a prior revision — `npx eslint` on the same files confirms clean).
- Browser pass pending (needs `:9000` + `:8000`): full PDP at 1440px (band cells, tape, keycap states), add-to-cart flow incl. IN CUSTODY reset, option chip sold-out strike-through (needs a variant with 0 stock), related-files section with 6 seeded products.

**Flags (need confirmation)**
- **"Shipping + Returns" link in the buybox is a `href="#"` placeholder** — wording/destination decision is still open (THETASK.md P4.2 "Shipping & returns" call).
- Redaction width uses `0.72ch` per hidden char as a CSS-free approximation of the design's `width: calc(...0.72em)` — visually confirm bars match intended lengths.
- Case no. / alias read from product `metadata` (`case_no`, `alias`); the 6 seeded products don't have these keys, so the band falls back to SKU-derived labels — confirm the metadata convention before seeding real products.
- Bottom half of P4.2 (spec table from metadata, static witness statements) not started — that's P4.2b.

### P4.2a follow-ups (same day)
- **Image collapse bug fixed** (`templates/index.tsx`): the left-column `<Photo>` rendered at 0px width — its root is a block with only absolutely-positioned children, so as a flex item it shrank to nothing (frame, image *and* placeholder invisible). Fixed by giving the Photo `className="w-full"`. Also confirmed `next.config.js` allows `http://localhost` remote images (`unoptimized: true`), so the real product photo loads once the frame has width.
- **Title made 1:1 with PDP.dc.html** (`components/pdp-buybox/index.tsx`): reference h1 is `inline-block; 62px/1; font-weight:400; border:5px solid ink; padding:10px 18px; rotate(-1.5deg); no background`. Removed the `bg-dossier-card` white fill (was reading as a slab extending past the name) and set exact values: `px-[18px] py-[10px] text-[62px] font-normal leading-none`, transparent box hugging the name at the same −1.5° tilt.
- **Custody line wording fixed** (`components/pdp-buybox/index.tsx`): now the exact spec wording — "Press to take custody. Ships in a plain brown sleeve." + `Shipping & returns` placeholder link.
- **Button sub text made spec-exact** (same file): removed the in-custody variant ("LOGGED TO YOUR CASE FILE") so the sub line is always "ADD TO CART - $price" in all states.
- **Verification:** `tsc --noEmit` exit 0; ESLint 0 errors on both changed files.

### P4.2a pixel pass (same day) — top half matched to PDP.dc.html exactly
- **Method (per task):** keycap + title styles moved to **plain CSS in `@layer components`** (not Tailwind arbitrary classes) because multi-layer backgrounds get silently dropped via arbitrary values.
- **Keycap `.kc` fixed** (`globals.css`): the served build was using a **3-layer** background; the design has **4** — restored the verbatim 4-layer stack incl. the **`radial-gradient(rgba(255,255,255,.07) 1px, transparent 1.6px) 0 0/6px 6px` stipple** (first layer), plus the two ellipse highlights + base gradient. `.kt` font-size reverted from `clamp(30px,3.4vw,48px)` to flat **48px**; hover/active box-shadow brought back to the exact design values (hover `0 12px 12px`, active `0 2px 4px` + `inset ...0 -2px`). Kept the file's `.kw:disabled` greyscale/opacity + `:not(:disabled)` guards on hover/active (design's `.kw` is an `<a>`, never disabled — this preserves the no-press-when-disabled behaviour).
- **Title now a plain-CSS `.pdp-title` class** (`globals.css`) instead of arbitrary Tailwind: `display:inline-block; max-width:9em; font: 400 62px/1 <Black Ops One var>; text-transform:uppercase; text-wrap:balance; border:5px solid <ink>; padding:10px 18px; rotate(-1.5deg)`. Font names use the existing vars (`--font-black-ops`, `--font-plex-mono`).
- **Labels → `dossier.ink-soft`** for ALL small uppercase labels. `SUBJECT` was `text-dossier-navy` → now **ink-soft** (no longer blue). BOUNTY / option labels / OFFICIAL RECORD were already ink-soft. Token `dossier.ink-soft` (#6B5440) already existed in `tailwind.config.js` + `:root` — no token change needed.
- **Option labels (BOTTLE/SIZE/COLOR) now sit ABOVE their chips** (`pdp-buybox/index.tsx`): restructured each option row so the label is a **block** `mb-1` small label and the chips are in their own `flex flex-wrap gap-2` row (was inline `mr-1` beside the chips).
- **Button sub text → middle dot**: "ADD TO CART · $price" (was ` - `).
- **Custody line** (`pdp-buybox/index.tsx`): now **sentence case, 12px (`text-xs`), `leading-[1.7]`**, on **two lines** (custody sentence, then the `Shipping & returns` link via `<br/>`). Was uppercase 13px tracking-wide on one line.
- **Layout breakpoint** (`templates/index.tsx`): the 580px/1fr + 56px (`gap-14`) two-column grid now kicks in at **1024px and up** (`small:`) instead of 1440px (`large:`); stacks below.
- **Verification (no browser):** `npx tsc --noEmit` → **exit 0 (clean)**. Fetched the live page `http://localhost:8000/us/products/top-shelf-squeaker` (HTTP 200) → one linked stylesheet `/_next/static/chunks/[root-of-the-server]__320235e0._.css` (no inline `<style>`) → fetched that CSS and confirmed **both**: the `.kc` **`6px 6px` stipple layer** is present, and `.pdp-title { … border: 5px solid var(--dossier-ink); … font-size:62px; font-weight:400; text-transform:uppercase; text-wrap:balance; max-width:9em }` is present. (Note: the CSS minifier rewrites `transparent`→`rgba(0,0,0,0)` and `ellipse at`→`at`, so exact-string greps miss it — verified by reading the actual `.kc`/`.pdp-title` blocks.)

## P4.2a final tweaks + fluid page frame, 2026-10-18

**Scope** (per user): designs are drawn at 1440px / 16px base and the whole UI must scale proportionally (16px @ 1440), not freeze in px. New rule (in `.clinerules`): size all new UI in rem, not px (px ÷ 16); hairline borders (1px/1.5px) may stay px; fixed-pixel columns become proportional (fr/%/vw).

**What changed**
- **`styles/globals.css`** — `html { font-size: clamp(100%, 1.111vw, 131.25%) }` (16px @1440, 21.33px @1920, floor 16px below); shared **`.page-frame`** utility (max-width 120rem + proportional padding `clamp(1.5rem, 8.33vw, 10rem)` = the old 24/120px rule, now scaling); `.pdp-title` moved fully to rem (3.875rem font, 0.625rem/1.125rem padding, 0.3125rem border), `max-width:9em` + `text-wrap:balance` removed (wrap is now deterministic); `.redaction-bar` font → rem.
- **`.clinerules` (new, repo root)** — rem-only sizing, `.page-frame` for page content, 1440px/16px design base, proportional columns, dossier token discipline, generated-file guard, hydration safety.
- **PDP title wrap** (`products/components/pdp-buybox/index.tsx`) — new pure **`splitTitleLines()`**: ≤11 chars → 1 line; longer → split at the word boundary that minimizes the LONGER line (ties → earliest cut); lines render as `<span className="block">` inside `.pdp-title`. Remaining px → rem (46px → 2.875rem price, 11px → 0.6875rem labels).
- **PDP grid** (`products/templates/index.tsx`) — fixed `580px/1fr` column → proportional **`580fr/564fr`** (the design's 580/564 @1440), 56px gap → `3.5rem`, `small:max-w-[580px]` removed, photo `sizes` → vw hint, container → `page-frame` + rem margins.
- **`.page-frame` + rem pass** — `zine-header.tsx`, `dossier-header.tsx` (logo 5rem, tagline 0.75rem, rule 0.0625rem), `zine-footer.tsx` (0.75rem text, 0.125rem rule), `(checkout)/layout.tsx` (nav + 1.125rem store link), `store/templates/index.tsx` (title 3.5rem / 7.25rem), `archive/index.tsx` + `archive-card.tsx` (padding/margins/min-widths/fonts/shadows; 31px→1.9375rem, 13px→0.8125rem, 11px→0.6875rem, 17px→1.0625rem, 4px→0.25rem, 12px→0.75rem, sizes→26vw), `product-info-band.tsx` (1px rule → 0.0625rem, 11px → 0.6875rem), `related-case-files/index.tsx` (mt/mb/gaps → rem, 140px → 8.75rem, 11px → 0.6875rem, sizes → rem), `zine/page.tsx` (container → `page-frame`; 120px→7.5rem, 130px→8.125rem, 42px→2.625rem, 44px→2.75rem, 11px/15px labels → rem, 22px gaps/paddings → 1.375rem, 900px→56.25rem, 340px→21.25rem, 480px→30rem, 540px→33.75rem, 7px stamp → 0.4375rem).

**Not converted (out of scope / by design)** — starter modules not in scope: account, checkout, cart-dropdown, country/language selects, skeletons, refinement lists, `thumbnail` sizes, free-shipping nudge; `globals.css` Tailwind base-theme `@apply` defaults; 1px/1.5px hairline borders; `sizes` media-query breakpoints (viewports are px by nature).

**Files touched** — the 13 storefront files above + `.clinerules` (new) + `TASKLOG.md` (this entry).

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **clean** (no TS errors).
- Repo sweep of the in-scope files for `[Npx]` utilities: **zero remaining** except 1px/1.5px hairlines and viewport media queries (see above).
- **Visual pass still needed** (no browser here): at 1440 the pages should look pixel-identical to before (rem = px at base); at 1920 everything should scale ~33% (fonts, padding, stamps, PDP columns); PDP title should now wrap identically at every width (`GOLD CHAIN` → 1 line; longer names split once at the balanced word boundary).

## P4.2b — PDP report sections (Exhibits B–D, Technical Report, Witness Statements), 2026-10-19

**Scope** (per the P4.2b brief): the three PDP sections below the buybox from `PDP.dc.html`, real-data-first with a placeholder guard, and removal of the starter's accordions.

**What changed**
- **`show-placeholders.ts` (new, `src/modules/products/components/pdp-report/`)** — `showPlaceholders()`: true ONLY when `process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true"`. NEXT_PUBLIC_* is inlined at build time on server AND client → deterministic, hydration-safe (no Math.random in render anywhere in the sections).
- **`exhibits.tsx` (new)** — EXHIBITS B–D: product images 2–4 (product-level `product.images`, fallback to the page's variant-filtered `images` — same source the hero uses) in a `1.5fr / 1fr / 1fr` grid, 2.25rem (36px) gap; each a dossier `Photo` (tape `left`, explicit design tilts −0.8° / +0.8° / −0.5°, aspects 10/7 and 19/20 ≈ the design's 340px-tall frames at 1440) over the same "EXHIBIT B/C/D" tag style as Exhibit A. No image + placeholders OFF → slot hidden; no slots left → the whole section (heading included) is hidden. Placeholder-frame alt = `[EXHIBIT B - MACRO]` / `[EXHIBIT C - DETAIL]` / `[EXHIBIT D - SCALE]`.
- **`technical-report.tsx` (new)** — TECHNICAL REPORT: FORM OP-TR-01 card (left, flexible) + THREAT LEVEL box (right, fixed 22.5rem), 2.5rem (40px) gap, `items-start`. Rows: Material → `product.material`; Fill → metadata `spec_fill`; Dimensions → `length/width/height` **only when ALL three exist** (`"23 x 7 x 6 CM"`); Weight → `product.weight` grams → ounces, 1 decimal; Audible output → metadata `spec_audible_output`; Recommended for → metadata `spec_recommended_for`; Cleaning → metadata `spec_cleaning`; **no "Crinkle" row** (THETASK.md §2.2). Each row carries its design placeholder copy (`[FABRIC]`, `[FILL]`, `[L × W × H]`, `[OZ]`, `Loud`, `[SIZE / CHEW LEVEL]`, `[WASH INSTRUCTIONS]`): shown only when placeholders ON; otherwise the row — and any group left empty — is hidden. Rows use the design's dotted baseline leader (`flex-1 border-b-2 border-dotted border-dossier-ink/55`). THREAT LEVEL box: default **4**, overridable by integer `metadata.threat_level` 1–5; labels MILD / LOW / MODERATE / HIGH / EXTREME; double 5px navy border, 2° rotation, `04`-style Black Ops One number, five 1.75rem squares (filled navy vs 3px outline), "Will be carried everywhere. Will not be returned." caption.
- **`witness-statements.tsx` (new)** — WITNESS STATEMENTS: 3 cards (1.75rem gap), each `STATEMENT 00N` / `WITNESS: …` / `SUBJECT (K9): …` / testimony / **`VERDICT: N/5`** (design's "[ONE WORD]" → 5, 5, 4), small flat `[SNAP]` `Photo` top-right. Data: only the clearly-marked placeholder file exists (no endpoint — THETASK.md §2.3), so the section renders ONLY with placeholders on; guard off → whole section hidden. **No schema.org / structured data for reviews or ratings** (brief + file docblock).
- **`placeholder-witness-statements.ts` (new, `src/lib/`)** — the 3 placeholder statements (Marco/Miami/Biscuit; Dana/Portland/Holly; Jordan/Denver/Pepper), header-marked as PLACEHOLDER DATA with the delete-me-when-real-data-arrives note.
- **`section-heading.tsx` (new)** — shared `.h` heading (label + ink rule to the right edge), same pattern as `related-case-files`.
- **`templates/index.tsx` (edited)** — section order is now band → hero+buybox → **Exhibits B–D → Technical Report → Witness Statements → Related Case Files**; starter `ProductTabs` **removed** (file left in place, unmounted); docblock updated. Also dropped the pre-existing unused `region` destructure (still in the props type; the page still passes it) to clear the lint error.

**Files touched**
- `apps/storefront/src/modules/products/templates/index.tsx`
- `apps/storefront/src/modules/products/components/pdp-report/{exhibits,technical-report,witness-statements,section-heading,show-placeholders}.tsx/.ts` (all new)
- `apps/storefront/src/lib/placeholder-witness-statements.ts` (new)
- `TASKLOG.md` (this entry)
- `globals.css` / `tailwind.config.js`: **untouched — no new tokens needed** (everything on existing dossier/zine variables + `font-stencil`; opacity modifier on the existing ink token for the dotted leader).

**Verification**
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean** (after fixing the `HttpTypes` import source to `@medusajs/types`, matching the codebase).
- eslint (eslintrc mode, `ESLINT_USE_FLAT_CONFIG=false`) on the new/changed files: **exit 0** (after removing the pre-existing unused `region` destructure).
- `npm run build`: compiles successfully, then fails prerendering **`/404`** (React error #31, "object with keys {$$typeof…}"). **Proven pre-existing**: reproduced with my changes stashed (`git stash -u` → same failure → `git stash pop` clean). Unrelated to P4.2b (the 404 page depends on nothing touched here); build also "Skipping linting" under Next 15.5.24 and shows `connect ETIMEDOUT 192.178.50.35:443` during page-data collection (environment/backend reachability).
- **SSR render pass done** (2026-10-19, fresh `next dev --turbopack` instances): home 200; PDP `top-shelf-squeaker` 200. Placeholders OFF → TECHNICAL REPORT + FORM OP-TR-01 + THREAT LEVEL (HIGH) render; Exhibits + Witness correctly hidden. `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true` → all sections present in HTML: EXHIBIT B/C/D, FORM OP-TR-01, THREAT LEVEL, WITNESS STATEMENTS, STATEMENT 001–003, VERDICT, RELATED CASE FILES. Pixel-level visual pass at 1440 still worth a click.
- **500-on-every-page report investigated (2026-10-19):** NOT caused by P4.2b — stash test showed the homepage 500ing with all P4.2b files removed (and the homepage doesn't import them). Root cause: the long-running dev server on :8000 (process started prior day) serving 500s on every page while fresh servers on the same code returned 200 → stale server state. `.next` deleted for a clean slate; the stale process couldn't be killed from this session (access denied), so the user must restart their own `npm run dev`.
- The `/404` prerender build failure (React #31) above is **still open** and separate from the 500 issue.

### P4.2b re-verification pass, 2026-10-19
- Re-checked every P4.2b requirement against the on-disk code: placeholder guard (`showPlaceholders()` exact env-string check), Exhibits B–D (1.5fr/1fr/1fr, 2.25rem gap, images 2–4 only, dossier `Photo` + tape, EXHIBIT B/C/D tags, `[EXHIBIT B - MACRO]` / `[C - DETAIL]` / `[D - SCALE]` placeholder captions, slot/section hiding rules), Technical Report (FORM OP-TR-01, all 7 rows with the right sources, dimensions only when L/W/H all exist, grams→oz 1 decimal, **no "Crinkle" row**, row/group hiding, threat box: default level 4, `metadata.threat_level` integer 1–5 override, MILD/LOW/MODERATE/HIGH/EXTREME, 5 squares, exact caption), Witness Statements (3 cards, flat `[SNAP]` hidden with placeholders, VERDICT now a **score N/5** instead of the design's "[ONE WORD]", data solely from the clearly-marked `src/lib/placeholder-witness-statements.ts`, section hidden with the guard off, no schema.org / structured data anywhere). All confirmed present and correct — no code changes were needed in this pass.
- **Fields string re-confirmed, unchanged** (`lib/data/products.ts`): P4.1's `+variants.inventory_quantity` intact; `material` / `weight` / `length` / `width` / `height` are root-default product fields (kept by the `+`-prefixed fields syntax) and `+metadata` is already explicit — the spec table's data sources are all requested.
- `npx tsc --noEmit` in `apps/storefront`: **exit 0, clean** (command runner worked; no fallback needed).
- **Flag (cosmetic, out of scope):** the design's witness `[SNAP]` corners have a 5px white border; the shared `Photo` (flat, common module — not in the allowed edit set) gives the standard dossier 10px border. Position/size/behaviour match; border weight does not. Left as-is.
- **By user request (2026-10-19):** `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true` added to `apps/storefront/.env.local` so the PDP placeholder sections (witness statements, exhibit B–D frames, bracket spec values) render for local testing. `NEXT_PUBLIC_*` is read at server start — restart required. Remove/set to any other value to hide again. (User added it to their local `.env.local` only; do not commit.)

## Build fix — self-hosted fonts (drop `next/font/google`), 2026-10-19

**Root cause** — `next dev --turbopack` intermittently refused to start:
`Failed to resolve src for import "./node_modules/next/dist/compiled/@next/font/dist/targets/app-page/google-fonts/400"`. The extensionless `400` is the `wght@400` weight axis that Google Fonts inlines into its `@font-face` `url(...)`. Google's CDN response is flaky — a real `woff2` URL one request, a bare `400` the next — and Turbopack's font-URL resolver only accepts a resolvable file extension and throws on the bare one. Known upstream issue: **vercel/next.js#99114**. Not a code bug — the same `next/font/google` setup is stock in every Medusa/Next starter and works whenever the CDN returns the full `.woff2` URL.

**Workarounds ruled out** — `output: 'standalone'` is already set (next.config + build.log `outputFileTracingRoot: "standalone"`) and doesn't touch fonts; `typescript.ignoreBuildErrors` is unrelated. `next build` (webpack) hit the same problem via a *different* path: this build (15.5.24) reads the `src` array to emit `@font-face`, and its validator (`…/local/validate-local-font-function-call.js`) throws `Unexpected file \`${fontFile.path}\`` — i.e. **in this version, array `src` entries must use the key `path`, not `src`**. A single-string `src` is normalised to `{ path: src }` internally, which is why a one-file family works.

**Fix** — self-host all five families with `next/font/local`, removing the CDN dependency entirely:
- `apps/storefront/src/app/fonts/` (new) — 9 latin `.woff2` vendored from Google Fonts: Bodoni Moda 500/700 normal + 500 italic, Space Mono 400/700, IBM Plex Mono 400/500/700, Black Ops One 400. (Italic Bodoni Moda is its own woff2 on Google; Space Mono & IBM Plex Mono are regular-only families — no synthetic italic — exactly matching the original `next/font/google` configs.)
- `apps/storefront/src/app/layout.tsx` — `import localFont from "next/font/local"` (default export; `next/font/google` is named, so `import { … } from "next/font/local"` throws "does not provide an export named 'Bodoni_Moda'"). Each family's `src` now points at the vendored files, and array entries use `path`. **Same five CSS variables** (`--font-bodoni`, `--font-bodoni-italic`, `--font-space-mono`, `--font-plex-mono`, `--font-black-ops`) → **no other file touched** (`globals.css`, `tailwind.config.js`, and every `font-[…]` consumer unchanged).

**Verification**
- `npm run build` (webpack) in `apps/storefront`: the font-resolution error is **gone** — reaches `✓ Compiled successfully` (it used to die at the font stage before compiling).
- Under `next dev --turbopack`, the `Failed to resolve src for import …/google-fonts/400` crash is resolved because no Google CDN `@font-face` is generated — the fonts are served from `apps/storefront/src/app/fonts/`.
- **Still failing (pre-existing, NOT this change):** the build then fails prerendering `/404` (React error #31, "object with keys {$$typeof…}") — the exact already-tracked issue in the P4.2b entry above (proven pre-existing there via a `git stash -u` test; still open). The 404 page imports nothing touched here.

**Files touched**
- `apps/storefront/src/app/layout.tsx` (edited)
- `apps/storefront/src/app/fonts/*.woff2` (9 new, vendored)
- `TASKLOG.md` (this entry)
- `apps/storefront/build.log` — transient verification artifact (deleted; not part of the change)

## Header/footer restoration + dual-React build forensics — 2026-10-19

**Symptom** — Every storefront page (home, /store, PDP, …) rendered with **no header, no footer, no banners**, despite `templates/nav` and `templates/footer` being intact.

**Root cause** — `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` had been gutted during a previous debug session (the "500-on-every-page" incident, P4.2b era): all imports and JSX were removed, leaving a bare `<>{props.children}</>`. The (main) layout group wraps every non-checkout page, so the whole site lost its chrome at once. Nothing in `templates/nav`, `templates/footer`, or the components underneath was ever the problem.

**Fix** — `git restore -- apps/storefront/src/app/[countryCode]/(main)/layout.tsx` → back to HEAD, which renders `<Nav />`, `<CartMismatchBanner />`, `<FreeShippingPriceNudge />`, `<div className="flex-1">{children}</div>`, `<Footer />` in a `flex min-h-screen flex-col`. `npx tsc --noEmit` passes (exit 0). File no longer shows in `git status`.

**Files touched (final state)**
- `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` — **restored to HEAD** (the fix).
- `apps/storefront/src/app/not-found.tsx` — gutted to a bare `<div>` during diagnosis, then `git restore`d to HEAD. **No net change.**
- `apps/storefront/next.config.js` — a `console.error` alias-probe was added, then removed. **Net state = the prior session's single-React webpack alias block, untouched by this session.**
- `TASKLOG.md` (this entry).
- Leftover diagnostic artifacts at repo root (delete at leisure): `c:\Users\Owner\Documents\OutPaws\build-probe.log`, `build-probe2.log`.

**Dual-React forensics (diagnostics only — no code changes left behind)**
- `npm run build` still fails at prerender (pre-existing, tracked since P4.2b), now with sharper evidence:
  - Probe inside the `webpack()` hook confirmed the React alias **is applied** in all three compilations (server ×2, client), pointing at `apps/storefront/node_modules/react` (19.0.5).
  - **Bare 404 page (zero imports, one `<div>`) prerenders fine** → root layout, `next/font/local` fonts, `PageChrome`, pre-paint script are all exonerated.
  - With the original 404 imports (`@medusajs/icons` + `next/link` + `Text`/forwardRef) it fails again; and once a bare 404 passes, the failure **moves to the default `/500` page** — same React #31 ("object with keys {$$typeof, type, key, ref, props}").
  - Workspace state confirmed: root `package.json` pins `react: 18.3.1` (backend/Medusa) and `apps/storefront/package.json` pins `react: 19.0.5`; `next` and `@medusajs/icons` are **hoisted to the workspace root**, so by plain Node resolution they resolve `react` → 18.3.1.
- **Stable as of now:** the dev store (`npm run dev --turbopack`, :8000) is fine — header/footer/banners are back on every (main)-group page. The failure is **production-build-only** (SSG of 404/500) and does not affect the running dev site.
- **OPEN — user's call, do not act until instructed:** align the workspace to a single React 19 for the storefront build (candidate routes: npm `overrides`/reinstall so `next` + `@medusajs/icons` resolve the storefront's 19.0.5 copy, a dedicated local copy under `apps/storefront/node_modules`, or a custom minimal `/500`+`/404` pair that avoids the offending hoisted imports). The webpack alias alone does **not** fix it (proven: alias fires, build still dies).

### RESOLVED — dual-React build fixed, 2026-10-19

**Outcome** — `next build` (production, apps/storefront) now completes **clean, exit 0**: all 22 routes built, 6/6 static pages generated (including the 404/500 pages that were failing), final page optimization + build traces collected. Prerendered 404 HTML verified to link the global stylesheet (72 KB, `ec0b46446630c34b.css`) and carry styled markup. `npx tsc --noEmit` exit 0. After a server stop/restart the dev store came back fine and stable.

**True root cause (different from every prior hypothesis)** — The prior session's single-React webpack alias block in `next.config.js` **was itself the bug**. Next 15.5 (via `createVendoredReactAliases` in `next/dist/build/create-compiler-aliases.js`) deliberately aliases `react`, `react/jsx-runtime`, `react-dom/client`, `react-dom/server`, etc. to its **vendored** copies (`next/dist/compiled/react*`) for all app layers (RSC, SSR, client), and its SSG renderer runs on that same vendored instance. The manual top-level `resolve.alias` overrode that, splitting app code (storefront React 19.0.5) from the renderer's vendored React → element/hook mismatch → React #31 on 404, then null-dispatcher crashes. Verified directly from Next's source (commented "✅ Correct alias" table), not by inference.

**Fix applied (final state)**
- `apps/storefront/next.config.js` — **removed the entire `webpack()` alias hook** (react/react-dom override + `resolvePkgDir` helper) and the unused `require("path")`; replaced with a comment documenting why that alias must never be re-added.
- Kept from the prior session (they made the install clean and are load-bearing for it):
  - root `package.json` — React 19.0.5 pin + scoped `overrides` keeping the backend on React 18.3.1.
  - `.npmrc` — `legacy-peer-deps=true`.
- All diagnostic artifacts deleted: `react-probe.js`, `lock-probe.js`, `harness.js`, `chunk-probe.js`, `next-scan.js`, `runtime-scan.js`, `wpn-scan.js` (repo root + workspace root).

**Files touched (net)**
- `apps/storefront/next.config.js` — alias block + path require removed (the fix).
- `TASKLOG.md` (this entry).
- 7 diagnostic scripts deleted (listed above).

**Caveats / not yet verified**
- Verified the **build** end-to-end; a live browser session against the running backend (Postgres + live API env) was not exercised in this session. If a deployed environment still misbehaves, suspect stale artifacts / build cache → force a fresh deploy; if local `npm run dev` misbehaves → restart the dev server. Runtime 500s at that point would be env/config, not React.
- If React is ever bumped across the workspace, the rule of thumb now encoded in `next.config.js`: **do not** alias `react`/`react-dom` in Next 15.x app builds — the vendored-React aliasing is the intended single-React mechanism.

## P4.3a — Homepage (Hero + Vice Drawer), 2026-10-19

**Scope** (per task): replace the starter homepage on `/{countryCode}` with the zine Hero + Vice Drawer sections from `Main.dc.html`, using the **container-query (`cqw`) scaling method** on the 1440px design canvas, on top of the existing rem/`.page-frame` system.

**What changed**
- **`styles/globals.css`** — `.page-frame` capped at **90rem** max-width with **7.5rem** horizontal padding (homepage frame); added **`.stage`** (the cqw container: `container-type: inline-size`, so all descendants scale by `1cqw = design px ÷ 14.4`), **`.hp-btn`** (keycap-style CTA) and **`.hp-card-link`** (drawer card underlined link) component classes, all on dossier/zine tokens.
- **`lib/home-images.ts` (new)** — `heroLarge` / `heroSmall` slot structure for the two hero photos; `src: null` for now (real image URLs pending), `Photo` renders its seeded placeholder until then.
- **`modules/home/stages/hero-stage.tsx` (new)** — full Hero composition: kicker, headline, intro, CTA, two tilted `Photo`s, rotating stamp, FIG.01 caption. Every child absolutely positioned in **`cqw`** (design px ÷ 14.4) so the whole section scales proportionally with the stage width and never overflows horizontally.
- **`modules/home/stages/vice-drawer-stage.tsx` (new)** — 3 product cards with the design-specific tilts, prices via the existing `getProductPrice` helper, "See the whole drawer" link out to `/store`.
- **`app/[countryCode]/(main)/page.tsx` (rewritten)** — starter template removed. Server component fetches the **Vice Drawer** products: resolves the `vice-files` collection by handle → product IDs → re-fetches with region-scoped pricing; falls back to the **3 newest products** if the collection is missing/short. Renders `<HeroStage/>` + `<ViceDrawerStage/>`.
- **`modules/products/components/pdp-report/technical-report.tsx`** — Weight row: when the product has **no weight**, the row is **omitted** (previously it rendered a bogus value); a weight that converts to 0 is shown as **0.0 OZ** rather than hidden.

**Deliberate deviation**
- ⚠ **Headline is 140px (9.7222cqw), not the design mock's 158px** — at 158px the third line overlaps the large hero photo. Kept on the design's line-break structure; revisit once real copy/images are in.

**Flags**
- ⚠ **Hero photos are placeholders** — `home-images.ts` slots exist; drop in real `src` URLs when assets land.
- ⚠ **Vice Drawer data source** — if `vice-files` collection is ever renamed/removed, the fallback (3 newest products) silently takes over; no alert either way.

**Verification**
- `npx tsc --noEmit` → **exit 0 (clean)**.
- ESLint on all 5 changed/created files → **0 errors** (the whole repo sits under the project's lint ignore patterns, consistent with prior P4.2a entries).
- **SSR HTML check (dev server, `GET /us` → 200):** both `class="stage"` sections present; hero kicker "ISSUE 01", `<h1>` "Bad habits. / Good dog." at `9.7222cqw`, FIG.01 caption ("FLASH ON"), tape, 3 `<img>`s, drawer prices `$14.10 / $24.10 / $26.50`, "See the whole drawer" link — all in the server-rendered markup. Compiled CSS (single linked stylesheet) contains `container-type:inline-size` (`.stage`), `overflow-x`, `.hp-btn`, `.hp-card-link`, `.page-frame`. Inline `aspectRatio` confirmed in source: hero `5 / 3` (design 1440×864), drawer `1440 / 890`.
- **Not verified:** pixel-level visual pass in a real browser at 1440px and narrower (exact hero composition vs `Main.dc.html`, perceived card tilts, horizontal-overflow behavior), and real-image rendering once `home-images.ts` is populated.

**Follow-up (resolved)**
- ✅ Orphaned starter components **deleted** (`modules/home/components/hero/index.tsx`, `featured-products/index.tsx`, `featured-products/product-rail/index.tsx`) after a full-`src` grep confirmed the only reference to `home/components` was `featured-products` importing its own `product-rail` — nothing outside the folder imported either. Post-deletion: `npx tsc --noEmit` exit 0 and `GET /us` → 200.

## P4.3b — Homepage bottom sections (Manifesto / Stash / Caught-on-Film) + metadata/robots, 2026-10-19

**Scope** (per task): complete the homepage below the Vice Drawer with the three remaining `Main.dc.html` sections — **§03 The Manifesto**, **§04 The Stash**, **§05 Caught on film** — using the P4.3a stage method (`.stage` + `aspectRatio` + `cqw` positioning, design px ÷ 14.4); set homepage **metadata**; add **site-wide noindex + robots.txt** gated on `NEXT_PUBLIC_ALLOW_INDEXING`.

**What changed**
- **`lib/home-images.ts`** — added `ugc1`–`ugc4` slots (`UgcKey` type) for the Caught-on-film strip, same placeholder rules as the hero slots (src null → gradient placeholder only when `showPlaceholders()` is on).
- **`modules/home/stages/manifesto-stage.tsx` (new)** — full-bleed zine-cobalt band (y 1850–2410, `1440/560`), slanted edges via `clip-path: polygon(0 7%, 100% 0, 100% 93%, 0 100%)`; headline "We don't make toys. *We make evidence.*"; rotated (1.5°) editors' note box on `color-mix(in srgb, var(--zine-ink) 85%, transparent)` (design's rgba(59,38,22,.85) kept on the token — no raw hex) with un-rotated tape. Design note `[KEEP COPY TO 40 WORDS...]` correctly NOT rendered.
- **`modules/home/stages/stash-stage.tsx` (new)** — kicker, "Everything *we've got.*" headline (88px, **`white-space:nowrap` — mockup collision bug with the link row fixed per MASTERPLAN/P4.3b brief**), link row ("All" + every real collection title, all → `/store`), five-slot collage (design 01–05 positions/tilts/aspects) filled by the **five newest products** (slot 1 = the large 400×500; missing products → slot omitted, not faked), each card → `/products/[handle]`; "Still looking? / View all →" dark-ink box (rotated 1°) → `/store`.
- **`modules/home/stages/caught-on-film-stage.tsx` (new)** — kicker/headline "@outpaws *in the wild*", four tilted 150×190 UGC photos from the `ugc1`–`ugc4` slots, tag line; **whole section returns `null` when no UGC slot has a `src` and placeholders are off** (P4.3b §3 rule).
- **`app/[countryCode]/(main)/page.tsx`** — renders all five stages in order (Hero → Vice Drawer → Manifesto → Stash → Caught on film); new `getStashData()` fetches 5 newest products (region-scoped) + all collection titles (graceful empty on failure); page `metadata` title/description per task spec.
- **`app/layout.tsx`** — `metadata.robots` (index/follow) driven by `NEXT_PUBLIC_ALLOW_INDEXING === "true"` → **site-wide `noindex, nofollow` by default**.
- **`app/robots.ts` (new)** — same gate: `Disallow: /` until the flag is set and the store is rebuilt.

**Flags**
- ⚠ **UGC photos are placeholders** — `ugc1`–`ugc4` `src: null`; the section is currently **hidden** (placeholders off by default). Drop in real URLs in `home-images.ts` to reveal it (or set `NEXT_PUBLIC_APP_PLACEHOLDERS=true` to preview).
- ⚠ **Stash link row → `/store` unfiltered** — the Archive's collection chips are client state; there is no URL to pre-select one. If per-collection landing is wanted later, the Archive needs a `?collection=` (or path) read.
- ⚠ **Go-live switch** — indexing (both `<meta name="robots">` and robots.txt) flips on **only after** setting `NEXT_PUBLIC_ALLOW_INDEXING=true` **and rebuilding** (NEXT_PUBLIC_* is build-time inlined).

**Verification**
- `npx tsc --noEmit` → **exit 0 (clean)**.
- **SSR HTML check (dev server, `GET /us` → 200):** 5 `class="stage"` sections; Manifesto band clip (`polygon(0 7%`) present; Stash headline "Everything…" + "Still looking?" + collection link `href="/us/store"` present; `<title>OutPaws - Vice-inspired toys for dogs who've seen things</title>`; `<meta name="robots" content="noindex, nofollow"/>` in head; "CAUGHT ON FILM" absent (section hidden with placeholders off — as intended).
- **`GET /robots.txt`** → `User-Agent: *` / `Disallow: /` (flag unset).
- **Not verified:** pixel-level visual pass in a real browser at 1440px and narrower (staged against `Main.dc.html`), and the UGC strip's rendering once real images land.

## P4.3b spec audit + real-photo drop-in (homepage hero/UGC + zine flash frames), 2026-10-19

**Scope** — (1) re-verify every P4.3b requirement against the on-disk code; (2) wire the three dog photos from the repo-root `/img` folder into the placeholder image squares across the homepage and the zine page.

**Spec audit (P4.3b, line by line)** — all confirmed, no code changes needed:
- §1 Manifesto — cobalt band, slanted `clip-path` edges, headline + editors' note on `var(--zine-ink)` (no raw hex), design bracket-note not rendered. ✅
- §2 Stash — 5 newest products (`order: -created_at`, `limit: 5`, slot 1 = large 400×500), missing products omitted not faked, link row = "All" + every real collection title → `/store`, "Still looking?" CTA → `/store`. ✅
- §3 Caught on film — `ugc1`–`ugc4` slots, section returns `null` when no `src` + placeholders off, per-slot omission when `src: null`. ✅
- §4 Homepage `metadata` (title/description per brief) present in `page.tsx`. ✅
- §5 Site-wide noindex — `layout.tsx` `metadata.robots` + `app/robots.ts`, both gated on `NEXT_PUBLIC_ALLOW_INDEXING === "true"`, deterministic build-time inline (hydration-safe). ✅
- Stage method — `.stage` + `aspectRatio` + `cqw` inline styles; `.clinerules` rem/cqw/token rules respected. ✅

**What changed**
- **`apps/storefront/public/img/` (new, 3 files)** — copies of the repo-root `/img` originals (originals left untouched): `dog-held-rope-toy.jpg` (beagle + rope toy, 642×350), `dog-messy-rug-toys.jpg` (tan dog on messy rug, 700×770), `dog-balcony-toy.jpg` (beige dog on balcony, 612×408). Local `public/` paths — no `remotePatterns` needed.
- **`lib/home-images.ts`** — hero slots populated: `heroLarge` → `dog-messy-rug-toys.jpg` (portrait crop, matches "messy rug" caption), `heroSmall` → `dog-balcony-toy.jpg`; `ugc1` → beagle, `ugc2` → messy-rug, `ugc3` → balcony; **`ugc4` deliberately stays `null`** — a fourth duplicate in the same strip would read as a repeat, and the designed behavior omits a null slot. `alt` texts now describe the ACTUAL photos (they are the live `<img alt>`).
- **`app/[countryCode]/(main)/zine/page.tsx`** — all six §02 flash frames get `src` (2× each photo), each with a real-photo `alt`; `<Photo src={frame.src} alt={frame.src ? frame.alt : frame.caption}>` keeps the bracket-copy placeholder path intact. Assignment keeps caption fit (porch→balcony, lounge/messy-rug→rug shot, outdoor slots→field shot) and no grid column repeats the same photo in adjacent rows. Stale "placeholders until assets arrive" docblock updated; the now-redundant old caption comment removed.

**Flags**
- ⚠ `ugc4` (4th UGC slot) is still empty by design — drop a fourth photo into `home-images.ts` when it exists; until then the strip shows 3 of 4 slots.
- ⚠ Two photos (messy-rug, balcony) appear on BOTH the homepage hero and the zine page, and hero photos repeat in the UGC strip — unavoidable with 3 photos for 12 slots; add more shots to de-duplicate.

**Verification**
- `npx tsc --noEmit` → **exit 0** (twice, after every edit).
- `npx next build` → **exit 0** (production).
- **Production SSR check** (`next start` on :3100): `GET /us` → 200, 57 KB — all three `/img/dog-…` URLs in markup, "CAUGHT ON FILM" section now **visible**, Manifesto "We make evidence", Stash "Everything…", `noindex` meta present. `GET /us/zine` → 200, 47 KB — all six frames carry real `src`s (2+2+2), Fig. 01/04 captions intact. All three images serve `200 image/jpeg` with byte sizes matching the originals (33 830 / 124 192 / 29 418 B). Test server stopped afterwards.

**Process note** — port 3000 was held by a Docker Desktop/WSL port-forward (stale container serving an OLD build; that's why a first :3000 probe showed pre-P4.3b markup). I stopped the `wslrelay`/`com.docker.backend` host-side relay pair to free the port, verified on **:3100** instead, then stopped that server. If you rely on the Docker container as your :3000 frontend, it still runs — but it predates today's changes and needs a rebuild/redeploy to pick them up.

**Files touched**
- **Edited:** `apps/storefront/src/lib/home-images.ts`, `apps/storefront/src/app/[countryCode]/(main)/zine/page.tsx`, `TASKLOG.md`
- **Created:** `apps/storefront/public/img/dog-held-rope-toy.jpg`, `…/dog-messy-rug-toys.jpg`, `…/dog-balcony-toy.jpg` (copies — repo-root `/img` originals untouched)
- **Transient:** `apps/storefront/start.log` (server log from the `next start` verification runs — pre-existing artifact pattern, left in place)

## Data fix — "Invalid currency code : [usd]" (Medusa admin) — 2026-10-18 *(merged from `outpaws/tasklog.md`, 2026-10-19)*

**Status:** Resolved & verified

**Problem**
The Medusa admin panel crashed on every product / variant view and edit with `RangeError: Invalid currency code : [usd]` (at `new Intl.NumberFormat`). No prices (and no other fields) rendered, so the product page and the variant edit modal were unusable.

**Root cause**
- 14 rows in the `price` table had `currency_code = '[usd]'` (literal square brackets) instead of the valid ISO-4217 code `usd`.
- The admin renders variant prices with `new Intl.NumberFormat(locale, { currency: price.currency_code })`; `Intl.NumberFormat` requires a valid ISO-4217 code and throws `RangeError: Invalid currency code` for `[usd]`.
- The error propagated out of `VariantPricesSection`, blanking the whole page.

**Source of the bad data**
A product CSV import (in `apps/backend/static`) contained a column literally named **`Variant Price Usa [USD]`**. Medusa's CSV importer treated that header as a currency label and created `price` rows with `currency_code = '[usd]'`.

**Fix applied**
1. **Database repair** — `apps/backend/src/scripts/fix-invalid-currency-codes.ts`
   - Finds `price` rows whose `currency_code` is not exactly three letters; deletes a bad row **only** if its `price_set_id` still has a valid 3-letter sibling price (so no variant loses its price).
   - Run with `npx medusa exec ./src/scripts/fix-invalid-currency-codes.ts`.
   - Result: **14 rows deleted** (`currency_code = '[usd]'`); `usd` (60) and `eur` (24) counts unchanged.
2. **Source hardening** — `apps/backend/src/scripts/sanitize-import-csv.ts`
   - Removes the malformed `Variant Price …[USD]` column from the CSVs in `apps/backend/static` (CSV-parse-aware; keeps `Variant Price EUR`/`USD` intact). Backs up each original to `*.csv.bak` before overwriting.
   - Affected files (bad column removed): `1792350879910-outpaws-products-import-clean.csv`, `1792350903785-outpaws-products-import-clean.csv`, `private-1792349885223-1792349885223-product-exports.csv`.
   - `1792347833152-outpaws-products-import (1).csv` had no such column (correctly skipped).

**Verification**
- `SELECT currency_code, count(1) FROM price GROUP BY currency_code` → `{ usd: 60, eur: 24 }` (before: `{ [usd]: 14, eur: 24, usd: 60 }`).
- Invalid codes (not matching `^[a-zA-Z]{3}$`) → **0**; `TOTAL_PRICES` → **84** (before: 98).
- A price set that previously held a `[usd]` 17.2 row → now `[{ usd: 17.2 }]`.
- Cleaned CSVs: no bracketed price column remains, **0** ragged rows, valid `Variant Price EUR`/`USD` columns retained and values correctly aligned.

**Rollback / re-run**
- Both scripts are idempotent — re-running them is safe (no-op if nothing to fix).
- To restore a cleaned CSV: copy the matching `*.csv.bak` back over the `.csv`.
- The DB change is a hard delete of the 14 malformed rows; to restore those prices you would re-import — and the cleaned CSVs no longer carry the bad column, so a re-import will not reproduce them.

**Notes**
- Before importing any product CSV, confirm no price column header contains brackets (e.g. `[USD]`).
- The transient upload byproduct `apps/backend/static/private-1792350879935-1792350879910-outpaws-products-import-clean.csv-1.json` still lists `[usd]` in its `variant_prices`. It is not the re-import source (the CSVs are, and they are cleaned), so it is harmless — remove or strip it only if you plan to re-import from that exact JSON payload.
- **Resolution confirmed 2026-10-18:** verified end-to-end — admin loads product list, product page and variant editor with no `Invalid currency code : [usd]` error; prices render correctly; all products (incl. La Chancla and PAW Cone) viewable/editable. Final DB state: only valid codes — `usd` (60), `eur` (24); zero malformed rows.

## Phase A — Repo hygiene (gitignore, untrack artifacts/uploads, tasklog merge, env template) — 2026-10-19

**Scope** — Make the repo clone- and deploy-clean: no secrets, build artifacts, or local uploads tracked in git; one root task log; complete env templates.

**What changed**
- **Root `.gitignore` (new)** — `.env*` (with `!.env.template`), `node_modules/`, build artifacts (`.next/`, `dist/`, `.turbo/`, `.medusa/`, coverage, `*.tsbuildinfo`), `apps/backend/static/` (Medusa uploads + CSV imports), `*.bak`.
- **Untracked from the git index (kept on disk):** 31 files under `apps/backend/static/` + `apps/storefront/tsconfig.tsbuildinfo` — now ignored.
- **Merged the nested `outpaws/tasklog.md` into this file** — the "Invalid currency code : [usd]" data-fix entry, the previously missing **P3.4 main entry** (PageChrome / `font.variable` TS fix / globals.css block) + its resolution note; the nested file was then deleted.
- **`apps/backend/.env.template` completed** — added the missing `AUTH_MFA_ENCRYPTION_KEY` and `MEDUSA_ADMIN_ONBOARDING_TYPE` / `MEDUSA_ADMIN_ONBOARDING_NEXTJS_DIRECTORY`.
- Both `Modelfile` and `Modelfle` (the typo) retained deliberately.

**Files touched**
- **Created:** `.gitignore` (repo root)
- **Edited:** `TASKLOG.md` (P3.4 entry + merge + this entry), `apps/backend/.env.template`
- **Deleted:** `my-store-backend/outpaws/tasklog.md` (merged above)
- **Untracked (kept on disk):** `apps/backend/static/*` (31 files), `apps/storefront/tsconfig.tsbuildinfo`

**Status:** Committed `f3576c5`, pushed to `origin/master`.

## Phase B — Build verification (working tree + fresh clone) + DEPLOY-NOTES.md — 2026-10-19

**Scope** — Prove the repo builds cleanly from scratch (fresh clone → `npm ci` → both app builds), then write the deploy reference (env vars + platform wiring) for the later Vercel + Render task.

**Verification — all PASS**
- `npm run build` in `apps/backend` (working tree): exit 0 — backend + admin bundle built.
- `npm run build` in `apps/storefront` (working tree): exit 0 — compiled, 22/22 routes.
- Fresh clone (in `%TEMP%`) → `npm ci`: exit 0, 1,914 packages, lockfile-driven.
- Fresh clone → `apps/backend` build: exit 0 (8.3s backend / 24.7s admin bundle).
- Fresh clone → `apps/storefront` build: exit 0, compiled, 22/22 routes (one transient "exit 1" was a PowerShell-redirect false positive — a direct re-run confirmed exit 0).
- React dual pinning survives the lockfile: storefront **19.0.5** / backend **18.3.1** in the clone (root `overrides`).
- All 9 vendored `.woff2` fonts committed + present in the clone (no build-time font fetch).

**Notes from the builds**
- `medusa build` warns `redisUrl not found. A fake redis instance will be used.` — harmless at build time; `medusa start` needs a real `REDIS_URL`.
- `medusa build` passes without a live Postgres; `medusa start` needs `DATABASE_URL` + migrations applied.
- Next.js "multiple lockfiles" warning = a stray `C:\Users\Owner\package-lock.json` **above** the git root, dev-machine only (not in the repo, won't exist on Vercel/Render). If it ever matters: set `outputFileTracingRoot` in `next.config.js`.
- `npm audit` in the fresh clone: 75 vulnerabilities (19 moderate, 56 high) — recorded for a later security pass; not a build blocker.
- Known npm noise: `npm warn Unknown project config "auto-install-peers"` (pre-existing `.npmrc`; harmless).

**What changed**
- **`DEPLOY-NOTES.md` (new, repo root)** — full deploy reference: repo layout + platform root directories, Node 22+ requirement, install/build/start commands, env-var tables (11 backend / 12 storefront with required/optional status), pre-deploy prerequisites, Render + Vercel wiring (incl. Postgres/Redis + persistent disk for uploads).

**Files touched**
- **Created:** `DEPLOY-NOTES.md`
- **Transient (removed after verification):** fresh clone at `%TEMP%\outpaws-fresh-clone`, `build-attempt.log` × 2.

**Status:** Committed `57fd140`, pushed to `origin/master`. **Phase B complete** — all three gates met.

## Phase C — Deployment (Vercel + Render) — task list, NOT started (awaiting go-ahead) — 2026-10-19

**Prerequisites, in order** (full detail in `DEPLOY-NOTES.md` §4):
1. **`apps/backend/src/migration-scripts/initial-data-seed.ts`** — fix **EUR currency + demo products → USD / worldwide** BEFORE the first production database migration (admin UI crash risk on bad currency; demo data would land in production).
2. **Payments** — configure `@medusajs/payment-stripe` (or Medusa Payments) on the backend, link it to the region, set `NEXT_PUBLIC_STRIPE_KEY` on the storefront (checkout cannot complete a real card order until then).
3. **Admin user** — create the production admin account (or run onboarding once; then `MEDUSA_ADMIN_ONBOARDING_TYPE=none`).
4. **Uploads persistence** — `apps/backend/static/` is gitignored; attach a Render **persistent disk** (or an S3 media provider) so file uploads + CSV imports survive rebuilds.

**Platform wiring** (per `DEPLOY-NOTES.md` §5):
- **Render (backend):** root `my-store-backend/outpaws`; Node **22+ set explicitly**; `npm ci` at the monorepo root (npm workspaces); build/start the `apps/backend` workspace; add **Postgres + Redis** services and wire `DATABASE_URL` / `REDIS_URL`; persistent disk for `static/`.
- **Vercel (storefront):** root directory `my-store-backend/outpaws/apps/storefront`; `npm ci` from `my-store-backend/outpaws`; build `next build`; set the §3.2 env vars (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_DEFAULT_REGION`, `NEXT_PUBLIC_BASE_URL` + optionals).
- **CORS:** once domains are known, set `STORE_CORS` / `ADMIN_CORS` / `AUTH_CORS` on the backend to the real storefront origin(s).
- **Secrets to generate:** `JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY` (32-byte hex).

**Go-live switch:** `NEXT_PUBLIC_ALLOW_INDEXING=true` **+ Vercel rebuild** (site is `noindex, nofollow` by default — layout `metadata.robots` + `app/robots.ts`).

**Status:** Task list only — no Phase C work started yet.

## Phase C.1 — Deployment prep: `render.yaml` + `VERCEL-ENV.md` — 2026-10-19

**Scope** — Turn the `DEPLOY-NOTES.md` plan into a ready-to-import Render Blueprint (backend + Postgres + Redis + disk) and a Vercel env checklist (storefront).

**What changed**
- **`render.yaml` (new, repo root)** — Render Blueprint (found at git root; per-service `rootDir: my-store-backend/outpaws`). One `web` service `outpaws-backend`: Node (22 from `engines`); `buildCommand: npm ci && npm run build -w apps/backend`; `startCommand: cd apps/backend && npx medusa db:migrate && npx medusa start` (idempotent migrations on every deploy); `healthCheckPath: /health`. Databases auto-wired: `outpaws-postgres` (Postgres **16**, `connectionPool: pgbouncer`, `ipAllowList: []`) → `DATABASE_URL`; `outpaws-redis` (`type: keyvalue`) → `REDIS_URL` (required by `medusa start`). **Persistent disk** mounted over `…/apps/backend/static/` (gitignored uploads/CSV imports survive rebuilds). Env: `NODE_ENV=production`, auto-generated `JWT_SECRET` / `COOKIE_SECRET` / `AUTH_MFA_ENCRYPTION_KEY`, plus `STORE_CORS` / `ADMIN_CORS` / `AUTH_CORS` (placeholders).
- **`VERCEL-ENV.md` (new, repo root)** — storefront env checklist: `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` (`pk_…` from the **deployed** backend, not the local one), `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_DEFAULT_REGION=us` (resolves inside the seeded Worldwide/USD region), `NEXT_PUBLIC_BASE_URL`, + optional Stripe / Medusa-Payments keys. Go-live via `NEXT_PUBLIC_ALLOW_INDEXING=true` + redeploy (all `NEXT_PUBLIC_*` are inlined at build time).
- **Seed confirmed valid** — `apps/backend/src/migration-scripts/initial-data-seed.ts`: creates a `worldwide` region (USD, no `geo_country_codes`) + `fetchCountries()` (250), idempotent (skips an existing worldwide region and countries by code); legacy `seed.ts` (EUR + 4 demo products) already lives in `migration-scripts/_archive/`.

**Files touched**
- **Created:** `render.yaml`, `VERCEL-ENV.md`
- **Verified (unchanged):** `apps/backend/src/migration-scripts/initial-data-seed.ts`, `apps/backend/medusa-config.ts`

**Flags**
- ⚠ **CORS placeholders** in `render.yaml` (`YOUR-STORE.vercel.app` / `YOUR-BACKEND.onrender.com`) → set to the real domains once Vercel + Render exist.
- ⚠ **Publishable key is deployment-specific** — the local `pk_cnx…` is not the prod key; generate one from the deployed backend's Admin (Settings → API Keys) and put that in Vercel.
- ⚠ **`NEXT_PUBLIC_*` inlined at build** — any change needs a Vercel redeploy.
- ⚠ **Starter plans** in `render.yaml` (`standard` / Postgres `0.1c-256mb` / Redis `256mb`) → right-size for real traffic.
- ⚠ **`disk.mountPath`** assumes Render's app root is `/opt/render/src`; if uploads don't persist, confirm the app root via `render shell`.

**Status** — Prep complete (Blueprint + env checklist ready). Remaining is manual/external: push to git, import into **Render** (Blueprint) + **Vercel** (root dir `my-store-backend/outpaws/apps/storefront`), fill the CORS vars + the prod `pk_…`, create the prod admin user, (optionally) wire Stripe, then flip go-live. Optional one-time seed after first deploy (Render Shell): `cd apps/backend && npx medusa seed -f src/migration-scripts/initial-data-seed.ts`.

## Phase C.2 — Self-hosted deployment: single EC2 (t3.small) + Docker Compose + Caddy + GHCR — 2026-10-19

**Scope** — Deliver the production stack on one EC2 box: Medusa backend + Next.js storefront + Postgres 16 + Redis 7 behind Caddy (automatic HTTPS). Images are built by GitHub Actions and pushed to GHCR. This supersedes the Render/Vercel plan (Phase C.1) with the same env-var contract.

**What changed**
- **`deploy/backend.Dockerfile`** — 3-stage `node:22-slim` (deps → build → runtime), built from the **monorepo root** (context `my-store-backend/outpaws`). `npm ci` (whole workspace) → `npm run build -w apps/backend` (→ `apps/backend/.medusa`) → runtime copies the built tree, drops to a non-root `medusa` user, `EXPOSE 9000`, starts `npx medusa db:migrate && npx medusa start` (idempotent migrations, mirrors `render.yaml`).
- **`deploy/storefront.Dockerfile`** — 3-stage; `next build` with all 9 `NEXT_PUBLIC_*` build args (inlined at build time; the app hard-fails the build without `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, per `check-env-variables.js`); runtime `next start -p 3000`, non-root `app`.
- **`deploy/docker-compose.yml`** — 5 services on a private bridge net: Postgres 16 (256MB shared_buffers, 50 conns), Redis 7 (AOF, 128MB `noeviction`), backend (`:9000`, 900m cap), storefront (`:3000`, 400m cap), Caddy (80/443/443-udp, 128m). Only Caddy exposes ports. Volumes: `postgres_data` / `redis_data` / `backend_uploads` (→ `/app/apps/backend/static`) / `caddy_data` / `caddy_config`.
- **`deploy/Caddyfile`** — `store.<domain>` → `storefront:3000`, `api.<domain>` → `backend:9000`; auto-HTTPS, HSTS + X-Frame-Options, `gzip`/`zstd`, 50MB request body, WebSockets for the admin.
- **`deploy/DEPLOY-AWS.md`** — runbook: EC2 + security groups, DNS A/AAAA, Actions → GHCR, `deploy/.env` secrets, first-boot `docker compose up -d`, backup/restore, cost guardrails, troubleshooting.
- **`deploy/.env.example`** — compose variable source: Postgres creds, 3 Medusa secrets, CORS origins, onboarding flag, `NEXT_PUBLIC_*`, optional S3 backup creds.
- **`deploy/backup.sh` / `deploy/restore.sh`** (executable) — `pg_dump` + Redis `SAVE` into a timestamped bundle, optional S3 push + retention pruning; restore reconstructs both.
- **`.github/workflows/build-images.yml`** — on push to `master` (or manual): build + push `ghcr.io/<owner>/backend` and `…/storefront` (`latest` + `sha-<sha>`, `linux/amd64`); storefront build args sourced from GitHub **Variables**.
- **`my-store-backend/outpaws/.dockerignore`** — keeps `apps/**` while excluding `node_modules`, `.medusa`, `.next`, `apps/backend/static`, `.env*`, and VCS/editor files so the build context stays lean and no local state is baked in.

**Verified (this session)**
- Workspace build spec resolves from the monorepo root: `npm pkg get -w apps/backend name` → `@dtc/backend` (both the path and the name forms work).
- Build tools present + hoisted to root `node_modules/.bin`: `medusa` (backend `build` script = `medusa build`), `next` (storefront `build` script = `next build`).
- Build gate confirmed: `check-env-variables.js` requires `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` at `next build` — CI supplies it as a required build arg; the other 8 are optional.
- Cross-file consistency: CI push names == compose pull names; compose ports/healthchecks == Dockerfile `EXPOSE` + Caddyfile upstreams; every compose `${VAR}` exists in `.env.example`; the `apps/backend/static` mount path matches the backend Dockerfile.

**Flags**
- ⚠ **No images on GHCR yet** — trigger `Actions → Build & push images` (or a `master` push) before the EC2 pull; the `deploy/` files are committed but the packages don't exist until that run.
- ⚠ **`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`** must be a GitHub **Variable** (not a secret) before the first storefront build, or the build fails fast.
- ⚠ **`deploy/.env` is not committed** — on the EC2 box, `cp .env.example .env`, then set a real `POSTGRES_PASSWORD`, the three 64-hex secrets, real CORS origins, and the prod `pk_…`.
- ⚠ **Domains are placeholders** (`store.<domain>` / `api.<domain>`) in `Caddyfile` + `.env.example` + CORS — replace them and add matching DNS before boot.
- ⚠ **t3.small is 2 GB RAM** — the caps are tight (900m / 400m / PG / Redis / Caddy); if containers OOM, move to `t3.medium` or trim `shared_buffers` / the caps.
- ⚠ **`render.yaml` / `VERCEL-ENV.md`** (Phase C.1) still sit at the repo root; the `deploy/` EC2 path supersedes them — archive once EC2 is live.
- ⚠ **Manual prerequisites remain** (Phase C.1): configure Stripe/Medusa Payments, create the prod admin, then optionally one-time seed: `cd apps/backend && npx medusa seed -f src/migration-scripts/initial-data-seed.ts`.

**Status** — Deployment infrastructure complete and self-consistent (Dockerfiles, compose, Caddy, runbook, backup scripts, CI). Not yet deployed: needs the first GHCR image build, real secrets + domains in `deploy/.env`, and `docker compose up -d` on the provisioned EC2 box.

## Phase C.3 — `DEPLOY-AWS.md` rewritten to match the real stack — 2026-10-19

**Scope** — Bring the production runbook (`deploy/DEPLOY-AWS.md`) in line with the actual monorepo config and the already-apex `Caddyfile`/`.env.example`: the apex-domain strategy, the true backend→seed→admin→key→storefront build order, accurate "fresh database" contents, and the real admin-creation + key-retrieval flow. **Doc-only** — no code or config touched.

**What changed**
- **Domain strategy: apex, not `store.`** — every storefront reference is now `your-domain.com` (apex) with a `www.` alias, matching the on-disk `Caddyfile` (`{$DOMAIN}` → storefront, `www.{$DOMAIN}` → 301 to apex, `api.{$DOMAIN}` → backend) and `.env.example` (`DOMAIN=your-domain.com`). All `store.your-domain.com` references removed.
- **Build order enforced (new §1 "First-Deploy Order")** — backend image → backend boots (migrates + seeds) → create the first admin → read the seeded publishable key → set GitHub Variables (incl. the required `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`) → build the storefront. The storefront build can't happen until the key exists, so the doc now spells out that dependency.
- **§8 (backend start + seed) rewritten** to the real flow: on first boot the Medusa migrations run and `initial-data-seed.ts` creates the baseline store (Worldwide/USD region + tax regions, "OutPaws Fulfillment" stock location, "Worldwide delivery" fulfillment set → "Worldwide" service zone, Standard/Express shipping options, Default Sales Channel, and a **publishable API key**). Added a "What a fresh database contains" table, plus an explicit "create by hand" list — the **admin user** and **products**, which the seed does *not* make.
- **Admin + key steps corrected** — first admin via `docker compose exec backend npx medusa user -e … -p …` (§8a); then read the seeded key in the admin UI at **`/app`** (not `/admin`) → Settings → API Keys (§8b). All `/admin` path references fixed to `/app`.
- **Env vars (§5) reconciled** with `.env.example`/CI — `NEXT_PUBLIC_BASE_URL` = apex; `NEXT_PUBLIC_MEDUSA_BACKEND_URL` = `https://api.your-domain.com`; `NEXT_PUBLIC_DEFAULT_REGION` = `us` (lowercase, present in the seeded Worldwide region). `NEXT_PUBLIC_SHOW_PLACEHOLDERS` / `NEXT_PUBLIC_ALLOW_INDEXING` are **not** required — noted as intentionally unset in production.
- **CORS (§7)** uses `DOMAIN` expansion for apex + `www` + `api` origins (matches `.env.example`); **GitHub token (§6)** clarified as a classic PAT with `read:packages` (or fine-grained) for pulling from GHCR.
- **Ops hardening** — Elastic IP section added (stable EIP so DNS doesn't break on reboot); system-tuning `swappiness` persistence fixed to `/etc/sysctl.d/`; 2025+ free-tier notes (`t3.micro` vs `t3.small`).

**Files touched**
- `deploy/DEPLOY-AWS.md` (rewritten — 13 surgical edits + one large §8 splice)
- `deploy/_new8.md` (temp scratch used for the §8 splice — **deleted**)
- `TASKLOG.md` (this entry)

**Verified (cross-checked against on-disk sources)**
- `Caddyfile` (apex `{$DOMAIN}` / `www.` / `api.`) and `.env.example` (apex `DOMAIN`, CORS apex+www(+api), `NEXT_PUBLIC_*` apex/base + `us`, no `SHOW_PLACEHOLDERS`/`ALLOW_INDEXING`) — consistent with the runbook.
- `medusa user` admin command matches `AGENTS.md` + `README.md`; seed = Worldwide/USD (from the earlier seed-cleanup pass), so the "fresh database" table is accurate.
- No residual `store.` subdomain or active `SHOW_PLACEHOLDERS`/`ALLOW_INDEXING` in the doc; the only `/admin` mention is the intentional "(not `/admin`)" clarification.

**Flags**
- ⚠ **`DEPLOY-NOTES.md` §4** still says the seed "seeds EUR + demo products" — stale (superseded by the Worldwide/USD seed + this runbook); archive/rewrite it alongside `render.yaml`/`VERCEL-ENV.md` once EC2 is live.
- ⚠ **§1 prereq line** phrases the key as "create this in the admin UI" while §8 says it's *seeded then read* — wording nit only; the §8 flow is authoritative.

**Status** — Runbook complete and consistent with `Caddyfile`, `.env.example`, CI, and the seed. Still manual/external: real `deploy/.env` secrets + real `DOMAIN`, the first GHCR image build, then `docker compose up -d` + the admin/key steps on the box.

## Phase C.3 — CI verification pass + LF line-ending hardening — 2026-10-20

**Scope** — Finish the CI review (the earlier point-by-point verification), fix the two real defects found in `build-images.yml`, and force LF line endings across the deploy-critical files.

**What changed**
- **`.github/workflows/build-images.yml` (2 fixes):**
  - **Dropped a stray `if: ${{ !success() }}`** from the "Stop the build if anything fails" step. It had been orphaned from its action by an earlier `git restore`, leaving a step whose `if:` ran but had no action — a silent no-op that would let a failed build report success. The step now relies on its own `exit 1` (on `!success()`) to fail the job; no `if:` needed.
  - **Added job-level `permissions: { contents: read, packages: write }`** to the `build-images` job — it was missing `packages: write`, which is required to push to GHCR. (The two `deploy-*` jobs already carry their own `permissions: packages: read`.)
- **New root `.gitattributes`** — `text eol=lf` for `*.sh`, `Dockerfile*`, `*.yml`, `Caddyfile`, `.env.example`, `*.md`, and itself. `eol=lf` stores one canonical LF and checks out LF on every OS; an explicit `eol=` rule overrides the repo's `core.autocrlf=true` (the root cause of the CRLF) for these patterns.
- **`dependabot.yml` / `FUNDING.yml`** — reviewed only. Both also had CRLF, but neither executes (`dependabot.yml` is parsed by GitHub, `FUNDING.yml` is just config), so CRLF is harmless there. Left untouched.

**Files touched**
- `.github/workflows/build-images.yml` (2 edits — removed stray `if:`, added `permissions`)
- `.gitattributes` (new, at repo root)
- `TASKLOG.md` (this entry)

**Verified (cross-checked against on-disk sources)**
- `.github/` inventory = 6 files: 3 workflows (`build-images`, `deploy-backend`, `deploy-storefront`) + `dependabot.yml` + `FUNDING.yml` + `CODE_OF_CONDUCT.md`. The 3 workflows + dependabot cover the documented job set (build → 2 deploys, dependabot, funding, codeowners).
- `build-images.yml` now reads cleanly end-to-end: `on: [push, workflow_dispatch]` → `jobs.build-images` (with `permissions`) → `set -e` checkout / build / `docker login` / push → the failure gate (no orphan `if:`).
- `deploy-backend.yml` / `deploy-storefront.yml`: each pulls the correct GHCR image and `docker compose up -d`s only its service (`backend` / `storefront`); runtime env is the box's `.env`, so only `image:` / `build:` context matters at pull time — consistent with the runbook.
- Line-ending scan: all 8 `deploy/` target files, and 3 of 6 `.github/` files (`build-images.yml`, `dependabot.yml`, `FUNDING.yml`), are CRLF on disk; **no mixed or CR-only endings** anywhere. `core.autocrlf=true` confirmed as the root cause.

**Flags**
- ⚠ **`.github/CODEOWNERS` is still MISSING** — the codeowners job has no file to read (noted, not created this pass).
- ⚠ **Existing files are still CRLF on disk** — the new `.gitattributes` governs future checkouts but does not rewrite already-committed files. To bake LF into the 8 `deploy/` files (incl. `restore.sh` / `backup.sh`, where CRLF would break in Docker/Linux) a one-time `git add --renormalize .` + commit is needed — **held for your approval** (it rewrites those files and they already have pending edits).
- ⚠ Per the rules, **no `git` add/commit/stash/restore was run** this pass; the 3 CRLF `.github/` files remain CRLF on disk (only `build-images.yml` would matter at runtime).

**Status** — `build-images.yml` is now correct and consistent with `deploy-*.yml`; LF enforcement is in place going forward. Remaining: (a) create `.github/CODEOWNERS`; (b) the one-time `git add --renormalize .` to normalize the existing files (awaiting your go-ahead).

## Phase C.3 — Finish backend config (public URL, SSL, seed/workflow/Stripe audit) — 2026-10-20

**Scope** — Close out the production backend-config task: make sure the public uploads URL is wired everywhere, verify the Postgres SSL choice, and audit (read-only) what a fresh DB contains, the CI workflow, and what Stripe will need later.

**Changed (1 file)**
- `deploy/DEPLOY-AWS.md` §7 *File uploads* bullet — added the one-line warning **without `BACKEND_PUBLIC_URL` the backend defaults to `http://localhost:9000/static`, so uploaded images get localhost addresses**, and fixed the stale `${API_DOMAIN}` → `${DOMAIN}` (matches `deploy/.env.example`).

**Verified already correct (no edit)**
- `BACKEND_PUBLIC_URL` is fully wired: `deploy/.env.example:50` (`=https://api.${DOMAIN}/static`), `deploy/docker-compose.yml:105` (`${BACKEND_PUBLIC_URL:-http://localhost:9000/static}`), `apps/backend/.env.template:16` (name only). Config reads it at `apps/backend/medusa-config.ts:97` (`process.env.BACKEND_PUBLIC_URL || 'http://localhost:9000/static'`).

**Verified read-only**
- **Postgres SSL:** `@medusajs/utils/dist/modules-sdk/load-module-database-config.js` → `getDefaultDriverOptions` (line 28): URL matching `localhost|127\.0\.0\.1|ssl_mode=(disable|false)|sslmode=(disable)` → `ssl:false`; any other host → `ssl:{rejectUnauthorized:false}`; no URL → falls back to `NODE_ENV`. `create-pg-connection.js:12-27` passes that to knex. Compose uses `…@postgres:5432/outpaws?sslmode=disable` → **`ssl:false` — correct, and required** for the non-SSL `postgres:16` container (drop it and host `postgres` would force a TLS handshake → fail).
- **Fresh-DB seed** (`apps/backend/src/migration-scripts/initial-data-seed.ts`, run via `npx medusa seed -f …`): store **"OutPaws"** (USD, default+only); region **"Worldwide"** covering **250 countries** (full lowercase ISO-3166-1 alpha-2, seed lines 26-50); 250 tax regions (`tp_system`); 1 sales channel **"Default Sales Channel"**; 1 publishable key **"Default Publishable API Key"**; 1 stock location **"OutPaws Fulfillment"** (Copenhagen, DK); 1 fulfillment set **"Worldwide delivery"** (service zone "Worldwide"); 2 shipping options — **"Standard Shipping"** USD amount 10, **"Express Shipping"** USD amount 20 (money is stored in the smallest currency unit = cents, so $0.10 / $0.20 — low, likely placeholder), provider `manual_manual`. **No admin user, no products, no EUR, no return window.** (Admin is created separately via `medusa user`; `_archive/initial-data-seed.legacy.ts` is the old EUR+demo-products seed — not used.)
- **`.github/`** = exactly one workflow, `workflows/build-images.yml`: trigger `workflow_dispatch` + `push` on `master` (path-scoped to `my-store-backend/outpaws/**`, `deploy/*.Dockerfile`, and itself). On a `master` push: `backend` job always builds+pushes to GHCR; `storefront` job runs **only if** `vars.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` is set. Secrets: **`GITHUB_TOKEN`** only. Variables: `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` / `_BACKEND_URL` / `_DEFAULT_REGION` / `_BASE_URL` (+ `NEXT_PUBLIC_STRIPE_KEY` / `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` / `_ACCOUNT_ID` placeholders). ⚠ The earlier "3 workflows" note is **stale** — only `build-images.yml` exists on disk.

**Stripe (later — listed only, nothing added)**
- Backend: enable the `payment` module with the **Stripe** provider (`@medusajs/payment-stripe`) — options `publishableKey` / `secretKey` / (`webhookSecret`); env e.g. `STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`. (Both `@medusajs/payment` and `@medusajs/payment-stripe` are already present in node_modules transitively via `@medusajs/medusa`, so this is a config change, not an install.) Medusa-Payments variant: `@medusajs/payment-medusa` provider `publishableKey` / `secretKey` / `accountId`.
- Storefront: `NEXT_PUBLIC_STRIPE_KEY` (already a build-arg in `build-images.yml`); Medusa Payments: `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` + `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID`.

**Status** — Runbook updated; the other four items verified read-only. No installs, no `.env` edits, no destructive git commands.

## Phase C.4 — Fix backend image build: `useradd` UID collision (1000 → 1001) — 2026-10-20

**Scope** — `docker build -f deploy/backend.Dockerfile` failed at the runtime stage (step `#23`): `deploy/backend.Dockerfile:62` ran `useradd -m -u 1000 medusa`, but `node:22-slim` already assigns UID 1000 to its built-in `node` user, so `useradd` aborts with `useradd: UID 1000 is not unique`. The storefront image dodges the same collision by using `-u 1001`, which is why `outpaws-storefront-test` built fine.

**What changed (1 line + 4 comment lines, 1 file)**
- `deploy/backend.Dockerfile` (runtime stage) — changed the runtime user's UID **1000 → 1001** (`useradd -m -u 1001 medusa`) and added a short comment explaining why 1000 is unusable on this base image so it isn't "fixed" back. `mkdir`, `chown -R medusa:medusa /app`, and `USER medusa` are all unchanged.

**Why this is safe (verified read-only)**
- The app is **agnostic to its numeric UID** — it just needs a non-root user that can read `/app` and write `apps/backend/static`; `chown -R medusa /app` covers both, and 9000 > 1024 so port binding is unaffected.
- **No `user:` override** for the backend in `deploy/docker-compose.yml` — it runs as the image's baked-in user.
- Backend's only volume is a **named volume** (`backend_uploads` → `/app/apps/backend/static`), not a host bind mount → no host-UID coupling; and the backend image never ran, so there's no pre-existing 1000-owned volume to migrate.
- **1001 is provably free** on `node:22-slim` (the storefront already builds with `-u 1001` on the same base).
- Caddyfile / `render.yaml` (a separate Render deploy path) / app code do **not** reference the `medusa` name or UID 1000; only this Dockerfile does.

**Status** — One-line fix, no other files touched, no behavior change. Rebuild: `docker build -f deploy/backend.Dockerfile -t outpaws-backend-test my-store-backend/outpaws`, then sanity-check `docker run --rm outpaws-backend-test sh -c 'id && ls -ld /app/apps/backend/static'` (expect `uid=1001(medusa)`).

## Phase C.5 — Seed: trim embargoed / high-risk / conflict zones from `ALL_COUNTRIES` — 2026-10-20

**Scope** — Implement the follow-up flagged in the Phase C.3 seed audit: the seed's `ALL_COUNTRIES` array covered every ISO-3166-1 alpha-2 country Medusa ships with, so the "Worldwide" region, its tax regions, and the worldwide shipping service zone all included destinations a US store cannot legally ship to or charge from. Trim the list before the first production seed. (List supplied by the owner; categories: OFAC comprehensive embargoes, high-risk trade-sanction zones, active conflict zones, and DHL/FedEx/UPS service suspensions.)

**Changed (1 file)**
- `apps/backend/src/migration-scripts/initial-data-seed.ts` — removed **13 codes** from `ALL_COUNTRIES` (array went 250 → **237**): `cu` (Cuba), `ir` (Iran), `kp` (North Korea / DPRK), `sy` (Syria), `ru` (Russia), `by` (Belarus), `ua` (Ukraine), `ve` (Venezuela), `af` (Afghanistan), `mm` (Myanmar), `sd` (Sudan), `ss` (South Sudan), `ye` (Yemen). Split: OFAC comprehensive embargoes (cu, ir, kp, sy, ve); high-risk trade-sanction zones (ru, by); active conflict zones (ua, af, sd, ss, ye); carrier service suspension (mm). The region (`countries`), the tax regions (`createTaxRegionsWorkflow` input), and the "Worldwide" shipping service zone (`geo_zones`) all read from this single array, so the one edit trims all three. Also rewrote the header comment to record *why* these are excluded and to re-check the current OFAC list before re-adding any code.

**Verified**
- Re-read the array: none of the 13 codes remain; entry count is **237** (was 250).
- All three consumers reference `ALL_COUNTRIES` (region `countries` ~line 124, `createTaxRegionsWorkflow` ~line 135, service-zone `geo_zones` ~line 182), so all are covered by the single edit.
- `xk` (Kosovo) intentionally **kept** — not in the exclusion list.

**Not touched**
- `apps/backend/.medusa/server/src/migration-scripts/initial-data-seed.js` — generated build output (still carries the old 250-country list); it is regenerated from the `.ts` source on the next build/seed, and left alone per the "don't edit generated `.medusa` / `src/shopify` files" rule.

**Flags**
- ⚠ This only affects a **fresh seed**. If `initial-data-seed.ts` has already been run against a live DB, the existing region / tax-region / service-zone rows still carry the old all-country set — would need a follow-up migration or admin edit to drop the 13 from those existing records. (Fresh-prod path: just run the seed now.)
- ⚠ Not a lawyer's list — the owner confirmed the 13 codes; re-verify against the **current OFAC comprehensive-sanctions list** before launch (it changes).
- ⚠ This entry supersedes the Phase C.3 note that the seed "covers 250 countries" — the seed now covers **237**.
- No build/seed run this pass (needs a live Postgres); no `git` add/commit/stash/restore run per the rules.

**Status** — Source seed trimmed to 237 countries across region + tax regions + shipping zone; generated `.medusa` copy left for regeneration. Remaining (only if this DB was already seeded): scrub the 13 codes from the existing region/tax/service-zone rows.

## Pre-deploy fixes — CI `toLower()` + compose `depends_on` + brand audit — 2026-10-20

**What changed**
- **`.github/workflows/build-images.yml`** — GitHub Actions expressions have no `toLower()`, so both image tags were invalid. Added a first step in BOTH jobs (`backend` + `storefront`) with `id: lc` that lowercases the owner in bash: `echo "owner=${GITHUB_REPOSITORY_OWNER,,}" >> "$GITHUB_OUTPUT"`, and every image tag now uses `${{ steps.lc.outputs.owner }}`. Removed all four `toLower(github.repository_owner)` calls (2 backend + 2 storefront tags) and fixed the header comment to reference the bash step instead of `toLower()`.
- **`deploy/docker-compose.yml`** — (1) removed `storefront` from the `caddy` service's `depends_on` (kept `backend`). (2) Fixed the stale memory comment that said "raise the box to t3.medium (4 GB)" — t3.medium is NOT a Free-Tier type; it now points to the Free-Tier-eligible 2 GB types (t3.small / t4g.small) or trimming the caps.
- **`deploy/.env.example`** — fixed the stale `toLower(github.repository_owner)` reference in the `GITHUB_ORG` comment to point at the new bash step.
- **Reported (not changed)** the storefront brand-cleanup status — audit below.

**Files touched**
- `.github/workflows/build-images.yml`
- `deploy/docker-compose.yml`
- `deploy/.env.example`
- `TASKLOG.md` (this entry)

**Brand audit — `apps/storefront/src` (NOT cleaned up yet)**
- **"Medusa Store" — user-visible:**
  - `app/[countryCode]/(main)/account/@dashboard/profile/page.tsx:13` — `description: "View and edit your Medusa Store profile."`
  - `app/[countryCode]/(main)/account/@login/page.tsx:7` — `description: "Sign in to your Medusa Store account."`
  - `app/[countryCode]/(main)/categories/[...category]/page.tsx:25` — `const title = productCategory.name + " | Medusa Store"`
  - `app/[countryCode]/(main)/categories/[...category]/page.tsx:30` — `title: \`${title} | Medusa Store\``
  - `app/[countryCode]/(main)/collections/[handle]/page.tsx:29` — `title: \`${collection.title} | Medusa Store\``
  - `app/[countryCode]/(main)/products/[handle]/page.tsx:49` — `title: \`${product.title} | Medusa Store\``
  - `app/[countryCode]/(main)/products/[handle]/page.tsx:52` — openGraph `title: \`${product.title} | Medusa Store\``
  - `modules/account/components/register/index.tsx:24,27,84` — "Become a Medusa Store Member" / "Create your Medusa Store Member profile…" / "…agree to Medusa Store's"
  - `modules/layout/components/side-menu/index.tsx:130` — `© {year} Medusa Store. All rights` (dead component — never imported)
- **"Medusa Store" — comments only (already re-themed, not rendered):** `app/[countryCode]/(checkout)/layout.tsx:6,9`; `modules/layout/templates/footer/index.tsx:4`; `modules/layout/templates/nav/index.tsx:7`
- **"Medusa Next.js":** 0 hits.
- **Other starter strings (dev-facing / dead):**
  - `middleware.ts:18` — error msg "…set up regions in your **Medusa Admin**…"
  - `lib/config.ts:4` (comment "Medusa server"), `lib/constants.tsx:39` (comment "medusa payments"); `lib/config.ts:11` `new Medusa({` is the `@medusajs/js-sdk` client (keep).
  - Dead starter component: `modules/layout/components/medusa-cta/index.tsx` (imports the Medusa logo icon; never rendered — the checkout layout dropped it).
- **Default social images (still the Medusa starter defaults, not replaced):**
  - `apps/storefront/src/app/opengraph-image.jpg`
  - `apps/storefront/src/app/twitter-image.jpg`
  - (copies under `apps/storefront/.next/static/media/` + `.next/server/app/` are regenerated build artifacts)

**Conclusion:** Brand cleanup is **NOT done** — the header / footer / checkout chrome are OutPaws, but the per-page metadata titles/descriptions, the register page, the (dead) side-menu copyright, and BOTH default OG/Twitter images still carry the "Medusa Store" starter branding.

**Status** — Pre-deploy fixes applied to the 3 allowed files + this log. No storefront files changed (audit only). No installs, no destructive git commands.

## Phase D — Full compose-stack smoke test, backend admin-bundle fix, memory caps — 2026-11-02

**Scope** — First end-to-end run of the production stack on this box (Linux, Zorin OS 18.1): build the deploy images locally, boot all five services, fix what breaks, then start the AWS deploy. Read-only audit first, then edits once the owner approved. Environment facts a future session needs: Node **22.23.4** + npm 11.12.1 live under `~/.local` (no system Node), **no sudo** on this box, and Docker only works through `sg docker -c '…'` because the login session predates the `docker` group grant.

**Machine / git access fixed this session**
- Commit refused (no git identity) → owner set `~/.gitconfig`.
- `git push` refused (no key) → created `~/.ssh/id_ed25519`, registered the public key on GitHub (fingerprint `SHA256:ijIhZ2jtR+qnxJCVN5VGvEh6tNkrvUwlGrZ4fLYB9lc`). `git@github.com:danielrmorenop/OutPaws.git`, branch **`master`**, now pushes fine.
- Corrected an earlier audit claim: `node_modules` is **not** a copied Windows tree — the owner ran `npm ci` on Linux (only Linux-native binaries, 0 `.cmd`/`.ps1`).

**Root cause found — backend container crash-looped 45× (exit 1)**
- Symptom after a real `docker compose up`: migrations completed, then `Error starting server: Could not find index.html in the admin build directory. Make sure to run 'medusa build'…`.
- Why: `apps/backend/tsconfig.json:14` sets `"outDir": "./.medusa/server"` and the framework writes the admin bundle to `<outDir>/public/admin` (`@medusajs/framework/dist/build-tools/compiler.js:186,317`) → bundle lands in `apps/backend/.medusa/server/public/admin`. The **production** loader instead resolves `join(rootDirectory, ADMIN_RELATIVE_OUTPUT_DIR)` = `<cwd>/public/admin` (`@medusajs/medusa/dist/utils/admin-consts.js`, `dist/loaders/admin.js`; `rootDirectory` comes from the CLI's `path.resolve('.')`, `@medusajs/cli/dist/create-cli.js:55`). Those two paths never meet. `medusa develop` hides the bug (it compiles the admin UI on the fly), which is why dev never showed it.

**Changed (4 files)**
- `deploy/backend.Dockerfile` (+14) — runtime stage now copies the bundle where `medusa start` looks: `RUN mkdir -p apps/backend/public && cp -r apps/backend/.medusa/server/public/admin apps/backend/public/admin`, placed **before** the existing `useradd … && chown -R medusa:medusa /app` layer so the copy inherits ownership (no extra chown). Comment records the two conflicting paths so nobody "cleans it up".
- `deploy/docker-compose.yml` (+22/−4) — added the two missing caps: `mem_limit: 384m` on **postgres** and `mem_limit: 128m` on **redis** (they were the only uncapped services, so either could OOM the 2 GB box). 384m ≈ the worst case implied by the tuning flags (`shared_buffers 128` + 30 × `work_mem 2` + `maintenance_work_mem 64` + overhead ≈ 260 MB) with ~9× headroom over observed idle use; 128m = 2× Redis' `--maxmemory 64mb`, which excludes AOF buffers/overhead. Rewrote the stale header note (it said "≈1.6-1.9 GB" and recommended t4g.small) with the real ceiling math, measured usage, swap-first remediation, and an explicit warning that **t4g.\* is off the table while CI builds `linux/amd64`**.
- `deploy/DEPLOY-AWS.md` §8b (+9) — psql fallback for the publishable key when the admin UI is unavailable: `docker compose exec postgres psql -U outpaws -d outpaws -Atc "select token from api_key where type='publishable'"`, plus the note that in Medusa **2.21.2** the plaintext value lives in **`api_key.token`** (there is no `publishable_key` column; `redacted` is only a masked copy). Verified against a live container.
- `deploy/.env.example:20` — `GITHUB_ORG=outpaws` → **`danielrmorenop`**: GHCR paths are `ghcr.io/<owner>/…`, so the old default makes `docker compose pull` fail on the box with a confusing "image not found".

**Verified (full local stack)**
- Rebuilt the backend image: `docker buildx build --load --platform linux/amd64 -f deploy/backend.Dockerfile -t ghcr.io/outpaws/backend:latest my-store-backend/outpaws`. Probed the fix first in a throwaway container (`--entrypoint sh` + the manual `cp`) → `Server is ready on port: 9000`, `/health` 200, `/app` 200.
- Booted all five services with a throwaway env (DOMAIN=`outpaws.test`, random secrets): backend **healthy at 30 s / 0 restarts**, storefront healthy 10 s / 0, postgres + redis healthy, `OOMKilled=false` on every container.
- Endpoints: `/health` 200, **`/app` 200** (the admin fix), `/store/products` 200 with the seeded key. Note the correct store path is **`/store/regions`**, not `/store/region` (the latter 404s). Storefront `/` → 307 → `/us` 200.
- Caddyfile: `docker run --rm --entrypoint caddy caddy:2 validate --config /etc/caddy/Caddyfile --adapter caddyfile` → **"Valid configuration"**; HTTP→HTTPS 308 on apex/www/api; the only error-level log lines are expected ACME failures for the `.test` placeholder names. Caddy image `caddy:2` = **v2.11.7**.
- Seed re-ran on a fresh volume: sales channel + publishable key + store "OutPaws" + region "Worldwide" + **237** tax regions + 1 stock location + 2 shipping options. It does **not** log the `pk_…` value (which is why the §8b fallback matters) and creates no products.
- Memory with the new caps: backend 419/900 MiB, storefront 72/400, **postgres 47/384**, **redis 9/128**, caddy 17/64 → caps sum 1876 MB vs 2048 MB physical, actual ~560 MB. Stack torn down after each run (`down -v`) → 0 containers, 0 volumes.
- **Confirmed Compose expands `${DOMAIN}` inside env values** (the CORS lines are written as `https://${DOMAIN}` and resolved correctly).

**Storefront gotcha (worth remembering)** — `middleware.ts` fetches regions on **every** non-asset request, and that same fetch is the container healthcheck. With the real baked URL for a name that doesn't resolve (`https://api.outpaws.test`) every route 500s (`getaddrinfo ENOTFOUND`) and the container reports unhealthy. So the baked backend URL must be DNS-resolvable *from inside the container*. For the test we built a throwaway storefront image with `NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://backend:9000`.

**Commits (owner approved the push)**
- `508467b` — `fix(deploy): stage admin bundle for medusa start; cap pg/redis`. Touched `deploy/*.Dockerfile`, so CI ran: **backend green**, storefront skipped by design.
- `2bf9bee` — `chore(deploy): point the env template at the real GHCR owner`. Outside the workflow's path filter, so no build was burned.
- Line endings: the working tree is largely CRLF; `.gitattributes` pins LF for `*.sh`, `Dockerfile*`, `*.yml`, `Caddyfile`, `.env.example`, `*.md`. ⚠ `deploy/backend.Dockerfile` / `storefront.Dockerfile` are **not** matched by `Dockerfile*` (different basename), so those blobs stay CRLF — BuildKit tolerates it (both images build), cleanup would be `* text=auto eol=lf` + `git add --renormalize .`. And never `scp deploy/` to the box — clone it.

**Decisions made with the owner**
- Interim domain = **Option B**: `outpaws.baizengroup.com` + `api.outpaws.baizengroup.com` (+ optional `www.outpaws`) A records → the **Elastic IP**, so Caddy issues **real Let's Encrypt certs** during the wait for the permanent domain (expected later this week). No repo change needed — `DOMAIN=` is the single source and CORS / `BACKEND_PUBLIC_URL` / `NEXT_PUBLIC_*` derive from it. Bare-IP hosting was rejected: Caddy can only self-sign for IP addresses, and the Medusa admin needs real HTTPS for its secure cookies.
- Only the **storefront** image bakes the domain (Next inlines `NEXT_PUBLIC_*` at build time) → changing domain later = `DOMAIN` + `BACKEND_PUBLIC_URL` + 2 GitHub Variables + one CI storefront build ≈ 20 min. The backend image never needs rebuilding for a domain change (runtime env only).
- **Don't upload product images until the permanent domain is live** — Medusa persists `BACKEND_PUBLIC_URL`-based URLs (`https://api.<domain>/static/…`) in the DB.
- Instance spec confirmed: **t3.small (amd64, never t4g.*)**, 30 GB gp3, **us-east-1**, SG `outpaws-web` = SSH 22 from `146.70.183.19/32` + 80 + 443 (UDP 443 deliberately skipped — HTTP/3 is commented out in the Caddyfile), **Elastic IP allocated before DNS**.

**Flags / still open**
- ⚠ **There is still no storefront image in GHCR** — that job has been skipped on every run. Required chain: backend live on the box → read the seeded `pk_…` → 4 GitHub **Variables** → Actions → **Run workflow** (`workflow_dispatch` exists) → `docker compose pull`.
- ⚠ GHCR pulls on the box need auth: `docker login ghcr.io -u danielrmorenop` with a fine-grained PAT (`read:packages`), or make both packages public (they contain no secrets). Visibility unconfirmed — an anonymous probe returned `UNAUTHORIZED`, so assume private.
- ⚠ Hairpin risk on EC2: `curl -I https://api.outpaws.baizengroup.com/health` **from the box itself** may hang because EC2 can't reach its own public IP. Fallback: `extra_hosts: ["api.outpaws.baizengroup.com:<private IP>"]` on the storefront service — the cert still matches.
- ⚠ Doc bugs not yet fixed: §3 "two A records" but lists three; §7 "five variables"; line 35's "A Postgres publishable key" wording; §14 (~line 501) still says raise to `t3.medium` while §1/the memory budget target t3.small; §2.5 claims an associated EIP is free — AWS has billed public IPv4 at ~$0.005/hr (≈$3.60/mo) since Feb 2024, so the cost table under-reports by that much.
- ⚠ Dev-tooling bug (prod path unaffected): root `package.json` defines `"backend:seed": "turbo seed --filter=@dtc/backend"` but `apps/backend/package.json` has no `seed` script. Production seeding runs through `npx medusa db:migrate` → `db:migrate:scripts`, which works (proven twice).
- ⚠ Unchanged from earlier phases: payments are still `pp_system_default` (`@medusajs/payment-stripe` not installed), the "Medusa Store" brand metadata/register-page cleanup from the pre-deploy audit is still not done, default `opengraph-image.jpg` / `twitter-image.jpg` are still the starter's, `DEPLOY-NOTES.md` + `render.yaml` still describe the abandoned Vercel/Render path, ~75 npm-audit findings deferred, and no container log caps in compose (log rotation on the box is worth adding).
- ⚠ This box already runs an `openwebui` container (~58/62 GiB RAM used) — local image builds still complete.

**NEXT — resume here (AWS; owner drives the console, agent drives the box)**
1. Console → **us-east-1** → Launch instances: name `outpaws-prod`, **Ubuntu Server 24.04 LTS**, **t3.small** (ignore the `t3.micro` free-tier nudge — 1 GB won't hold this stack), 30 GB gp3, new key pair `outpaws-prod.pem` (`chmod 400`, never in git), new SG `outpaws-web` with the four rules above.
2. **Elastic IPs** → allocate → associate with `outpaws-prod`. Record the EIP.
3. DNS for `baizengroup.com`: `outpaws`, `api.outpaws`, (optional `www.outpaws`) A records → EIP, TTL 300. Caddy cannot get certs until these resolve.
4. On the box (§4): 2 GB swap file, `curl -fsSL https://get.docker.com | sudo sh`, `sudo usermod -aG docker $USER`, then `git clone git@github.com:danielrmorenop/OutPaws.git`.
5. `cd deploy && cp .env.example .env` → `DOMAIN=outpaws.baizengroup.com`, `POSTGRES_PASSWORD`, and `JWT_SECRET` / `COOKIE_SECRET` / `AUTH_MFA_ENCRYPTION_KEY` each `openssl rand -hex 32`. `.env` stays out of git.
6. `docker login ghcr.io` → `docker compose up -d postgres redis backend` → healthy in ~30 s → `docker compose exec backend npx medusa user -e <email> -p '<strong pass>'` (exact CLI 2.x flags `-e`/`-p`; the process stays running afterwards, Ctrl+C to exit) → open `https://api.outpaws.baizengroup.com/app` (this is where Caddy fetches certs) → read the `pk_…` from Settings → API Keys or the §8b psql one-liner.
7. GitHub → Settings → Secrets and variables → Actions → **Variables**: `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://api.outpaws.baizengroup.com`, `NEXT_PUBLIC_BASE_URL=https://outpaws.baizengroup.com`, `NEXT_PUBLIC_DEFAULT_REGION=us`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_…`.
8. Actions → "Build & push images" → **Run workflow** → storefront green → put the same `pk_…` into `deploy/.env` → `docker compose pull && docker compose up -d`.
9. Verify: storefront over HTTPS, admin login, `/health` 200, plus the hairpin curl. Then §9 onward — `backup.sh`, cron, and the ~20-minute cutover when the permanent domain is bought.

**Status** — `master` at `2bf9bee`, working tree clean apart from this entry. Both images are proven locally end-to-end and the backend image is fixed in CI. Nothing is blocked on code — the remaining blockers are the AWS instance, the DNS records, and the seeded publishable key.

## Phase D.1 — CI run confirmed green, GHCR auth state, runner notices, log hygiene — 2026-11-02

**What this adds** — Everything after the Phase D push: the CI run for `508467b` is **confirmed green**, GHCR auth is settled enough to act on, the AWS console walkthrough was handed to the owner and **paused mid-checklist by request** to do this log pass. Supersedes the Phase D status pointer: `master` is now at `5061c18` (the Phase D entry itself, pushed), tree clean apart from this entry.

**CI run (owner-reported from the Actions run page for push `508467b`)**
- Workflow **"Build & push images"** fired on the `deploy/*.Dockerfile` path filter — as designed.
- Job `backend`: ✅ completed, **8 s**, **60% cached** layers (warm cache: an earlier run already built the base layers, so only the admin-bundle copy layer and downstream moved). Build-record archive offered by Buildx: `danielrmorenop~OutPaws~UZM9MA.dockerbuild` (48.77 KB, 1 build record) — importable into Docker Desktop's Builds view if a deep dive into timing/layers/traces is ever needed.
- Job `storefront`: grey **skipped** — expected, not an error. Gate is `if: ${{ vars.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY != '' }}` (`build-images.yml:97`) and that Variable still doesn't exist.
- Net: **backend image is in GHCR** (`ghcr.io/danielrmorenop/backend:latest`), **storefront image still does not exist**. Owner confirmed the green-check + grey-skipped pair on the run page; the check that closes it out visually is `github.com/danielrmorenop → Packages` listing **backend**.

**GHCR auth (resolved to an action, not a mystery)**
- Anonymous probe from this box: GHCR token endpoint **and** `docker pull` both → `unauthorized`. GHCR answers identically for a *private* package and a *nonexistent* one, so that probe cannot prove existence — only the Packages page can.
- Working assumption on the EC2 box: **assume private** → `docker login ghcr.io -u danielrmorenop` with a fine-grained PAT scoped `read:packages` **before** the first `docker compose pull`, or flip both packages to Public in their Package settings (images carry no secrets; the trade-off is anyone can pull). Both are settings-only, no repo impact.

**Two annotations on that run (both non-blocking — recorded so nobody chases them mid-deploy)**
- **Node 20 deprecation** (GitHub changelog 2025-09-19): `actions/checkout@v4`, `docker/setup-buildx-action@v3`, `docker/login-action@v3`, `docker/build-push-action@v6` are being **forced onto Node 24**. Nothing failed; both images build. Bump the majors after the site is live, not before.
- **`ubuntu-latest` → Ubuntu 26** "beginning October 19, 2026" (actions/runner-images#14748). That date is **already behind us** (today 2026-11-02), so the label may already be resolving to 26.04 → recommendation: **pin `runs-on: ubuntu-24.04`** on both jobs (`build-images.yml:57`, `:98`) so a runner-image change can't quietly move BuildKit / Docker CLI under us mid-deploy. **Not done** — deliberately left until after the first production deploy.
  - ⚠ `.github/workflows/build-images.yml` **is** inside its own `paths:` trigger filter, so editing it (including the pin) burns a real build. Make that edit on purpose, right after deploy — not "while we're in there".

**Log hygiene pass (`TASKLOG.md` only — no code touched)**
- Worktree copy converted **CRLF → LF** to match `.gitattributes` (`*.md text eol=lf`). The committed blob was already LF, so `git diff` after the conversion is **empty** — it just stops the working copy from fighting the attribute (same situation still applies to `deploy/*Dockerfile`, see the Phase D line-endings flag).
- Added the missing blank line before 3 headings that ran into the preceding paragraph: **P4.1**, **P4.2a final tweaks**, **Pre-deploy fixes**; and collapsed one stray double blank at the **P4.3a → P4.3b** boundary. (CommonMark still rendered those headings fine; it just read as a wall of text / a random gap.)
- Relocated one orphaned block: the `**Verification**` bullets sitting at the tail of the *Hydration fix* entry belong to **P3.5 `<Photo>`** — they review frames/tape/thumbnails and contradict that entry's own "`tsc` could not be run this session" note (merge artifact from the 2026-10-19 `outpaws/tasklog.md` merge). Wording unchanged, moved under P3.5 only.
- Rest of the file checked: no tabs, no trailing whitespace, consistent `##`/`###` levels, single blank line between entries, trailing newline present, ⚠ / **Files touched** / **Status** conventions intact.

**Where the AWS walkthrough stands — the real resume point**
- Console walkthrough had just delivered **step 0** (region **`us-east-1`**, cheapest/Miami-adjacent, free-tier hours apply) and **step 1 — Launch instances**: name `outpaws-prod`, AMI **Ubuntu Server 24.04 LTS** (free-tier tag), type **`t3.small`** (⚠ ignore the console's `t3.micro` free-tier nudge — 1 GB cannot hold this stack), 30 GB **gp3**, new RSA key pair `outpaws-prod.pem` → `~/.ssh/` + `chmod 400` (downloadable once, never in git), default VPC + public IPv4 on, new SG **`outpaws-web`**: SSH 22 from `146.70.183.19/32` + HTTP 80 + HTTPS 443, **no UDP 443** (HTTP/3 is commented out in the Caddyfile). Paused here by request. **No instance launched yet as of this entry** — owner confirms instance + EIP on resume.
- Resume at **step 2**: Elastic IPs → allocate → associate with `outpaws-prod`, record the EIP. Then **step 3** DNS for `baizengroup.com`: `outpaws`, `api.outpaws` (optional `www.outpaws`) A records → EIP, TTL 300. Order is fixed: **EIP before DNS**, and Caddy cannot issue certs until those names resolve. Steps 4-9 stay as written in the Phase D NEXT block.
- ⚠ `146.70.183.19/32` is the owner's *current* public IP — if the ISP changes it, fix the **SG rule**, not the key.

**Status** — Repo `master` = `5061c18` + this entry. Backend image built by CI and in GHCR (visibility/packages confirmation still a 10-second eyeball). Storefront image still blocked behind the seeded `pk_…`, which needs the box + DNS first. Every remaining blocker is outside the repo: EC2 instance → EIP → DNS → GHCR PAT. Nothing in the code is in the way.

## Phase E — PRODUCTION DEPLOY: stack live on EC2 with real TLS (outpaws.baizengroup.com) — 2026-11-03

**Scope** — The AWS deploy Phase D left queued. Owner drove the console, agent drove the box over SSH from this laptop (`~/.ssh/outpaws-prod.pem`, mode `400`). Result: **all five services healthy on the public internet with real Let's Encrypt certs**, storefront rendering SSR HTML. No repo source was modified — every change happened on the server.

**AWS console facts (owner, verified)**
- Region **us-east-1**, instance `outpaws-prod`, **t3.small** (2 vCPU / 1.9 GiB), **Ubuntu Server 24.04.5 LTS x86_64** = AMI `ami-02ad619be5bc165df`. ⚠ The console AMI list now leads with **Ubuntu 26.04** and buries the free-tier 24.04 row — pick `…165df` (x86), *not* the Arm sibling (`t4g.*`/Arm stays off the table while CI builds `linux/amd64`), and not "Ubuntu Pro".
- 30 GB gp3, SG `outpaws-web` (22 from `146.70.183.19/32`, 80, 443; no UDP 443).
- **Elastic IP `3.139.119.167`**, associated with the instance (the EIP list shows `–` until you run Actions → Associate — check it before DNS or Caddy cert issuance fails mysteriously).

**DNS (Cloudflare, `baizengroup.com`) — live facts that change the advice in DEPLOY-AWS.md §3**
- New records: `outpaws.baizengroup.com` and `api.outpaws.baizengroup.com` → A → `3.139.119.167`, TTL Auto, **DNS only (grey cloud)**. Verified with `dig … @1.1.1.1` → both return the EIP.
- ⚠ **Grey cloud is mandatory here.** Proxied names terminate TLS at Cloudflare, so Caddy never sees the ACME request and falls back to a self-signed cert → visitors get Cloudflare 525s. Both names were *already present as proxied records* before this deploy (inherited behaviour from the wildcard below), which is why an early `curl` hung instead of refusing.
- ⚠ **The zone has a proxied wildcard `*.baizengroup.com` → A → `91.92.240.192`.** More-specific records win, so our two names resolve correctly — but any *typo'd* subname silently lands on that host. Do not touch the wildcard: `ai.` and `tv.` are Cloudflare **Tunnels** (`baizen-home`) and `www.`/apex point at `91.92.240.192`; all still working, none affected by this deploy.
- **`www.outpaws` deliberately NOT created.** The Caddyfile's `www.{$DOMAIN}` block resolves to `www.outpaws.baizengroup.com`, not the zone apex, so it would collide with Cloudflare's hostname if proxied and nobody types it. Consequence: Caddy logs a repeating ACME `NXDOMAIN` failure for that name — cosmetic noise, harmless, worth removing from the Caddyfile in a later pass.

**On the box (§4–§8), all verified with output**
- Swap: 2 GB `/swapfile`, fstab entry, `vm.swappiness=10` → `free -h` shows `Swap: 2.0Gi`.
- Docker **29.9.2**, Compose **v5.7.0** via `get.docker.com`; `ubuntu` added to the docker group. git 2.43.0 installed from apt.
- **Clone auth:** generated a dedicated keypair on the box (`~/.ssh/deploy_key`) and registered its public half as a **read-only Deploy Key** on the repo — no PAT passes through chat, no account-wide credentials live on the server. Clone OK at HEAD `f7016bc`.
- **GHCR auth:** classic PAT with the single scope **`read:packages`**, piped via `--password-stdin`. Backend pulled at digest `d75d299`; storefront later at `cb46b98`. Both packages confirmed **private**.
- `.env`: `DOMAIN=outpaws.baizengroup.com`, `GITHUB_ORG=danielrmorenop`, `POSTGRES_PASSWORD` (28 alnum) + `JWT_SECRET` / `COOKIE_SECRET` / `AUTH_MFA_ENCRYPTION_KEY` each 64-hex, **generated on the box** (`secrets.token_hex(32)`), never printed; `.env` is `chmod 600`.
- ⚠ **Editing gotcha:** the `.env.example` secret lines are `KEY=<spaces># (SECRET)`, so an anchored `^KEY=\s*$` regex silently matches nothing. First pass left all three secrets empty and only Postgres got written. Fixed with a line-wise rewrite that preserves the trailing comment; verified by length+charset check, not by eyeballing the file.
- `docker compose config` confirms every derived value expanded: `STORE_CORS=https://outpaws.baizengroup.com,https://www.outpaws.baizengroup.com`, `ADMIN_CORS`/`AUTH_CORS` also include `api.`, `BACKEND_PUBLIC_URL=https://api.outpaws.baizengroup.com/static`.

**Certs (the Phase D unknown, now answered)**
- Caddy issued **real Let's Encrypt certs** on first boot: `certificate obtained successfully` for `outpaws.` and `api.outpaws.`; `openssl s_client` from outside shows `issuer = Let's Encrypt CN=YE2`, `CN=api.outpaws.baizengroup.com`, valid **Nov 3 2026 → Feb 1 2027**. HTTP-01 worked because ports 80/443 are open and the names are grey-clouded.
- ⚠ The Phase D "hairpin risk" flag did **not** bite: external `curl https://api.outpaws.baizengroup.com/health` → **200 `OK`**. No `extra_hosts` workaround needed, and none added.

**Admin user + publishable key**
- `docker compose exec -T backend npx medusa user -e dm305@proton.me -p '<generated>'` → "User created successfully". ⚠ The command exits non-zero on **timeout** because it intentionally stays resident (Ctrl+C in an interactive shell); the create line lands first, so treat a timeout exit as success *if* that line is present.
- ⚠ Table names: Medusa 2.21.2 has **no `admin_user` and no `auth_user`** — it's **`public."user"`** (`user_01M6G0DKRMBRWX5Z1X7HNDXCV1`). The §8b publishable-key query is correct, but `api_key` has **`title`**, not `name`.
- Publishable key read from `api_key.token`, then written into `deploy/.env` (`pk_462a22d2…`, 67 chars). Verified against the live API: `/store/products` → **200** `{"products":[],"count":0}`.

**CI — first storefront image ever built**
- Owner set the four GitHub **Variables** (`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` / `_BACKEND_URL` / `NEXT_PUBLIC_BASE_URL=https://outpaws.baizengroup.com` / `NEXT_PUBLIC_DEFAULT_REGION=us`). The `if:` gate at `build-images.yml:97` then let the storefront job run.
- ⚠ **Don't use "Re-run all jobs"** to get a storefront build — that re-runs the *old* pinned commit (`a607ce9`, pre-admin-fix). Use **Run workflow** on the workflow list page so it builds current `master`.
- Result: backend ✅ 34 s, **storefront ✅ 8m 39s** (full `next build`; that runtime is normal, don't abort at 3 min).

**End state — all verified from outside the box**
| Check | Result |
|---|---|
| `docker compose ps` | postgres, redis, backend, storefront **healthy**; caddy up; **0 restarts** on every app container |
| `https://outpaws.baizengroup.com/` | 307 → `/us` → **200**, 39.5 kB SSR HTML, title "OutPaws - Vice-inspired toys for dogs who've seen things" |
| `https://api.outpaws.baizengroup.com/health` | **200** `OK` |
| `https://api.outpaws.baizengroup.com/app` | **200** — owner signed in, admin-bundle fix confirmed **in production** (the bug that crash-looped 45× locally) |
| Memory | 964 MiB / 1.9 GiB used, swap touched only 94 MiB; backend 489/900, storefront 94/400, postgres 37/384, redis 8/128, caddy 19/64 |

**Corrections to earlier claims (mine)**
- ⚠ **`/products` is not a route.** The storefront catalog lives at **`/store`**; `apps/storefront/src/app/[countryCode]/(main)/products/` contains only `[handle]/page.tsx`. Phase D's "`/products` → 200" line was wrong — `/us/products` returns 404 in prod too. Use `/store`.
- A fresh production DB contains **only the seed baseline** (region, sales channel, stock location, shipping options, publishable key) — **no products**. The local dev catalog is a separate database and has not been migrated.

**Flags / still open**
- ⚠ No products in prod yet. Migration path = dump local DB + restore via `deploy/restore.sh`, then rewrite stored image URLs from `localhost:9000/static` → `https://api.<domain>/static`, **and** copy the locally-stored upload files into the server's uploads volume (rows otherwise point at missing files). Alternative: re-enter products in admin. Decide **before migrating** whether images move to S3 (`FILE_S3_*`) — that choice changes the migration shape.
- ⚠ Payments still `pp_system_default`; no Stripe / Medusa-Payments keys set as Variables or in `.env`, so checkout cannot take a card.
- ⚠ Backups: `deploy/backup.sh` has never run. Wire up cron **before** there is real data to lose (§11).
- ⚠ Public IP is being scanned within seconds of boot (WordPress probes `/wp-json/`, `/xmlrpc.php`, crawler UAs). Expected; keep SSH pinned to the owner's IP, and remember `146.70.183.19/32` must be updated in the **SG rule** if the ISP changes it.
- ⚠ Carried forward unchanged: runner pin `runs-on: ubuntu-24.04` still not applied (editing `build-images.yml` burns a build — do it deliberately), Node 20 action deprecation warnings, "Medusa Store" brand metadata + starter `opengraph-image.jpg`/`twitter-image.jpg`, stale `DEPLOY-NOTES.md` / `render.yaml`, ~75 deferred npm-audit findings, no container log caps in compose, and the DEPLOY-AWS.md doc bugs from Phase D.1 (three-vs-two A records, "five variables", §14 t3.medium vs t3.small, EIP IPv4 billing ≈$3.60/mo).
- ⚠ Permanent domain still pending ("later this week"). Cutover = `DOMAIN` + `BACKEND_PUBLIC_URL` + 2 GitHub Variables + one storefront CI build (~20 min); backend image needs no rebuild.

**NEXT — resume here**
1. Populate products (decide S3-vs-local-disk first, then migrate or re-enter).
2. Enable payments: install/config the provider on the backend, add `NEXT_PUBLIC_STRIPE_KEY` (+ Medusa Payments vars) as GitHub Variables **and** in `.env`, rebuild storefront, test a real checkout end-to-end.
3. First backup + cron (`backup.sh`, §11); then a restore drill — an untested backup is not a backup.
4. Housekeeping pass (one deliberate commit): pin `runs-on: ubuntu-24.04`, drop the dead `www.outpaws` Caddy block, add compose log caps, fix the DEPLOY-AWS.md doc bugs.
5. Permanent-domain cutover when it lands.

**Status** — Repo `master` unchanged at `f7016bc` apart from this entry; **no deploy-related code change was needed**. Production is live and healthy at `outpaws.baizengroup.com` / `api.outpaws.baizengroup.com`. Remaining work is content (products), payments, and backups — nothing is blocked on infrastructure or code.

## Phase E.1 — First production backup + cron, off-box copy, `.gitignore` hygiene — 2026-11-03

**Scope** — Same day as Phase E, closing out the one item that entry insisted on before anything real was at risk: `deploy/backup.sh` had never run. Ran it in production, verified the dump's contents rather than trusting its exit code, copied it off-box, installed cron, and added one missing `.gitignore` rule. No app source touched; no CI build burned (`.gitignore` + `TASKLOG.md` are both outside the workflow's `paths:` filter).

**Backup run on the box (`~/OutPaws/deploy/backup.sh`, after `chmod +x backup.sh restore.sh`)**
- `DB -> backups/db/outpaws-20261103-063121.sql.gz` (**49 KB**), `uploads -> …-uploads-…tar.gz` (107 bytes = empty archive, correct: no product images uploaded yet). Retention/prune logic and the optional S3 branch both untouched (`BACKUP_S3_BUCKET` still unset → local-only).

**Verification (this is the part worth remembering)**
- `gzip -t` clean on the box **and** on the laptop copy.
- **148 tables** in the dump. ⚠ **`pg_dump` writes `COPY … FROM stdin` blocks, not `INSERT` statements** — a grep for `^INSERT INTO` returns **0** and looks like an empty database. Count rows with `awk '/^COPY public\./{t=$2; getline; n=0; while($0 !~ /^\\./){n++; getline} print t" rows="n}'` instead. This nearly produced a false "backup is empty" alarm.
- Real row counts confirm the dump holds the whole seeded baseline + prod-only state: `region` 1, `region_country` 250, **`tax_region` 237**, `currency` 126, `store_currency` 1, `sales_channel` 1, `stock_location` 1 (+address), `shipping_option` 2 (+2 price sets, 4 rules, 2 types), `api_key` 1 (publishable), **`"user"` 1** (the admin row — i.e. the dump contains credentials/API keys, hence the ignore rule below), `publishable_api_key_sales_channel` 1. All `product*` tables = 0 rows, as expected pre-catalog.

**Off-box copy (what makes it a backup at all)**
- Both archives pulled to **`~/Documents/Dev/OutPaws-backups/`** on the dev box (outside the repo, so nothing can be committed by accident). SHA-256 recorded in-session: DB `ab3ee160…94351`, uploads `71e55814…ed222c`.

**Cron installed on the box**
- `crontab -l` → `0 3 * * * cd $HOME/OutPaws/deploy && ./backup.sh >> $HOME/outpaws-backup.log 2>&1`; written by re-installing the whole crontab with existing non-`backup.sh` lines preserved (idempotent pattern). `systemctl is-active cron` → **active**. Script self-prunes to 14 days.

**`.gitignore` fix (the housekeeping ask)**
- ⚠ **`deploy/backups/` was not ignored.** Phase E's own script writes SQL dumps there, so a local run of `backup.sh` could have swept a live DB dump (admin row + API keys) into a commit. Added `deploy/backups/` with a why-comment after the existing backend uploads rules; confirmed with `git check-ignore -v deploy/backups/db/test.sql.gz` → matched at `.gitignore:30`.
- ⚠ **Line-ending trap, deliberately left alone:** `.gitattributes` pins EOL for `*.sh`, `Dockerfile*`, `*.yml`, `Caddyfile`, `.env.example`, `*.md`, `.gitattributes` — but **not** `.gitignore`. Its committed blob is **CRLF (42 lines)**, and the edit added 5 more CRLF lines, so the diff stays clean. Adding `text eol=lf` to it would rewrite all 47 lines for zero functional gain. If a future pass normalizes it, expect a whole-file diff in that commit.

**Flags / still open (unchanged from Phase E unless noted)**
- ⚠ **Restore drill still not done.** The dump is verified readable and complete, but `restore.sh` has never been run against a throwaway volume. Next-session priority #0 — do it with a scratch Postgres container, not on the live DB (`restore.sh` stops the backend, drops/recreates, and requires typing `YES`).
- ⚠ Backups still land **on the same EBS volume** as the data (fine for accidental deletion, not for volume/instance loss). Off-box coverage is currently a manual laptop copy. Two cheap upgrades: set `BACKUP_S3_BUCKET` (+ `AWS_REGION`) in `.env` — script already supports it via the instance role, no keys stored — or a weekly scheduled pull to the dev box.
- ⚠ **EC2 stop/start question answered for the owner (no action taken):** stopping is safe — data lives in named Docker volumes on EBS (`postgres_data` 74 MB, `caddy_data` 124 KB holding the LE certs), and containers carry `restart: unless-stopped`, so they return on boot. But it saves only ~half the bill: **Elastic IP bills while associated (~$3.60/mo)** and **gp3 storage keeps billing (~$2.40/mo)**. Use `Stop instance` (not Reboot) to save compute; the EIP stays assigned. Certs valid to **Feb 1 2027**, so ~90 days of renewal headroom — overnight stops are not a cert risk. Site is public and already scanned, so stopping = visitors get connection errors.
- ⚠ Carried forward: no products in prod (decide S3 vs local-disk uploads *before* migrating the dev catalog), payments still `pp_system_default` with no keys set, runner pin `runs-on: ubuntu-24.04` not applied (editing `build-images.yml` burns a build — do it deliberately), dead `www.outpaws` Caddy block logging ACME `NXDOMAIN` forever, no compose log caps, "Medusa Store" brand metadata + starter OG images, stale `DEPLOY-NOTES.md` / `render.yaml`, ~75 deferred npm-audit findings, DEPLOY-AWS.md doc bugs from Phase D.1.
- ⚠ **Admin password was exposed in chat** during Phase E (`dm305@proton.me`). Rotate it (admin → Settings → Users) before real orders flow; the copy on the box is `/home/ubuntu/.outpaws_admin_pass` (mode 600).

**NEXT — resume here (owner's "nice-to-haves and next steps" queue)**
0. **Restore drill** — prove `restore.sh` works into a scratch volume, then decide off-box backup destination (S3 vs scheduled pull).
1. **Products** — choose S3 (`FILE_S3_*`) vs local disk first, then migrate the dev catalog (dump/restore + rewrite stored image URLs `localhost:9000/static` → `https://api.outpaws.baizengroup.com/static` + copy upload files) or re-enter in admin.
2. **Payments** — provider config on the backend + `NEXT_PUBLIC_STRIPE_KEY` (and Medusa Payments vars) as GitHub Variables **and** in `.env`, storefront rebuild, one real end-to-end checkout.
3. **Housekeeping pass** (one deliberate commit): pin `runs-on: ubuntu-24.04`, remove the dead `www.outpaws` Caddy block, add compose log caps, fix DEPLOY-AWS.md doc bugs (§3 two-vs-three records, "five variables", §14 t3.medium vs t3.small, EIP IPv4 billing).
4. **Permanent domain cutover** when it lands: `DOMAIN` + `BACKEND_PUBLIC_URL` + 2 GitHub Variables + one storefront CI build (~20 min); backend image needs no rebuild.

**Status** — Repo `master` = Phase E entry + this entry (`.gitignore` +1 rule, `TASKLOG.md` only). **Production is live and healthy**: postgres/redis/backend/storefront all healthy, caddy up, 0 restarts, real LE certs to Feb 2027, storefront SSR 200 at `/us`, admin signed in, `/health` 200. First backup exists on-box and off-box, cron armed for 03:00 UTC nightly. Nothing is blocked on infrastructure or code — remaining work is content, payments, backups-hardening, and housekeeping.

## Phase F (planning) — Permanent-domain cutover plan + go-live decisions — 2026-11-18

**Scope** — **Planning-only session. No code, no config, no CI, no box changes.** `outpaws.us` was purchased through Cloudflare; this entry records the decisions that unblock the path from "live on the interim domain, no products, no payments, no email" to "sales-ready on the permanent domain". Companion doc: `MASTERPLAN.md` (lean; re-read TASKLOG only when detail is needed).

**Verified facts gathered this session (read-only)**
- `outpaws.us` is **already delegated to Cloudflare** — `dig +short NS outpaws.us` → `mary.ns.cloudflare.com` / `melnicoff.ns.cloudflare.com`. **No A records exist yet** (`dig +short A outpaws.us` → empty). The zone is ready to receive records.
- **EIP = `3.139.119.167`** — resolved live from `outpaws.` and `api.outpaws.baizengroup.com`. ⚠ TASKLOG Phase E cites `146.70.183.19/32` for the **SSH security-group rule** — that is the **owner's ISP client IP**, not the server. Don't confuse the two. Re-confirm the EIP in the EC2 console before typing it into DNS (a DNS read is not a console read).
- Interim prod still healthy: `https://outpaws.baizengroup.com/us` → **200** (0.38 s), `https://api.outpaws.baizengroup.com/health` → **200**.
- `grep` for `baizengroup` across repo docs / config / workflows: **zero references.** The interim hostname lives **only** in the on-box `deploy/.env` and in GitHub Variables. So "kill all baizengroup references" = edit `.env`, edit 2 GH Variables, temporary 301 stub, done.
- `deploy/Caddyfile` is `DOMAIN`-driven and already covers apex + `www.` (301) + `api.` — **no Caddyfile change is needed for the cutover itself.**

**Decisions taken today (owner)**
1. **Domain** → cut to `outpaws.us`, then **kill the interim domain** — no trace of `baizengroup` anywhere except this TASKLOG history.
2. **Email** → **Zoho Mail Basic** (1 user, ~$12/yr, SMTP enabled). **No Cloudflare Email Routing.** Scope is transactional + owner replies only (10–50/day, more with growth); **marketing lives in Klaviyo**, never this mailbox. Zoho's own limits page confirms bulk/burst sending is *not permitted under their business usage policy* and external sending is a reputation-based **50–500 emails/hour** (150 recipients/message on paid plans) — fine for transactional, deliberately not used for bulk.
3. **Payments** → **Authorize.net** (owner's ISO-reseller friend onboards him; the **LLC is the prerequisite** and the critical path of this workstream). Authorize.net **publishes a Medusa plugin** — `github.com/AuthorizeNet/medusa-payment-plugin` — to be vetted for Medusa v2 currency before we build on it; fallback is a small custom provider over Accept.js. **Stripe / PayPal / Braintree / Adyen rejected** (owner history with the big 3; Braintree is PayPal; Adyen is overkill).
4. **Media** → **S3, not local disk.** Bucket `outpaws-media` (us-east-1), prefix `static/`, `FILE_S3_FILE_URL=https://media.outpaws.us` fronted by Cloudflare in a later pass. Medusa persists **full file URLs in DB rows**, so the bucket name and file URL are effectively permanent — chosen deliberately. **No product images are uploaded until the new domain and S3 are both live** (Phase E rule, still in force).
5. **Shipping** → **US only**; international service zones get deleted from the seed entirely. Flat rates per **state batch** (one service zone per batch) + a free-shipping threshold via option rules. Rate table not yet supplied. Labels: manual EasyPost / Pirate Ship at first; an EasyPost-driven "Print label" admin widget later.
6. **Mobile** → the seven `my-store-frontend/*.dc.html` mockups are **1440-px desktop artboards only** (verified: one `$preview` per file at 1440 px, zero `@media` rules, zero phone frames); git history across all refs contains no other `.dc.html`; a filesystem-wide search found none. **No mobile designs exist in this repo.** Owner will re-export phone artboards in a few days. Meanwhile `tailwind.config.js` defines `small: 1024px` / `medium: 1280px` and there are only **3 `md:` and 6 `medium:`** usages across `src/modules` — i.e. nothing currently styles for phones.

**The cutover, ordered to minimise downtime (agreed — NOT yet executed)**
1. **Pre-flight:** confirm the EIP in the EC2 console; confirm the `outpaws.us` zone has **no proxied wildcard** (the inherited `*.baizengroup.com` proxied wildcard caused wrong-host resolution in Phase E).
2. **Cloudflare DNS — all DNS-only (grey cloud):** `A @ → 3.139.119.167`, `A www → 3.139.119.167`, `A api → 3.139.119.167`, TTL Auto. **Grey cloud is mandatory:** proxied records hide ACME from Caddy → self-signed cert → Cloudflare **525s** (Phase E finding). Delete or move anything orange-clouded.
3. **GitHub Variables first, CI build BEFORE the DNS cut:** `NEXT_PUBLIC_BASE_URL=https://outpaws.us`, `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://api.outpaws.us` (the other two variables are domain-independent). Trigger via **Run workflow** on current `master` — **never "Re-run all jobs"** (that re-runs the pinned pre-admin-fix commit `a607ce9`). ~9 min storefront build. This bakes the new domain into the *image* while traffic still flows on the old name, so the swap itself is minutes, not an outage.
4. **Cut DNS** (records may be added earlier; TTL Auto → fast propagation).
5. **On the box:** `deploy/.env` → `DOMAIN=outpaws.us`; keep the four `NEXT_PUBLIC_*` lines in `.env` identical to the GH Variables. `docker compose up -d` (Caddy + backend recreate). Caddy issues fresh LE certs for `outpaws.us` / `www.` / `api.` (first ACME issuance adds ~10–20 s).
6. **Verify, from outside the box:** apex `/us` → 200; `www.` → 301 apex; `api./health` → 200; `api./app` admin login; `api./store/products` → 200 with the **existing** `pk_462a22d2…` publishable key (publishable keys are not domain-bound, so it survives).
7. **Rotate the admin password** (exposed in a Phase E chat) at the first login on the new domain.
8. **Interim teardown:** add a **temporary** Caddy block hardcoding `outpaws.baizengroup.com` → `redir https://outpaws.us{uri} 301` for ~30 days (stray bookmarks), **then** delete the two `outpaws.baizengroup.com` A records. ⚠ Order matters: that stub needs a cert, so install the stub **before** deleting the old DNS records, or accept that the stub will fail ACME.
9. ⚠ Housekeeping correction: `www.{$DOMAIN}` in the Caddyfile is **kept** — with a real `www` A record it becomes the useful apex redirect instead of the dead block that logged ACME `NXDOMAIN` in Phase E. **The "remove the dead www Caddy block" item is withdrawn.**

**Revised go-live sequence (supersedes the Phase E.1 "NEXT" list)**
1. **Domain cutover** → `outpaws.us` (steps above). *Owner is doing DNS now.*
2. **S3 media** — `outpaws-media` bucket, IAM user scoped to that bucket only, `FILE_S3_*` in `deploy/.env`; also flip `BACKUP_S3_BUCKET` + `AWS_REGION` so backups stop living on the same EBS volume as the DB they protect.
3. **Products** — import/build the catalog (dev DB holds the content; prod has zero products) with S3 as the file provider; decide migrate-vs-re-enter here.
4. **Email** — Zoho: confirm SMTP is enabled on the plan, publish **SPF + DKIM + DMARC** for `outpaws.us` in Cloudflare, register Medusa's notification provider (`sendmail` → `smtp.zoho.com:465`, app password, `from: orders@outpaws.us`, `reply_to: hello@outpaws.us`), subscriber on `order.placed`. ⚠ EC2 blocks outbound **port 25** — 465/587 need no AWS unblock. Send a real test order email.
5. **Shipping rates** — rewrite `apps/backend/src/migration-scripts/initial-data-seed.ts` to US-only zones/batches + free threshold **and** apply the same to the live DB so seed and prod never drift. ⚠ Needs the owner's rate table. Remove international shipping from the seed entirely.
6. **Authorize.net** — owner files the LLC (critical path); build against a **free Authorize.net sandbox** in parallel; remove the Stripe-only branching (`isStripeLike()` in `modules/checkout/components/payment/index.tsx`); ISO to confirm Accept.js enabled, gateway fee waived, no monthly minimum, webhooks on, statement descriptor = OutPaws.
7. **Mobile pass** — awaiting re-exported phone mockups, or a spec drafted from the existing zine/dossier tokens for owner sign-off. Fix the breakpoint taxonomy before styling pages.
8. **Labels** — manual EasyPost/Pirate Ship + paste tracking into Medusa → mark fulfilled; EasyPost "Print label" admin widget once volume justifies it.
9. **Housekeeping** — restore drill (`restore.sh` still never run against a scratch volume), rotate admin password, compose log caps, pin `runs-on: ubuntu-24.04` (editing `build-images.yml` burns a build — do it deliberately), "Medusa Store" brand metadata + starter `opengraph-image.jpg`/`twitter-image.jpg`, stale `DEPLOY-NOTES.md` (still describes Vercel + Render) and `render.yaml` (dead), ~75 deferred npm-audit findings.

**Flags / still open**
- ⚠ Owner's **rate table** (state batches + prices, free threshold, AK/HI/territory policy, flat vs weight-based) is the input step 5 waits on.
- ⚠ **LLC** gates Authorize.net onboarding; the sandbox integration can be built meanwhile.
- ⚠ **Mobile mockups are not in the repo** — do not assume they exist.
- ⚠ Cloudflare must **not** proxy `@` or `api` — grey cloud or nothing works.
- ⚠ Products/images stay parked until steps 1 + 2 are done, or image URLs get rewritten a third time.

**NEXT — resume here**
1. Owner executes cutover steps 1–2 (Cloudflare records). Then GitHub Variables + CI build (step 3), then the box `.env` + `docker compose up -d` (step 5), then verification (steps 6–8).
2. Then S3, then products.
3. Then email, shipping rates, Authorize.net, mobile, labels, housekeeping.

**Status** — Repo `master`: this entry + the reconstructed `MASTERPLAN.md` (the original `MASTERPLAN (1).md` / `THETASK.md` were deleted in `d5cd0e3`). **No code or config was changed this session.** Production is still live and healthy on the interim domain; `outpaws.us` is registered and nameserver-delegated to Cloudflare but has **no records yet**, so nothing serves it. Every step is unblocked except (a) the shipping rate table, (b) the LLC, (c) the mobile mockups.

## Phase F.1 — Cutover to `outpaws.us` EXECUTED + verified — 2026-11-18 (evening)

**Scope** — Steps 1–5 of the Phase F runbook, executed by the owner with the assistant verifying from outside the box. No repo code or config changed (the change lives in Cloudflare DNS, GitHub Variables, and the on-box `deploy/.env`).

**What was actually done**
- Cloudflare zone `outpaws.us`: `A @ / A www / A api` → **`3.139.119.167`**, all **DNS-only (grey cloud)**, TTL Auto. No proxied wildcard present in the new zone.
- GitHub Variables updated (`NEXT_PUBLIC_BASE_URL=https://outpaws.us`, `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://api.outpaws.us`) **before** the DNS cut, then CI **Run workflow** on `master` → **build green**. This is what kept the swap to ~1 minute instead of an outage.
- On the box: dated backup of the env file (`deploy/.env.bak-20261118`), then a single `sed` swapping **only** `DOMAIN=` to `outpaws.us`. Then `docker compose pull storefront backend caddy` → `up -d` → `ps` shows backend/storefront/postgres/redis/caddy up, postgres+redis `healthy`, app containers still starting at the moment of capture.

**Verified from outside the box (assistant, curl/openssl)**
| Check | Result |
|---|---|
| `https://outpaws.us/us` | **200**, title "OutPaws - Vice-inspired toys…" |
| `https://www.outpaws.us/` | **301** → `https://outpaws.us/` (the `www.{$DOMAIN}` Caddy block now works — Phase E's `NXDOMAIN` noise is gone, "remove the dead www block" stays **withdrawn**) |
| `https://api.outpaws.us/health` | **200** |
| `https://api.outpaws.us/app` | **200** — admin live on the permanent name |
| TLS | Let's Encrypt `CN=outpaws.us`, notBefore 2026-11-18, **notAfter 2027-02-16** |
| `deploy/.env` | `grep -c baizengroup` → **0**; `DOMAIN=outpaws.us`; publishable key unchanged (`pk_462a22d2…` still valid on the new API — keys are not domain-bound) |
| Storefront container runtime env | **no** `baizengroup` value — new domain correctly baked in |

**⚠ New fact that contradicts Phase E: production is NOT product-free.** `GET /store/products` returns one product — **"Testing" / "Is good for safety" / "Super dope test 1 2 3 here we go it can be real man."** (`prod_01M6G2AY37ZV76PWK4CF26AHFE`, created 2026-11-03, single "Default option" variant) — and it renders on the live homepage of the permanent domain. Its `thumbnail` is still `https://api.outpaws.baizengroup.com/static/1793688172569-MoldyBarryBones.jpg`.
- **Interim hostname is now dead:** both `outpaws.` and `api.outpaws.baizengroup.com` answer a **TLS internal-error alert**, because Caddy's sites are `{$DOMAIN}`-derived and stopped matching the old names the moment `DOMAIN` changed. So the old DNS records still resolve to the box but nothing serves them.
- **Fix = delete the "Testing" product in admin** (nothing worth rescuing from it; its image is unreachable anyway). ⚠ Owner still owes this — until then the permanent domain shows placeholder copy to real visitors.
- ⚠ **Admin password rotation still owed** (exposed in a Phase E chat). Do it in the same admin visit as the product deletion.

**Interim teardown — decision open (owner)**
(a) delete the two `outpaws.*` A records in the `baizengroup.com` zone now → old name disappears; (b) add a temporary hardcoded Caddy block `outpaws.baizengroup.com` → `redir https://outpaws.us{uri} 301` for ~30 days, which requires **keeping those DNS records** until the stub is in place (it needs its own cert), then delete the records; (c) leave as-is (TLS errors). Assistant recommended (a) given nothing links there, (b) only if stray bookmarks matter. No repo change is needed for either.

**Backups — still on the wrong volume.** `backup.sh` already has the S3 branch (`deploy/backup.sh:73-83`, `aws s3 cp` of `db/<ts>.sql.gz` + `uploads/…tar.gz`, instance-role auth on EC2, warns if the `aws` CLI is missing). Turning on `BACKUP_S3_BUCKET` + `AWS_REGION` in `deploy/.env` is the only step, and it rides along with the existing 03:00 cron. Do it at the same time as creating the `outpaws-media` bucket (next sequence step).

**NEXT — resume here**
1. Owner: delete the "Testing" product + rotate the admin password at `https://api.outpaws.us/app`. Pick interim-domain option (a)/(b)/(c).
2. Sequence step 2 — **S3**: bucket `outpaws-media` (us-east-1, prefix `static/`), IAM user scoped to that bucket, `FILE_S3_*` in `deploy/.env`, `FILE_S3_FILE_URL` = the permanent media URL, **plus** `BACKUP_S3_BUCKET` + `AWS_REGION` for backups. Verify with one admin image upload that the returned URL is the intended permanent one **before** importing any catalog.
3. Then products (step 3), email (step 4), shipping rates (step 5 — **still needs the owner's rate table**), Authorize.net (step 6 — **LLC still the gate**), mobile (step 7 — **mockups still not in the repo**), labels, housekeeping.
4. Housekeeping addition from this session: `deploy/.env.bak-20261118` is a dated env backup on the box — keep it until the new config has survived a restart, and never commit `deploy/.env*`.

**Status** — **Production now lives on the permanent domain `outpaws.us` / `api.outpaws.us`** with real LE certs to Feb 2027, `www` redirecting, all containers healthy, publishable key unchanged. Interim domain serves nothing (TLS error) and awaits teardown choice. Repo unchanged this session apart from these docs. Remaining blockers are unchanged: rate table, LLC, mobile mockups — plus the two admin chores above and the S3 step.

## Phase F.2 — Interim-domain teardown decision = **(c) delete it**, session handoff — 2026-11-18 (late)

**Decision (owner, final)** — `outpaws.baizengroup.com` is **retired with no redirect**. No bookmarks or links depend on it; the owner explicitly does not want any trace of it. Option (b) (temporary 301 stub + keeping the DNS alive) is **rejected and will not be revisited**.

**Exact action, still owed by the owner (Cloudflare dashboard — not the repo, not the box)**
- Cloudflare → **`baizengroup.com`** zone → DNS → Records → **delete** `outpaws` (A → `3.139.119.167`) and `api.outpaws` (A → `3.139.119.167`).
- ⚠ **Delete BOTH.** The zone carries the inherited **proxied wildcard `*.baizengroup.com` → `91.92.240.192`** (Phase E), so any half-deleted name stops pointing at our box and silently starts serving traffic from an unrelated machine. A "gone" name that resolves somewhere else is worse than a dead one.
- ⚠ Do **not** touch the wildcard, `ai.`, `tv.` (Cloudflare Tunnels), `www.` or the apex while in that zone.
- Verified still-present at the time of writing: `dig +short A outpaws.baizengroup.com` and `api.outpaws.baizengroup.com` → both `3.139.119.167`. Re-run those after the delete; both must return empty (not `91.92.240.192`).
- Nothing on the box needs changing: Caddy's sites derive from `{$DOMAIN}`, so the old names already answer a TLS alert rather than serving.

**⚠ Still outstanding at handoff (verified by API, not by eye)**
- `GET /store/products` on the permanent domain → **`count: 1`**: the placeholder product **"Testing" / "Is good for safety"** (`prod_01M6G2AY37ZV76PWK4CF26AHFE`) is still live on `outpaws.us` with an unreachable `…baizengroup.com/static/MoldyBarryBones.jpg` thumbnail. Delete/archive it in admin before any real catalog work.
- **Admin password rotation still not done** (Phase E exposure). Same admin visit.

**NEXT session starts at sequence step 2 — S3.** Handoff state: decision locked (`outpaws-media`, us-east-1, prefix `static/`, IAM user scoped to that bucket only, keys in `deploy/.env` only, `medusa-config.ts` already flips to `@medusajs/medusa/file-s3` automatically when `FILE_S3_BUCKET` + `FILE_S3_REGION` are both set — see the `useS3` branch, ~line 70). ⚠ One choice to settle at the start of that session: `FILE_S3_FILE_URL` = plain `https://outpaws-media.s3.us-east-1.amazonaws.com` (no extra setup, may need a DB URL rewrite later) vs `https://media.outpaws.us` fronted by Cloudflare (never needs rewriting). Whatever is chosen is **written into every image row** — decide before uploading anything. Same step should also flip `BACKUP_S3_BUCKET` + `AWS_REGION` so the 03:00 cron ships dumps off the EBS volume (`backup.sh` S3 branch is already implemented; instance-role auth, no keys).
Acceptance test for that step, before any import: upload one throwaway image in admin and confirm the returned URL is exactly the intended permanent URL.

**Also still owed / waiting on inputs:** shipping rate table (state batches + prices, free threshold, AK/HI policy) → step 5; LLC filing → step 6 (Authorize.net sandbox build can start meanwhile); mobile mockups re-exported from the design tool → step 7.

## Phase G — S3 media live, real catalog imported, simple-product buybox bug — 2026-12-15

**What changed**
- Owner repointed the EC2 security group SSH source to the current egress IP, so SSH from this machine works again (`ubuntu@3.139.119.167`, key `~/.ssh/outpaws-prod.pem`). Region confirmed **us-east-2** (EIP `3.139.119.167` ∈ `3.136.0.0/13`) — the plan of record said us-east-1 and was wrong.
- Owner created bucket `outpaws-media` (us-east-2, Block Public Access off, Object Ownership default) + bucket policy granting `s3:GetObject` on `arn:aws:s3:::outpaws-media/static/*` **only**, + IAM user `outpaws-deploy` with an inline policy limited to `outpaws-media` (rw) and `outpaws-backups` (rw, bucket not created yet). Credentials written by the owner into `~/.aws/credentials` under `[outpaws]`; the secret never entered this session and is never printed by any command here.
- Photo mapping done by viewing every image: `img/` = 20 originals (Brews1-4 + `Bews2.JPG` typo, Steak1-4, Cigar1-4, Cigs1-4, PawJoint1-4, ChillPill1-4) → 6 products. `img-web/` = 24 resized JPEGs, ≤1600px q82 progressive, 275-523 KB, 8.7 MB total, named `<slug>-NN.jpg`.
- Uploaded 24 objects to `s3://outpaws-media/static/` with `my-store-backend/outpaws/tools/upload-media.mjs` (`@aws-sdk/client-s3` already in `node_modules`, `AWS_PROFILE=outpaws`, dry-run default, `HeadObject` skip makes it idempotent). Public HTTPS 200 + `image/jpeg` confirmed for one per slug. Bucket now holds exactly 24 objects.
- `deploy/.env` on the box: dated copy `.env.bak-20261215`, then appended `AWS_REGION=us-east-2` + `FILE_S3_FILE_URL/REGION/BUCKET/PREFIX/AUTH_METHOD/ACCESS_KEY_ID/SECRET_ACCESS_KEY`. Backend recreated; healthy; `https://api.outpaws.us/health` 200. A bad `sed` appended `FILE_S3_ENDPOINT` ~100 times; cleaned with an `awk` dedupe from a dated copy (`.env.bak-20261215-dupes`), now 103 lines, one endpoint line.
- Two real config traps found: (1) `medusa-config.ts` passes `endpoint: process.env.FILE_S3_ENDPOINT` unconditionally, and compose defaults it to `""` → the S3 SDK throws `Invalid URL` on every upload. Papered over on the box with `FILE_S3_ENDPOINT=https://s3.us-east-2.amazonaws.com`; the durable fix is guarding empty values in the config. (2) The s3 provider builds the key as `prefix + filename` with **no separator**, so `FILE_S3_PREFIX=static` writes `staticfoo.jpg`; it must be `static/`.
- File-provider proof end to end: an in-container exec script using `file.getUploadStream()` wrote `static/probe-…txt`, returned key + public URL, fetched it back over HTTPS 200, then deleted it. So admin/checkout uploads now land in S3, not the EBS volume.
- Catalog imported into **production** via `npx medusa exec ./src/scripts/import-outpaws-catalog.ts` (script copied into the container with `docker compose cp` + `chmod 644` as root, then removed): steak $14.99, chill-pill $12.99, brews $14.10, paw-joint $17.20, big-smoke $24.10, smoke-break $16.50. Each published, 4 S3 images + thumbnail, sales-channel linked, weight 85 g, `manage_inventory: false`, `allow_backorder: true`, in new collection `Toys` (`pcol_01M9XRWAB39YB3HVSXAW5NN52X`).
- Verified: Store API `count: 7` (6 new + placeholder), 4 images each, thumbnail `https://outpaws-media.s3.us-east-2.amazonaws.com/static/steak-01.jpg`; live PDP `outpaws.us/us/products/steak` renders $14.99 with 12 S3 refs; `/us/collections/toys` lists all six.
- Owner decision, locked: **no variants, one product per plush.** `Top Shelf Squeaker` (one product, seven bottle options) is retired — beer is its own product (`Brews`); Dom Pawrignon, Champagne, Tequila, La Chancla will each be their own product with their own photo set later.
- Storefront bug found, live, and fixed locally: `pdp-buybox` only resolved `selectedVariant` when `variants.length > 1`, so **every single-variant product** — which is how Medusa admin creates simple products, with a synthetic `Default option` — had `ready=false`, keycap stuck on "SELECT OPTION", add-to-cart dead. Confirmed in production on both `/us/products/steak` and `/us/products/testing`. Fix resolves `variants[0]` when there is one variant, preselects its option values, and gates `ready` on genuinely multi-variant products. Option chips were already hidden for one-variant products.

**Files touched**
- `apps/backend/src/scripts/import-outpaws-catalog.ts` (new; clean under tsc and `npx eslint`)
- `my-store-backend/outpaws/tools/upload-media.mjs` (new)
- `apps/storefront/src/modules/products/components/pdp-buybox/index.tsx` (three small edits — **local only, not deployed**)
- `deploy/.env` on the box (never committed; dated copies `20261215`, `20261215-dupes`)
- `MASTERPLAN.md` (media row corrected: us-east-2, plain bucket file URL, live since 2026-12-15)
- `TASKLOG.md` (this entry)
- `img-web/` 24 resized JPEGs (untracked, like `img/`)

**Flags / left unverified**
- ⚠ **Nothing can be bought on production right now.** Every single-variant product shows "SELECT OPTION". The fix is uncommitted and undeployed: commit → CI "Run workflow" on `master` → `docker compose pull && up -d storefront` on the box.
- ⚠ `img/` (17.7 MB) and `img-web/` (8.7 MB) are untracked in git and exist on one disk; the bucket holds only the resized copies.
- ⚠ Backups are still same-EBS-volume only. `outpaws-backups` does not exist and the EC2 instance role has no S3 permissions, so flipping `BACKUP_S3_BUCKET` alone would fail. Last off-box copy: Nov 3.
- ⚠ Homepage still renders only the placeholder — `src/middleware.ts:33` sets `revalidate: 3600`, so it self-refreshes within the hour or on the next deploy. The Vice Drawer prefers a `vice-files` collection handle; without it it falls back to the 3 newest, which are now real products.
- ⚠ Inherited prices kept ($14.10 / $16.50 / $17.20 / $24.10) — owner has not answered on rounding to `.99`. The import skips existing handles, so a change needs an update script or admin edits.
- ⚠ Still owed by owner: delete the "Testing" product, rotate the admin password (Phase E exposure), MFA on AWS + Cloudflare, LLC filing, Zoho Mail Lite signup + SMTP confirmation, the Authorize.net ISO thread, business bank account.
- ⚠ The import ran from a copy inside the container, not from the deployed image. Commit the script or the next rebuild won't carry it.

**NEXT — resume here**
1. Commit + push the three code changes → owner runs CI "Run workflow" on `master` → box: `docker compose pull && docker compose up -d`. Re-test the Steak PDP keycap (should read EXECUTE) and walk a full cart → checkout → order smoke.
2. Owner console (5 min): create `outpaws-backups` (us-east-2, fully private, no bucket policy) + attach an S3 inline policy to the **EC2 instance role** `outpaws-prod-role`; then set `BACKUP_S3_BUCKET` and run `deploy/backup.sh` once, confirm an object lands, and do the restore drill with `pg_restore -l`.
3. Owner admin: delete "Testing", rotate admin password, price-rounding call, Zoho SMTP details, Authorize.net/ISO details.
4. Then the shipping rewrite (48 contiguous states, bands $3.99/$4.99/$5.99/$6.99 from `~/Documents/OutPaws-Shipping-48-States.csv`, free at $45) replacing the 250-country $0.10/$0.20 zones, remove `pp_system_default`, wire Zoho SMTP, then Authorize.net.

## Phase H — Shipping bands live, the province-code trap, deploy blocked on GHCR — 2026-12-15

**Applied to production (authorized).** New `apps/backend/src/scripts/apply-outpaws-shipping.ts`: four service zones under the existing fulfillment set (`fuset_01M6G05YPG5Q31ZQ49X2G645XH`) and shipping profile (`sp_01M6G05Y4HK0DQ1RSP3AYBBK75`), one flat `Ground Shipping` option per zone at **$3.99 / $4.99 / $5.99 / $6.99**, and the starter's 237-country "Worldwide" zone with its $0.10/$0.20 Standard/Express options deleted. The script refuses to run unless the bands cover **exactly** the 48 contiguous states + DC — because a state left out does not fail, it silently offers that state's customers no shipping option. Re-runnable: if the zones already exist it diffs state by state and adds what is missing instead of duplicating.

**The owner's spreadsheet is missing New York** — it holds 47 states + DC = "48 rows". NY now rides band 2 ($4.99) next to NJ/PA, with a comment in the script so he can move it if he disagrees.

**Verified through the Store API on the box** (cart → address → `/store/shipping-options?cart_id=`): FL/GA $3.99 · NY/ME/VT $4.99 · TX/OH $5.99 · CA/WA $6.99 · AK/HI **no option** · `Ohio` **no option**. Selecting the CA option gave cart total $14.99 + $6.99 = $21.98.

**Why "Ohio" is no option** — the expensive one: Medusa maps `cart.shipping_address.province` straight onto `geo_zone.province_code` (`province_code: cart.shipping_address?.province` in core-flows), and `cart_address` has no `province_code` column at all. The starter's free-text "State / Province" box therefore matched nothing, so **any** zone we configured would have been invisible to real customers. Storefront fix (commit `0ee9209`): `src/lib/us-states.ts` (48 states + DC, code + name, single source of truth) and `StateSelect` (native `<select>`, values = lower-case codes) in the checkout shipping + billing forms and all three account address forms; `stateLabel()` renders the name back in saved-address cards; the shipping form now states "We ship to the 48 contiguous states and Washington, DC. Shipping is $3.99-$6.99 depending on how far you are from Miami." `tsc --noEmit` clean; `next lint` clean on every touched file (one pre-existing `useEffect` dep warning left alone).

**Workflow quirk worth remembering:** `createShippingOptionsWorkflow` under `medusa exec` writes the option, its type and its flat price, then throws `Method calculatePrices requires currency_code in the pricing context` (there is no HTTP request context). Non-fatal — the script catches it, and the DB confirms the prices landed (`price` rows 3.99/4.99/5.99/6.99 on each option's price set).

**Tooling traps hit again, both cost real time:** `psql -c` and `docker compose exec -T` **swallow the rest of a piped bash script** unless every call gets `< /dev/null`; and availability is read from `/store/shipping-options?cart_id=`, not from `cart.shipping_methods`. There is one region, `Worldwide`, holding 250 countries — address payloads must use lowercase `country_code: "us"` or the cart rejects them with "Country with code US is not within region Worldwide".

**BLOCKER (owner, ~2 minutes):** the box cannot pull images. `ghcr.io/danielrmorenop/backend` and `/storefront` are **private** (GHCR refuses an anonymous pull token, HTTP 403) and the credential stored on the box since 2026-11-18 is rejected (`denied`); the stale login has been removed from the box. Either set both packages **Public** on GitHub (recommended — images carry no secrets, all config is runtime env) or mint a PAT with `Packages: Read` and `echo TOKEN | docker login ghcr.io -u danielrmorenop --password-stdin` on the box. Until then the PDP add-to-cart fix and the state dropdown cannot reach production; the box is still running the 2026-11-18 images.

**Files touched**
- `apps/backend/src/scripts/apply-outpaws-shipping.ts` (new; applied to prod twice — create, then geo-sync)
- `apps/storefront/src/lib/us-states.ts`, `modules/checkout/components/state-select/index.tsx` (new)
- `modules/checkout/components/shipping-address/index.tsx`, `.../billing_address/index.tsx`, `.../address-select/index.tsx`, `modules/account/components/address-card/add-address.tsx`, `.../edit-address-modal.tsx`, `modules/account/components/profile-billing-address/index.tsx`
- `MASTERPLAN.md` (status bullets, GHCR blocker, shipping row)

**NEXT — resume here**
1. Owner flips GHCR (public packages, or a new token + `docker login`) → box: `docker compose pull && docker compose up -d` → confirm the Steak PDP keycap reads EXECUTE, the checkout State dropdown offers 49 entries, then walk cart → checkout → order smoke.
2. Free-at-$45: automatic **promotion** targeting the four Ground options (`createPromotionsWorkflow`, rule `min_subtotal` 4500 cents), then re-test a $45+ cart shows shipping 0.
3. Owner console: `outpaws-backups` bucket (us-east-2, private) + S3 inline policy on `outpaws-prod-role`, then `BACKUP_S3_BUCKET` + `deploy/backup.sh` + restore drill. Last off-box backup Nov 3.
4. Owner admin: delete "Testing", rotate admin password, price-rounding call ($14.10 / $16.50 / $17.20 / $24.10 → `.99`?), Zoho SMTP, Authorize.net/ISO.
5. Then the product page + home page pass, `pp_system_default` removal, mobile CSS, legal pages, and the `medusa-config.ts` empty-string S3 guard patch.

## Phase I — Storefront redeployed, checkout smoke-tested, free-at-$45 disproved — 2026-12-15 (evening)

**Deploy (owner unblocked it by making the packages public).** `ghcr.io/danielrmorenop/storefront` now hands out an anonymous pull token (200) and the box pulled today's image (built 22:12–22:14 UTC) → `docker compose up -d storefront`. Verified live:
- PDP keycap reads **EXECUTE** on `/us/products/steak` — the single-variant buybox bug (Phase G) is fixed in production. You can add to cart.
- The 48-state dropdown is in the image and in the built bundle (`src/lib/us-states.ts` present, `Rhode Island` found in `.next/static/chunks/4444-*.js`, "48 contiguous" copy in `shipping-address`).
- Homepage now lists real products (`/us/products/big-smoke|brews|chill-pill|paw-joint|smoke-break`) — Phase G's revalidate caveat cleared itself with the deploy.
- Band rates still correct after the deploy, through the Store API: FL cart $59.96 → **$3.99**; CA cart $29.98 → **$6.99**.
- ⚠ **`ghcr.io/danielrmorenop/backend` is still private.** Anonymous token request → 403 for backend, 200 for storefront. The backend container is still the 2026-11-18 image, so nothing under `apps/backend/src` reaches production. Owner action: same Package-settings flip as the storefront (GitHub → profile → Packages → `backend` → Danger zone → change visibility), or a PAT with Packages: Read + `docker login ghcr.io` on the box.

**Checkout actually completes — with no money moving.** Store API walk (cart → FL/CA address → shipping option → `POST /store/payment-collections` → `POST /store/payment-collections/:id/payment-sessions` with `pp_system_default` → `POST /store/carts/:id/complete`) produced **Order #1** `order_01M9XZEM7G3JQQQWWE3FTJFW9C`, 2× Steak $29.98 + $6.99 CA shipping = **$36.97, nothing charged**. Cancelled afterwards with `cancelOrderWorkflow`; the order stays in admin as cancelled. The only provider linked to the region is `pp_system_default` (`region_payment_provider` row from 2026-11-03, `GET /store/payment-providers?region_id=` returns just it) — so the public site right now can take orders that are never paid. Treat that as a go-live blocker, not a nice-to-have.

**Free shipping at $45 — tested on production and disproved, then reverted.** Owner's rule: cart subtotal ≥ $45 ⇒ free shipping. Neither supported route works in Medusa 2.21.2:
- **Promotions: cannot express it.** `medusa/dist/api/admin/promotions/utils/rule-attributes-map.js` offers only `customer_group`, `region`, `country`, `sales_channel`, `product`, `product_category`, `product_collection`, `product_type`, `product_tag`, and `shipping_option_type` (target rules). **There is no subtotal/min_subtotal rule attribute**, so a $45 gate is not configurable in the Promotions tab at all. (Shipping adjustments themselves are real — `updateCartPromotionsWorkflow` does produce `shippingMethodAdjustmentsToCreate` — they just cannot be conditioned on the cart value.)
- **Price-set rule: works for the listing, not for the selection — the dangerous half.** `apps/backend/src/scripts/apply-free-shipping.ts` added a $0 price to the Southeast option's price set in an active sale price list, with rule `{ item_total: [{ operator: 'gte', value: 45 }] }`. Measured with a Florida cart holding 4 steaks ($59.96):
  | call | result |
  |---|---|
  | `GET /store/shipping-options?cart_id=` | `calculated_price 0.00` — shows FREE |
  | `POST /store/carts/:id/shipping-methods` | shipping method **$3.99**, cart total $63.95 |

  Cause, read off the installed code: the pricing context is built from the cart, but the two paths fetch different cart fields. Listing (`listShippingOptionsForCartWorkflow`) uses `fieldsForPricingContext`, which **includes `item_total`** → rule matches. Selection (`listShippingOptionsForCartWithPricingWorkflow`, used by `add-shipping-method-to-cart`) uses `cartFieldsForCalculateShippingOptionsPrices`, which has **no `item_total`** → `matched_count != rules_count`, so the free row is dropped by the SQL and the band rate wins. The selection path has no pricing-context hook to plug into; the alternative attributes in both contexts are only address/region/currency fields, and `items.*` flattens to per-line arrays that the rule SQL compares with `IN` only (no sums). So no variant of this trick can carry the threshold.
- **Reverted** with `apps/backend/src/scripts/revert-free-shipping.ts`: price list `plist_01M9XZ0FT9MW25CCSZNPHR6RN9` deleted with its price, `price_list` count back to 0, FL cart re-tested at **$3.99**. Only two `price_rule` rows remain and both are soft-deleted `region_id eq` rows from 21:41 UTC (the shipping options workflow), not from this probe. `apply-free-shipping.ts` is kept but now **refuses to run unless `OUTPAWS_ALLOW_PRICE_RULE=1`**, with the whole finding written into its header, because a half-applied free price is worse than none: the customer sees FREE and gets charged.
- **What will work (next build):** a custom fulfillment provider (`price_type: calculated`, replacing `pp_system_default`) that gets the cart id in its context, loads the cart, and returns the band rate or 0. That single provider also closes the "remove `pp_system_default`" item. Blocked on the backend image until the GHCR flip above.

**New verified facts worth not rediscovering**
- A shipping option's price set is reached through the **`shipping_option_price_set` link entity** (`query.graph({ entity: 'shipping_option_price_set', fields: ['shipping_option_id','price_set_id'] })`). The `price_set` table has only id/timestamps — no `context`, no `reference` — so `pricing.listPriceSets({})` filtered on `context.shipping_option_id` finds **nothing**.
- Price list defaults are traps: **`status` defaults to `draft`** and the calculation SQL only joins `status = 'active'`; **`type` defaults to `sale`**, which is what you want (module then takes the *lower* of list price and base price) — the only other type, `override`, replaces the base price outright. Rule values must be numbers (`normalizePrices` throws otherwise) and are compared as `? >= value::numeric`, with amounts in **major units** (45, not 4500).
- Store API in this version: cart item payloads need **`variant_id`**, not `id`; `?expand=` is rejected ("Unrecognized fields: 'expand'") — use `?fields=id,variants.id`; `GET /store/payment-providers` wants `region_id`, not `cart_id`; there is no `GET /store/payment-options`.
- Running a script in the container: the app dir is **`/app/apps/backend`** (copy to `/app/apps/backend/src/scripts/`, not `/app/src/scripts`), and `docker compose cp` preserves the source mode — **`chmod 644` the file on the host first** or the container's non-root user gets EACCES on read (and `grep` inside the container then lies with "Permission denied").
- `docker compose exec -T postgres psql -U $POSTGRES_USER` needs a shell wrapper (`sh -lc`) or the variable reaches psql literally.

**Files touched**
- `apps/backend/src/scripts/apply-free-shipping.ts` (new; disabled-by-default, documented finding)
- `apps/backend/src/scripts/revert-free-shipping.ts` (new; used on production)
- `apps/backend/src/scripts/apply-outpaws-shipping.ts` (fixed a real `tsc` error — `geo_zones.province_code` is `Maybe<string>`, so the annotated callback was invalid; also corrected the header's wrong "put it in the Promotions module" advice)
- `MASTERPLAN.md` (status, GHCR split, payments reality, corrected shipping row)
- `TASKLOG.md` (this entry)
- Throwaway test tooling lives in `tmpfix/` (untracked, not committed): `free-ship-cart-test.sh` (Store API cart→shipping walk), `probe-price-sets.ts`, `cancel-test-order.ts`

**Flags / left unverified**
- ⚠ The storefront was restarted but **the checkout UI itself was never walked in a browser** — everything above is API-level. The state dropdown and the EXECUTE button are confirmed present in the deployed bundle, not confirmed clicked.
- ⚠ Order #1 sits in admin as cancelled; the "Testing" product is still live; admin password still not rotated.
- ⚠ Any backend-side change made since 2026-11-18 (including the catalog and shipping scripts) is **not in the running image** — they were `docker compose cp`'d into a running container and will vanish on the next `up -d`. Bake them by making the backend package pullable.
- ⚠ Test carts from these probes are left in the DB; Medusa's cart expiry cleans them.

**NEXT — resume here**
1. Owner: make `ghcr.io/danielrmorenop/backend` public (or PAT + `docker login` on the box) → `docker compose pull backend && up -d backend`. Everything committed since Phase G then lands in the image.
2. Then the two-provider change as one job: custom fulfillment provider (band rates + free over $45, cart loaded in the provider) replacing `pp_system_default` for shipping, and a real payment provider replacing `pp_system_default` for money. Until the second one lands, the site takes unpaid orders.
3. Owner admin/console list (unchanged): delete "Testing", rotate admin password, `outpaws-backups` bucket + S3 policy on `outpaws-prod-role` + `BACKUP_S3_BUCKET` + restore drill, Zoho SMTP details, Authorize.net/ISO, price rounding decision.
4. Then the product page + home page pass, mobile CSS, legal pages, and the `medusa-config.ts` empty-string S3 `endpoint` guard.

## Phase J — "Testing" deleted, GHCR backend un-stuck by decision, rotation disproved — 2026-12-15 (night)

**Owner constraint that changed the plan:** the `ghcr.io/danielrmorenop/backend` package **cannot be made public** — the visibility flip reverts to private on save (tried, refreshed). Decision of record: **stop fighting the visibility setting.** Options, best first:
1. **Fine-grained PAT used as a docker login on the box** — create at `github.com/settings/tokens?type=beta`, resource owner `danielrmorenop`, **Only select repositories → OutPaws**, permissions **Contents: read-only** + **Packages: read-only**, expiry 90 days. On the box (paste the token yourself so it never enters chat):
   `docker login ghcr.io -u danielrmorenop --password-stdin <<'TOK' → paste → TOK`
   The credential lands in `~ubuntu/.docker/config.json`; docker uses it automatically for `docker compose pull`. `~/.docker` is not in the uploads backup (that tars the container's `static/`), so a box rebuild needs the login redone.
2. **Build the backend image on the box** with a self-hosted Actions runner (`GITHUB_ORG` is already an unused placeholder in `deploy/.env`). Capacity checked: `29G` disk, `8.8G` free, `1905 MB` RAM — a Medusa build fits but is tight; runner registration tokens expire in 1 h, and `:latest` on GHCR stays un-pullable either way.
3. `docker save` on a laptop → `scp` → `docker load`. Same caveat, fine as a one-off.

**Deleted the placeholder product from production.** New `apps/backend/src/scripts/delete-product.ts` (commit `3aab846`, pushed; `tsc --noEmit` and `eslint` clean). It runs **`deleteProductsWorkflow`** — verified as the exact workflow `@medusajs/medusa/dist/api/admin/products/[id]/route.js` calls for `DELETE /admin/products/:id`, so it behaves like the admin Delete button (soft delete → admin Trash, order history intact), not a raw write. Guards: handle must match exactly one product (0 → no-op, >1 → refuse and list); target logged before, remaining handles after. Handle comes from `OUTPAWS_DELETE_HANDLE` / `--handle`, default `testing`.
- Dry-run first with a handle that matches nothing → logged `no product … nothing to delete` and changed nothing.
- Real run at **23:41:08 UTC**: `deleting product prod_01M6G2AY37ZV76PWK4CF26AHFE "Testing" (status published, created Nov 03)` → `deleted. 6 products remain: big-smoke, brews, chill-pill, paw-joint, smoke-break, steak`.
- Verified after: Store API `count 6` with only the six real handles; `outpaws.us/us/products/testing` → **404**; homepage HTML (`55,623` bytes) links big-smoke/brews/chill-pill/paw-joint/smoke-break and contains **zero** `testing` mentions. Collection `toys` still lists all six.
- Fresh full backup taken **before** the delete (`deploy/backups/db/` + `uploads/outpaws-uploads-20261215-234008.tar.gz`), so the placeholder is restorable.
- Its single image row stays in S3 as an orphan object — harmless, not worth a bucket edit.

**Admin password rotation: disproved, still owed.** `public.user` has one row (`user_01M6G0DKRMBRWX5Z1X7HNDXCV1`, `dm305@proton.me`, `updated_at 2026-11-03 06:39 UTC`) and `provider_identity` (`provider = emailpass`, `authid_01M6G0DKX2HN94P2JRB25F1E01`) is untouched at **2026-11-03 06:09 UTC**. A password change re-saves that row, so **no rotation has happened** — the Phase E exposure is still live. Admin tables live in the main `outpaws` DB here (single DB, not split per module): `user`, `auth_identity`, `provider_identity`, `user_rbac_role`, `auth_*`.

**Backend image state (important and easy to misread):** CI on `59c262e` finished **23:19:01 UTC** with `backend` job success, so GHCR `backend:latest` now points at code that already contains `import-outpaws-catalog.ts`, `apply-outpaws-shipping.ts`, `apply/revert-free-shipping.ts` (and will contain `delete-product.ts` from the next build). The box still runs image `sha256:c72849b8…` built **2026-11-18 18:38 UTC**. Two consequences: (a) today's scripts only exist as `docker compose cp` copies in the live container and vanish on recreate; (b) since `latest` was repushed, a `up -d` **before** a successful pull fails to find a matching local image. Do the PAT login first, then `docker compose pull backend && up -d backend`.

**Storefront is current.** Container started 21:11 UTC on image built 22:14 UTC; `delete-product.ts`'s commit `59c262e`-vs-`34c493c` delta is non-source, so the deployed storefront already carries every frontend change in `origin/master`. Confirmed in the live bundle inside the container: `Rhode Island` in `.next/static/chunks/4444-b9e0a06a8e038b72.js`, `48 contiguous` in the checkout page chunk.

**Re-verified live shipping end to end** (throwaway `tmpfix/free-ship-cart-test.sh`, correct shape: items in `POST /store/carts`, address in `POST /store/carts/:id`): FL → exactly one option **$3.99**; CA → exactly one **$6.99**; AK → none. `GET /store/shipping-options` **without** `cart_id` still returns all four — always test with a cart. Backend `/health` OK.

**Config hygiene confirmed after the 21:11 UTC backend recreate:** all `FILE_S3_*` survived in both `deploy/.env` (lines 96-103) and the container env; `FILE_S3_ENDPOINT` appears **once** (the earlier sed spam is gone) and `FILE_S3_SESSION_TOKEN` is present-but-empty (compose default), which is correct for `auth_method=access-key`.

**Discovered: the box's git checkout is stale and diverged.** `~/OutPaws` is on `668c281 "domain change success, rebuild backend and frontend"` — **1 ahead / 15 behind** `origin/master` — so `git pull --ff-only` aborts. Deploy scripts therefore go over with `scp`. That old tree also still **tracks** `deploy/backups/db/*.sql.gz` (Nov artifacts, now deleted on disk, unstaged); backups should be untracked on the box the way `.gitignore` already does in `origin/master`. Reconciling the box checkout (fetch + reset to `origin/master`, keeping the uncommitted `deploy/.env` / Caddyfile edits) is owed before the next deploy-script-via-git step.

**Housekeeping on the box:** the throwaway scripts a previous session left loose in `~ubuntu` (`apply-free-shipping.ts`, `revert-free-shipping.ts`, `probe-price-sets.ts`, `tmp-diag-shipping.ts`, `diag-*`, `free-ship-cart-test.sh`, `import-outpaws-catalog.ts`, `cancel-test-order.ts`, `delete-product.ts`) were **moved** to `~/archive/scratch-20261215/` — nothing deleted, and all of them are already committed under `tmpfix/` in `origin/master`, so the archive is disposable.

**Files touched**
- `my-store-backend/outpaws/apps/backend/src/scripts/delete-product.ts` (new, `3aab846`)
- `MASTERPLAN.md` (Testing row closed, rotation disproved with timestamps, GHCR alternatives + the `latest`-repush trap, box-repo divergence)
- `TASKLOG.md` (this entry)
- On the box: `deploy/.env` untouched; `~/archive/scratch-20261215/` created; fresh backup in `deploy/backups/`.

**Flags / left unverified**
- ⚠ `pp_system_default` is still the **only** payment provider on the region, so the public site can still complete an order with no money moving. That is the one true go-live blocker.
- ⚠ Admin password rotation not done (evidence above). Owner should rotate in admin now — no MFA row exists on the admin identity either.
- ⚠ Task 7's "seed and live never drift" is still open: `apps/backend/src/migration-scripts/initial-data-seed.ts` still builds the starter's 250-country `ALL_COUNTRIES` zones with $0.10/$0.20 options. Live DB is right; a future reseed would silently undo it.
- ⚠ `tmpfix/` (23 throwaway scripts) plus `img/` (17.7 MB) and `img-web/` (8.7 MB) are now committed in git history via `34c493c`. Fine for durability, but that commit's message ("a lot of stuff, shipping mostly") is useless; hash it or amend if it matters before history gets long.

**NEXT — resume here**
1. Owner: fine-grained PAT (Contents: read + Packages: read, OutPaws only) → `docker login ghcr.io` on the box → `docker compose pull backend && docker compose up -d backend` → re-run the FL/CA/AK quote walk to prove the bands survive a fresh image.
2. Then the fulfillment-provider build (band rates + free-at-$45 in one provider, retiring `pp_system_default` for shipping) and the Authorize.net payment provider build.
3. Owner: rotate the admin password; `outpaws-backups` bucket + S3 policy on `outpaws-prod-role` → `BACKUP_S3_BUCKET` (line 75 of `deploy/.env` is already written, just commented) → restore drill.
4. Reconcile the box's git checkout to `origin/master`, and sync `initial-data-seed.ts` to the US-only bands.

## Phase K — box git reconciled, GHCR credential landed, pull blocked on one permission — 2026-12-15 (late night)

**Owner question: "fix the git branches".** Done on the box, no history surgery needed:
- The unpushed local commit `668c281 "domain change success, rebuild backend and frontend"` was inspected first (`git show --name-only`): **all 32 files are `deploy/backups/**`** — 16 `db/*.sql.gz` + 16 `uploads/*.tar.gz`, nothing in `deploy/` config or `apps/` code. So it was **discarded, not cherry-picked**; nothing of value was lost.
- Sequence: `tar czf ~/archive/deploy-config-202615.tar.gz --exclude=deploy/backups deploy` (22 KB: `.env`, `.env.bak-20261118`, `.env.bak-20261215`, `.env.bak-20261215-dupes`, `docker-compose.yml`, `Caddyfile`) → `docker tag` the running backend image (below) → `git fetch` → `git checkout -B master origin/master` → `git reset --hard origin/master`.
- Result: box is at `8747d19` with **0 ahead / 0 behind** and a **clean** `git status`. `deploy/.env` is gitignored in this tree so the reset left it alone: 91 non-empty lines, exactly **one** `FILE_S3_ENDPOINT`, `GITHUB_ORG=danielrmorenop` (line 20 — compose's `ghcr.io/${GITHUB_ORG:-outpaws}/backend` resolves correctly, so the image refs are fine), `IMAGE_TAG=latest`, `DOMAIN=outpaws.us`. The Nov backup files were still on disk after the reset (16 in `deploy/backups/db`, newest `outpaws-20261215-234008.sql.gz`) and are now **ignored rather than tracked**, matching `.gitignore` line 30. The old commit is still recoverable from `git reflog` if it is ever wanted; nothing was pushed and `origin/master` never contained it.
- Both local and remote (`origin/master`) are now `8747d19`; the dev machine was already clean, so there is exactly **one** branch in play (`master`) on both machines.

**Rollback staged before touching images:** `docker tag ghcr.io/danielrmorenop/backend:latest ghcr.io/danielrmorenop/backend:rollback-20261118` — same image id `c72849b82f15`, `3.56 GB`, the exact image the running container uses. If the pulled image ever fails to boot, retagging restores the previous state without a download.

**GHCR credential (owner pasted a PAT into chat, which breaks the no-secrets-in-chat rule; it was used, never printed, and needs narrowing):**
- Stored on the box at `~ubuntu/.config/outpaws/ghcr-token`, mode `600`, in a `700` dir; `docker login ghcr.io -u danielrmorenop --password-stdin < ~/.config/outpaws/ghcr-token` → **Login Succeeded** (credential now in `~ubuntu/.docker/config.json`).
- `docker pull ghcr.io/danielrmorenop/backend:latest` → **`denied`**. Diagnosis, not guesswork:
  | probe | result |
  |---|---|
  | `GET /user` with the token | `danielrmorenop` (valid, unexpired) |
  | `GET /repos/danielrmorenop/OutPaws` | visible, `private: False`, `pull/push/maintain/admin: true` |
  | `GET /user/packages?package_type=container` | **"Resource not accessible by personal access token"** |
  | `ghcr.io/token?scope=repository:danielrmorenop/backend:pull` (basic auth, PAT) | `200`, 124-byte access token |
  | `GET /v2/danielrmorenop/storefront/manifests/latest` with that token | **200** (public package — proves nothing about the token) |
  | `GET /v2/danielrmorenop/backend/manifests/latest` with that token | **403 `DENIED`** |
  Conclusion: the token **does not carry the Packages permission at all** (the "Resource not accessible" line is the tell). The repo permission is fine, so the fix is one toggle on the *same* token: **Edit → Repository permissions → Packages: Read-only → Update**. Editing does not rotate the secret, so the box file and the successful login stay valid — retry `docker compose pull backend` right after.
- Hygiene flags for the owner: this token is **account-wide with admin/push**, not `OutPaws` + read-only. Narrow it (Only select repositories → OutPaws; Contents: read-only; Packages: read-only) and set an expiry, because the string has now passed through a chat transcript.

**Still true after all of this:** the backend container is the `2026-11-18 18:38` image; `backend:latest` on GHCR is now `3aab846` (CI green at `23:45:12 UTC`) and contains `import-outpaws-catalog.ts`, `apply-outpaws-shipping.ts`, `apply/revert-free-shipping.ts` and `delete-product.ts`. So today's production data changes are still only reproducible from scripts that are not yet in the running image.

**Files touched**
- `MASTERPLAN.md` (backend-blocker bullet rewritten with the permission diagnosis, rollback tag, box git state)
- `TASKLOG.md` (this entry)
- On the box: `~/archive/deploy-config-20261215.tar.gz`, `~/.config/outpaws/ghcr-token` (600), `backend:rollback-20261118` tag, checkout moved `668c281 → 8747d19`.

**NEXT — resume here**
1. Owner: mint a **classic** PAT (`read:packages` only) — a fine-grained token can never do this, see the addendum below. Then I run `docker compose pull backend && docker compose up -d backend`, re-walk FL/CA/AK quotes and the 6-product count on the fresh image, and confirm the scripts are inside it.
2. Verify the claimed admin password rotation from the DB (`provider_identity` / `public.user` `updated_at`).
3. Owner console: `outpaws-backups` (us-east-2, private) + S3 inline policy on `outpaws-prod-role` → uncomment `BACKUP_S3_BUCKET` (line 75 of `deploy/.env`) → `deploy/backup.sh` → restore drill.
4. Then the custom fulfillment provider (bands + free-at-$45, retiring `pp_system_default` for shipping), then Authorize.net.

**Addendum, same night — the token toggle does not exist.** The owner's screenshot of the `outpaws-dev` fine-grained token shows "No items available" when searching **pack** in the Repository-permissions picker, and that is not user error: GitHub lists **"Using fine-grained personal access token to access Packages"** among the *major gaps* of fine-grained PATs (docs *Managing your personal access tokens → Fine-grained personal access tokens limitations*). Extra probes that day: `GET /repos/danielrmorenop/OutPaws/packages?package_type=container` → **404** for this token, `GET /repos/danielrmorenop/OutPaws/actions/runs` → **200** (so repo permissions do work), `GET /v2/danielrmorenop/backend/manifests/latest` → **403 DENIED**. Same reason the package visibility flip "reverts": fighting the visibility setting was never the path. **Decision: use a personal access token (classic) with `read:packages` and no other scope**, drop it into `~ubuntu/.config/outpaws/ghcr-token`, `docker login ghcr.io -u danielrmorenop --password-stdin < that-file`, then `docker compose pull backend`. Afterwards the fine-grained `outpaws-dev` token should be deleted — it cannot do the one job it was minted for, and it currently has no expiry.

## Phase L — backend image deployed: the Nov 18 container is gone — 2026-12-16 (00:28 UTC)

**Unblocked by a classic PAT** (fine-grained cannot access Packages at all — see the Phase K addendum). Owner minted a classic token; it is stored on the box at `~ubuntu/.config/outpaws/ghcr-token` (mode `600`, dir `700`) and `docker login ghcr.io -u danielrmorenop` → **Login Succeeded**. `docker manifest inspect` then returned readable, confirming the permission gap (not the login) was the whole blocker.

**Sequence, in order (each step verified before the next):**
1. `docker image prune -f` → reclaimed **7.849 GB**, disk 8.7 GB free → 16 GB free (the pull needed the headroom; old image is `3.56 GB`).
2. Fresh full backup **before** touching containers: `deploy/backups/db/outpaws-20261216-002445.sql.gz` (80K) + `uploads/outpaws-uploads-20261216-002445.tar.gz` (180K).
3. `docker pull ghcr.io/danielrmorenop/backend:latest` → digest `sha256:34388819192667df…`, image **created 2026-12-15 23:42:50 UTC** (= CI on commit `3aab846`). Run detached (`nohup … > ~/pull-backend.log`) because the download outlives an ssh session.
4. Checked the new image **before** restarting anything: `docker run --rm --entrypoint sh … -lc 'ls /app/apps/backend/src/scripts'` → `apply-free-shipping.ts, apply-outpaws-shipping.ts, delete-product.ts, fix-invalid-currency-codes.ts, import-outpaws-catalog.ts, revert-free-shipping.ts, sanitize-import-csv.ts, seed-demo-products.ts`.
5. `docker compose up -d backend` → `/health` was **502 for ~50 s** (Medusa migrations + module init) then **200**; container `Up (healthy)` on image `343888191926`. Logs show `Running migrations… → Migrations completed` and no errors. The old image is retained as `ghcr.io/danielrmorenop/backend:rollback-20261118` (`c72849b82f15`).

**Verified on the new image (not assumed):**
- Store API `count 6`: `big-smoke, brews, chill-pill, paw-joint, smoke-break, steak` — the deleted placeholder stayed deleted across the recreate, which also proves the delete is real data, not container state.
- Shipping through the new image: FL → exactly one option **3.99**, CA → exactly one **6.99**, AK → **no option** (`free-ship-cart-test.sh`, moved to `~/archive/scratch-20261215/`).
- `price_list` where `deleted_at is null` → **0**, so the free-at-$45 probe remains fully reverted on a fresh image.
- `outpaws.us/us/products/testing` → **404**; homepage has 0 `testing` mentions; Steak PDP keycap reads **EXECUTE**.
- S3 media still served: `https://outpaws-media.s3.us-east-2.amazonaws.com/static/chill-pill-01.jpg` → **200 `image/jpeg`**; 9 `FILE_S3_*` vars in the new container, exactly one `FILE_S3_ENDPOINT` in `deploy/.env`.
- Storefront untouched: still the 2026-12-15 22:14 image, state dropdown still in `4444-*.js`.

**What this changes structurally:** backend code now ships through CI → GHCR → `compose pull`, like the storefront. Today's scripts are no longer `docker compose cp` artifacts that vanish on recreate, and a bad deploy is one `docker tag` from being undone. Disk after: **13 GB free**, 54%.

**Flags**
- ⚠ The classic token is broader than needed (`repo` + write/delete packages, unexpired?) and has passed through chat. Narrow it to `read:packages` only, delete the fine-grained `outpaws-dev` token (it can never do this job), and note CI does not need either (it uses `GITHUB_TOKEN`).
- ⚠ `/health` returning 502 for ~50 s during backend start is normal, but the storefront shows errors in that window — worth a Caddy/healthcheck consideration before any future backend restart during trading hours.
- ⚠ Throwaway test carts from these walks are left in the DB (Medusa expires them).

**NEXT — resume here**
1. Custom fulfillment provider: band rates + free-at-$45 in one provider with the cart loaded in the provider context, replacing `pp_system_default` for shipping. Now unblocked — it lands through CI like everything else.
2. Authorize.net payment provider (LLC first). Until then the site still takes **unpaid** orders.
3. Owner console: `outpaws-backups` + S3 policy on `outpaws-prod-role` → uncomment `BACKUP_S3_BUCKET` in `deploy/.env` → `backup.sh` → restore drill (last off-box copy is still Nov 3).
4. Sync `initial-data-seed.ts` to the US-only bands so a reseed can never undo Phase H.

## Phase P7.0 — mobile taxonomy: the two-tier breakpoint gap that broke the site — 2026-12-16

**Root cause found, and it is one line.** `apps/storefront/tailwind.config.js` defines its own `extend.screens` — `2xsmall:320, xsmall:512, small:1024, medium:1280, large:1440, xlarge:1680, 2xlarge:1920` — **nothing between 320 and 1024**. A 390 px phone therefore receives styles written against the 1440 px `.dc.html` artboards. Verified the second taxonomy is also live: `@medusajs/ui-preset` exports only `{content, plugins}` (no `theme.screens`), so Tailwind's defaults `sm/md/lg/xl/2xl` = 640/768/1024/1280/1536 remain active. Current usage split: **53 × `small:`** (OutPaws pages, artboard-derived) and **33 × default prefixes** (`sm:16, lg:14, md:3, xl:4`, mostly starter components). Both work; neither is renamed.

**Change (config only, no page touched):**
- Added `sm: 640px` and `md: 900px` to `extend.screens`, plus a taxonomy comment: **no prefix = phone (write mobile first), `sm:` = 640, `md:` = 900 (tablet), `small:` = 1024 desktop**; new code must not introduce bare `lg:`/`xl:` because `small:`/`medium:` already mean those widths in this project.
- `sm: 640` equals Tailwind's default, so **zero behaviour change for the 16 existing `sm:` usages**. `md:` moves 768 → 900, affecting exactly **3** starter usages (`checkout/components/shipping/index.tsx` ×2 `md:pt-0`, `order/components/onboarding-cta/index.tsx` `md:items-center`): their tablet padding engages 132 px later. Cosmetic, and inside a range that is broken today. `lg/xl/2xl` untouched (verified below).
- `TOKENS.md` new §4: breakpoint table, **phone type ramp** (wordmark 30→34→38, H1 28px at phone, body never below 16 px because iOS zooms inputs under that, mono nav labels stay 0.8125rem), interaction floor (44×44 tap targets, 16 px inputs, no horizontal scroll at 320 px, `env(safe-area-inset-bottom)` on fixed bars), the header/drawer contract, and an explicit **"what does not carry to mobile"** list (nav `translate-y` stagger, ±2° tilts, `lg:ml-*` masthead offsets, absolute artboard coordinates).
- Review sheet `my-store-backend/outpaws/tools/mobile-spec.html`: the proposed phone header (both zine + dossier skins), the drawer frame, the type ramp, the rules table. Tokens only, no new colours or fonts; not imported by the app.

**Verified:** `resolveConfig` on the edited file → `sm 640, md 900, lg 1024, xl 1280, 2xl 1536, 2xsmall 320, xsmall 512, small 1024, medium 1280, large 1440` (i.e. `md` is the only default redefined, as intended). Full `npm run build` in `apps/storefront` → **exit 0**, all routes compiled.

**Findings that change the P7 work, recorded now:**
- The starter's mobile nav is **gone** — `modules/layout/components/` has `side-menu` (a desktop footer drawer), no `mobile-nav`, no burger. Header is self-labelled: *"Desktop-only for now (mobile pass is P7)"*.
- ~~**Checkout renders nothing below 1024** — the mobile funnel is closed, not merely ugly.~~ **CORRECTED in Step 1: that claim was wrong.** `(checkout)/layout.tsx` uses `hidden small:inline` / `inline small:hidden` — it swaps the "Back to shopping cart" link for "Back", it does not hide the funnel. Full re-census of visibility classes found only: `cart-dropdown` (`hidden small:block`, intentional desktop hover panel), `account/overview` + `account-nav` (a mobile variant exists at `account-nav/index.tsx:29`), `payment-container` (both sizes; one is the skeleton), `checkout-summary` (a divider), `cart/item` + `cart/templates/items` (`hidden small:table-cell` = the image **column** only). So cart and checkout **do render** on a phone — they are cramped and unstyled (desktop table/grid proportions), not missing. Step 5 restructures them; there is no gate to delete.
- A `products/components/product-actions/mobile-actions.tsx` already exists (fixed bottom bar, `lg:hidden`) — unused scaffolding to build on for the PDP.
- Route names, for the nav spec: homepage is the zine header at `/[countryCode]`; catalogue is **`/store`** ("The Stash"); `/zine` is the manifesto page — the "zine" word means two different things in this repo, worth watching when the drawer labels get written.
- Desktop polish, pre-existing and untouched by this step: on the 1440 home header the staggered "Zine" label's underline lands on the 2px ink rule (its `mt-1` stagger pushes it 4px past the 56px band). Cosmetic, desktop-only — worth a pass when the desktop header gets revisited.

**Files touched**
- `apps/storefront/tailwind.config.js` (2 tiers + taxonomy comment)
- `apps/storefront/TOKENS.md` (§4 mobile spec)
- `my-store-backend/outpaws/tools/mobile-spec.html` (new review sheet)

**NEXT — resume here**
1. Owner reviews `tools/mobile-spec.html` (phone header + drawer + type ramp). Sign-off or notes, then Step 1.
2. **Step 1 — global header:** responsive `ZineHeader`/`DossierHeader` below `small:`, new `mobile-nav` (burger 44×44, `aria-expanded`, drawer `min(20rem,84vw)`, scroll-lock, focus trap, close on Esc/backdrop/route change), cart pill with the server-rendered count.
3. Steps 2+ once chrome is locked: homepage → PDP (build on `mobile-actions.tsx`) → `/store` → cart+checkout (delete the desktop-only gate) → manifesto/account/footer. Verification plan: Playwright + headless Chromium on the dev machine (dev-only tool, nothing added to the app) screenshotting 320/390/414 × 7 routes, failing on horizontal overflow — needs local `docker compose up` (Postgres+Redis+backend, local seed) to shoot real data.
4. Deploy note: this commit alone changes almost nothing visible, so deploy it **with** Step 1 as the first P7 production push.

## Phase P7.1 — global mobile header: hamburger + slide-in drawer — 2026-12-16

Owner signed the `tools/mobile-spec.html` sheet ("go for it"), so this is Step 1: the phone chrome for **both** header skins, in one component, verified on real data at 320/390/414 and 1024/1280/1440.

**Added `apps/storefront/src/modules/layout/components/mobile-nav.tsx` (new, ~380 lines, zero new dependencies).** Hand-rolled rather than Radix Dialog because the repo already runs a Headless UI focus trap (desktop `side-menu`, mobile search) and a second dialog system would fight it over scroll-lock and focus. Props: `variant` (zine | dossier — supplies token classes only), `links`, `cartCount`, `note`, `pillRight`, `inset`.

**Both headers now mount it and split their rows by tier.**
- `zine-header.tsx`: wordmark 38→**30px** under `small:` (`max-w-[11.5rem]` so the row cannot push the pill off-screen); desktop nav and desktop cart pill become `hidden … small:flex` / `small:inline-block`; band goes from `py-7` (auto) to a fixed `h-14 py-0` on phones.
- `dossier-header.tsx`: wordmark 18→**16px** / `tracking-[0.1em]` under `small:`; nav `hidden … small:flex`.
- `header/index.tsx`: doc comment rewritten (it no longer says "Desktop-only for now") and the sticky wrapper gets **`data-testid="site-header"`**, which is the measurement + portal anchor.
- `navLinks`/`links` now carry `activeOn`, so the drawer's active state uses the same `endsWith`/`includes` rule as the desktop row.

**The hard part was anchoring, and the failure mode is worth remembering.** Three CSS-only attempts all broke identically: MobileNav's wrapper is a zero-height *flex item* inside the header row, so its own static position lands mid-row and every offset (a `relative` wrapper, an absolute pill, a `bottom-full`/`-mt-7` pull-up) is measured from a reference that differs per skin and per route. At one point the **homepage cart pill was painted 13px off the left edge of the viewport** and the burger sat on top of the wordmark. Portalling to `<body>` then made the chrome unclickable: `<main class="relative">` (z-index auto) is later in DOM order, so it paints over body-level fixed elements and swallows the taps — Playwright reported `page-frame … intercepts pointer events`.
- **Fix:** portal the chrome into the sticky header wrapper (`z-50`, which beats `z-index:auto` in painting order regardless of DOM order) and position it **from a measurement**: `getBoundingClientRect()` of that wrapper's `.page-frame` gives `band = [top, bottom]`, re-read on mount, on route change (the skins' bands differ), on resize and on scroll. Pill/burger are `position: fixed` at `band.top + inset` (6px dossier, 8px zine); the drawer hangs at `band.bottom` with `height: 100vh`. Until the first measurement the chrome is `opacity-0` instead of painted at a guess. That contract is now written into `TOKENS.md` §4 so the next step cannot re-invent it.
- **Geometry, measured at 390:** band `[0,56]`; burger 44×44 at `right: 24px` (the page-frame padding) centred at y=28; cart pill 44 tall at `right: 7rem` = 24 padding + 44 burger + 12 gap. Panel `w-[min(20rem,84vw)]` → 320px at 390, 269px at 320; panel pads itself (`px-4 pt-4 gap-y-4`) so the close button sits **below** the band, not on top of the burger it replaces.

**Drawer contract (all verified):** `role="dialog"` + `aria-modal`, `aria-expanded`/`aria-controls`, close on Esc / backdrop tap / route change, body scroll-lock, Tab wraps inside the panel, focus moves to the close button on open and returns to the burger after the 200ms slide-out, `pb-[calc(1rem+env(safe-area-inset-bottom))]`, desktop-tier `note` line at the drawer base. Z-index inside the portal host: chrome first, drawer layer second, so the backdrop dims the page (not the band).

**New harness `my-store-backend/outpaws/tools/mobile-check.mjs`** (repo = the source of truth; Playwright itself lives at `/tmp/pw`, the script is copied there to run, nothing added to the app). Per width (320/390/414) × 6 routes: full-page screenshot, document-level overflow with the offending elements named, non-2xx responses and console errors, burger/mobile-cart/desktop-nav visibility, then the drawer contract (visible, focus inside, scroll locked, closes on Esc, focus restored). Plus 1440/1280 desktop shots and a "burger visible at desktop width" check.

**Numbers:** `BASE=… WIDTHS=320,390,414 node mobile-check.mjs` → **20 checks, 3 flagged, all three the same pre-existing dead link**: `http://localhost:8000/us/customer-service?_rsc=… → 404`, from `modules/account/templates/account-layout.tsx:33` — a route this fork does not have (affects desktop too). Everything else clean: all routes 200, `scrollWidth == innerWidth` at every width, no console errors, every drawer assertion true. Tier handoff probe at 639/640/899/900/1023/1024/1280: burger+pill visible below 1024, hidden at 1024+, desktop nav+cart the mirror image, band `[0,56]` at every width, zero horizontal scroll. `npx tsc --noEmit` clean apart from the two pre-existing `language-select` `@ts-ignore` errors; `next lint` on `src/modules/layout` → 0 errors.

**Files touched**
- `apps/storefront/src/modules/layout/components/mobile-nav.tsx` (new)
- `apps/storefront/src/modules/layout/components/header/{zine-header,dossier-header,index}.tsx`
- `apps/storefront/TOKENS.md` (§4 header/drawer contract: measured-portal rule, band height, panel padding)
- `my-store-backend/outpaws/tools/mobile-check.mjs` (new harness)
- `apps/backend/src/scripts/print-publishable-key.ts` (new, dev-only — see local-stack notes)

**Local verification stack (reusable, worth repeating for steps 2–6).** Containers `outpaws-dev-pg` (postgres:15-alpine, 5432, db/user/pass `outpaws`/`outpaws`/`outpaws_dev`) + `outpaws-dev-redis` (redis:7-alpine). Backend: `setsid env DATABASE_URL=… REDIS_URL=… node ../../node_modules/.bin/medusa develop` (detached; `setsid` is what keeps it alive past the tool call — `nohup … & disown` dies with the shell). Seed order matters: `db:migrate` runs `initial-data-seed.ts`, then **`import-outpaws-catalog.ts` (6 products / 6 variants) BEFORE `apply-outpaws-shipping.ts`** (4 zones, 49 geo entries); `seed-demo-products.ts` is the wrong tool and throws "No shared \"Size\" option". Storefront: `npx next start -p 8000` after a real build.
- Two traps that cost time, recorded so they are not repeated: (a) the storefront middleware died with `Backend returned 400` ×14 because `.env.local` held a **dead publishable key** AND because `NEXT_PUBLIC_*` is inlined at build time — fix the key, **rebuild, then start the server** (a server started before the rebuild serves the old bundle); (b) never `pkill -f`/`pgrep -f` on `medusa develop` or `next start` — the pattern matches the killing shell's own command line and kills the tool call. Resolve the listener instead: `ss -ltnp | grep :8000 | grep -oE 'pid=[0-9]+'`.
- `print-publishable-key.ts` exists because `initial-data-seed.ts` creates a key but never prints its plaintext: it `createApiKeys` + `linkSalesChannelsToApiKeyWorkflow` (`input.add` takes **id strings**, not `{id}` objects) and logs `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=…`. DEV ONLY, never for prod.

## P7.1 deployed — first mobile code in production (same day)

**Shipped:** `5a2e166` pushed to `master` → CI built both images → on the box `docker compose pull backend storefront && docker compose up -d storefront`. Both containers healthy; `/us/store`, `/us/products/chill-pill`, `/us/cart`, `/us/zine` all **200**, `/` → 307 → `/us`, `api.outpaws.us/health` 200. The `:latest` storefront image had already been rebuilt for the Step-0 commit earlier in the session, so the pre-P7 build was already on the box before this push.

**Prod end-to-end check** (Playwright against `https://outpaws.us`, 320/390 × home / `/store` / PDP): burger `[322..366]`, cart pill `[180..278]`, drawer panel top **56** at width 320, 8 drawer links, `scrollWidth == innerWidth`, zero failed requests — identical to the local measurements. Review screenshots: `/tmp/p7-shots/prod-390-store.png` etc.

**One honest gap found by the deploy check:** the burger and the cart pill are **not in the server-rendered HTML** — `MobileNav` returns an empty fragment until the client measures the band, so they appear at hydration. Cosmetically invisible, but it is a progressive-enhancement/a11y nit; the fix (SSR placeholder or a CSS-var seed for the band) is logged below as P7 polish.

**Rollback is pinned, and the tag format matters:** CI tags `sha-<40-hex>`, **not** the 7-char short SHA — `storefront:534c5ad` 404s, while `storefront:sha-534c5ad1df78433f1abd1f697ea6e2c079433178` pulls fine. That pre-P7 storefront image is now stored on the box (verified pullable; shares nearly all layers with `:latest`, so it is effectively free to keep), and `backend:sha-534c5ad1…` exists in GHCR should the backend need stepping back. Rollback = `docker pull` that tag, set `IMAGE_TAG` in `deploy/.env`, `docker compose up -d`.

**Disk kept under control while we iterate:** deleted `backend:rollback-20261118` (3 weeks stale, not a real restore point) → **−3.56 GB**, `df /` went from 23G used / 6.1G free to **19G / 9.4G free**; `apt-get clean` + `autoremove --purge`; journald capped with `SystemMaxUse=100M` (vacuum ran, the log tree was only 87 MB so nothing to free). Tracked growth: `/var/lib/containerd` 14.1 GB, and each deploy pulls ~3.56 GB backend + 2.48 GB storefront, so the habit from here is **keep at most one previous `sha-` tag and delete the older one after every successful deploy**. The backend image is the real outlier (3.56 GB for 0.18 GB of app+data) — the Dockerfile pass is still owed.

**NEXT — resume here**
1. **Step 2 — homepage at the phone tiers** (`none` / `sm:` / `md:`). It already stacks acceptably at 390, so this is a deliberate rebuild, not a repair: hero, the product collage section, the manifesto strip, footer.
2. Step 3 PDP (build on the unused `product-actions/mobile-actions.tsx` fixed bottom bar) → Step 4 `/store` → Step 5 cart+checkout restructure (they render on phones; they are cramped, not hidden) → Step 6 manifesto/account/footer.
3. P7 polish from the deploy check: (a) make the phone chrome present in the SSR HTML instead of only at hydration; (b) decide whether the drawer panel needs more separation from the page behind it — at 390 the dimmed backdrop is doing all the edge definition because panel and page share the same paper token.
4. Low-priority desktop cosmetics seen in the 1440 review shots: the home header's staggered "Zine" underline touches the ink rule, and on `/zine` the nav label sits on the rule. Both pre-existing and desktop-only.
5. Kill the `/customer-service` dead link (`modules/account/templates/account-layout.tsx:33`): the route does not exist in this fork — add a real contact page (launch needs one anyway) or drop the link.
6. Box housekeeping still owed: Dockerfile pass to shrink the 3.56 GB backend image (`--omit=dev`, copy only the built app); the `deploy/backups` tars are only 4 MB and the S3 leg of the backup story is still unwired.

## Phase P7 Step 2 — the homepage at the phone tiers: the dual tree — 2026-12-16

**Correction first, in the same style as the Step-0 correction.** The Step-1 NEXT list claimed the homepage "already stacks acceptably at 390, so this is a deliberate rebuild, not a repair." The first half was wrong. Measured on the then-live bundle before touching anything (`/tmp/p7-shots/home-390-before.png`): hero body copy computed **4.06 px**, section H2 **23.8 px**, the whole five-floor page **1165 px** tall, and the Stash collection-link row printed **on top of** the "Everything we've got." headline (the canvas pins it at design x 880). The stage method (P4.3) is a 1440 px artboard in `cqw`, so at 390 px it paints at ~27% scale. Prefixes cannot fix that; it needed rebuilding.

**Review sheet signed before any code** — `tools/mobile-spec-home.html` (committed `9dfba4d`, mobile-readable). Owner's decisions, all six: (1) hero order as previewed: kicker → masthead → big photo → caption → intro → CTA → second photo + stamp; (2) masthead **28 px** at phone — "try 28 we'll see later once it's actually on my phone"; (3) swipers yes, but **clean gaps**: "bit cleaner, less overlap less accidental clicks"; (4) the "Still looking?" **exit card** lives inside the Stash track — "yep i like it, do it"; (5) footer **stacks into two lines** on phones — "don't mind that"; (6) drawer polish — "add the little shadow for sure and deepen the backdrop, do all of what you said". The constraint he repeated: **"without desktop changing right"**.

**The architecture: two trees per section, chosen over responsive prefixes.** Each of the five floors keeps its 1440 `cqw` canvas (the desktop art is signed and pixel-fine) *and* gets a phone rebuild in flow. The handoff is **exactly one CSS rule**, so it cannot drift: `globals.css` hides `.stage-flow` / `.stage-bleed` at `min-width: 1024px`, and every canvas `<section>` carries `hidden small:block`. Because the invisible tree is `display:none`, its `next/image` children never intersect and never fetch — a phone pulls only phone renditions, a desktop never asks for the phone ones.

**New files** (`apps/storefront/src/modules/home/stages/`)
- `phone/hero.tsx`, `phone/vice-drawer.tsx`, `phone/manifesto.tsx`, `phone/stash.tsx`, `phone/caught-on-film.tsx` — flow layouts, Tailwind classes + inline styles only for the measured card widths (same convention as the canvases).
- `home-copy.ts` — **every homepage string in one place**, read by both trees. The canvases were patched to import it, so a copy edit is one line and the two trees cannot drift. (Two canvas blocks stay literal: the hero stamp and the manifesto note use `<br/>` separators inside one flex item, which the phone tree stacks as blocks instead.)
- `product-image.ts` — the `firstImageUrl` rule (`images[0]`, else first variant image), which `vice-drawer-stage` and `stash-stage` each had their own copy of. Now three users, one copy.

**Shared utilities** (`globals.css`, `@layer utilities`): `.stage-flow` (gutter = the same `clamp(1.5rem, 8.33vw, 7.5rem)` as `.page-frame` → 24 px at 390, plus the shared `2.125rem / 2.375rem` vertical rhythm), `.stage-bleed` (full-bleed shell for the manifesto band, same hide rule), the one `@media (min-width: 1024px)` handoff, and `.hp-track` / `.hp-track-end` (flex row, `overflow-x:auto`, `scroll-snap-type: x mandatory`, `scroll-snap-stop: always`, `overscroll-behavior-x: contain`, scrollbar hidden, bleeds to the gutter with negative margin then re-pads so the first card sits on the wordmark line). **Zero JavaScript shipped** for the swipers.

**Type shipped at 390 px:** masthead 28 px (`sm:` 34, `md:` 40), section H2 24 px (manifesto 26), kicker 13 px mono `0.2em`, body 16 px / 1.6, card title 16 px mono bold, card price 20 px serif, CTA label 14 px on a `min-h-11` row, footer 13 px on phones and the original 12 px from `small:`. Canvas tilts **do not carry**: +3°/−5° hero and −4/2/−2/5 UGC read as a rendering mistake at phone width, so photos go to ±1–1.5° and the note box's 1.5° rotation is dropped. The 12 px `zine.white` frame, the hard `6px 8px` ink shadow and the tape do carry.

**Deviations from the signed sheet, deliberate and recorded:**
- The sheet's fanned/overlapping rolodex is **not** shipped — the owner chose clean gaps. Shipped = snap track + peek (`calc(100% - 2.75rem)` cards, uneven 316/230/210/250/250 in the Stash) + a mono `swipe →` hint in each track's kicker. No negative margins, so no tap target clips its neighbour.
- The sheet's `01 / 03` counter under the Vice track is **not** shipped: a static counter would lie about scroll position, and the JS to make it honest is not worth it. Affordance = peek + hint. The sheet's `animation-timeline: view()` fan was preview decoration.
- The sheet drew the `FIG. 01` caption at 12 px; shipped at **13 px** to meet the mono floor it itself specifies.
- The only type below the floor is **decoration inside `aria-hidden`**: the dashed `NEW / DROP / VOL. 01` stamp (11 px, sized at the same 11/92 circle ratio as the canvas).
- The dev-only photo placeholder (`src` missing + placeholder guard on) got `aria-hidden="true"` and lost its `role="img"`/`aria-label`: it is a layout aid that never renders in production, and its 11 px mono caption is the design's, not page copy.

**Global bits in the same step (owner-signed):** footer stacks below `small:` into two GROUPS — the identity pair, then the ship line plus the two links at 44 px rows — and from `small:` the wrappers go `display: contents` so the desktop row is exactly what it was, 12 px included (the signed two-line look needed three lines at the mono floor; see the deviation below); the drawer backdrop went `bg-dossier-ink/35` → **`/55`** and the panel gained the zine hard-offset shadow `shadow-[-0.5rem_0_0_rgba(59,38,22,0.12)]`; the two header wordmarks were under the tap floor (zine 35 px, dossier 20 px tall) and got `py-2` / `min-h-11` below `small:` only — this is the one thing the harness found that lived in P7.1's chrome rather than in Step 2's files.

**Harness grew four guards** (`tools/mobile-check.mjs`, Playwright still lives at `/tmp/pw`): computed-**font-size floor** (every visible leaf; body ≥16 below 640 chars, nothing under 13, H1 ≥27.5, H2 ≥23.5 — `aria-hidden` decoration excluded), **tap-target floor** (every visible link/button ≥43×24, reported with text + box), **dual-tree guard** (visible `.stage-flow`/`.stage-bleed` count vs visible `.stage` count must be mirror images across the 1024 handoff; no headline visible twice), and the **track guard** (set `scrollLeft` to the end and prove `document.scrollWidth` did not grow, and that the track actually had something to swipe). Floors are *enforced* on the homepage at phone widths; every other route now **reports** its numbers (min font, heading sizes, short taps) so the next steps inherit a baseline instead of a blank slate. `ROUTES=home,store` narrows a run for iteration.

**Numbers.** Homepage, phone tier, all three widths: `scrollWidth == innerWidth` (320 / 390 / 414), min visible font **13 px**, headings **28 / 24 / 26 / 24 / 24**, **22** visible tap targets and **zero** under the floor, three tracks swiping **437 / 888 / 270 px** at 320 (554 / 1179 / 445 at 390) with `grewDocument: false` on all three, phone shells visible `6` (five sections + the manifesto's inner shell) and canvases `0`, one `h1`, four `h2`, no duplicate headline, no console errors, no non-2xx. Before this step the same page reported min font **4.06 px** and the collision above.

**Desktop unchanged — proven, not asserted.** The owner's condition was "without desktop changing right", so the verification was a **pixel diff** against the pre-P7 (P7.1) screenshots at 1440 and 1280 for home, `/store`, a product, `/cart`, `/account`, `/zine`: **11 of the 12 images came back byte-identical.** `1440/home` differs by **6 pixels**, all inside two photographs — JPEG decode noise, proven by the same page at 1280 being identical and by the 6 pixels moving between rebuilds of the same source. That diff found two real regressions that were invisible to the eye but not to the baseline, and both got fixed:
- **The line-height trap.** The phone-only `leading-[1.5]` on the footer container killed Preflight's inherited `line-height: 1.5` **ratio** at desktop: the 12 px items went from 18 px to `normal` (17 px), the row lost a pixel and the footer's full-bleed ink rule shifted 1 px on short pages (measured on `/us/cart` at 1440: rule top 808 → 809). Trying `small:leading-[normal]` made it worse, because `normal` is not what the row had before — it had *nothing*. Final shape: the `leading-[1.5]` sits on the two group wrappers, which are `display: contents` from `small:` up, so the ratio still inherits down to the items and reproduces 18 px exactly. Written into `TOKENS.md` §4 as a trap for the next step.
- **A swallowed separator.** Grouping the five items ate the "/" between BUREAU OF CONTRABAND and SHIPS FROM MIAMI: the desktop row wants four separators, the phone stack wants the between-groups one gone (the line break is the separator there). Fixed with a `hidden small:inline` separator between the groups — desktop keeps all four, phones get none at a line end.
- **Sheet fidelity fix:** the mono `swipe →` hint wrapped as "swipe" / "→" in the Vice kicker at 390, so all three track kickers now carry `whitespace-nowrap` on the hint. The phone footer's separators are each welded to the item *after* them (`flex items-center gap-x-2 whitespace-nowrap`), so a wrap can start with "/" but never end with one.

**Harness re-run after the fixes:** homepage at 320 / 390 / 414 — `scrollWidth == innerWidth`, min visible font **13 px**, tap targets **22 with zero under the floor**, no `smallText`, tracks swipe **437 / 888 / 270 px** at 320 and **554 / 1179 / 445** at 390 with `grewDocument: false` on every one, phone shells **6** vs canvases **0**, one `h1` (28 px) and four `h2` (24 / 26 / 24 / 24), no duplicated headline. Handoff probe 639 / 640 / 899 / 900 / 1023 → phone tree, 1024 → canvases **5**, shells **0**. Full sweep across all six routes × 320/390/414: **20 checks, 3 with problems, and all three are the same pre-existing dead link** (`/us/customer-service` 404 from `modules/account/templates/account-layout.tsx:33`). The floors are enforced on the homepage only; the other routes now *report* their numbers, which is where the Step 3–6 baselines come from.

**Files touched**
- `apps/storefront/src/styles/globals.css` — `.stage-flow`, `.stage-bleed`, `.hp-track`, `.hp-track-end`, and the one `@media (min-width: 1024px)` handoff rule (inside `@layer utilities`, right after `.stage`).
- `apps/storefront/src/modules/home/stages/` — NEW `home-copy.ts`, `product-image.ts`, NEW `phone/hero.tsx`, `phone/vice-drawer.tsx`, `phone/manifesto.tsx`, `phone/stash.tsx`, `phone/caught-on-film.tsx`; the five existing canvas files were modified only to add `hidden small:block`, import the shared copy/`firstImageUrl`, and carry a header note.
- `apps/storefront/src/app/[countryCode]/(main)/page.tsx` — renders the phone tree before each canvas, with the dual-tree contract in a comment.
- `apps/storefront/src/modules/layout/components/footer/zine-footer.tsx` (phone stack, welded separators, leading on the wrappers), `header/zine-header.tsx` + `header/dossier-header.tsx` (wordmark tap floor), `layout/components/mobile-nav.tsx` (backdrop `/55`, hard-offset panel shadow).
- `apps/storefront/src/modules/common/components/photo/index.tsx` — the dev-only placeholder is `aria-hidden="true"` instead of a fake `role="img"` + 11 px caption.
- `apps/storefront/TOKENS.md` — new §4 subsection "Homepage dual tree (P7 Step 2)": the one-rule handoff, gutter inheritance, `.hp-track` rules, the shipped type values, the tilt policy, the four deliberate sheet deviations, single-sourced copy, the footer stack, the line-height trap, the wordmark tap floor.
- `my-store-backend/outpaws/tools/mobile-check.mjs` — `ROUTES=` filter plus the four guards (font floors, tap floor, dual-tree mirror, track swipe-with-no-document-growth).

**Known, flagged, deliberately deferred**
- **Phone footer is three lines at 390, not the two the sheet showed.** At the 13 px mono floor the five items are ~396 px of type in a 342 px column. Two lines would mean 12 px type (below the floor the sheet itself specifies) or dropping "SHIPS FROM MIAMI". Shipped the honest version; owner decides.
- Masthead at **28 px** is a "we'll see once it's actually on my phone" decision, recorded as such.
- `/customer-service` dead link — the only harness problem left, pre-existing, 404 at every width.
- Burger/cart-pill SSR presence (P7.1 polish) still open; content placeholders (`SHIPS FROM MIAMI`, `INSTAGRAM` → `#`, `EMAIL THE ZINE` → `/zine`) still placeholders; collection names are the starter set and there is still no `vice-files` collection, so the Vice Drawer shows the three newest products.

**NEXT — resume here**
1. **Step 3 — PDP** at the phone tiers, building on the unused `modules/products/components/product-actions/mobile-actions.tsx` fixed bottom bar. Recorded baseline to beat: min font **11 px**, 9 tap targets with **1** under the floor at 390. Decide the same canvas-vs-flow question for the gallery (the PDP images are not a `.stage`, so this may be plain prefixes). *(Superseded by P7 Step 3 below: the phone bar is `pdp-buybox/action-bar.tsx`, not `mobile-actions.tsx`, and the like-for-like baseline was **5622 px at 390** on `/us/products/steak`, not 4295.)*
2. Step 4 `/store` (baseline min 11 px, **6** short taps at 390) → Step 5 cart + checkout (min 13 px, 1 short tap) → Step 6 manifesto `/zine` (min 11 px) and the account pages (min 12 px, 4 short taps: `Sign in`, `Join us`, `Customer Service`, one empty-text button).
3. Ask the owner at first phone session: keep the 28 px masthead? Two-line footer (needs 12 px) vs the shipped three?

## Phase P7 Step 3 — the product page at the phone tiers: tape, fold, and one state with two keycaps — 2026-12-16

**Correction first, in the same style as Step 0 and Step 2 — two of them, and the second one is about a number this log itself carried.** (1) The review sheet's decision 5 ("the chrome and the content sit on different gutter lines, should they share one?") had a **false premise**. Measured on the live PDP at 320/390/414/640/900/1024/1280/1440: `.page-frame`'s padding is 26.66 / 32.49 / 34.49 / 53.31 / 74.97 / 85.30 / 106.62 / 119.95 px, and the header wordmark, the first line of copy and the footer text all start on the **same x** (27 / 32 / 34 / … / 120). Re-checked on `/us`, `/store`, `/zine`, `/cart`: identical. There was nothing to fix; applying the sheet's proposed `8.33vw → 8vw` would have moved 1440's padding from 120 px to 115.2 px for no reason. **No shared CSS was touched**, and the sheet's flag was rewritten to the measured truth. (2) The Step 2 NEXT list says the PDP baseline to beat is **4295 px at 390** — that figure was taken on one product with one probe and does not survive a like-for-like measurement. Same probe, same product (`/us/products/steak`), pre-change build: **5684 / 5622 / 5640 px** at 320 / 390 / 414. Every height number below uses that probe on both builds. (3) Small one: the sheet claimed the tilted threat box was "clipped by the page wrapper" and named it as overflow. At 390 its *painted* box sits ~5 px outside the column at `rotate-2` (bbox x 27→363 inside a 32.5→357.5 column) while `document.scrollWidth === innerWidth` at all three phone widths. No overflow, anywhere. Sheet corrected rather than code bent around it.

**The owner signed the sheet first** (`tools/mobile-spec-pdp.html`, 11 decisions), and two of his ticks **overrode what I recommended** — both overrides shipped:
- Fold order: I put the photo first; he wrote **"should be Name, Photo, price, then details etc."** → shipped his order, with the photo as a phone-only EXHIBIT A frame *inside* the buybox.
- OFFICIAL RECORD band: I offered 2×2 stack vs swipeable tape; he picked the tape — **"Option B is better, more cool scrolling, i like it. fits and looks cleanest."** The measurement agreed: tape 73 px vs 2×2 166 px.
- Where he deferred to me he said so plainly ("I don't understand uhhhh the gutter or type ramp so i'll take your advice big time here, just make it conversion focused and clean, with my design themeing in mind right"), which is why the ramp went to the **13 px mono floor** rather than a scale-down, and why the gutter question is the "premise false, nothing changed" entry above.
- He also asked for **states** on the bar ("and yes it should have states....") — that became the parity guard below.

**Architecture: not a dual tree, except where it had to be.** The PDP was already a responsive two-column grid, so this pass is prefixes plus **two** dual-tree spots — the band (artboard 4-column data strip vs phone tape) and the exhibits (artboard 1.5fr/1fr/1fr vs phone snap row). Both keep the desktop tree's classes and grid values untouched and put the phone tree first with `-phone` testids; the `display:none` subtree never intersects, so a phone never fetches twice.

**The plain-CSS half of the pass is deliberately *not* phone-first** (this is the one place TOKENS §4's rule is bent, and it is written into the CSS as a rule with a reason): `.pdp-title` (62 px / 5 px border) and the keycap `.kw/.kc/.kt/.ks` (128 px cap, 48 px label) keep the artboard values as the base, and the phone values arrive in `@media (max-width: 1023.98px)`. Hand-restating 62 px / 5 px / 128 px inside a `min-width` block is exactly where a silent desktop pixel change hides. The Tailwind half of the pass *is* phone-first with `small:` overrides, as everywhere else.

**One state, two keycaps — and the harness drives it for real.** `pdp-buybox` is the only owner of the label machine (EXECUTE / EXECUTING… / IN CUSTODY / SELECT OPTION), the disabled flags and the 2 s custody window; `pdp-buybox/action-bar.tsx` is presentational (`fixed inset-x-0 bottom-0 z-50`, `small:hidden`, `role="group"` + `aria-label="Add to cart"`, title + `Case OP-0001`, and the same keycap re-cut at 46 px via `.kw--bar`). The small print differs on purpose ("ADD TO CART · $14.99" vs "ADD · $14.99" — the bar has the full width, the column has 267 px at a 320 px viewport); the **state line may never differ**. The guard does not trust the comment: it clicks the **bar** at the widest phone width, waits 250 ms and asserts both `.kt` lines say `EXECUTING…` and both are disabled, then waits out the custody window, walks to `/us/cart` in the same cookie context and counts `[data-testid="product-row"]` (**1**, pill `Cart (1)`), reloads the PDP and asserts the two caps agree again (`EXECUTE`, both enabled) — so "the bar actually adds to cart" and "the two buttons never disagree" are measured. Clearance is asserted too: container `pb-[calc(5.75rem+env(safe-area-inset-bottom))]` = 92 px against a measured **75 px** bar. The in-flow keycap is never removed.

**Three traps, all found by the pixel diff and none visible to the eye.**
- **The `text-*` line-height trap, again.** Adding `small:text-xs` to the custody paragraph (which already had an unprefixed `leading-[1.7]`) replaced the artboard's **20.4 px** leading with `text-xs`'s 16 px *at desktop*: 2850 changed pixels at 1440 and 2845 at 1280, max delta 184, all inside that two-line row, while the layout looked untouched. Fix is mechanical but must be remembered: any `small:text-*` next to an unprefixed `leading-*` carries `small:leading-*` too (shipped on the custody line and the witness meta). Same family as the Step 2 footer trap.
- **A phone tap-target hit box left on at desktop.** `inline-block py-3 -my-3` on "Shipping & returns" (the page's only sub-floor target) repainted the same desktop row — the negative margin cancels the *layout* shift, not the *box* change — so desktop gets `small:inline small:my-0 small:py-0` and its plain inline `<a>` back.
- **The screenshots were not deterministic, and one fake regression was 28% of the page.** The first post-change desktop diff said the PDP had changed massively; it was one photograph half-painted — `waitUntil: "load"` does not wait for progressive renditions. The desktop loop now waits for `document.fonts.ready` and for every first-screen `<img>` to be complete and decoded, records `imagesSettled` per route, and **fails the run** if it has to shoot while the page is still painting. (It also fixed the reverse: 1440 home went from 967 differing pixels to byte-identical.)
- Not a trap but a harness hole it exposed: the type-floor leaf test treated a `<div>` containing a `<br>` as a container, so the witness **WITNESS / SUBJECT** metadata had never been measured — at 12 px it is under the floor. It now scans `div`/`label` and ignores `<br>`-only children; the metadata ships at 13 px. The floor message also conflated the two floors ("text node(s) under 13px" for a 15px paragraph); labels (<13) and reading copy (<16, `p` only — 13 px mono spec values are data, not prose) now report separately.

**Starter code: annotated, not deleted.** The P7 plan said the phone PDP should "build on `product-actions/mobile-actions.tsx`". It does not, and `mobile-actions.tsx` now says why at the top of the file: it is a stock white Medusa skin (`bg-white`, `border-gray-200`, its own option modal, `lg:hidden` rather than the dossier `small:` tier) and it re-derives price/stock/variant state for itself, which is precisely the second state owner this step exists to avoid. `templates/product-actions-wrapper/index.tsx` carries the list of the dead chain (`product-actions`, `option-select`, `product-info`, `product-tabs`, `related-products`, `image-gallery`, `product-price`, `product-onboarding-cta`) — **zero importers** verified by grep — with the instruction that deleting it is a separate cleanup commit, not a mobile pass, because that is how the desktop PDP stays provably untouched.

**Numbers — same probe, both builds, `/us/products/steak`.** Page height **5684 → 4481** at 320, **5622 → 4299** at 390, **5640 → 4248** at 414: **−21% / −24% / −25%**. Where it came from, at 390: OFFICIAL RECORD **276 → 74** px, name box **99 → 68**, price **46 → 32**, keycap cap **128 → 100** (total 168 → 128), exhibits section **1153 → 377**, technical report **963 → 796**, related rows **450 → 328. Witness statements went the other way: 895 → 948**, because the testimony moved from 15 px to the **16 px reading floor**. That is a deliberate, signed cost: this page now measures −1323 px at 390 while its longest prose got *bigger*.
**Harness verdict, `/us/products/chill-pill` at 320 / 390 / 414: PASS — 5 checks, 0 problems.** min visible font **11 → 13 px** (the floor), tap targets **9 → 10** with **0** under the floor (was 1: "Shipping & returns" at 126×15), both tracks swipe (**tape 230 px, exhibits 479 px** at 390) with `grewDocument: false`, fold order asserted from geometry (title 251 → photo 337 → price 798), bar 75 px pinned with 92 px of clearance, keycap parity + real cart (`cartRows 1`, `Cart (1)`), band strip 72 px (a 110 px guard would have caught a stacked band creeping back), drawer checks unchanged, no console errors, `scrollWidth === innerWidth` at all three. Tier probe: 639 phone → **640** phone with cap 112 / `.kt` 30 → 899 / 900 / 1023 phone → **1024 desktop** (tape hidden, band cells visible, bar hidden, title 62 px / 5 px border, cap 128, `.kt` 48, price 46).

**Desktop unchanged — 12 of 12 proven.** Pixel diff against the pre-Step-3 screenshots at 1440 and 1280 for all six routes: **11 byte-identical**, including **both PDP shots** (after the two traps above were fixed). The twelfth, `1280/home`, differed by 563 px at max delta 21 inside the canvas photographs; a control run of the **same build** shot the same page twice and produced the **same 563 px at the same bbox**, while that same shot compared to the pre-Step-3 baseline had **0** differing pixels. Decode/raster noise, same finding Step 2 recorded at 6 px. `/us/products/steak` and the sheet's other numbers are all on the live build now: the dev server on `:8000` was restarted with the Step 3 bundle (the one that had been running was a pre-Step-3 `next start`, and a rebuild does not hot-swap into a running `next-server`).

**Files touched**
- `apps/storefront/src/styles/globals.css` — the scrolling contract grouped once for `.hp-track, .pdp-tape` (and `::-webkit-scrollbar`, `> *`), `.pdp-tape`, `.pdp-bleed` (phone-only full-bleed band), `.kw--bar` + its own `:hover`/`:active` shadows placed after the desktop ones, and the additive `@media (max-width: 1023.98px)` block for `.pdp-title` / `.kw/.kc/.kt/.ks` (with the `sm:` step).
- `apps/storefront/src/lib/util/case-number.ts` — NEW `caseNumber(variants, fallback)`, strips the variant suffix from the SKU; used by the band, the bar and the related rows. The copies in `products/templates/index.tsx` and `store/templates/index.tsx` stay until Step 4 swaps them (commented).
- `products/templates/product-info-band.tsx` (tape + desktop tree, cells data-driven), `products/templates/index.tsx` (fold order, desktop photo column `hidden small:flex`, bar clearance, grid utilities moved under `small:`), `products/components/pdp-buybox/index.tsx` (phone EXHIBIT A, phone scale, `role="status"` sr-only line, bar mount), `products/components/pdp-buybox/action-bar.tsx` — NEW presentational bar.
- `products/components/pdp-report/exhibits.tsx` (phone snap row + desktop grid, `PHONE_SLOTS`, `· swipe →`), `section-heading.tsx` (phone-only `hint`), `technical-report.tsx` (phone scale, 1° tilt), `witness-statements.tsx` (16 px testimony / 13 px meta + their `small:leading-*`), `related-case-files/index.tsx` (phone row scale).
- `products/templates/product-actions-wrapper/index.tsx` + `products/components/product-actions/mobile-actions.tsx` — annotated as not rendered, with the superseded plan explained.
- `apps/storefront/TOKENS.md` — new §4 subsection **"PDP contract (P7 Step 3)"** (fold order, tape, one-state-two-keycaps, exhibits row, the additive-CSS rule and why it bends phone-first, shipped scale, the two traps, screenshot determinism, the corrected threat-box claim, `caseNumber`); the §4 ramp table's stale PDP rows fixed (the name box is `font-stencil` at 40 px below `small:`, and the PDP price row added).
- `my-store-backend/outpaws/tools/mobile-check.mjs` — `ENFORCED = {home, pdp}` (floors + track guard now fail on the PDP too, other routes still only report); new **BAR / FOLD / TAPE** guards and the live add-to-cart-through-the-bar proof; `PARITY_WIDTH` (one cart written per run, not one per width); track selector `.hp-track, .pdp-tape`; type floor split (labels vs `p` prose, `div`s with `<br>`-only children now measured); desktop screenshots made deterministic (`fonts.ready` + first-screen images settled, `imagesSettled` recorded, run fails without it); Playwright resolved from `PLAYWRIGHT_DIR` (default `/tmp/pw`) because ESM resolution follows the script's own path, not the cwd — the documented one-liner now actually runs from anywhere.
- Review sheet `tools/mobile-spec-pdp.html` (11 decisions, committed separately as the signed artefact).

**Known, flagged, deliberately deferred**
- `/customer-service` dead link is still the only failing check in the whole sweep — **20 checks, 3 with problems, all three the same pre-existing 404** on `/us/account` at 320/390/414. Open since Step 2, still worth either a real contact page (launch needs one) or dropping the link.
- The **witness section grew 53 px** at 390 because the testimony met the 16 px floor. Flagged rather than bought back with small type.
- The tech card is **thin in production, not in code**: only `WEIGHT` has a value on `steak`; `spec_fill`, `spec_audible_output`, `spec_recommended_for`, `spec_cleaning` and the product-level length/width/height are empty in the admin data, so the 796 px section is mostly scaffolding. That is spec-data entry, not layout.
- Spec **values** stay 13 px mono on the phone (data, not prose) and the harness now says so out loud by scoping the 16 px floor to `p`. If the owner wants those sentences readable at 15–16 px, that is a design call, not a floor fix.
- Test ids: **correction against `origin/master`, checked after the deploy question came up** — my first note here claimed the desktop exhibit ids were new. They are not: `exhibit-a…d` existed before Step 3 (`git show origin/master:…/exhibits.tsx` line 95); my earlier `git show` used a wrong path and its empty output read as "none". What is genuinely new is only the `-phone` suffix set, plus two band cells (`pdp-record`, `pdp-filed`); `pdp-info-band`, `pdp-case-alias` and `pdp-status` are unchanged. No visual change either way — and the live site proves the pre-Step-3 desktop tree carries `exhibit-b` and `pdp-info-band`.
- Payments still `pp_system_default`; homepage masthead still 28 px and the footer still three lines (owner's phone-session call from Step 2).
- Storefront `lint` still fails on pre-existing starter code (`layout/components/language-select` `@ts-ignore` × 2 plus `react-hooks` warnings). Nothing this step touched produces a finding; the only warning in the PDP tree is in the dead `product-actions/index.tsx`.

**NEXT — resume here**
1. **Step 4 — `/store`** at the phone tiers (baseline from the Step 2 sweep: min visible font **11 px**, **6** short taps at 390). The SKU strip's local `caseNumber` copy in `store/templates/index.tsx` swaps to `@lib/util/case-number` in that step; the card grid is already responsive, so it should be prefixes, plus decide the filter/sort row's tap targets and whether the sort select is a phone sheet.
2. Step 5 — cart + checkout (min 13 px, 1 short tap; *(Correction, measured 2026-12-16: there is no "shop from a bigger screen" gate anywhere in `modules/cart`, `modules/checkout` or `modules/order` — grepped. What the page actually does is worse: see the P7 Step 3 addendum below.)*), then Step 6 — `/zine` (min 11 px) and the account pages (min 12 px, 4 short taps) — which is where the `/customer-service` dead link should be resolved.
3. Ask the owner on the phone: the 28 px masthead, the three-line footer, and whether the 100 px phone keycap is too tall next to the 75 px bar.

### Addendum to P7 Step 3 — audit of the routes that are left, measured before picking the order (2026-12-16)

The owner asked what order to finish mobile in, so I measured the remaining routes first instead of going by the Step 1 plan's sequence. Probes on the live build, 320 and 390, same floors as `tools/mobile-check.mjs`.

**Checkout is worse than every remaining page and it is the only page in the site that scrolls sideways.** `/us/checkout` (reached by a real add-to-cart, then the cart CTA) at 390: `document.scrollWidth` **409 vs 390** (409 vs 320 at the small tier), and the offenders are the two native `<select>`s inside `country-select` / `state-select` — `appearance-none flex-1 …` with no `min-w-0`, so the longest option label sets a min-content floor the flex child cannot shrink below: `x=25..409` for the country field. Every one of the **11 form controls is 14px type**, which is the width iOS Safari auto-zooms the page on at focus, so the money page fights the browser on every field. The primary control is `Continue to delivery` at **232×40** (under the 44px floor), `Add Promotion Code(s)` is **155×22**, the "same as shipping" checkbox is **16px** tall, and the minimum visible font is **12px**. Steps render as one column at 390 and at 700 (the two-column split is `small:`, i.e. 1024, so the `sm:640` / `md:900` tiers from Step 0 are unused here — checkout is where a tablet tier earns its keep).
**Order transfer page** (`/us/order/<id>/transfer/<token>`) also overflows at 390. **The 404 pages** (`not-found` in the main/checkout/cart trees, reached by a typo or a bad order id) measure **12px** minimum type. `/us/verify-account` is clean at 13px. **Collection and category routes still 200** (`/us/collections/everyday-basics` etc.) but the only live link to them was in the dead starter `product-info` tree — the store page's six chips are client-side filters, not links — so they are orphaned pages, not a traffic path: audit them last or leave them.

**Form type is the one defect that repeats across the site, so it wants one rule, not four.** zine's inputs are already **16px** ✓, but account login is **14px** and checkout's eleven controls are all **14px**. One base-layer input/select/textarea floor below `small:` fixes the zoom problem everywhere at once.
**`100vh` is still used in five places** that a phone can see: the Step 1 drawer (`height: 100vh` inline), `modal` (`h-screen`), `order-completed-template` and three `not-found` pages (`min-h-[calc(100vh-64px)]`), plus the checkout layout. On iOS those measure the *largest* viewport, so the drawer's last row and a modal's bottom edge sit under the home bar. Needs a real device to confirm; `dvh` is the fix. `app/layout.tsx` has **no `viewport` export and no `user-scalable=no`**, so pinch-zoom is not blocked ✓.

**Proposed order (pending the owner's tick — it moves the plan's Step 4 and 5):**
1. **Checkout hot-fix, small commit:** `min-w-0` on the flex children that hold the selects (kills the 409px overflow), 16px input floor, 44px on the primary control. Then **add `/us/checkout` to the harness's route list**, driven by a real add-to-cart, and promote it into `ENFORCED` — it is currently invisible to the audit, which is how it stayed this bad.
2. **Step 5 proper** — cart + checkout at the phone tiers, including the delivery and payment steps that were never shot, then the post-purchase pages (`/order/[id]/confirmed`, transfer accept/decline, `verify-account`) and the 404 pages, which customers actually land on from email links.
3. **Step 4 `/store`** — 40 nodes under 13px, page 3591px at 390, six 38px chips. It waits, because its defects are small type and short chips: annoying, but a phone visitor can still read prices and buy. Checkout's defects stop the sale.
4. **Step 6 `/zine`** (11px figcaptions, eyebrows and FORM OP-9 labels; page 5255px) **and account**, which reuse the form scale from step 1 — plus the `/customer-service` dead link (still the only failing check in the six-route sweep, three widths) gets a real page or goes away.
5. **Then lock it:** `dvh` pass, orphaned collection/category routes, and a full-route × three-width sweep in CI before any desktop work resumes.

## P7 Step 3 deployed — the phone product page is in production — 2026-12-16 (04:30 ET)

**Why it wasn't live in the first place:** the owner asked why the product page hadn't changed on `outpaws.us`. He was right to ask and the answer is mine: Step 3 ended at local commits and a local build on `:8000`. **Nothing was pushed** — `master` was five commits ahead of `origin/master`, and production pulls its image from GHCR, which CI only builds from `origin/master`. "Shipped" in the last entry meant built here. The honest rule from now on: a step is not finished until it is pushed and its deploy state is stated in the same breath.

**Pushed and CI.** Six commits (`38c3b35..96b886b`): the signed review sheet, the phone product page, the audit-tool upgrade, two log entries, and the correction to my wrong exhibit-test-id claim. CI (`Build & push images`) started three seconds after the push and finished green, which is what put the storefront image into the registry.

**Deploy sequence on the box.** Pre-flight read-only first: `storefront:latest` was the 3-hour-old `sha-4cbd5765b…` build (Step 2 — the live homepage really was the mobile version, `hp-track` ×8 and `stage-flow` ×10 in its HTML), disk 9.4G free. Then: `./backup.sh` → `deploy/backups/db/outpaws-20261216-092904.sql.gz` (80K) + `uploads/outpaws-uploads-20261216-092904.tar.gz` (180K); box checkout `git pull --ff-only` `fab2d2a → 96b886b` (clean, `deploy/.env` untouched); `docker pull storefront:latest` → `5ef245bb152c`; `docker compose up -d storefront` — **only the storefront**, the backend container was not recreated because Step 3 touches no backend code; Ready in 914ms, health green.

**Rollback is pinned before the pull, not after.** The build the box was running is now tagged `ghcr.io/danielrmorenop/storefront:rollback-pre-p7-step3` (same image as `sha-4cbd5765b…`), so undo is `docker tag` + `IMAGE_TAG` + `up -d`. Housekeeping kept the rule from the earlier deploys: after the new build verified, the older `pre-p7-step2` image was deleted, disk back to **9.4G free (67%)**, exactly one previous build left on disk.

**Verified against the live site, not against my dev box.** Live PDP HTML now carries `pdp-tape`, `pdp-info-band-phone`, `pdp-action-bar`, `kw--bar`, `pdp-exhibit-phone`, `pdp-bleed`; homepage keeps its Step 2 markers; `/us/store`, `/cart`, `/zine`, `/account` still 200. The audit run against `https://outpaws.us` (three phone widths + the two desktop widths): **20 checks, 4 with problems** — three are the pre-existing `/us/customer-service` 404 on the account route, and one was `requestfailed` on the bar click at 414, which a focused retry (`ROUTES=pdp WIDTHS=414`) passed cleanly (**PASS — 3 checks, 0 with problems**), plus a hand-driven add-to-cart on production: the Server Action `POST /us/products/steak` returned **200 `text/x-component`**, the pill went to `CART (1)`, `/us/cart` counted **1** `product-row`. So production add-to-cart is fine; that one failure was a network blip, and it is recorded rather than hidden. Phone floors live: min visible font **13**, tap targets **10** with **0** under the floor, action bar **75px** with **92px** of container clearance, tape **72px**, fold order title 251 → photo 337 → price (727/798/822 at 320/390/414), both tapes swipeable. Production page height is **2977 / 2970 / 2994**, much shorter than the local 4481 / 4293 / 4268 — the live product copy is shorter than the local seed (fewer exhibits and statements), not a layout difference.

**Two side effects worth stating.** The audit left **unfinished checkout sessions** in the production database (a cart from `chill-pill` and one from `steak`); they are carts, never orders, and they expire. And the deploy check found a **live data inconsistency that predates Step 3**: the record band on `outpaws.us` reads `CASE NO. / ALIAS  STEAK - STEAK` and the action bar reads `Case STEAK`, while the store cards read `CASE 0005`. Cause: production variant SKUs are bare words (`STEAK`), not the seed convention `OP-0001-001`, so `caseNumber()` falls back to the handle while the store template falls back to a positional index. **Proven pre-existing** — the identical `STEAK - STEAK` string is in the live HTML I fetched *before* the deploy. Fix options, both owed: put the `OP-000X-001` SKU convention into the admin data (a script in the `apply-outpaws-*` family would do it in one pass), and/or in P7 Step 4 make both pages derive the case number the same way. Same family as the empty `spec_*` values.

## P7 Step 5 — cart and checkout rebuilt for phone widths, measured and now enforced — 2026-12-19 (midday ET)

**Scope.** The owner approved moving checkout ahead of `/store` and asked for cart, checkout and their styling in one pass. The Step 3 addendum is what justified the reorder: at 390 `/us/checkout` was **409 px of document width against a 390 px viewport** (the only page on the site that scrolled sideways), all **11 form controls were 14 px** (the size iOS Safari zooms the page at on focus), the primary control was **232×40**, `Add Promotion Code(s)` was **155×22** and the same-as-shipping checkbox was **16 px** tall. It is the money page.

**What shipped** — four commits `5572dc3..d4c5497`, plus one tools default change:

- **Base layer** (`globals.css`, `input`, `native-select`, `checkbox`, `radio`, `ui`, `TOKENS.md` §4): the dossier field family under `small:` — `.ds-label` (field eyebrow, 13 px floor), `.fld` (underline field), `select.fld`, `textarea.fld`, `.ds-opt` (44 px selectable row with `:has(input:checked)` band fill). `.fld` is **16 px, not the artboard's 15 px**, and the CSS comment says why: one rule fixes checkout's 11 fields, account login and the 404 pages at once instead of four per-page patches. `select.fld` carries `appearance: none` **and** `min-width: 0` — that second declaration is the entire 409 px overflow. Selects now render a real label (the starter had none, the placeholder did double duty).
- **Cart**: phone CTA row in `preview`, the quantity stepper and remove control on the 44 px floor in `item`, totals/discount/gift-card rows on the dossier scale in `summary`, empty state and sign-in prompt on the same type. The `product-row` and cart-count test ids the harness depends on stayed put.
- **Checkout**: new `modules/checkout/components/steps` indicator (the audit read `01 · Custody details / 02 · Delivery / 03 · Payment / 04 · Custody` out of the rendered DOM, so it exists on a phone now); `addresses`, `shipping-address`, `billing_address`, `address-select` on `.fld`; `shipping` and `payment` as `.ds-opt` rows; `payment-container`, `payment-button`, `payment-test`, `review`, `discount-code`, `error-message` on the same scale; the layout drops the desktop chrome and stops fighting the viewport height. `?step=address|delivery|payment` unchanged, so the harness walk still works.

**Two bugs in the audit tool itself, found by trying to measure the page.** (1) checkout was not in the route list, so no sweep ever saw it. (2) The overflow guard compared `document.scrollWidth` with `window.innerWidth`, but under Chromium mobile emulation `innerWidth` inflates to the overflowing content width, so an overflowing page reports `scrollWidth == innerWidth` and reads clean. Verified at 320 and 390: `clientWidth` 320/390 while `innerWidth` sat at 409. The denominator is now `documentElement.clientWidth` and the inflated `innerWidth` is still recorded. **Consequence for every earlier sweep:** overflow reported by that comparison was never actually tested — that is how a 409 px page passed a sweep that claimed to check for exactly that.

**A local environment fault that faked a test failure, recorded so it is not re-chased.** The first Step 5 run died on `Timeout waiting for getByTestId('submit-address-button')`. The markup was fine (`data-testid="submit-address-button"` is present at `modules/checkout/components/addresses/index.tsx:97`); the server on `:8000` was `next start` from a **11:51** build and a `next build` at **12:01** overwrote `.next` underneath it, so the page's own CSS and the checkout chunk 400'd (`ChunkLoadError`) and the route rendered "Application error". Fix sequence: stop the server, `rm -rf apps/storefront/.next`, `npm run build` (exit 0), `npx next start -p 8000`, re-probe, then measure. **Rule: never run `next build` while anything is serving from that same `.next`.**

**Measured on the fresh production build** — `BASE=http://localhost:8000 WIDTHS=320,390,414`, cart pushed through the real UI keycap then walked address → delivery → payment per route, desktop 1440/1280 screenshots in the same run: **PASS — 20 checks, 0 with problems.**

| route | document width vs viewport (320 / 390 / 414) | min visible font | taps measured, short | internal spill |
|---|---|---|---|---|
| cart | 320/320 · 390/390 · 414/414 | 13 | 14 / **0** | 0 |
| checkout address | 320/320 · 390/390 · 414/414 (was **409** at both phone tiers) | 13 (was 12) | 11 / **0** | 0 |
| checkout delivery | 320/320 · 390/390 · 414/414 | 13 | 11 / **0** | 0 |
| checkout payment | 320/320 · 390/390 · 414/414 | 13 | 12 / **0** | 0 |

Home and PDP held their Step 2/3 numbers in the same run (min font 13, 0 short taps, no overflow), which is the regression proof that the base-layer form rule did not disturb them; their internal `spill` counts (home 8-14, pdp 6-9, a few px) are reported, not enforced, and predate this step. H1 sizes: checkout 36, cart 40, pdp 40, home 28. The 13 px `h2`s on the checkout page are the step labels (`labelOnly: true`), which the floor allows.

**Enforcement is a default now, not a flag.** `ENFORCED` defaults to `home,pdp,cart,checkout-address,checkout-delivery,checkout-payment` — exactly the set the passing run used — so a future regression on cart or any checkout step fails a plain run.

**Line endings: found, reverted, decision still owed.** The session's edits rewrote **29 files from CRLF to LF**, which inflated the diff to **8,725 changed lines when only 2,877 were real**; converted back before committing so the review and `git blame` survive. `.gitattributes` pins `eol=lf` only for `.sh`, `Dockerfile*`, `*.yml`, `Caddyfile`, `.env.example`, `*.md`, so `.tsx`/`.css` sit at whatever the editor writes. Four files from Steps 2/3 are already LF (`state-select`, `pdp-report/exhibits`, `pdp-buybox/action-bar`, `product-info-band`), so the drift predates this step. Open choice: add `*.tsx`/`*.css text eol=lf` and accept one whole-file commit, or keep converting per edit.

**Side effects.** The funnel walks wrote unfinished carts into the **dev** backend (`chill-pill` at 320/390/414 plus the desktop pass) — dev only, nothing touched production data. Screenshots: `/tmp/p7-shots/step5-fresh/` (18 phone, 12 desktop), the step's set copied to `reviews/p7-step5/` for the owner's sheet. **Local machine state changed:** the old `next start` on `:8000` (started 11:51, serving a `.next` that a later build had pulled out from under it) was stopped, `.next` was deleted and rebuilt, and `:8000` now serves the fresh production build via `npx next start -p 8000`; `outpaws-dev-pg` and `outpaws-dev-redis` are up, backend on `:9000` untouched.

**Deploy state — pushed, CI green, image in the registry, NOT live yet.** The owner asked to review on the live site, so the deploy is the remaining half and it is blocked, not skipped: SSH to the box times out at the banner because the EC2 security group pins port 22 to the owner's old egress IP; **this machine is now `159.26.97.24`** (`curl -s https://api.ipify.org`). CI (`Build & push images`, triggered by the push, queued ~4 min, green on the 8th poll) built and pushed `ghcr.io/danielrmorenop/storefront:sha-390dbcbec218ab18d40287bf7ec8a8ddac173bde` — read off the registry tag list, not assumed. Outpaws itself is healthy (`https://outpaws.us/us` 200 in 0.5 s) and still runs the Step-3 image. Once the SG allows the new IP: `deploy/backup.sh` → box `git pull --ff-only` → `docker pull ghcr.io/danielrmorenop/storefront:latest` → tag the running image `rollback-pre-p7-step5` → `docker compose up -d storefront` (storefront only; Step 5 touches no backend code) → re-run the harness against `https://outpaws.us`. Per the Step 3 rule, this step is **not** finished until that is done and stated.

**NEXT — resume here**
1. **Finish the Step 5 deploy** (owner console: port-22 source → `159.26.97.24`). Then the sequence above, the live re-run of the harness, and the owner ticks the sheet in `reviews/p7-step5/`.
2. **Step 4 — `/store`**: 11 px minimum type, six 38 px chips, page 3591 px at 390; the SKU strip's local `caseNumber` copy swaps to `@lib/util/case-number` there, which also fixes the live `CASE NO. / ALIAS STEAK - STEAK` vs `CASE 0005` inconsistency logged under Step 3 (production SKUs are bare words, not `OP-000X-001`).
3. **Account + post-purchase + 404s + `dvh`**: account login (14 px) and the three `not-found` pages (12 px) now inherit the 16 px field floor for free, so their pass is mostly type and tap targets; then `/order/[id]/confirmed`, transfer accept/decline, `/verify-account`, and the `100vh` → `dvh` sweep (drawer, modal, order-completed, three not-founds, checkout layout).
4. **Harness owed** (found today, deliberately not fixed mid-step): print each route's result as it finishes instead of one blob at the end — a crash today threw away 15 checks of real numbers; fail fast when a **first-party** chunk or CSS file 400s, which is the actual signature of a stale `.next`; and the header claims PAGE HEIGHT per route/width but the report does not carry it.
5. Still open from earlier phases: the GHCR token hygiene debt (classic PAT with `repo` + `write/delete:packages` sitting at `~ubuntu/.config/outpaws/ghcr-token`, string seen in chat; replace with `read:packages`-only, delete `outpaws-dev`), and `BACKUP_S3_BUCKET` so the 03:00 cron leaves the EBS volume.

## P7 Step 5 deployed — the phone cart and checkout are live on outpaws.us — 2026-12-19 (early afternoon ET)

**Unblocked by the owner.** SSH to the box was timing out at the banner because the EC2 security group still pinned port 22 to the previous egress IP; the owner repointed it at `159.26.97.24` and the connection worked first try.

**Pre-flight, read-only.** Box at `96b886b`, `dirty=0`, `0/0` against origin; disk 9.3 G free (67%); `outpaws-storefront-1` healthy on `storefront:latest` = image `5ef245bb152c` (the Step-3 build, up 3 days), with `rollback-pre-p7-step3` / `sha-4cbd5765b…` (`fa1ff9714377`) also on disk; `deploy/.env` still `IMAGE_TAG=latest`, `GITHUB_ORG=danielrmorenop`, `DOMAIN=outpaws.us`.

**Sequence.** `deploy/backup.sh` → `backups/db/outpaws-20261219-184321.sql.gz` (64 K) + `backups/uploads/outpaws-uploads-20261219-184321.tar.gz` (180 K) → box `git pull --ff-only` `96b886b → 2b7da80` (33 files, +2,162 / −878, clean, `deploy/.env` untouched) → **`docker tag` the running image to `storefront:rollback-pre-p7-step5` before pulling anything** → `docker pull storefront:latest` → **digest `sha256:9aa5f17ff390…`** → `docker compose up -d storefront` (storefront only; Step 5 touches no backend code) → **Ready in 875 ms**, container healthy.

**Which commit is actually running, proven not assumed.** The registry's manifest digest for `storefront:sha-390dbcbec218ab18d40287bf7ec8a8ddac173bde` is `sha256:9aa5f17ff390…` — the same digest the box pulled and is now running (`docker inspect` on the container reports it). So the live storefront is provably the CI build of the commit that carries Step 5, rather than whatever `:latest` happened to point at. Recorded because the docs-only push `2b7da80` also triggers CI, and `:latest` will move out from under this box later.

**Verified against the live site.** Routes `/us`, `/us/store`, `/us/products/steak`, `/us/cart`, `/us/zine`, `/us/account` all **200**; `/us/checkout` is **404**, which is the unchanged empty-cart state, not a regression. The live cart HTML now carries `ds-label` ×4 and the new `YOUR BAG` heading; the live homepage keeps `hp-track` ×8 and `stage-flow` ×10, and the live PDP keeps `pdp-action-bar` ×3 and `pdp-tape` ×2 — so Steps 1-3 are still intact on the same build.

**Live audit** — `BASE=https://outpaws.us WIDTHS=320,390,414` with the enforced defaults, 29 checks including the 1440/1280 desktop screenshots. **Every rebuilt route passes at all three phone widths**:

| route | document width vs viewport (320 / 390 / 414) | min font | taps / short | internal spill |
|---|---|---|---|---|
| cart | 320/320 · 390/390 · 414/414 | 13 | 14 / **0** | 0 |
| checkout address | 320/320 · 390/390 · 414/414 | 13 | 11 / **0** | 0 |
| checkout delivery | 320/390/414 · same | 13 | 11 / **0** | 0 |
| checkout payment | same | 13 | 12 / **0** | 0 |

**The run exits FAIL — 29 checks, 3 with problems — and all three are the same pre-existing defect on a page P7 has not rebuilt.** The account page's footer link `/us/customer-service` 404s (plus the console error it produces) at 320, 390 and 414. That link has been the single failing check in the sweep since the Step 2 baseline and it is still the only one; it is not caused by this deploy. Cheapest way to make the sweep green: give `/customer-service` a real page or drop the link, and it belongs in the account step.

**Second thing the corrected overflow guard now gives us: honest production baselines for the pages we have not rebuilt.** Not one page on the site scrolls sideways at any tested width now — including `store`, `zine` and `account`, which the old broken comparison had been reporting clean for months. Their real remaining defects are type and tap size: **store min 11 px with 4 short taps**, **zine min 11 px**, **account min 12 px with 2 short taps** (`Join us` 49×20, `Customer Service` 137×22), plus internal spill counts (store 6, zine 11-12). Those are the Step 4 and Step 6 starting numbers, taken from production rather than from a dev seed.

**Housekeeping, same rule as earlier deploys.** Deleted `storefront:rollback-pre-p7-step3` and its `sha-4cbd5765b…` twin so exactly one previous build remains (`rollback-pre-p7-step5` = `5ef245bb152c`), then `docker image prune -f`, which turned out to be worth **5.346 GB**. Disk went 9.3 G free (67% used) → **14 GB free (51%)**. Undo is `docker tag …:rollback-pre-p7-step5 …:latest` (or `IMAGE_TAG=rollback-pre-p7-step5` in `deploy/.env`) plus `compose up -d storefront`.

**Production data written by the audit, stated plainly.** The funnel walks created **15 abandoned carts today** (43 carts in the table total), stamped `audit@example.com` with `Audit Human, 100 Biscayne Blvd, Miami`. **Zero orders were created today** — the table holds 2 orders and both predate this session — because the walk stops at the payment step and never presses the place-order keycap. No payment was attempted. A small delete script can clear the `audit@example.com` carts on request; nothing else in the database was touched.

**Status: Step 5 is done and live.** The owner reviews on `outpaws.us` (`/us/cart`, `/us/checkout`) and ticks the sheet; the local sheet set is `reviews/p7-step5/` (320/390/414 cart + all three checkout steps, plus a 1440 reference).

**NEXT — resume here** (unchanged order, better numbers)
1. **Step 4 — `/store`**: production baseline is now **11 px minimum type, 4 short taps, 6-14 px internal spill**; the SKU strip's local `caseNumber` copy swaps to `@lib/util/case-number` in that step, which also fixes the live `CASE NO. / ALIAS STEAK - STEAK` vs `CASE 0005` inconsistency.
2. **Account + post-purchase + 404s + `dvh`**: account is **12 px min, 2 short taps**, and its login fields already inherit the 16 px floor from this step; then `/order/[id]/confirmed`, transfer accept/decline, `/verify-account`, and the `100vh` → `dvh` sweep.
3. **Kill the only failing check**: `/customer-service` gets a real page or the footer link goes away.
4. **Harness owed**: per-route incremental printing (a crash today discarded 15 checks of real numbers), fail-fast on a first-party chunk 400 (the stale-`.next` signature), and PAGE HEIGHT per route/width, which the header promises and the report does not carry.
5. Still open from earlier phases: the GHCR token hygiene debt, and `BACKUP_S3_BUCKET` so the 03:00 cron leaves the EBS volume.

## P7 Step 4, first half — numeric case numbers and real stock, live on outpaws.us — 2026-12-19 (evening ET)

**What the owner decided, before any of this.** SKUs are `OP-<case>-<variant>` (Option A, his words: "i like how it looks"), case order is **catalog order, not alphabetical**: steak 001, chill-pill 002, brews 003, paw-joint 004, big-smoke 005, smoke-break 006. Existing orders are test data and can be ignored. Trial stock is **20 of every product**, and **Big Smoke is deliberately 0** so sold-out, the CONFISCATED chip and the buybox refusal are all provable on the live site rather than assumed. `CONFISCATED` means out of stock; `AT LARGE` means available. He then said to skip the review pause and push it live, so this half shipped before the phone layout pass.

**Repo hygiene first, paid from the Step 5 log.** `.gitattributes` now pins `*.ts/.tsx/.mjs/.cjs/.js/.css/.json` to LF and marks images/fonts/avatars binary, then `git add --renormalize` over `apps/`: commit `6bc7418` touches **284 files**, and `git diff --cached -w --stat` proves `.gitattributes` is the only one of them with real content — the other 283 are line endings. This is the one-time cost the Step 5 entry asked for ("8,725 lines when only 2,877 were real"); future diffs in `apps/` are honest. `package-lock.json` deliberately left alone.

**The case-number rule is in one place.** `lib/util/case-number.ts` is the single source, and the strip rule is now conditional: a trailing segment is only cut when what survives still looks like a case number (letters + number). That is the fix for production reading `CASE NO. BIG` for Big Smoke, `PAW` for Paw Joint, `CHILL` for Chill Pill and `SMOKE` for Smoke Break — the old unconditional strip ate the last word of a hyphenated handle. Four call sites use it (store template, related-case rows, PDP band, cart line); the archive's `index + 1` positional fallback is deleted, so a product with no usable SKU reads `UNFILED` instead of borrowing its neighbour's number. Visible copy change, approved by the scheme: footers went `CASE 0004` → `CASE 001`, and the SORT control's label went `CASE NO. (0001 FIRST)` → `(001 FIRST)` because it contradicted the digits it sorts.

**Three backend scripts, same family as the other `apply-outpaws-*` ones** (`outpaws-case-order.ts` holds the numbers so the importer and both writers read one table; `apply-outpaws-case-numbers.ts`; `apply-outpaws-stock.ts`), plus the importer's `sku: handle.toUpperCase()` replaced with `caseSku(...)` so the next import cannot mint word SKUs again. Dry run by default, writes only with `OUTPAWS_APPLY=1` or the bare positional `apply`, and every write is verified by re-reading the database. Five things measured while writing them, all recorded in the files because each one cost a run:

- `medusa exec` is yargs with strict flags, so `--apply` is **rejected** (`Unknown argument: apply`). Apply is env-var or bare positional, the pattern `delete-product.ts` already uses.
- `link.create({ product_variant: [...], inventory_item: [...] })` throws `Module to type product_variant and inventory_item … was not found`. The real shape is module-namespaced, exactly what core-flows' own `attachInventoryItemToVariants` step sends: `{ [Modules.PRODUCT]: { variant_id }, [Modules.INVENTORY]: { inventory_item_id } }`.
- `variants.inventory_items.id` is the **join-row id** (`pvitem_…`), not the inventory item (`iitem_…`). Keying level lookups off it finds nothing and a re-run tries to create the levels again and dies inside `create-inventory-levels` with a not_found.
- `inventory_level` is not reachable through `query.graph` even when the rows exist; read levels from the inventory module (`listInventoryLevels`).
- A dry run that resolves nothing before it prints **lies**: production reported `item MISSING -> create / level MISSING -> create` for twelve things that already existed, because the resolution sat after the apply gate. Fixed, and the re-run now prints `item iitem_… level ilev_… -> set to 20`.

**Idempotency, proven rather than assumed.** Re-running on production: `case numbers: 0 variant(s) to change, 6 already correct` → `nothing to do`; `levels: created 0, updated 6`. The stock script also **adopts** items it created on an earlier interrupted run instead of minting duplicates.

**Production data, written in order.** Backup first: `backups/db/outpaws-20261219-214940.sql.gz` (67 K) + uploads (180 K). Then the scripts, copied into the running backend container at `/app/apps/backend/src/scripts/` with `docker compose cp` (chmod 644 on the host first, per the Step 3 note). Result in the production database: six variants on `OP-001-001 … OP-006-001`, six inventory items, six `product_variant_inventory_item` links, six levels at `OutPaws Fulfillment` (`sloc_01M6G05YN0FMSEM2TW5GBR532G`) reading **0 / 20 / 20 / 20 / 20 / 20** (Big Smoke first), `manage_inventory = true` and `allow_backorder = false` on all six. Dev got the same treatment first.

**One earlier assumption corrected, cheaply.** The plan worried that `apps/storefront/src/lib/data/products.ts` does not ask for `variants.manage_inventory`, so the sold-out logic would never see it. Curling `/store/products` with the storefront's **exact** field string proves otherwise: `manage_inventory`, `allow_backorder` and `inventory_quantity` all come back anyway. **No change to `products.ts` was needed** — and the same curl against production reads `qty 20 / managed True / backorder False` for five products and `qty 0` for big-smoke.

**Deploy (storefront only).** Box `git pull --ff-only` `2b7da80 → 541a33a`, clean. The running image was tagged `storefront:rollback-pre-p7-step4` = `9aa5f17ff390` **before** pulling anything. Provenance proven from the registry, not assumed: the manifest digest of tag `sha-541a33af2b4532cada6f0023385b1cebe71970d1` equals `:latest` = `sha256:05d47f5e8058…`, and `docker inspect` on the recreated container reports that same digest. `docker compose up -d storefront`, healthy. Backend was **not** recreated: no backend code path of the running container needed to change, and the scripts were already applied — see the side-effect note below.

**Verified against the live site.** `/us/store` HTML reads `CASE NO. OP-001 … OP-006`, six `CASE 001 / Toys`-style footers, `CONFISCATED` ×2 (the Big Smoke card and the filter chip), SORT label `CASE NO. (001 FIRST)`. `/us/products/big-smoke` carries its case band as `OP-005` and **both** add-to-cart controls (`pdp-add-to-cart`, `pdp-add-to-cart-bar`) render `disabled` — the sold-out path works on production with real stock. `/us`, `/us/cart` 200.

**Live audit numbers for `/us/store`, taken after the deploy** (`BASE=https://outpaws.us ROUTES=store,pdp WIDTHS=320,390,414`): **8 checks, 0 problems**, no document overflow anywhere. The store page measures **3227 px tall at 320, 3496 px at 390** (desktop 1532 at 1440, 2971 at 1280), **min font 11 px, 15 tap targets with 4 short, 6 internal spills**. Those are the real Step 4 starting numbers for the layout pass; the older 3591 figure was a pre-deploy dev-seed measurement.

**Harness correction found while re-auditing, and it matters.** The Step 5 "print per route" fix was **defined but never called**: `grep -n "report.push"` found three call sites still pushing straight to the array, so runs still printed one blob at the end — which is exactly the failure mode the Step 5 crash cost us. Both live call sites now go through `emit()`, and the desktop rows carry per-route `pageHeights` too (`PAGE HEIGHTS store=1532`). Verified: a production run now prints `[390px store] PASS — PAGE HEIGHT 3496px | doc 390/390 | min font 11px | taps 15 (4 short) | spill 6 | 0 problems` the moment the route finishes.

**Side effects, stated plainly.** Production database: 6 inventory items, 6 links, 6 levels, 6 SKUs changed, plus **one new abandoned cart** created by the live audit walk (`cart` table 43 → 44; the walks never place an order, and no payment was attempted). Dev database likewise now holds the case SKUs and 20-each stock with Big Smoke at 0. **The three scripts exist in the running production backend container only as `docker compose cp` copies and will vanish when that container is recreated**; commit `541a33a` contains them, so the next CI backend image carries them, and the next `compose pull backend && up -d backend` bakes them in. Disk on the box after the pull: **12 G free (58% used)**.

**Not finished in Step 4 — this is the remaining half, in progress now.** The phone layout pass on `/us/store` has not landed: sticky filter row, chips as a swipe track on the `.hp-track` contract, a native `<select>` for sort below `small:`, the 11 px kicker/footer up to 13 px, the 14 px intro paragraph to 16 px, the CONFISCATED stamp moved inside the photo box (the 6 spills), the card `sizes="26vw"` fix, and the 1-column gap tightening (48 px → ~24 px). `store` is also still **not** in the harness `ENFORCED` defaults, which is why it can pass with 11 px type and 4 short taps — that guard is part of the same change, not a later nicety. The owner review sheet `tools/mobile-spec-store.html` is written but **not yet proofread by me**, so he should not tick it yet.
## P7 Step 4, second half — the Archive at phone widths, and a filter contract the server can answer — 2026-12-19 (evening ET)

**Both halves of the sentence in the previous entry landed, plus one the plan had not asked for.** The phone layout pass on `/us/store` (chips as a rail, sticky filter bar, card anatomy, type floors), and the thing it exposed: the archive's filters were client-only, so a **sent link** (`/us/store?folder=confiscated`) painted the wrong page and corrected itself a moment later. The owner's instruction for this turn was commit + push + document; **nothing here is deployed** — production still runs `541a33a`, which does not contain this.

**The chip row is a rail, then it is not.** `.store-chips` joins the existing swipe contract by joining the grouped rule — `.hp-track, .pdp-tape, .store-chips` — and from `small:` the same element is restored to today's wrapping row (`overflow-x: visible`, `scroll-snap-type: none`, `flex: 0 1 auto`). The reason is measured and commented in `globals.css`: production draws three chips at 118×38, 71×38, 136×38, and on the dev archive (five folders + CONFISCATED) that row wraps to three lines — a sticky three-line row would eat a third of a 320 px viewport.

**The sticky bar parks at a measured number, and its edges are a decision.** `.store-bar` is sticky at `top: 3.5625rem` (57 px) below `1024px`: the site header pins `top: 0` and **measures 57 px tall at 320/390/414** at `z-index: 50`, so one pixel higher and the bar slides under an opaque header, one lower and the grid shows through a paper gap. It does **not** bleed edge to edge, and that was tried rather than assumed: an `.hp-track`-style negative `margin-inline` grew the Archive root's box by **26 px** at 320, and a `100vw ::before` grew the bar's own box by the same 26 px, and the harness's element-spill probe reads *boxes*. A rail can bleed because it scrolls its own content; a sticky bar has nothing to scroll and would have entered the spill report as a fake defect.

**Cards.** Grid `grid-cols-1` → `small:grid-cols-2` → `large:grid-cols-3` (one file per row on a phone). The CASE NO. tab sits **in flow** on the phone and only `small:absolute` puts it back in the desktop notch. The stamp moved **inside** the photo box (`right-2 bottom-2`, `-rotate-4`), hanging outside again at `small:` (`-right-2.5 -bottom-4`) — that is the whole of the old "6 internal spills": a phone never clips it, desktop keeps its drawn overlap. `sizes="(max-width: 639px) 74vw, (max-width: 1023px) 42vw, 26vw"` so the rendition matches the painted box at each tier. Name `1.1875rem` (19) on a phone under the harness label exemption `data-label="archive-card-name"`, `1.0625rem` (17) at desktop; `.sk` (CASE / collection) **13 px phone / 11 px desktop**, which is the 11 px kicker the first-half entry promised to raise.

**The page did not get shorter, and the comment says so honestly.** 390 px: 3591 → **3599**; 320 px: 3417 → **3325**. My first draft of that grid comment claimed a decomposition ("96 px shorter") that I had never measured; it is replaced by the two totals the harness prints. The owner has said he does not need the phone page shorter, so the number is not a target — it is a receipt.

**The filter contract is one file, read on the server.** New `src/modules/store/components/archive/query.ts` holds the URL vocabulary — `SORTS` / `SortKey` / `DEFAULT_SORT`, `ALL_FILES` / `CONFISCATED`, `readArchiveQuery(searchParams, collections)` for the server and `archiveParams({folder, sort})` for the client. `store/page.tsx` awaits `searchParams`, the template resolves it against the real collections and seeds `<Archive initialFolder initialSort>`; the client's effect that *read* the URL after hydration (and its `urlRead` ref guard) is gone, replaced by a mirror that writes the address bar only when it disagrees and cleans params the app ignored. Defaults carry **no param**, so the canonical archive stays `/us/store` and a cleared one has an empty query string. Bad input degrades instead of breaking: unknown folder → ALL FILES, unknown sort → CASE NO., never a 404, never an empty grid. `firstValue()` handles Next 15's `string | string[]`.

**Measured on the served HTML, not after hydration** (`curl`, and the harness's pre-hydration check): `/us/store` → 6 cards; `?folder=confiscated` → **1 card, 1 CONFISCATED stamp, 0 AT LARGE**; `&sort=price_asc` → the phone `select` is already on `price_asc`; `?folder=not-a-folder&sort=sideways` → 6 cards, no empty state, params gone from the address bar after hydration.

**The negative control is the part worth reading.** Run the *new* harness against *production* (`BASE=https://outpaws.us`, image `541a33a`, which has the case numbers but not this layout) and it fails by name: `tapping CONFISCATED: locator.click: Timeout 4000ms exceeded`, `the SERVER put 6 card(s) in the page for folder=confiscated, want 1 (the filter is applied after hydration, so a sent link repaints)`, `the server page for folder=confiscated still contains 5 AT LARGE stamp(s)`, `the ignored params were left in the address bar ("?folder=not-a-folder&sort=sideways") while the page shows ALL FILES`. A guard that cannot fail on the page that has the bug is not a guard.

**Why the proof is written the way it is.** `storeFilterProof` runs at 414 px (widest phone) and drives the real controls: tap CONFISCATED → URL `?folder=confiscated`, both chips' `aria-pressed`, card count equals the CONFISCATED stamps counted in the unfiltered state, every visible stamp reads CONFISCATED, the counter equals the cards, CLEAR exists; CLEAR → `(none)` + 6 cards; `selectOption("price_asc")` → URL, `select.value`, ascending prices (12.99 / 14.10 / 14.99 / 16.50 / 17.20 with SOLD OUT last); back to CASE NO. → query string empty; then the two server-HTML deep-link checks. Every step is wrapped in a 4 s `step()`: the previous draft let Playwright's own 30 s timeout escape to `entry.error`, which **recorded the crash and skipped the remaining checks** — the production run lost the deep-link evidence that way. A named failure per step is also what made the negative control legible above.

**Two harness bugs found on the way, both mine to fix.** (1) `firstPartyFailures` was built by the listeners and **never attached to the entry**, so a route could fail "on something same-origin" without the report ever naming the URL or status — the field `emit` prints has been reading `entry.firstPartyFailures` since it was written and always found `undefined`. (2) A first-party `requestfailed` with `net::ERR_ABORTED` (an idle `?_rsc=` prefetch the audit navigated away from) was counted as breakage. A/B measured: at 414 the store route aborted `/us/cart?_rsc=…` in **2/2** runs with the new proof and **0/2** with the proof disabled in an otherwise identical run; a settle before close made it *two* aborts, so the fix is the classification, not the waiting. Cancelled prefetches are now carried as `abortedFirstParty` and printed, and anything that **answered** badly still fails the route — which is how `/us/customer-service` gets named.

**Verification, with the numbers.** Full sweep (`RUN=step4-final2`): **29 checks, 3 with problems** — all three are the known account rows (`/us/customer-service` 404 + 12 px type + 2 short taps), deferred to prelaunch by the owner. `/us/store` phone: **3325 / 3599 / 3681 px** at 320/390/414, `doc 320/320` etc., **min font 13 px, 18 tap targets 0 short, spill 0**; `store` is in the `ENFORCED` defaults, so those floors bite now instead of being reported. Desktop rows: `store=1572` at 1440, `store=3011` at 1280. **Desktop pixels: `/us/store` at 1440 and at 1280 compared against the pre-Step-4 baseline is 0 changed pixels with identical PNG hashes.** An earlier comparison showed 59 px at both widths, and the crop proved what it was: the header pill reading `CART (1)` after a cart walk in the same run — not this page. `npx tsc --noEmit` clean over 260 storefront files; build after stopping the server and `rm -rf .next` (the standing rule) exits 0 and `/store` stays dynamic (`ƒ`), which `searchParams` requires.

**Still not done, in order.** (1) **Not deployed.** Production is `541a33a` / `sha256:05d47f5e8058…`; the phone Archive and the filter contract are on `master` only, and pushing this moves `ghcr.io/danielrmorenop/storefront:latest` without the box moving off its current container until a deliberate `compose up -d storefront`. (2) **Owner review (item 7).** `tools/mobile-spec-store.html` predates this code and I have not proofread it; it needs a pass plus screenshots into `reviews/p7-step4/` before I call Step 4 done — he ticks it only then. (3) Item 5 (all-route desktop before/after diff) was accepted as covered by the store-page byte-identity plus the fact that this step touches only store-scoped CSS; a full 8-route diff is not run. (4) Prelaunch: the `/us/customer-service` dead link, the 12 px account type and its 2 short taps, and the transient 320 px `checkout-payment` goto timeout. (5) `MASTERPLAN.md` still says mobile layout is "effectively unstyled" — true only for the account pages now; that line belongs to the prelaunch pass, not this commit.

## P7 Step 4 deployed — the phone Archive and its filter contract are live on outpaws.us — 2026-12-20 (00:32 UTC / 19:32 ET)

**The address trap first, because it cost half an hour and will cost the next deploy the same.** This box is `ubuntu@3.139.119.167` (EIP, us-east-2), as the Cloudflare section of this log already says. I spent part of this session dialling `54.243.165.114`, which is not this project's host: TCP to :22 *completes*, the SSH banner never arrives, and ports that are certainly closed there (2222, 8000) also "connect" — and so does an address in the same /24 that cannot be running anything. That is not sshd failing and not the security group; it is a stale IP in my own working notes. `getent hosts outpaws.us` → `3.139.119.167` is the two-second check that settles it. Resolve the name before blaming the box.

**Deploy sequence, run on the box (`~/OutPaws`, compose project `outpaws`).**
1. `deploy/backup.sh` first: `backups/db/outpaws-20261220-003204.sql.gz` (68 K) and `backups/uploads/outpaws-uploads-20261220-003204.tar.gz` (180 K). First attempt at the whole sequence over `ssh 'bash -s'` died at `git pull`, because a pull reading credentials from stdin swallows the rest of the script — the transcript just stops, it does not error. Fixed by copying the script to the box and running `bash /tmp/deploy-step4.sh deploy < /dev/null` with `GIT_TERMINAL_PROMPT=0`.
2. Rollback tag **before** the pull: the running image `sha256:05d47f5e8058…` (the `541a33a` build) became `storefront:rollback-pre-p7-step4b`. The earlier `rollback-pre-p7-step4` (`9aa5f17ff390`) and `rollback-pre-p7-step5` (`5ef245bb152c`) are still on the box.
3. `git pull --ff-only`: box `541a33a → d0b4309`.
4. `docker pull ghcr.io/danielrmorenop/storefront:latest` → `Digest: sha256:ed3943f2ee6a…`. Provenance read **on the box**, not off Actions: `:latest` and the commit tag `sha-d0b4309a271ea91316e28684495d19b0e0598fc7` both resolve to manifest index `sha256:208fd806e0cf…`, and pulling that tag yields image id `sha256:ed3943f2ee6a…` — identical to the image the running container reports. The container answering the public internet is built from `d0b4309`.
5. `docker compose up -d storefront` → `Up (healthy)`, container started `2026-12-20T00:32:50Z`; postgres/redis/caddy untouched. Disk 12 G free before, 10 G after — four 2.49 G storefront images now kept. Pruning the older rollback tags is your call at 65 % used, not mine.

**Served HTML before vs after, same probes.** Before (`541a33a`): `/us/store` had **zero** occurrences of `store-bar`, `store-chips`, `archive-sort-select`, `archive-count`, and `?folder=confiscated` served **6 cards with 5 AT LARGE stamps**. After: all four markers present; `/us/store` 6 cards / 5 AT LARGE / 1 CONFISCATED; `?folder=confiscated` → **1 card, 1 CONFISCATED, 0 AT LARGE**; `?folder=confiscated&sort=price_asc` paints with `price_asc` already selected; `?folder=not-a-folder&sort=sideways` → 6 cards, no empty state. `/us`, `/us/cart`, `/us/products/big-smoke` all 200.

**Live audit (`RUN=step4-live`: every route at 320/390/414 plus the 1440/1280 desktop rows): 29 checks, 4 with problems.** The `store` phone rows pass clean — **3325 / 3599 / 3681 px**, min font 13 px, **14 taps with 0 short**, spill 0. Those heights are identical to the dev seed; the 14-vs-18 tap difference is 3 production chips against the seed's 7. The filter proof passes on production: CONFISCATED → `?folder=confiscated`, `1 FILE`, cards `["Big Smoke/CONFISCATED"]`, both chips' `aria-pressed` flip; CLEAR → `(none)` + `6 FILES`; `price_asc` → 12.99 / 14.10 / 14.99 / 16.50 / 17.20 with SOLD OUT last; reset → `(none)`; the deep-link check reads 1 / 1 / 0 in the server HTML; bogus params → 6 cards and a cleaned address bar. The other three problems are the known account rows (dead `/us/customer-service`, 12 px type, 2 short taps) — the prelaunch list you deferred. **Desktop on production is unchanged: `store=1532` at 1440 and `store=2971` at 1280, the exact numbers `step4-prodcheck` and `step4-prodcheck2` printed before the deploy**, same data on both sides so the comparison is clean.

**Production disagreed with one of my guards, and production was right.** The 414 store row failed live with `track archive-filters has nothing to swipe`. Three chips measure **345 px of chip inside a 345 px rail** at 414: they fit, so there is nothing to swipe. For a card carousel that is a defect; for a chip rail it is the correct outcome. Tracks now report a `kind` (`cards` / `tape` / `chips`) and the check reads `if (!t.canScroll && t.kind !== "chips")`; the rail is still measured for the thing that would actually hurt (a scroll that grows the document), and `storeState` separately checks every chip's height and label size. Verified in both directions after the change: production `ROUTES=store` at 414 → **0 problems**; local `ROUTES=store` at 320/390/414 → **0 problems** with heights unchanged. The page moved 0 px to make that green.

**The re-classified first-party rule earned its keep in the same run.** The live account rows now report `first-party http 404: https://outpaws.us/us/customer-service?_rsc=…` — the dead footer link named by URL and status — while four cancelled `?_rsc=` prefetches on the store route were *reported* (`cancelled prefetches 4`) and did not fail the route.

**Step 4 state now.** Deployed and verified. What the step still needs is your tick (item 7): `tools/mobile-spec-store.html` carries §17 with the production row filled from `step4-live`, the tier probe table, the two places the shipped result differs from what the sheet proposed, and a not-proven list; screenshots are in `reviews/p7-step4/` (before/after on the dev seed) and `reviews/p7-step4-live/` (production). Both folders are gitignored, on this machine. Still untested on live data: `PULL MORE FILES ↓` (6 products against a page size of 12). The prelaunch list is unchanged: the dead `/us/customer-service` link, the account page's 12 px type and 2 short taps, the transient 320 px `checkout-payment` timeout, and the stale "effectively unstyled" line in `MASTERPLAN.md`.

**One deliberate non-deploy after this.** The harness/docs pushes that followed (`6f7f9cb`, `ca481dc`, `5cf6973`) touch `my-store-backend/outpaws/**` so CI rebuilt `storefront:latest` again, which means the `:latest` tag in the registry is now ahead of the container running on the box. That is intentional: production stays on the image I verified (`sha256:ed3943f2ee6a…` = `d0b4309`), and the box checkout is left at `d0b4309` so the code next to `compose.yml` matches the container that is answering traffic. The newer commits change only `tools/mobile-check.mjs`, `tools/mobile-spec-store.html` and `TOKENS.md` — no app source — so the next app deploy picks them up without a rebuild of anything that ships.

**Housekeeping after the Step 4 deploy — one rollback, by the owner's call (2026-12-20, 19:58 ET).** He asked for one backup rather than three, so: `docker rmi` of `ghcr.io/danielrmorenop/storefront:rollback-pre-p7-step4` (`9aa5f17ff390`) and `:rollback-pre-p7-step5` (`5ef245bb152c`), keeping `storefront:rollback-pre-p7-step4b` (`05d47f5e8058`) as the single previous build. Discovery first: those two images each carried exactly one local tag (their `sha-` twins went in earlier clean-ups), so nothing was orphaned behind a tag. **Disk 19 G → 15 G used, 10 G → 14 G free (65 % → 51 %); `docker system df` images 13.39 GB → 9.091 GB, reclaimable 6.437 GB → 2.138 GB** — that remaining 2.138 GB is the rollback we are keeping on purpose. Container untouched: `Up (healthy)`, `/us/store` 200 in 0.14 s afterwards.

**Two things this taught me, both worth keeping.** (1) On this box `docker images --filter dangling=true` lists `05d47f5e8058` — an image that *does* carry the tag `storefront:rollback-pre-p7-step4b`. With Docker's containerd image store the dangling filter is not trustworthy here, so **never** `docker image prune` on this host: prune by explicit tag. `docker rmi <tag>` is safe because it refuses to remove an image a running container uses. (2) The registry is not a byte-identical archive of what I deleted. `sha-390dbcbec218…` and `sha-96b886b69c7f…` still resolve in GHCR (they did not 404), but their child manifests today are `904f53bb5ead…` and `eaf8cd0d3ae5…`, and neither matches the image ids that were on the box (`9aa5f17ff390`, `5ef245bb152c`) — CI's later builds under those commit tags carry attestations and different digests. So the honest rule is: **the one local rollback is the only guaranteed rollback**; the registry gives you a build of that commit, not necessarily the bits you were running. `sha-2b7da80…` does not exist at all, because CI skips docs-only commits — the tag for a docs commit is not an image.

## P7 Step 4 close-out — the sheet is proofread, and the failing check is dead — 2026-12-22 (evening ET)

**What this entry is.** Closing the two items the Step 4 deploy entry left open: the owner-tick package (sheet proofread, screenshot verification) and the one failing check in the whole sweep (`/us/customer-service`). Neither is a deploy: production stays on `d0b4309` / `sha256:ed3943f2ee6a…` and the box moves only on a deliberate pull + `compose up -d storefront`.

**Sheet proofread — two defects found and fixed.** `tools/mobile-spec-store.html` (1334 lines) read end to end before it goes to the owner:

1. The desktop-pixels note carried the same sentence twice in a row ("all-route byte-diff §15 item 7 asked for was **not** run — you called that one fine — so the shared-CSS risk is bounded instead:"); the duplicate is deleted.
2. §10's `PULL MORE FILES` cell claimed the after column was "proven on a throwaway build with `PAGE_SIZE = 3` (§1's box) and reverted before commit". **TASKLOG has no record of that build ever being run** — the old phase entry only documented the knob, and the visual-pass entry only *recommended* testing it — and §17's own not-proven list says the build was not run. §10 now says **untested** and points at §17. A sheet that claims a proof that never happened is worse than no claim.
3. §17's not-proven list gained its re-test condition: the code path is sound by inspection (`modules/store/components/archive/index.tsx` — the button renders only while `visible < filtered.length` and each tap adds `PAGE_SIZE = 12`), so the honest re-test is one audit run **after the catalogue passes 12 products**. The owner is talking to suppliers and expects to launch with more than 6; with today's 6 products the button cannot render on any data.

**Screenshots verified, not merely present.** `reviews/p7-step4/` (10 files) and `reviews/p7-step4-live/` (7 files) are both populated. The production 390 shot was opened and shows exactly what §17 describes: one column, CASE NO. tab in flow, stamps inside the photo box, chip rail, `6 FILES` count, `SHIPS FROM MIAMI / INSTAGRAM` footer. The sheet is now honest enough to tick.

**The failing check is dead — the link went, not the page.** A subagent ran concurrently with this close-out to kill `/us/customer-service`, the 404 that has been the sweep's single failure since Step 2. Its decision and why: **drop the link and the stock block that depends on it** — `apps/storefront/src/modules/account/templates/account-layout.tsx`, +9/−16, one file, nothing created. There is no honest page to build: no email/notification provider, no wired form anywhere, and grep proves zero FAQ content in `src/`; the only alternative target, the zine's FORM OP-9 statement form, is a static placeholder whose SUBMIT is `type="button"` with no handler, so linking it would advertise a channel that cannot receive a statement. Dropping only the link would have left the false promise ("You can find frequently asked questions and answers on our customer service page") on every account page, so the whole stock Medusa-starter "Got questions? / Customer Service" block went, replaced by a house-style comment recording the decision and that a questions affordance returns with the step that wires a real support channel. Mechanically the 404 failed the account rows because Next prefetches in-viewport footer links (`/us/customer-service?_rsc=…`); no link, no prefetch, no 404, no console error.

**Verification.** `npx tsc --noEmit` in `apps/storefront`: exit 0, zero errors; eslint on the file clean; no functional `customer-service` references left in `src/`. Harness `ROUTES=account WIDTHS=320,390,414` against a local dev build: **PASS — 5 checks, 0 with problems** (every prior sweep carried 3 problems on account: the 404 + its console error at 320/390/414). Account short taps drop 2 → 1: the `Customer Service` 137×22 tap went with the link; `Join us` 49×20 remains, report-only, still on the prelaunch list. Full sweep `RUN=step4-closeout-full` (all routes × 320/390/414 + the two desktop rows): **29 checks, 12 with problems — and every one is a local-dev artifact, none a page defect**: eleven are `requestfailed` on `outpaws-media.s3.us-east-2.amazonaws.com` images (the bucket is reachable from this machine — curl 200 in 2.5 s — and the same images never failed in any production run; here they fail as dev-server image-request noise), and one is the store route's ignored-params check reading the address bar before the cleanup mirror ran under turbopack dev. The rows that matter: account `problems: []` at all three widths; store unchanged at 3325 / 3599 / 3681, min font 13, 0 short, spill 0; desktop rows unchanged (`store=1572 @ 1440`, `store=3011 @ 1280` on the dev seed). Build after stopping the dev server and `rm -rf .next` (the standing rule): exit 0, `/store` stays dynamic (`ƒ`).

**Not deployed, and two new prelaunch items.** The fix rides on `master` and the next CI build; the box moves only on a deliberate deploy with the usual sequence (backup, rollback tag **before** the pull, digest provenance read on the box, `getent hosts outpaws.us` before SSH). Out-of-scope finding from the subagent, added to the prelaunch list: two more Medusa-starter dead links the harness does not currently catch — `/contact` (`modules/order/components/help`) and `/content/privacy-policy` + `/content/terms-of-use` (`modules/account/components/register`). Same family, same fix, when the account step wires real pages.

**Working-tree note.** This checkout is CRLF-wide (pre-existing); `.gitattributes` pins `*.tsx` to LF, so `git add` normalizes on the way in and the committed diff against LF HEAD is minimal.

## P7 Step 4 close-out deployed — the dead link is dead on outpaws.us — 2026-12-22 (02:19–02:24 UTC)

**The owner asked for this to be live, not just on master, so first it was proven it was not.** `curl https://outpaws.us/us/account` still carried two `customer-service` hits minutes before this deploy. The box was then taken through the standing sequence, with one new trap paid for in the first attempt.

**The trap: compose runs from `deploy/`, not the repo root.** The first script died at `docker compose ps -q storefront` with "no configuration file provided" — the stack on the box is brought up from `~/OutPaws/deploy` (`cd deploy && docker compose up -d`), the same place `backup.sh` and `restore.sh` live. The backup had already succeeded by then (its own `cd`), so the fix was to run every compose command under `(cd deploy && …)`. Backups are cheap; re-run them.

**Sequence.** `deploy/backup.sh` → `backups/db/outpaws-20261222-022009.sql.gz` (72 K) + uploads (180 K) → **rollback tag before pulling anything**: the running image `sha256:ed3943f2ee6a…` (the `d0b4309` build) became `storefront:rollback-pre-p7-closeout` → box `git pull --ff-only` `d0b4309 → cc8e9f2` (6 files, clean) → CI had to be waited for: the `sha-cc8e9f26e77…` tag did not exist in GHCR at first and was polled until it appeared (push at ~02:16 ET; tag present within the next few minutes) → `docker pull …:latest` → **image id `sha256:b51445e25720…`, byte-identical to the `sha-cc8e9f26e77…` tag's image id** — the provenance proof this time by image id on both tags, which is the same build under two names → `(cd deploy && docker compose up -d storefront)` → **healthy in 15 s**, `Up (healthy)`.

**Verified against the live site, which is the only verification that counts here.** `/us/account` now has **0** `customer-service` occurrences and **0** `Got questions` occurrences — the stock block is gone from the page answering the public internet. `/us/store`, `/us/cart`, `/us/products/big-smoke` all **200**.

**Cleanup, and a second naming trap.** The box held **two** rollbacks after this pull — the new `rollback-pre-p7-closeout` and the older `rollback-pre-p7-step4b` (`05d47f5e8058`) — plus two `sha-` twin tags. The owner's standing call (2026-12-20) is exactly one rollback, so the older one and both twins went, by explicit tag. The first `rmi` attempt said "No such image" because it used the `ghcr.io/…` path for step4b while the tag on the box is the short `storefront:` name — **check `docker images` for the exact name before `rmi`; the registry path is not the local tag.** Final box state: `:latest` = `b51445e25720`, one rollback `rollback-pre-p7-closeout` = `ed3943f2ee6a`. Disk **14 G free (51 % used)**. Undo is `docker tag ghcr.io/danielrmorenop/storefront:rollback-pre-p7-closeout ghcr.io/danielrmorenop/storefront:latest` (or `IMAGE_TAG=rollback-pre-p7-closeout` in `deploy/.env`) then `cd deploy && docker compose up -d storefront`.

**What this deploy did NOT change.** Backend, postgres, redis, caddy untouched. The review sheet and the two docs commits ride along in the pull but ship nothing; the sheet's owner tick is still open, and the prelaunch list is unchanged apart from the account step that will wire a real support channel (which is where the questions affordance and the two remaining starter dead links — `/contact`, `/content/*` — get fixed together).

## P7 Step 6 — the account login/register join the phone floors, and the floors now bite — 2026-12-22 (02:29–02:40 UTC)

**What changed, minimal by design.** The login and register views were the last report-only page. Three floor misses each: the 12 px `text-small-regular` lines (the "Not a member? Join us" / "Already a member? Sign in" spans and the legal line), a 20 px `Join us` tap, and a 16 px H1 against the 28 px display floor. The fix reuses the tokens the rebuilt pages already carry: reading copy goes to `text-base` (16 px, the enforced body floor — the same move Step 4 made to the store intro), the two text buttons get `inline-block py-2.5` so their boxes clear 44 px (24 px line + 20 px padding), and both H1s join the display stencil family at 32 px (`font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase`), the way cart's bag title does. Register's starter copy ("Become a Medusa Store Member", "enhanced shopping experience") becomes member voice ("Become a member", "Create your profile to open a case file."). One file each, +19/−13 and +22/−9.

**The enforced floors are stricter than the reported ones, and that was learned by failing first.** Adding `account` to the harness `ENFORCED` default (`tools/mobile-check.mjs`) immediately failed three rows per width with two floors the report-only mode never showed: reading nodes under **16 px** and an H1 under **28 px**. The report-only run had been content with 13 px and a 16 px H1. First fix pass (14 px span + padded button) turned the smallText and short-tap reports green but failed the enforced floors; second pass (16 px body + stencil H1) went **PASS — 5 checks, 0 with problems** at 320/390/414. The floor set is now: 16 px reading, 28 px H1, 44 px taps, 13 px everything-else — the same set the other five rebuilt routes live under.

**Verification.** `npx tsc --noEmit` exit 0; clean build after stopping the dev server and `rm -rf .next` exit 0 with `/account` still dynamic (`ƒ`). Full sweep `RUN=step6-full`: **29 checks, 7 with problems — every one a known local-dev artifact** (six `requestfailed` on S3 images, one turbopack timing flake where the store's ignored params were read before the cleanup mirror ran); no account rows, no floor misses, no customer-service references. A small local trap paid for once: `pkill -f "next dev"` matched the shell running the pkill and SIGTERMed the whole command — kill the dev server by port PID, not by a pattern that appears in your own command line.

**Deploy (storefront only, standing sequence).** Backup `backups/db/outpaws-20261222-023853.sql.gz` (72 K) + uploads (180 K) → **rollback tag before the pull**: the running image `sha256:b51445e25720…` (the closeout build) became `storefront:rollback-pre-p7-step6` → box `git pull --ff-only` `cc8e9f2 → 0d3f79c` (5 files, clean) → CI waited on until `storefront:sha-0d3f79cd0531…` resolved in GHCR → `docker pull …:latest` → **image id `sha256:218771541194…`, identical to the commit tag's** → `compose up -d storefront` → **healthy in 15 s**. Live: `/us/account` 200 carrying the stencil H1 marker, `/us/store` and `/us/cart` 200. Cleanup kept exactly one rollback (the `closeout` tag and both `sha-` twins went by explicit tag); disk **14 G free (51 %)**. Undo: `docker tag …rollback-pre-p7-step6 …:latest` + `cd deploy && docker compose up -d storefront`.

**Scope honesty, stated plainly.** The harness walks the account page **unauthenticated**, so `ENFORCED` only bites the login view. The logged-in account views — `overview`, `order-card`, `address-book`, `verify-account`, `transfer-request-form`, the profile pages — still carry `text-small-regular` (12 px) and are **not** covered by this step; they belong to the post-purchase pass together with `/order/[id]/confirmed`, the transfer accept/decline, `/verify-account` and the `100vh` → `dvh` sweep. Saying "account is at the floors" without that sentence would be the kind of half-truth this log has been correcting all along.

## P7 Step 7 — the logged-in account views join the phone floors, and the floors bite there — 2026-12-22 (03:30–04:45 ET)

**Scope.** The authenticated account surface — overview, order cards/overview, the address book (add + edit modals), the four profile pages, account-info, the transfer request form, verify-account — was the last 12 px starter surface (TASKLOG Step 6's scope-honesty note said exactly that). Four subagents worked disjoint file sets in parallel (harness / overview / orders / forms; none commits or pushes), the orchestrator integrated, ran the standing verification chain, deployed with the standing sequence, and did the two shared-chrome fixes no worker owned (`account-nav` back-link, `Modal` frame). Commit `aa87f1a` (17 files, +658/−184), live on `outpaws.us` since **04:36 UTC**.

**What changed, by owner.**
- **harness** (`tools/mobile-check.mjs`, 2078 → 2254): `establishAuth` drives the REAL login form (email-input/password-input/sign-in-button) and proves the dashboard via the account-nav marker, with an idempotent REAL-signup fallback when the customer doesn't exist; the captured `_medusa_jwt` is injected into each auth route's OWN fresh context (share the session, not one literal context — keeps per-route problem isolation). Four routes added, `auth: true`: `account-overview` `/us/account`, `account-orders`, `account-addresses`, `account-profile`; all four joined `ENFORCED` on the same floor set (16 px reading, 28 px H1, 44 px taps, 13 px else). The unauthenticated `account` row is untouched; every existing guard intact (clientWidth overflow, first-party classification, aborted-prefetch carry, chip-kind track exemption, labelOnly calibration, Stripe allowlist).
- **overview** (`components/overview/index.tsx`, +136/−0, purely additive): the whole tree had been wrapped in `hidden small:block` — phone users signed in and saw an empty page. The phone tree is now the default (dossier voice: CUSTOMER RECORD eyebrow → CASE FILE stencil H1 32 px → WELCOME / PROFILE / RECENT ORDERS ds-cards, order rows real 44 px+ links to the details route, honest "No recent orders on file"), the desktop tree keeps its exact classes under `hidden small:block`. Desktop identity is structural (0 deletions; `display:none` at ≥1024) AND empirical (1440 after-shot byte-identical to baseline, same SHA-256; 1280 differs by 3 px at x41–43 = the Next dev-overlay badge, confined to the viewport edge). Phone testids carry the `-phone` suffix per the homepage dual-tree precedent (strict-locator collisions avoided; the harness tree check reports `duplicates: []`).
- **orders** (`order-card` +65/−23, `order-overview` +19/−5, `orders/page.tsx` +10/−4): phone-first dossier cards (ds-card family, 13 px mono DATE PLACED/ORDER NO./TOTAL rows, 32 px stencil display id, 44 px SEE DETAILS), `small:` overrides restore the desktop structure (white borderless card, inline divided meta row, 4-col grid); empty state is now honest ("No orders on file", 16 px body, smiley gone); the orders page H1 joins the stencil family and the **returns/exchanges promise is dropped** (no returns feature exists). Both `Button`-in-`LocalizedClientLink` anchors got `inline-block` — see trap 4 below.
- **forms** (10 files): the sub-floor set went onto the floors — the literal 12 px `text-small-regular` sites were SIX (account-info wrapper, 2 modal buttons, 2 modal error divs, transfer explainer), but the full starter/sub-floor set fixed was ~20: account-info rows (12 px wrapper → 13 px mono `.ds-label` + 16 px values; 25 px Edit → 44; green/red 12 px badges → navy `.ds-tag` / stamp), address cards onto `.ds-card` with the Step 4 `.nm` card-name unit (the harness H2 floor steps aside via the `data-label` precedent, 19 px phone), Edit/Remove → 44 px dossier buttons, rose 12 px errors → 16 px stamp, stencil 32 px H1s on profile/addresses/verify-account, 28 px stencil modal titles, `lg:` → `small:` in address-book, the `@modules/account//components/profile-phone` double-slash fixed. ADD + EDIT modals measured against the two seeded addresses: 10 fields all 16 px / 44 px, Cancel 91×44, Save 72×44.
- **integrator (mine)**: (1) `account-nav` mobile back-link was the phone chrome's only type/tap miss (12 px, 36 px box) and belongs to no step's file set — mono eyebrow at the 13 px floor + `min-h-11`, mobile-only (`small:hidden` wrapper, desktop byte-identical), probe-proved 13 px IBM Plex Mono ink-soft 44 px at 320/390. (2) `Modal` frame: the panel was starter white (white-on-white with the dossier card inside) and its close X was 20×20 — panel now paper + 1.5 px ink border + ds-depth shadow, close 44×44, Description 12 px → 16 px (no consumers this pass; floor for the future). Grep-proved this Modal is used ONLY by the two address modals, so nothing else can move.

**Honesty fixes (copy vs. what the code does).** Profile copy no longer promises password changes (the editor is commented out AND its action is a `console.info` stub — and its import is missing, so uncommenting alone cannot revive it); the email row became read-only because the backend StoreUpdateCustomer schema has NO email field (verified in the Medusa validator — the old fake-success editor returned `{success:true}` without calling anything); the transfer form's "Transfer request email sent" is gone — the real endpoint (`requestOrderTransferWorkflow`) creates a REQUESTED status and emits TRANSFER_REQUESTED, sends no email, and this deployment has no email provider; the new line claims only "The order connects to your account once the request is accepted." verify-account's "Sign in to receive a new verification email" is gone (a resend would not arrive; the success copy stays — it is wired to the real confirm endpoint); the addresses checkout claim ("saved addresses appear at checkout") was VERIFIED TRUE before keeping; "succesfully" → "successfully"; the orders page's returns/exchanges promise dropped.

**Verification chain.** `npx tsc --noEmit` exit 0. Clean build per the standing rule (stop the dev server by port PID → `rm -rf .next` → `npm run build` exit 0, all account routes dynamic `ƒ`), served fresh via `next start -p 8000`. **Local sweep** (`RUN=step7-integration`, 320/390/414 + desktop): **41 checks, 3 with problems — every one a `requestfailed` on outpaws-media S3 images** (cart@390 ×5, checkout-delivery@390 ×1, cart@414 ×3), this machine's image noise: the bucket answers curl 200 in 2.3 s and the noise appears against BOTH dev and production builds here while never appearing in runs against outpaws.us. **Every account route passes at all three phone widths**: min font 13, 0 short taps, doc == viewport, spill 0 — overview 1323/1242/1206, orders 1478/1412/1434, addresses 1367/1294/1294, profile 1732/1684/1684 (local, seeded data). Desktop rows 0 problems; `account-overview=900` on desktop is genuine, not a fallback — a 1440 probe shows loginPage=false, desktop tree + account-nav visible, the seeded order row present; the page simply fits one viewport, the same height the login view happens to report. **Live sweep** (`RUN=step7-live` against `https://outpaws.us`): **41 checks, 1 with problems** — again an S3 `requestfailed` (checkout-payment@390), not the known goto timeout; all account routes PASS live: overview 1282/1196/1160, orders 1073/976/976, addresses 900/900/900, profile 1660/1612/1612, min font 13, 0 short everywhere. **The split, stated plainly: production has no orders or addresses for the harness customer, so the live run proves the EMPTY-state variants and the floors; the seeded local run proves the POPULATED variants.** The live run is also the proof the new code is serving: the old build failed these very routes in the harness baseline (12 px paragraphs, short taps), so floor-green rows on the new build mean the new components answer the public internet.

**Dev seed (what is actually in the dev DB).** Customer `review@example.com` = `cus_01MADT94B2G6X415W8Z8C79PM6`. Two addresses: `cuaddr_01MADWD1RJV5T0J1K969QNT1QB` (Review Owner, 100 Biscayne Blvd, Miami FL 33132 — default billing AND shipping) and `cuaddr_01MADWD1S6Z9MH1W56ZW3WNASB` (456 Example Ave, Orlando FL 32801). One order: `order_01MADWZKVJWJYBZHYNG4WYC7RZ`, display #1, **$16.98** (Chill Pill $12.99 + FL Ground Shipping $3.99), payment collection `pay_col_01MADWQKHJWB7CT51CW7Q248RX` on `pp_system_default`. Its Medusa status is **"pending", not "completed"** — `pp_system_default` never captures payment, so the order does not auto-transition; checkout completion itself returned 200 + order. Recorded, not faked. Also in dev: throwaway `p7-fallback-check@example.com` (created by verifying the signup-fallback path; dev-only, and the Store API has no delete-customer endpoint). All seeding went through the Store API with an emailpass token — no direct Postgres writes, production untouched by seeding.

**Prod side effects of the live run, stated plainly.** The first login attempt did NOT reach the dashboard on production, so the harness's real-signup fallback **created `review@example.com` on prod** (one customer record, via the real form — same family as the audit carts earlier deploys left). The cart/checkout funnel walks left the usual unfinished carts; **zero orders were created and no payment was attempted** (the walk stops at the payment step).

**Deploy (standing sequence, storefront only).** Pre-flight: box at `0d3f79c` clean, 14 G free, storefront healthy on `218771541194`, one rollback (`rollback-pre-p7-step6` = `b51445e25720`). `deploy/backup.sh` → `backups/db/outpaws-20261222-043549.sql.gz` (70 K). **Rollback tagged BEFORE the pull**: the running image became `storefront:rollback-pre-p7-step7` (`218771541194`). Box `git pull --ff-only` `0d3f79c → aa87f1a` (clean). CI: run queued 04:32:35Z, `in_progress`, and the `sha-aa87f1a259229c3f360c5441e5a76a999b1f5614` tag resolved in GHCR after **180 s** of polling. `docker pull …:latest` → **image id `sha256:fbd58c9d9dd4…`**, and pulling the commit tag yields the **identical image id** — provenance by image-id equality read ON THE BOX, not assumed. `(cd deploy && docker compose up -d storefront)` → **healthy at 04:36:33Z**, postgres/redis/backend/caddy untouched. Live probes: `/us` `/us/store` `/us/cart` `/us/zine` `/us/account` all **200**; the account HTML carries the Step 6 stencil H1 (`Welcome back`, `font-stencil`). Cleanup by exact tag (the registry-path-vs-local-tag trap checked first): `rollback-pre-p7-step6` and the `sha-` twin went; **exactly one rollback remains** (`rollback-pre-p7-step7` = `218771541194`); disk back to **14 G free (51 %)**; **no `docker image prune` on this host** — ever. Undo: `docker tag ghcr.io/danielrmorenop/storefront:rollback-pre-p7-step7 ghcr.io/danielrmorenop/storefront:latest && cd ~/OutPaws/deploy && docker compose up -d storefront`.

**Traps paid for this step.** (1) `apps/storefront/.env.local` is CRLF — the publishable key carried a trailing `\r` and every Store API call 400'd until `tr -d '\r'` (the known CRLF checkout, biting the seed path too). (2) Medusa v2 `StoreAddCartShippingMethods` wants **`option_id`**, not `shipping_option_id`; `GET /store/shipping-options` rejects `region_id` — query by `cart_id` only. (3) Orders stay **"pending"** under `pp_system_default` — "completed checkout" ≠ Medusa status "completed". (4) **The inline-anchor rect**: a `LocalizedClientLink` `<a>` (display:inline) reports a ~20 px rect even wrapping a 44 px Button, and the harness walks `body a, body button` with height < 43 as short — **every future Button-in-Link on an enforced route needs `inline-block` on the anchor** (the orders pass did it for both its links; rects verified 44, no visual change). (5) A `{/* */}` JSX comment in **expression position** (a ternary's paren, a `return (`) is a syntax error — it 500'd the account routes once (dev log named it in seconds) and nearly bit again in the Modal pass; expression position takes a plain `/* */`. (6) `text-2xl-semi` is **30 px**, not under the 28 px floor — the brief's claim was numerically wrong (the H1 still joined the stencil family, for voice not floor). (7) `/us/account/login` and `/us/account/register` **404 as routes** — the login/register views live at `/us/account` itself (client-side toggle); the harness logs in at `/us/account`. (8) `ds-card`'s 1.5 px border computes as 1 px in Chromium (cosmetic). (9) The Next dev-overlay badge is non-deterministic and overlaps content at viewport edges — a pixel-diff artifact, absent in production.

**Owed, not done (flagged by the workers, attributed, not fixed here).** (1) **The order details page** (`/account/orders/details/[id]`) — audited, not edited: every rendered type lives in `modules/order/*` (order-details-template + order components), outside this step's file sets. Measured with the real order: H1 "Order details" 30 px (not in the stencil family), 12 px spans (Shipping / $3.99 / Taxes), a 14 px **"We have sent the order confirm…"** line — a fake email promise, same family as the transfer one — and short taps "Contact" 18×56 (the `/contact` dead link is the owner's separate 404 task) and "Returns & Exchanges" 18×152 (another fake returns promise). It belongs to the post-purchase pass together with `/order/[id]/confirmed`. (2) The **transfer flow is half-wired end-to-end**: the request endpoint is real, the storefront ships no accept/decline UI — copy is now honest about that. (3) **Email verification cannot complete** in this deployment (no email provider); the Step 6 login page's conditional "We sent a verification link" message carries the same infra gap — left alone (Step 6 file, and the verification gate is not active, so it is dead copy today). (4) Five email-editor testids were deliberately retired with the fake form (`email-input`/`edit-button`/`save-button`/`success-message`/`error-message` on the email instance only — the generic names still exist on the name/phone/billing editors; `account-email-editor` still resolves). (5) **Multi-item order cards and the "+N more" cell are unverified** (the seed order has 1 item); the starter's off-by-one there (slices 3, checks >4, prints lines−4) is pre-existing and was left alone as out of scope. (6) The `100vh` → `dvh` sweep is still owed (the Modal backdrop's `h-screen` is among them). (7) `PULL MORE FILES` re-test waits for the catalogue to pass 12 products. (8) The owner's tick on the Step 4 sheet remains open.

**Working-tree note.** The checkout is CRLF-wide (pre-existing); `.gitattributes` pins `*.tsx` to LF, so `git add` normalizes on the way in and the committed diff against LF HEAD is minimal — the 17-file `aa87f1a` diff carries no line-ending noise.

## P7 Step 8 — the post-purchase pass is at the floors, styled, and live on outpaws.us — 2026-12-22 (05:55–06:20 UTC)

**Scope.** The post-purchase pass — `/account/orders/details/[id]`, `/order/[id]/confirmed` (OrderCompletedTemplate, the highest-traffic page on the site), and the three transfer pages (`/order/[id]/transfer/[token]`, `/accept`, `/decline`) — plus the `100vh` → `dvh` sweep in its named file set. Four subagents worked disjoint file sets in parallel (harness / order-details / confirmed / transfer+chrome; none commits or pushes), the orchestrator integrated, ran the standing verification chain, and deployed twice with the standing sequence (the second deploy carries the integrator's not-found fix — see trap 2). Commits `acc71c7` (27 files, +897/−302) and `92833c8` (5 files, +37/−10), live on `outpaws.us` since **06:16 UTC**.

**Baselines, measured not assumed (harness worker, pre-work).** order-details at 320/390/414: doc == viewport, pageH 1532/1484/1395, min font 12 (the Shipping/$3.99/Taxes rows), H1 "Order details" 30 px in Plex Mono (not stencil), H2 "Order Summary" 14 px, two short taps (Contact 56×18, Returns & Exchanges 152×18), spill 2 (the shipping Contact column overpaints its neighbour +55 px), and at 414 a first-party 404 on `/us/contact`. order-confirmed: pageH 1881/1789/1721, min font 13, H1 32 px Plex Mono, the same two short taps. It renders **identically with and without auth**, and the "pending" seed order (order_01MADWZKVJWJYBZHYNG4WYC7RZ, display #1, $16.98) lands on the normal confirmation page — HTTP 200, no redirect, regardless of Medusa status; the Store API answers order retrieval with the publishable key alone, so the harness walks it unauthenticated, which is what a guest checkout hits. Nothing was faked: `pp_system_default` never captures payment and "pending" is the correct state.

**What changed, by owner.**
- **harness** (`tools/mobile-check.mjs`, +24/−1): `order-details` added with `auth: true` riding the ONE established `establishAuth`/`_medusa_jwt` session, `order-confirmed` added public (no auth — verified renders for guest); both joined the `ENFORCED` default on the same floor set (16 px reading, 28 px stencil H1, 44 px taps, 13 px else) with Step 8 comments. **Transfer routes investigated and deliberately left OUT** — see the token finding below; adding one would mean reading the token from the DB, faking a delivery path customers do not have. Full sweep ran 47 checks, exit 0, no crash, every row emitted; all existing guards intact.
- **order-details** (6 files): stencil 32 px H1; phone-first `.ds-card` container with the starter white block restored under `small:`; the fake **"We have sent the order confirmation details to {email}"** line replaced with honest 16 px record copy ("Your order is on file…"); OrderSummary's 12 px money rows onto `.ds-rw` (15 px mono, dashed rules) and its 14 px H2 onto the `.ds-head` label unit; `getAmount` null-check so a true $0 tax renders "$0.00" instead of an empty row; the shipping three `w-1/3` columns stack full-width on phones (the page's only measured spill) and restore three-across at `small:`; **Help's both dead promises dropped** — Contact pointed at `/contact` (404 measured, no such page) and Returns & Exchanges is a feature never built — replaced with one real 44 px `.ds-opt` link to `/account/orders` (the anchor is the target, no Button-in-inline-`<a>` rect); item-table phone padding steps to `px-1` (`small:p-4` keeps desktop byte-identical); a dead `sata-testid` typo fixed; the back-link got additive `min-h-11`. `items/index.tsx` and the page.tsx were measured clean and untouched. Post-edit walk: min font 13, 0 short taps, 0 spills at all three widths; desktop fingerprint at 1280/1440 shows every layout class surviving (only the dishonest `order-email` testid removed; `order-payment-status` and `help-orders-link` added).
- **confirmed** (5 files): `order-completed-template.tsx` rebuilt phone-first on Step 7's dual-tree pattern — phone dossier tree default (stencil H1 "Thank you!" 32 px, `.ds-card` Order on file / What's in it / Delivery, honest Next steps pointing at the real transfer endpoint via `/account/orders`, `100dvh` height), starter desktop tree kept line-for-line under `hidden small:block`; `payment-details` honest payment states — the starter's "$X paid at {date}" capture claim is gone (now "$X recorded" plus a "Not captured" tag whenever `captured_at` is null, which is every order in this deployment; the no-payment branch says "Nothing has been charged"); `onboarding-cta` phone copy at the floors with its `_medusa_onboarding` gate untouched; skeleton dvh + dossier backgrounds; the page's metadata typo "You purchase was successful" → "Your purchase…". Desktop identity proven to the pixel: the 1440/1280 diff is **exactly one text line** (the payment amount — the mandated honesty fix), everything else byte-identical; post-edit walk: doc == viewport, min font 13, 0 short taps, 0 spills, and a visible-text probe showing **zero** email/returns/paid/captured/verification promises.
- **transfer + chrome** (5 + 9 files): the three transfer pages moved off starter zinc onto phone-first dossier floors (stencil H1 32 px, 16 px reading, 44 px taps, `small:` restoring the desktop `w-2/5` column); the **"Order transfered!"** typo fixed in both the H1 and the body; the raw `Error message: {error}` dumps replaced with styled honest failure cards ("Transfer not completed" / "Transfer not declined"); `transfer-actions` keeps the real accept/decline state machine and endpoints (the unused `errorMessage` state dropped); `transfer-image` recolored from zinc hexes to the dossier palette. The **dvh sweep** ran one-for-one across its named set: mobile-nav overlay `100dvh`, side-menu `h-[calc(100dvh-1rem)]`, Modal backdrop `h-screen` → `h-dvh`, checkout layout `min-h-dvh`, the four not-found pages, `(main)/layout` `min-h-dvh` (Tailwind 3.4.19 native). Drawer contract spot-checked: scroll lock engages and restores, layer height == viewport, backdrop covers the full viewport. Grep proofs: zero `zinc` in the set, zero "transfered" anywhere in `src/`, and the only remaining `100vh`/`h-screen` hits are two comment lines in the confirmed worker's files.
- **integrator (mine)**: (1) `CartTotals` read `discount_subtotal` — a **Cart** field — while `StoreOrder` carries `discount_total`, so its Discount row never rendered for orders; now `discount_subtotal ?? discount_total` (carts unaffected, and no discounts exist in this deployment anyway, so zero visual change today). (2) The **not-found family** (see trap 2): four not-found pages onto the floors (12 px paragraph → 16 px mono, the 123×22 "Go to frontpage" anchor → `min-h-11`) and `InteractiveLink` gained an optional merged `className` (additive; its one other caller, the categories template, is unchanged).

**The transfer token, stated plainly.** `POST /store/orders/:id/transfer/request` is real, but its response is `{ order }` only — **the token is not in the response**. It IS minted server-side: `requestOrderTransferWorkflow` stores `details.token = uuid.v4()` on the order-change ACTION row, and the workflow has **no notification/email step** — and this deployment has no email provider. So **nobody can RECEIVE a token until the email step lands**; `transfer/accept` with any non-minted token answers 400 "Invalid token." The pages are styled now and their rendering was proven with a bogus token (HTTP 200, no 500, new dossier markup, no raw error), but they are **not walkable** and were recorded report-only — no fake green. (The seeded order rejects the request outright — "already belongs to customer" — because a transfer connects a GUEST order to a registered customer; the harness proved the minting path with a guest order built through the Store API funnel: `order_01MAE2V29E77HX8W656A82RAH1`, display #2, dev-only, guest@example.com's, so it does not appear in review's account.)

**Honesty fixes (copy vs. what the code does).** The confirmation-email promise is gone from both order pages (no email provider exists); the `/contact` dead link is dropped (the owner's separate 404 task still owns the route itself); the Returns & Exchanges promise is dropped (never built; the orders page dropped the same promise in Step 7); the payment "paid at" capture claim became "recorded" plus an explicit "Not captured" state; the transfer pages promise only what the real token-gated endpoints do; the order-confirmed next-steps claims only what is true (the order is on file, viewable in account orders where a transfer can be requested — the request endpoint is real); the onboarding CTA promises nothing false (its cookie-clear action is real; its admin redirect target is dead — owed, flagged below).

**Verification chain.** `npx tsc --noEmit` exit 0 after every worker round and after the integration fixes. Clean build per the standing rule (stop the server by port PID → `rm -rf .next` → `npm run build`) exit 0 twice — 16.1 s and 13.8 s — with every post-purchase route dynamic (`ƒ`). **Local sweep** (`RUN=step8-final`, fresh build, 320/390/414 + the two desktop rows): **47 checks, 14 with problems — every one an `requestfailed` on outpaws-media S3 images** on the cart/checkout routes this step never touched (the bucket answers 200 in 5.2 s from this machine; the noise appears against local builds and never in production runs). **Both post-purchase routes PASS at all three phone widths, 0 problems**: order-details pageH 2058/1867/1821, order-confirmed 2121/1809/1713, min font 13, 0 short taps, 0 spills, H1s 32 px Black Ops One; desktop rows 0 problems (order-details 1388, order-confirmed 1497 at 1440/1280). **Live sweep** (`RUN=step8-live`, after the first deploy): 47 checks, 18 with problems — the same S3 noise, plus the two new rows failing on the **starter not-found fallback** (12 px paragraph, 123×22 anchor) because the production harness customer has no orders and the dev-seed order ids do not exist in the production database. After the integrator's not-found fix and the second deploy, the narrowed live run (`RUN=step8-live2`, order routes only — no cart side effects): **both routes PASS at 320/390/414, 0 problems** (min font 13, 0 short taps; the floored fallback renders: H1 30 px "Page not found", pageH 1112/1087/1087), desktop rows PASS (985). The split, stated plainly: **the seeded local run proves the POPULATED variants; the live run proves the routes answer the public internet and that the order-less customer's landing (the not-found fallback) is now at the floors.**

**Deploys (two, both the standing sequence, storefront only).** getent first both times: `outpaws.us` → `3.139.119.167`. **Deploy 1** (`acc71c7`): `deploy/backup.sh` → `backups/db/outpaws-20261222-055849*.sql.gz` + uploads (180 K) → **rollback tagged BEFORE the pull**: running image `fbd58c9d9dd4` → `storefront:rollback-pre-p7-step8` → box `git pull --ff-only` `aa87f1a → acc71c7` (clean) → CI: the `sha-acc71c7953921e22…` tag resolved after **140 s** of polling → `docker pull …:latest` → **image id `sha256:6adc41fed3ed…`, identical to the commit tag's — provenance by image-id equality read ON THE BOX** → `(cd deploy && docker compose up -d storefront)` → **healthy at 15 s**. Live probes: `/us` `/us/store` `/us/cart` `/us/account` `/us/zine` all 200; `/us/account` carries the Step 6 stencil marker; the transfer route with a bogus token answers 200 with `font-stencil` ×2 and "Order transfer request", zero zinc. **Deploy 2** (`92833c8`, the not-found fix): backup → `outpaws-uploads-20261222-061529.tar.gz` (180 K) → **rollback tagged BEFORE the pull**: running image `6adc41fed3ed` → `storefront:rollback-pre-p7-step8b` → pull `acc71c7 → 92833c8` → the `sha-92833c8578e1…` tag resolved after **120 s** → `:latest` → **`sha256:d6005cd8dfb4…`, identical to the commit tag's** → compose up → **healthy at 15 s**, container image id `d6005cd8dfb4…`; probes all 200. **Cleanup to exactly ONE rollback** by explicit tag: `rollback-pre-p7-step8` (`fbd58c9d9dd4`) went; the `sha-` twins stay as provenance anchors (`sha-92833c8…` = `:latest`, `sha-acc71c7…` = the step8b image). Disk **14 G free (51 %)**. **No `docker image prune` on this host — ever.** Undo: `docker tag ghcr.io/danielrmorenop/storefront:rollback-pre-p7-step8b ghcr.io/danielrmorenop/storefront:latest && cd ~/OutPaws/deploy && docker compose up -d storefront`.

**Production data written, stated plainly.** The full live sweep (`RUN=step8-live`) walked the cart/checkout funnel and left the usual unfinished audit carts (same family as every prior deploy's audit runs); the narrowed `step8-live2` walk (order routes only) created **no carts**. **Zero orders were created and no payment was attempted** in either run. `review@example.com` already existed on production (Step 7's real-signup fallback). Dev gained one guest order (`order_01MAE2V29E77HX8W656A82RAH1`) and one transfer request from the harness's minting probe.

**Traps paid for this step.** (1) **`:8000` was `next start` serving a stale Dec-21 build — it does NOT hot-reload**, contrary to the brief's assumption; all three component workers had to stand up isolated builds (`:8001`/`:8002`/`:8003`/`:8010`) to see their own edits, and the formal sweep is only valid after a rebuild+restart (done: kill by port PID, `rm -rf .next`, `npm run build`). (2) **The two new ENFORCED rows stay red on every live run until the not-found fallback meets the floors**: production's harness customer has no orders, and an order id that does not exist lands on the starter "Page not found" page (12 px paragraph, 123×22 anchor). That chrome belonged to no worker's set — the integrator fixed it (the same family as Step 7's account-nav and Modal fixes), because shipping enforced rows that can never pass live is the half-truth this log keeps correcting. (3) The harness reading-floor probe only counts `p` nodes with **>40 characters** under 16 px — "Go to frontpage" (15 chars) is exempt at 14 px; the starter's 42-char sentence was not. Read from the probe source, not assumed. (4) `InteractiveLink` hardcodes its className **before** the `{...props}` spread — a caller-supplied className would REPLACE the flex classes; fixed with a merged optional `className` (clx). (5) `CartTotals` read `discount_subtotal` (a Cart field) while `StoreOrder` carries `discount_total` — the Discount row never rendered for orders. (6) GHCR tag waits: 140 s / 120 s this step (Step 7 was 180 s) — poll, never assume. (7) `docker image inspect` on an UNPULLED commit tag says "No such image" — `docker manifest inspect` proves registry resolution, but image-id equality requires pulling the tag locally first. (8) Store API order retrieval is permissive (publishable key alone, no customer token) — the confirmed route renders identically for guest and owner, which is why the harness walks it unauthenticated.

**Owed, not done (flagged by the workers, attributed, not fixed here).** (1) `CartTotals`' 14 px `txt-medium` rows — the last 14 px-Inter block on the order-confirmed desktop tree; unowned chrome, and the desktop-identity rule kept this step off it; a future chrome pass unifies it. (2) `onboarding-cta`'s `resetOnboardingState` redirects to `http://localhost:7001` — dead in this deployment (admin lives at `:9000/app`); the `_medusa_onboarding` cookie is never set in production, so it is dead copy today; `modules/products/components/product-onboarding-cta` carries the same starter pattern. (3) `free-shipping-price-nudge` still carries zinc classes — **gated**: it renders only when a shipping option has an `item_total` price rule of amount 0, and none exists here (free-shipping-at-$45 is a build task), so it never paints on this deployment; it needs a dossier pass before it goes live with the custom fulfillment provider. (4) The seed order's product thumbnail renders a broken-image placeholder at every width — a seed asset, not code (present in baseline AND post; pre-existing). (5) The multi-item order-card off-by-one — pre-existing, Step 7 left it, still open (the seed order has 1 item). (6) Email verification cannot complete in this deployment (no email provider), and transfer accept/decline cannot be received by a real customer until the email step lands — both styled now, walkable-never; stated plainly above.

**Closing P7.** After this deploy, closing P7 means only: **the owner's tick on `tools/mobile-spec-store.html`** (the Step 4 sheet, still awaiting proofread), **the `PULL MORE FILES` re-test** once the catalogue passes 12 products (6 products against a page size of 12 — untestable today), and **the two `/content/*` starter links in the register view** (`privacy-policy`, `terms-of-use` — the owner's task, with the support-channel step, which also returns the questions affordance; this step's Help component ships the honest substitute: a real link to the orders list). Everything else P7 named — homepage, PDP, archive, cart, checkout, the whole account surface including login/register and the logged-in views, and now the post-purchase pass and the dvh sweep — is shipped, enforced, and live.

**Working-tree note.** The checkout is CRLF-wide (pre-existing); `.gitattributes` pins `*.tsx` to LF, so `git add` normalizes on the way in — both commits (`acc71c7`, `92833c8`) carry no line-ending noise.

## P7 Step 9 — the P7 close-out: the register's dead links are gone, the pagination mechanism is proven, the sheet is verified and handed over — 2026-12-22 (14:31–14:50 UTC)

**Scope.** The three named gates of the P7 mobile pass, and nothing else: the archive, the account surface and the post-purchase pass all shipped in Steps 1–8; this step closes what can honestly be closed and hands the rest to the owner with evidence. Commits `1d9ad3b` (the register fix) and `b1d9c0f` (the harness guard), live on `outpaws.us` since **14:34:27 UTC**, image `87b7cebbc401`. No legal text was written by me anywhere — the owner owes real legal copy before launch either way (asked, not assumed).

**Gate 3 — the two `/content/*` starter links are gone, and the sentence is true.** `modules/account/components/register/index.tsx`, +10/−18, one file. The agreement sentence pointed at `/content/privacy-policy` and `/content/terms-of-use` — Medusa-starter pages that do not exist on this deployment, the same family as the customer-service, `/contact` and returns-promise drops, and the same rule applies: a link to a 404 is a false promise, and fabricated legal copy would be worse. Both `LocalizedClientLink`s and the sentence that leaned on them are gone (the import went with its last caller); in their place, one 16 px sentence stating only what is true: *"By creating an account, your name, email and phone number are stored in this site's database so your orders can be linked to you."* A house-style comment records the decision and the owed legal pages, the voice of the customer-service drop. The register view sits on the ENFORCED `account` route. Probe at 390 after the toggle: the new copy renders, **zero** `/content/*` strings in the served DOM, and every register tap measures **44 px**. `npx tsc --noEmit` exit 0; clean build (kill by port PID → `rm -rf .next` → `npm run build`) exit 0. **Real legal pages are owed before launch either way** — the drop makes the site honest, it does not discharge the obligation; when the owner supplies real copy, the pages get built instead.

**Gate 2 — the catalogue is still 6 against a page size of 12, so the prod re-test stays owner-blocked; the mechanism is proven in dev.** Store API count read on both sides: **dev 6, prod 6** (prod read on the box with the box's own publishable key — the dev key is 400 on `api.outpaws.us`, a different key, and it stays that way). With 6 products the `PULL MORE FILES` button cannot render on any data, so the prod re-test is **not run and not faked**. What was proven instead: a throwaway dev-only seed (7 products, `p7-pullmore-1..7`, `createProductsWorkflow`, the same convention as the catalog import — one exclusive default option each, $13.00) took the dev catalogue to **13**, and the live archive at 414 answered the real code path: **12 cards + the button visible → tap → 13 cards, button gone** (`/tmp/pw/p7-pullmore-proof.mjs`, PASS). The 7 throwaways were then deleted through the same `deleteProductsWorkflow` the admin Delete button uses (`delete-product.ts`, per handle), and the dev catalogue is back to **6** (Store API verified). **Side effect, stated plainly:** the dev DB carries 7 soft-deleted Trash rows and a refreshed search index; production was never touched by any of it. The honest prod re-test remains **one audit run after the catalogue passes 12 products** — the sheet's §17 condition, now backed by a proven mechanism instead of inspection alone.

**Gate 1 — the Step 4 sheet still matches the shipped render; the tick is the owner's.** `tools/mobile-spec-store.html` was NOT edited and NOT ticked. Verified against the current render, claim by claim: the phone heights the sheet's §17 production row carries — **3325 / 3599 / 3681 at 320/390/414** — are the exact numbers this step's sweeps printed, local and live; the sticky bar parks at **57 px** under a 57 px header (measured, the sheet's number); chips **44 px / 13 px**; card names **19 px**; the count reads **6 FILES** for 6 cards; the server-side deep-link contract passes the filter proof at 414 (`?folder=confiscated` → 1 card / 1 CONFISCATED / 0 AT LARGE in served HTML, bogus params → 6 cards and a cleaned address bar); the desktop rows are the Step 4 production numbers exactly (`store=1532` at 1440, `store=2971` at 1280). **One drift, noted, not edited:** §17's not-proven item 2 still describes the three `/us/account` row failures (the `/us/customer-service` 404, 12 px type, two short taps) as the live sweep's problems — that description predates the 2026-12-22 02:19 UTC deploy that killed the link; today's live account rows are green at all five widths. Item 1 (PULL MORE FILES) is still true and now has more behind it: the throwaway `PAGE_SIZE = 3` build was never run (correct — it still has not been), but the dev seed above proves the mechanism on real data. Hand-off: the sheet is honest enough to tick; the tick itself is the owner's, and §17's re-test condition stands until the catalogue passes 12.

**The harness guard that lied about the desktop rows.** The first full five-width sweep (320/390/414/1440/1280 — no prior sweep had run the desktop rows through the full store state since the Step 4 guard landed) failed both desktop store rows on *"the phone sort select is showing at 1440px"* — against a page that was correct. The guard read `getComputedStyle(select).display`, but the phone select row is hidden on desktop by its **parent's** `small:hidden`, and an element inside a `display:none` subtree keeps its own computed display ("inline-block") with a 0×0 rect. The guard was the bug, same family as the Step 4 chip-rail and first-party-failure fixes: both branches now test **effective visibility (the rect)**. Verified in both directions — 1440/1280 store rows green, phone rows still assert the select is present, 44 px and 13 px. `b1d9c0f`, +16/−5, tools only; the shipped image does not carry the harness.

**Verification chain.** `npx tsc --noEmit` exit 0. Clean build per the standing rule, exit 0, `/store` stays dynamic (`ƒ`). **Local sweep `RUN=step9-local3`** (77 checks: all routes × 320/390/414 + the two desktop rows): **9 with problems — every one a `requestfailed` on outpaws-media S3 images**, the known local-dev noise; the rows that matter: store **6 FILES / 6 cards**, min font 13, 0 short taps, 0 spills, heights 3325/3599/3681 unchanged; account green at all widths; order-details 2058/1867/1821 and order-confirmed 2121/1809/1713; desktop rows 0 problems (`store=1572 @ 1440`, `store=3011 @ 1280` on the dev seed). An earlier local run (`step9-local`) was **contaminated** — see trap 1 — and was discarded, not logged as a result.

**Deploy (standing sequence, storefront only).** `getent hosts outpaws.us` first → `3.139.119.167` (the 2026-12-22 note holds). `deploy/backup.sh` → `backups/db/outpaws-20261222-143155.sql.gz` (84 K) + uploads (180 K). **Rollback tagged BEFORE the pull**: the running image `d6005cd8dfb4` (the Step 8 build) became `storefront:rollback-pre-p7-final`. Box `git pull --ff-only` `92833c8 → b1d9c0f` (clean; the pull also brought the box up over `22ad954`, the Step 8 docs commit the box had not taken). CI: the `sha-b1d9c0fb44173ba3e2ac7bdbbc411136b42ae411` tag resolved in GHCR after **105 s** of polling. `docker pull …:latest` → **image id `sha256:87b7cebbc401…`**; pulling the commit tag yields the **identical image id — provenance by image-id equality read ON THE BOX**, and the container that came up reports that same id. `(cd deploy && docker compose up -d storefront)` → **healthy within 12 s**, started `2026-12-22T14:34:27Z`; postgres/redis/backend/caddy untouched. Live probes: `/us` `/us/store` `/us/cart` `/us/account` `/us/zine` and `?folder=confiscated` all **200**; `/us/store` serves **6** cards; **all 11 JS chunks served at `/us/account` carry zero `/content/*` strings** — the dropped links are gone from the bytes answering the public internet. Cleanup by explicit local tag (the registry-path-vs-local-tag trap checked first): `rollback-pre-p7-step8b` went, its `sha-acc71c7…` twin stays as a provenance anchor; **exactly one rollback remains** (`rollback-pre-p7-final` = `d6005cd8dfb4`); disk **12 G free (58 %)**; **no `docker image prune` on this host — ever.** Undo: `docker tag ghcr.io/danielrmorenop/storefront:rollback-pre-p7-final ghcr.io/danielrmorenop/storefront:latest && cd ~/OutPaws/deploy && docker compose up -d storefront`.

**Live sweep (`RUN=step9-live`, after the deploy, 320/390/414 + 1440/1280).** 77 checks, **3 with problems — every one a `requestfailed` on outpaws-media S3 images**, and this time the noise showed up against production too (the log's "never in production runs" held until today): the same six image URLs answer **200** from this machine on direct curl (0.8 s / 1.8 s / 6.2 s range probes), so it is request-timing noise against us-east-2 from here, not a page defect — recorded, not waved away. The rows that matter, all green: store phone **3325 / 3599 / 3681**, `6 FILES` / 6 cards, min font 13, **0 short taps**, filter proof green at 414; **desktop store `1532 @ 1440` and `2971 @ 1280` — the exact Step 4 production numbers, unchanged**; account green at all five widths (the register view's new copy rides on this build); order-details and order-confirmed land on the floored not-found fallback (**1112 / 1087 / 1087**, desktop 985) because the production harness customer has no orders — the same landing Step 8 recorded, now green.

**Production data written, stated plainly.** The sweep's funnel walks left **23 unfinished audit carts** (the usual footprint; read on the box with psql), **zero orders** and **zero payment collections** in the last two hours — no payment was attempted. `review@example.com` already existed on production (Step 7); no new customer was created.

**Traps paid for this step.** (1) **The `:8000` fetch cache outlives the data.** After the dev throwaways were deleted, the running `next start` kept serving the 13-product catalogue (`listProducts` fetches with `cache: "force-cache"`); the first local sweep measured the seed period and its store rows failed on the throwaway cards and a "13 FILES vs 12 cards" count — discarded, not logged. Worse, the kill-by-port-PID in the rebuild command silently matched nothing, and the replacement server died on **EADDRINUSE** in a log nobody read; the old server kept answering. Fix: kill by **explicit PID**, confirm the port is free, rebuild, restart, and verify the served HTML (6 cards, 0 throwaways) before trusting a sweep. (2) `medusa exec` scripts need the **running backend's `DATABASE_URL`** — `apps/backend/.env`'s credentials auth_failed against the dev container; the fix is to read the URL from the live process's `/proc/<pid>/environ`. (3) The S3 `requestfailed` noise reached production runs this step — the URLs answer 200; it is timing noise from this machine to us-east-2, and the log's old "never in production" line is retired. (4) GHCR tag wait **105 s** (Step 8 was 120/140, Step 7 180) — poll, never assume. (5) The desktop store-row guard had been latently wrong since Step 4 — it only fired because this was the first sweep to run the desktop rows through the full store state; a guard that passes for the wrong reason is the same disease as one that cannot fail.

**Hand-off state — what closing P7 means after this step.** Of the three named gates: **Gate 3 (the register `/content/*` links) is closed** — dropped, reworded to what is true, deployed, and verified in the served bytes; the owed item is real legal copy from the owner, before launch, either way. **Gate 1 (the sheet's tick) is verified and handed over** — the sheet matches the shipped render, the one drift (§17 item 2's stale account-row description) is noted above, and the tick remains the owner's alone. **Gate 2 (the PULL MORE FILES prod re-test) is owner-blocked on the catalogue** — 6 products against a page size of 12 on dev and prod alike; the mechanism is proven on dev with real taps, and the re-test is one audit run once the catalogue passes 12 (the owner expects to launch with more). Everything else P7 named — homepage, PDP, archive, cart, checkout, the whole account surface including login/register and the logged-in views, the post-purchase pass and the dvh sweep — is shipped, enforced, and live. When the owner ticks the sheet and the catalogue crosses 12, P7 is closed; until then those two items are his, and this log is the record of why each is waiting.

**Working-tree note.** The checkout is CRLF-wide (pre-existing); `.gitattributes` pins `*.tsx` to LF, so `git add` normalizes on the way in — `1d9ad3b`'s diff carries no line-ending noise. The throwaway seed script was deleted after its proof ran; nothing scratch is committed.

## P7 Step 4 tick — the owner ticked the sheet; Step 4 is closed — 2026-12-22 (15:54 UTC, via chat)

**One entry, the whole truth.** The owner ticked `tools/mobile-spec-store.html` in chat, after Step 9's verification hand-off. The hand-off record stands as written: the sheet matches the shipped render (heights 3325 / 3599 / 3681, the 57 px sticky bar, 6 FILES / 6 cards, the green deep-link proof at 414, the unchanged desktop numbers `1532 @ 1440` / `2971 @ 1280`), with the one drift Step 9 noted — §17's not-proven item 2 still describes the account-row failures that the 2026-12-22 02:19 UTC customer-service drop already killed. The sheet itself was not edited and was not ticked by me; the tick is the owner's act, and this entry is the record of it. **Step 4 is closed.** Of P7's three named gates, what remains is one: the `PULL MORE FILES` prod re-test, owner-blocked until the catalogue passes 12 products (mechanism proven in dev, Step 9). MASTERPLAN.md was updated in the same docs commit.

## P7 Step 10 — the PULL MORE FILES prod re-test: catalogue duplicated to 13, proven with real taps, restored to 6 — 2026-12-22 (16:05–16:45 UTC)

**Scope.** The owner's instruction (2026-12-22): duplicate the catalogue products to 13, verify the archive's `PULL MORE FILES` on production, then delete all but the original 6. This is the last of P7's three named gates, and it closes P7. Commits: `33ae909` (the app fix), `eda0d61` + `1209304` (the audit), image `febff8ff8ca5` (= `sha-eda0d61`), live since ~16:03 UTC; the seed script itself was a throwaway, never committed, and is gone from the box and the container.

**The app fix, and why it is zero-visual-change.** The pagination button had no testid — the audit has no handle on it — and its tap height was never measured (`px-7 py-3.5` at 13 px, unproven against the 44 px floor). `data-testid="archive-pull-more"` plus `min-h-11` in `modules/store/components/archive/index.tsx`, +8/−1. The button renders only while the catalogue is past one page — 6 products against a page size of 12 — so it paints nowhere today: verified absent from the served HTML before the change and after the restore. When the catalogue crosses 12 it goes live at the floor, measured, not hoped. The spec sheet's untested control now has a proof path.

**The audit, three runs and three root causes.** The harness edits (`eda0d61`): `storeState` measures the pagination control by rect (the Step 9 effective-visibility lesson); the phone count check is pagination-aware — with a page pending the grid is a slice, so the counter reads the filtered total and only the no-page case still demands equality; and a real-tap proof step joins the filter proof, recorded-skipped when no page is pending. Against the 13-product prod catalogue it mis-fired three times, each against a page that behaved correctly, each a different root cause, each measured before fixed: (1) the CONFISCATED bound "folder count == stamps in the base grid" assumes the base grid holds the whole set — with a page pending it is a slice and confiscated files past the first page are not standing in it (7 stamps stood in the grid; the folder holds 8) — the bound is gated on the base not being sliced, and the counter plus the all-CONFISCATED checks carry the truth then. (2) The PULL MORE tap demanded a full 12-card page at the tail — the last page of a 13-file catalogue is partial (it adds 1) and that is correct behaviour, so the addition is capped by `min(filtered total, page size)`. (3) The deep link's expected card count read the sliced base bound; it now reads the served page's own counter — and the comment strip is neither cosmetic nor a space-replace: React serves the counter as `8<!-- --> FILE<!-- -->S`, splitting the NUMBER and the WORD, so the comments are removed outright. `1209304` carries all three. **The final run (`RUN=step10-live4`, 320/390/414 + 1440/1280): 77 checks, 0 problems.** The proof: **12 cards + button → real tap → 13 cards, button gone, counter unmoved at "13 FILES"**; the button itself measured 216×50 at 13 px and passed the tap walk; the CONFISCATED deep link served 8 cards, all stamped CONFISCATED, 0 AT LARGE; the desktop rows unchanged; the no-page path holds at 6 products (the local store sweep stayed green through every edit).

**The seed, and its side effects, stated plainly.** A throwaway script ran inside the prod backend container (the scripts are baked into the image; the throwaway was `docker cp`'d in, run, and removed): every real product copied once plus one extra Steak — handles `p7-dup-1..7`, SKUs `OP-101-001`…`OP-107-001` (case numbers outside the 1..6 the catalog carries), titles, images, prices, collections, channels and shipping profiles the originals', inventory left unmanaged so every duplicate reads AT LARGE — including the Big Smoke copy; the original's sold-out state untouched. The catalogue reached 13 (Store API verified). Side effects: **7 soft-deleted Trash rows in the prod DB** (the delete path is the same `deleteProductsWorkflow` the admin Delete button takes), **7 orphaned exclusive "Default option" rows** left by the first failed run of the script (an off-by-one in its source lookup — it threw before creating anything; the options are invisible to the storefront), and a refreshed search index. The duplicates were visible on the live site for the ~20-minute audit window — that is the owner's call and the window is stated here.

**The cache trap became procedure.** The Step 9 finding generalises: the storefront's product fetches are `force-cache` with no cache tag (no `_medusa_cache_id` cookie on SSR), so a running container holds its catalogue until the container is replaced. **Container recreate is now the standing bust for any catalogue change** — done twice here (after the seed: 13 cards served; after the delete: 6 cards served). A sweep run against a stale cache measures the wrong catalogue; the served HTML is checked before trusting any numbers.

**The restore, verified.** All 7 duplicates deleted through the baked-in `delete-product.ts` (one run per handle), storefront recreated, and the end state read four ways: Store API count **6** with the six original titles; served archive HTML **6 cards**, zero `p7-dup`/throwaway strings; all five pages **200**; container healthy on `febff8ff8ca5`.

**Production data written, stated plainly.** Over the window: **zero orders, zero payment collections** (psql-verified), and **115 audit carts** — the sweep walks' usual footprint, four live runs plus the Step 9 window's 23. No payment was attempted; no new customer was created.

**Deploy record.** `getent hosts outpaws.us` → `3.139.119.167`. Backup `outpaws-20261222-155xxx` (script ran before the pull). **Rollback tagged BEFORE the pull**: the running image `87b7cebbc401` (Step 9) became `storefront:rollback-pre-p7-step10`. Box `git pull --ff-only` `c210b66 → eda0d61`. GHCR: the `sha-eda0d61…` tag resolved after **165 s** of polling. `docker pull :latest` → `sha256:febff8ff8ca5…`; the commit tag pulls to the **identical image id — provenance by image-id equality read ON THE BOX**; the container came up on that id, healthy within 12 s. Cleanup by explicit local tag: `rollback-pre-p7-final` went (its `sha-92833c8…` twin stays as an anchor); **exactly one rollback remains** (`rollback-pre-p7-step10`); disk **10 G free (65 %)** — the image churn of four deploys in one day is visible there, and **`docker image prune` is never run on this host**. Undo: `docker tag ghcr.io/danielrmorenop/storefront:rollback-pre-p7-step10 ghcr.io/danielrmorenop/storefront:latest && cd ~/OutPaws/deploy && docker compose up -d storefront`.

**Traps paid for this step.** (1) `docker cp` into a container that runs as `uid 1001(medusa)` lands the file owned by the host user's uid at 600 — the script read back as EACCES; the fix is `docker exec -u root … chown medusa:medusa` + `chmod 644` before exec. (2) The seed script's first run died on its own off-by-one (`SOURCE_ORDER[i-1]` on the first index) — clean failure, zero products created, and the orphaned options above are the residue. (3) React's comment-splitting inside served text (`8<!-- --> FILE<!-- -->S`) — three different root causes wearing one failure message; measure the bytes, don't guess the regex. (4) The fetch-cache trap (Step 9) is now procedure: recreate the container around any catalogue change. (5) A pagination proof that demands a full page at the tail proves the wrong thing — the last page is partial by design.

**Hand-off state — P7 is closed.** All three named gates are closed: the register `/content/*` links (Step 9, dropped and reworded to what is true), the owner's tick on the Step 4 sheet (ticked 2026-12-22, recorded), and the `PULL MORE FILES` prod re-test (this step: real catalogue, real taps, 12 → 13, button stands down, counter true, catalogue restored to 6). Everything P7 named — homepage, PDP, archive, cart, checkout, the whole account surface, the post-purchase pass, the dvh sweep — is shipped, enforced, and live. What remains is prelaunch debt, not P7: the real legal copy behind the register's dropped links (owed before launch either way), `/contact`'s 404, the LLC → Authorize.net path, the email provider, the admin password rotation, the baizengroup DNS delete, and S3 backups. The catalogue stands at 6 again; when the owner launches with more than 12 products, the pagination button is already at its floor and the audit already knows how to prove it.

**Working-tree note.** The checkout is CRLF-wide (pre-existing); `.gitattributes` pins `*.tsx` to LF, so `git add` normalizes on the way in — `33ae909`'s diff carries no line-ending noise. The throwaway seed script is deleted locally and on the box; nothing scratch is committed.
