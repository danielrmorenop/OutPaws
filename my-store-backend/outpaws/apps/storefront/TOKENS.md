# OutPaws storefront — design tokens (THETASK.md §6 step 4)

Ported from the inline `<style>` blocks in `my-store-frontend/` (there are no external CSS files — see THETASK.md §7.3). Scope of this change: `tailwind.config.js`, `src/styles/globals.css`, `src/app/layout.tsx` (font loading only). No page or module components touched; no absolute-positioned 1440px layouts ported.

Two token groups, intentionally **not merged**:

- **zine** — Homepage (`Homepage-html/Main.dc.html`)
- **dossier** — PDP + all other pages (`PDP.dc.html`, Archive, Cart, Checkout, Profile, Manifesto & Intel)

## 1. Color tokens

Defined in `tailwind.config.js` (`theme.extend.colors`) as Tailwind utilities (`bg-zine-paper`, `text-dossier-ink`, …) and mirrored as CSS custom properties in `src/styles/globals.css` (`:root`) so the shared utilities can reference them.

### Zine (Homepage)

| Hex | Token | Usage in `Main.dc.html` |
|---|---|---|
| `#EFE6D2` | `zine.paper` | page background; button text; "Still looking?" panel text |
| `#3B2616` | `zine.ink` | text, 2px rules, button bg, links |
| `#4A6A9E` | `zine.cobalt` | section kickers, italic accent, link hover, button hover, dashed ring |
| `#FFFDF6` | `zine.white` | cart chip bg, photo borders, white text on ink blocks |
| `rgba(255,253,246,*)` | tints of `zine.white` | scanlines, tape, button hover stripe |
| `rgba(59,38,22,*)` | tints of `zine.ink` | shadows, tape border, manifest block bg |

### Dossier (PDP + other pages)

| Hex | Token | Notes |
|---|---|---|
| `#F8F4E7` | `dossier.paper` | page background on all 6 dossier pages |
| `#FFFDF7` | `dossier.card` | card/sheet backgrounds — **absorbs** `#FFFDF6` and `#FFF` (near-duplicate whites, tag/option/photo-placeholder bg & text) |
| `#EFE8D3` | `dossier.band` | band/hover shade — **absorbs** `#F3EBD3`, `#EBE0BC`, `#E4D6AB`, `#E2D4A6`, `#DDD2B6` (same tan/paper family; also keycap text shades on PDP) |
| `#E2D4A6` | `dossier.manila` | Manila folder card fill + tab (THE ARCHIVE product grid, P4.1) — re-exposed from the band family so the folder has a distinct, named shade |
| `#3B2616` | `dossier.ink` | text, rules, borders |
| `#6B5440` | `dossier.ink-soft` | muted mono-label shade (the `.l` "case label" color across all dossier pages) |
| `#3F5F98` | `dossier.navy` | accents, focus rings (`:focus`/`:focus-visible`) |
| `#B5382B` | `dossier.stamp` | stamp red (Manifesto "SUBMIT STATEMENT") |

### Unassigned (deliberately not turned into tokens)

| Hex | Where | Reason |
|---|---|---|
| `#7488AB`, `#7F94B8`, `#8296B9` | all 7 pages | photo-**placeholder** gradient pair (light blue ↔ brown) — decorative mock-image fill, not a brand shade |
| `#2A190D`, `#4A3220`, `#5A3D26` | dossier pages + Archive | other half of the same placeholder gradient pair |
| `#0D0B09`, `#1A1816`, `#322D28`, `#34302B`, `#5D564D`, `#000` | PDP + Cart/Checkout/Profile | keycap surface/depth gradient of the "ADD" button — a component treatment, not a palette token |
| `#7D8187` | Manifesto | barcode stroke grey — single-use decorative icon stroke |

## 2. Fonts

Loaded with `next/font/google` in `src/app/layout.tsx` at the exact design weights, exposing CSS variables on `<html>`:

| Font | Weights loaded | CSS variable | Tailwind token |
|---|---|---|---|
| Bodoni Moda | 500, 700 (+ italic 500) | `--font-bodoni`, `--font-bodoni-italic` | `font-serif` (fallbacks: `Didot`, `serif`) |
| Space Mono | 400, 700 | `--font-space-mono` | `font-space` |
| IBM Plex Mono | 400, 500, 700 | `--font-plex-mono` | `font-plex` |
| Black Ops One | 400 | `--font-black-ops` | `font-stencil` (fallbacks: `Impact`, `sans-serif`) |

Space Mono and IBM Plex Mono are exposed as **separate** tokens on purpose (Homepage uses Space Mono; the other pages use IBM Plex Mono). No default `font-family` was applied to `<body>` — pages choose via the tokens above.

## 3. Shared utilities (`src/styles/globals.css`, `@layer components`)

| Class | Port of |
|---|---|
| `.grain-zine` (opacity `.16`) / `.grain-dossier` (opacity `.09`) | the inline `<svg>` `feTurbulence` noise layer (baseFrequency `.8`, 2 octaves, desaturated, `mix-blend-mode: multiply`, `pointer-events: none`) — now a CSS `background-image` data-URI so it works on any sized section. Usage: `<div class="relative">…content…<div class="grain-zine" aria-hidden="true"></div></div>` |
| `.tape` + `.tape-zine` (110×30, `rgba(255,253,246,.62)`, border `rgba(59,38,22,.12)`) | `.tape` in `Main.dc.html` |
| `.tape` + `.tape-dossier` (96×26, `rgba(214,196,150,.6)`, border `rgba(59,38,22,.14)`) | `.tape` in `PDP.dc.html` |
| `.stamp` (+ `:hover` / `:active` / `:focus-visible`) | `.stamp` in `Manifesto.dc.html` lines 33–36 (44px/1 Black Ops One, 7px double border, rotate −4deg, opacity .92, red text-shadow) |

## 4. Mobile (P7) — taxonomy and locked rules

No phone artboards exist (all seven `*.dc.html` are 1440 px), so mobile is **designed from these tokens**, not scaled from the artboards. The master plan's standing rule applies: never scale an absolute-positioned 1440 layout down — rebuild it as flow/flex/grid.

### Breakpoints (`tailwind.config.js`)

| prefix | width | meaning |
|---|---|---|
| *(no prefix)* | 320–639 | **phone — the default.** Write the mobile layout first, then add desktop overrides |
| `sm:` | 640 | large phone / landscape |
| `md:` | 900 | tablet |
| `small:` | 1024 | desktop — the existing artboard-driven styles (53 existing usages, untouched) |
| `medium:` / `large:` / `xlarge:` | 1280 / 1440 / 1680 | wider desktop |

Legacy Tailwind defaults (`sm/md/lg/xl` at 640/768/1024/1280, 33 usages, almost all starter components) remain valid but are **not** to be extended: new code uses only `(none)`, `sm:`, `md:`, `small:`.

### Type at 390 px

| element | token | 320–639 | 640+ | 1024+ (current) |
|---|---|---|---|---|
| Wordmark "OutPaws®" | `font-serif` bold | 1.875rem (30) | 2.125rem (34) | 2.375rem (38) |
| Page H1 (PDP name — the SUBJECT stamp box, `.pdp-title`, `font-stencil`) | **2.5rem (40)**, box border 4px, padding 8/12 | 2.5rem (40) | 3rem (48), border 5px — the artboard values, untouched |
| Section H2 | `font-serif` | 1.5rem (24) | 1.75rem | 2.125rem |
| Body | `font-plex` / `font-space` | 1rem / 1.5 line-height — **never below 16px**, it is also the input zoom floor | 1rem | 1rem |
| Eyebrow / nav label | `font-space` uppercase `tracking-[0.14em]` | 0.8125rem (keeps the identity; mono does not need shrinking) | 0.8125rem | 0.8125rem |
| Price | `font-serif` | 1.25rem | 1.5rem | 1.5rem |
| PDP price (`.pdp-buybox`, `font-plex` bold) | 2rem (32) | 2rem (32) | 2.875rem (46) — artboard |
| Archive card name (`.sk` footer 13 / 11) | `font-plex` bold, `data-label="archive-card-name"` | 1.1875rem (19) | 1.1875rem (19) | 1.0625rem (17) — a catalogue label, not a heading |

PDP-specific values below `small:` are listed in the PDP contract section; the ramp rows are the generic page values.

Type ramps use `clamp()` inside a token size rather than inventing one-off pixel values.

### Interaction floor (applies to every page)

- Tap targets **≥ 44×44 px**; ≥ 8 px between adjacent targets (mono nav links get padding, not smaller text).
- Inputs and `<select>` at **16 px** — below that iOS zooms the page on focus and the layout shifts.
- No hover-only affordance: hover states must also exist as focus/active states.
- No horizontal page scroll at 320 px — swipers use `overflow-x: auto` + scroll-snap on their own track, never on `body`.
- Fixed elements (bottom action bar, toast) respect `env(safe-area-inset-bottom)`.

### Header + drawer contract (the global chrome)

- Same two variants as desktop: **zine** (homepage, `zine.paper` + ink rule) and **dossier** (every other page), driven by the existing path check in `modules/layout/components/header/index.tsx`.
- Below `small:`: wordmark left, **hamburger** right (44×44, `aria-expanded`, `aria-controls`), cart pill next to it. The nav links move into a **drawer** — right slide-in, `min(20rem, 84vw)`, `z-50`, full-height, same paper background as the active variant, 2px ink rule, links stacked at 44 px, staggered `translate-y` offsets **disabled** (they read as broken at phone width).
- Drawer behaviour: body scroll lock while open, close on `Esc` / backdrop tap / route change, `role="dialog"` + `aria-modal`, focus trapped and returned to the hamburger, no layout shift on open. The close button sits **below** the header band (the panel pads itself: `px-4 pt-4`), never on top of the hamburger it replaces.
- Cart count stays server-rendered in the pill (single source, as today).
- **Positioning rule (P7 Step 1, non-negotiable):** the burger, the cart pill and the drawer are `position: fixed` and anchored to the header band **by measurement**, not by an offset inside the header row. The chrome is portal-rendered into the sticky header wrapper (`[data-testid="site-header"]`) and reads that band's `getBoundingClientRect()`: pill/burger `top = band.top + inset`, drawer `top = band.bottom`, `height: 100vh`. CSS-only anchoring was tried three times and failed identically — the anchor is a zero-height flex item whose static position lands mid-row, so the offsets drift between skins/routes. Portal target must be the `z-50` sticky wrapper rather than `<body>`: `<main>` is `relative` with `z-index: auto`, so a body-level portal gets its clicks swallowed by the header row.
- Band height is `h-14` (56px) on phones in both skins, and stays 56px from `small:` up. The chrome's `inset` is 6px (dossier) / 8px (zine).

### Homepage dual tree (P7 Step 2, owner-signed on `tools/mobile-spec-home.html`)

The homepage is the one page that is **rendered twice** rather than made
responsive, because its desktop form is a 1440 px artboard (`.stage` +
absolute `cqw` children), not a responsive layout. Below `small:` that
artboard paints at ~27% scale — measured at 390 px: body copy 4.06 px, section
H2 23.8 px, whole page 1165 px tall, Stash link row sitting on top of the
headline. It is not repairable with prefixes, so `src/modules/home/stages/phone/`
rebuilds the five sections in flow.

- **The handoff is ONE rule.** `globals.css` hides `.stage-flow` /
  `.stage-bleed` at `min-width: 1024px`; each canvas `<section>` carries
  `hidden small:block`. No component gets its own display logic, and no
  section may be added without both trees. Because the invisible tree is
  `display:none`, its `next/image` children never intersect and never fetch —
  a phone downloads only the phone-sized renditions.
- **Gutter is inherited, not invented.** `.stage-flow` uses the same
  `clamp(1.5rem, 8.33vw, 7.5rem)` inline padding as `.page-frame` (24 px at
  390 px), so phone copy, cards and the header wordmark start on one line.
  Vertical rhythm `2.125rem / 2.375rem` is the shared floor between floors.
- **Swipers.** `.hp-track` = flex row, `overflow-x: auto`,
  `scroll-snap-type: x mandatory`, `scroll-snap-stop: always` on the children
  (a fast flick must not skip a card), `overscroll-behavior-x: contain`,
  scrollbar hidden, and it bleeds back out to the gutter with negative margin
  then re-pads, so the first card is on the wordmark line. Never on `body`.
  Pure CSS — no JS, no wheel hijack, degrades to a plain scroll row.
  `.hp-track-end` bottom-aligns a card instead of stretching it.
- **Type shipped at 390 px.** Masthead (hero H1) `1.75rem` → `sm:` `2.125rem`
  → `md:` `2.5rem` (the canvas keeps its own 140 px `cqw` masthead); section
  H2 `1.5rem` → `sm:` `1.75rem` → `md:` `2rem`, manifesto `1.625rem`; kicker
  `0.8125rem` mono `0.2em`; body `1rem` / `1.6`; card title `1rem` mono bold
  `0.06em`; card price `1.25rem` serif; CTA label `0.875rem` with
  `min-height: 44px`; footer `0.8125rem` on phone and the existing
  `0.75rem` from `small:`. The `FIG. 01` caption is 13 px (mono floor).
  The only type allowed under the floor is **decoration inside
  `aria-hidden`** — the dashed `NEW / DROP / VOL. 01` stamp is 11 px, sized at
  the same 11/92 ratio as the canvas.
- **Tilts cut.** The canvas tilts (`+3° / −5°` hero, `−4/2/−2/5` UGC, `1.5°`
  note box) do not carry: at phone width they read as a rendering mistake.
  Phone keeps **±1–1.5°** on photos and 1° on the Stash exit card. The 12 px
  `zine.white` frame, the hard `6px 8px` ink shadow and the tape DO carry.
- **Owner's "clean gaps" call on the rolodex:** the review sheet's fanned,
  overlapping Stash/Drawer track is **not** shipped. Shipped = snap track +
  peek (`calc(100% - 2.75rem)` cards) + a mono `swipe →` hint in the kicker,
  so nothing overlaps and no tap target can clip its neighbour. The sheet's
  `animation-timeline: view()` fan and its static `01 / 03` counter are
  sheet-only decoration (a static counter would lie about position).
- **Copy and image rules are single-sourced.** `stages/home-copy.ts` holds
  every homepage string (both trees read it); `stages/product-image.ts` holds
  the `firstImageUrl` rule the canvas used to duplicate. A copy edit is one
  line, so the two trees cannot drift.
- **Footer.** Phone stacks the five items in two GROUPS — the identity pair,
  then the ship line plus the two links — at 13 px, with 44 px rows on the
  links. The signed sheet showed two lines; at 390 px the five items at the
  mono floor need three (group two is ~396 px of type in a 342 px column), so
  the groups wrap and every "/" is welded to the item AFTER it: a line may
  start with "/" but may never end with one. Flagged to the owner rather than
  bought back with 12 px type. From `small:` both wrappers go
  `display: contents` and the row is the pre-P7 single line at 12 px again.
- **Line-height trap (why the footer's leading sits on the wrappers).** Pre-P7
  the footer row carried no `leading` utility, so its 12 px items inherited
  Preflight's `line-height: 1.5` **ratio** and computed 18 px. Any leading set
  on the row itself — even `normal` — breaks that inheritance, moves the row
  1 px and shifts the footer's full-bleed ink rule on short pages (caught on
  `/us/cart` at 1440). The `leading-[1.5]` therefore lives on the two
  wrappers: at `small:` they are `display: contents`, so the ratio still
  inherits down to the items. Evidence: `/us/cart`, `/us/account`, `/us/store`,
  `/us/product/*` and `/us/zine` at 1440 and 1280 came back **byte-identical**
  to the pre-P7 screenshots.
- **The 44 px floor includes the wordmark.** The zine `OutPaws®` link measured
  143×35 px and the dossier one 20 px tall, so both carry phone-only vertical
  padding (`py-2` zine, `inline-flex min-h-11 items-center` dossier) removed
  again at `small:`.
- **Drawer polish (same step, owner-signed).** Backdrop
  `bg-dossier-ink/55` (was `/35` — too thin to read as a wall between the
  drawer and the page) and the panel carries the zine hard-offset shadow
  `shadow-[-0.5rem_0_0_rgba(59,38,22,0.12)]` on its left edge, matching the
  photo frames rather than a blurred drop shadow.

### PDP contract (P7 Step 3, owner-signed on `tools/mobile-spec-pdp.html`)

The PDP is not a canvas page — it is already a responsive two-column grid — so this page is **prefixes plus two dual-tree spots** (the band and the exhibits), not a second tree. Every decision below is a tick on the signed sheet; where the owner's tick overrode my recommendation, **the override shipped** and is recorded as such.

- **Fold order: NAME → PHOTO → PRICE → details.** I recommended photo-first; the owner wrote "should be Name, Photo, price, then details etc." so the photo is a phone-only EXHIBIT A frame *inside* the buybox (`pdp-buybox`, `small:hidden`, 14/17, `sizes="92vw"`), and the desktop photo column became `hidden small:flex`. The order now spans two components, so the harness asserts it from **rendered geometry** (at 320: title top 251 → photo 337 → price 727), not from JSX order.
- **OFFICIAL RECORD is a tape, not a stack** (owner: "Option B is better, more cool scrolling"): one row of four cells, `.pdp-tape`, swiped with the same snap contract as `.hp-track` — the five declarations that define that contract are now **one grouped rule** (`.hp-track, .pdp-tape`), so the harness checks every track on the site with one selector. Measured **72–74 px** at every phone width, against the 276 px stacked grid it replaced. The band goes edge-to-edge below `small:` via `.pdp-bleed`; at 1440 it keeps its inset exactly as drawn.
- **One state, two keycaps.** `pdp-buybox` is the only owner of the label machine (EXECUTE / EXECUTING… / IN CUSTODY / SELECT OPTION) and of the disabled flags; `pdp-buybox/action-bar.tsx` is presentational, `fixed inset-x-0 bottom-0`, `small:hidden`. The small print may differ between the two caps ("ADD TO CART · $14.99" vs "ADD · $14.99" — the bar has the full width, the column has 267 px at a 320 px viewport); **the state line (`.kt`) may never differ**, and the harness proves it by driving a real add-to-cart through the *bar*, then reading both `.kt` lines, counting `[data-testid="product-row"]` on `/us/cart` in the same context, and reloading to check neither cap is stuck. Clearance: container `pb-[calc(5.75rem+env(safe-area-inset-bottom))]` = 92 px against a 75 px bar, asserted as `padding ≥ bar height`. The in-flow keycap is never removed — the bar is an extra.
- **Exhibits B–D become a row** (1153 px → 377 px at 390): `.hp-track` of 256 px cards (`sm:` 320 px) so the next card's edge always peeks, `· swipe →` in the section heading (phone-only, `aria-hidden`, `hint` prop), tilts **±1.2°** — the canvas's 0 / −4 / +5 do not carry. The desktop 1.5fr/1fr/1fr grid is untouched.
- **Additive CSS, deliberately NOT phone-first.** The PDP's plain-CSS treatments (`.pdp-title`, `.kw / .kc / .kt / .ks`) keep the artboard values as the base, and the phone values arrive in `@media (max-width: 1023.98px)` — which ends 0.02 px before Tailwind's `small:`. Restating 62 px / 5 px border / 128 px cap by hand inside a `min-width` block is exactly where a silent desktop pixel change would come from. The JSX half of the same pass *is* phone-first with `small:` overrides, as everywhere else. Tier probe: 639 → phone, 640 → phone with the cap stepping to 112 px / `.kt` 30 px, 899/900/1023 → phone, **1024 → desktop tree** (band cells visible, tape hidden, bar hidden, title 62 px/5 px, cap 128 px, price 46 px).
- **Phone scale shipped:** name box 40 px type / 4 px border / 8–12 px padding (artboard 62/5/10–18); price 32 px (46); keycap wrapper padding 14 px, cap 100 px (`sm:` 112), `.kt` 26 px (`sm:` 30) with **wrapping allowed** (`whitespace-normal`; desktop keeps `nowrap` — "SELECT OPTION" is ~250 px of type and a 320 px viewport offers 267 px of column), `.ks` 13 px; option chips 47 px rows at 13 px; custody line 13 px; spec labels 13 px; threat-box number 5.25rem at **1°** tilt (canvas 6.875rem at 2°); related rows 112 px (190).
- **The line-height trap, second occurrence.** Tailwind's `text-*` utilities carry a **line-height as well as a size**. Adding `small:text-xs` to an element that already had an unprefixed `leading-[1.7]` replaced the artboard's 20.4 px leading with `text-xs`'s 16 px *at desktop*: the pixel diff found 2850 changed pixels at 1440 and 2845 at 1280, max delta 184, all inside that one two-line paragraph, and the layout looked untouched. **Any `small:text-*` next to an unprefixed `leading-*` must restate the leading** (`small:leading-[1.7]`, `small:leading-[1.8]` in the witness meta). Same family as the Step 2 footer trap: only the diff sees these.
- **Tap-target hit boxes are phone-only.** The "Shipping & returns" link (the page's only sub-floor target) got `inline-block py-3 -my-3` to reach 46 px. Left on at `small:` it repainted the same desktop row — the negative margin cancels the *layout* shift, not the *box* change — so desktop gets `small:inline small:my-0 small:py-0` and its plain inline `<a>` back.
- **Screenshot determinism is now part of the contract.** The first "28% of the PDP changed" was one photograph half-painted: `waitUntil: "load"` is not enough for progressive renditions. The harness's desktop loop waits for `document.fonts.ready`, then for every first-screen `<img>` to be complete and decoded, records `imagesSettled` per route and fails the run if it had to shoot while the page was still painting. With that, 1440 home went from 967 differing pixels to byte-identical.
- **Not a bug — a wrong claim in the review sheet, corrected rather than coded around.** The sheet said the tilted threat box was clipped by the page wrapper and caused overflow. Measured at 390: its painted box sits ~5 px outside the column at `rotate-2` (bbox x 27→363 in a 32.5→357.5 column) while `document.scrollWidth === innerWidth` at 320/390/414 — no document overflow at any width. The phone pass drops it to 1° and 5.25rem, which brings the overhang to 2–3 px.
- **Case number is one helper.** `src/lib/util/case-number.ts` (`caseNumber(variants, fallback)`) strips the variant suffix from the SKU and is used by the band, the bar and the related rows. The copies are gone: `templates/index.tsx` and the store template both read the helper since Step 4, so there is one place that decides what a CASE number looks like.

### Archive contract (P7 Step 4, live on production since `d0b4309` — the owner's tick on the review sheet is still pending)

`/us/store` — THE ARCHIVE — was the last page still on the starter layout at the phone tiers: a wrapping chip row, two columns at 390 px, a CASE NO. tab absolutely positioned for a desktop notch, and a stamp hanging outside its photo. This step has two halves and both are in: the **phone layout** and the **filter contract**.

- **One query contract, read on the server.** `src/modules/store/components/archive/query.ts` is the single source for the URL: `SORTS` / `SortKey`, `ALL_FILES` / `CONFISCATED`, `readArchiveQuery()` for the server and `archiveParams()` for the client. A deep link resolves **before the page paints**: `store/page.tsx` awaits `searchParams`, the template runs `readArchiveQuery(searchParams, chips)` and seeds the client state with `initialFolder` / `initialSort`. Bad values never 404 and never empty the grid — an unknown folder falls back to ALL FILES, an unknown sort to CASE NO., and the ignored params are wiped from the address bar. Read from the **served HTML**, not after hydration: `/us/store?folder=confiscated` → 1 card, 1 CONFISCATED, 0 AT LARGE; `/us/store?folder=not-a-folder&sort=sideways` → 6 cards, no empty state, clean URL.
- **The old code could not do that, and the audit now proves it both ways.** Before the contract the grid filtered only after hydration, so the same link served 6 cards with 5 AT LARGE stamps and repainted a moment later. Run the current harness against the pre-Step-4 production image (`541a33a`) and it says so by name: *"the SERVER put 6 card(s) in the page for folder=confiscated, want 1 (the filter is applied after hydration, so a sent link repaints)"*, plus *"the ignored params were left in the address bar while the page shows ALL FILES"*. A guard that cannot fail on a page that has the bug is not a guard.
- **Defaults carry no param.** `archiveParams()` writes `folder` only when it is not ALL FILES and `sort` only when it is not CASE NO., so the canonical archive address stays `/us/store` and a cleared one is `(none)` — asserted after a full sort round-trip, not assumed.
- **Chips ride the shared swipe contract.** `.store-chips` joins `.hp-track` / `.pdp-tape` in one grouped rule, and from `small:` the SAME element is restored to today's wrapping row (`overflow-x: visible`, `scroll-snap-type: none`, `flex: 0 1 auto`). Why: production measured three chips at 118×38, 71×38, 136×38; on the dev archive (five folders + CONFISCATED) that row wraps to **three lines**, and a sticky three-line row eats a third of a 320 px viewport. One rail, one swipe.
- **The sticky bar's offset is a measurement, and its edge is a decision.** `.store-bar` parks at `top: 3.5625rem` = **57 px**, because the site header pins `top: 0` and measures 57 px tall at 320/390/414 at `z-index: 50`: one pixel higher and the bar slides under an opaque header, one lower and the grid shows through a paper gap. It deliberately does **not** run edge to edge — bled twice and measured twice: an `.hp-track`-style negative `margin-inline` grew the Archive root box by 26 px at 320, and a `100vw ::before` grew the bar's own box by the same 26 px, and the element-spill probe reads *boxes*. A rail gets away with a bleed because it scrolls its own content; a sticky bar has nothing to scroll, so it would have joined the spill report as a fake defect. Nothing in the gutter slides under it: the grid starts on the same gutter line.
- **Card anatomy at the phone tiers.** Grid `grid-cols-1` → `small:grid-cols-2` → `large:grid-cols-3` — one file per row on a phone. The CASE NO. tab is **in flow** on the phone (`small:absolute small:-top-[1.9375rem]` only restores the desktop notch). The stamp sits **inside** the photo box (`right-2 bottom-2`, `-rotate-4`) and hangs outside again at `small:` (`-right-2.5 -bottom-4`), so a phone never clips it and desktop keeps its drawn overlap. `sizes="(max-width: 639px) 74vw, (max-width: 1023px) 42vw, 26vw"`. Name `1.1875rem` (19) on a phone with the harness label exemption `data-label="archive-card-name"`, `1.0625rem` (17) at `small:`; `.sk` (CASE / collection) 13 px phone / 11 px desktop.
- **The page did not get shorter, and the file says so with measured totals.** 390 px: 3591 → **3599**; 320 px: 3417 → **3325**. My first version of that comment claimed a decomposition of "96 px shorter" I had never measured; it is replaced by the two numbers the harness actually prints. The owner's position on this is on record: the phone page does not need to be shorter.
- **Floors on this page** (320/390/414): page height 3325 / 3599 / 3681, `scrollWidth === innerWidth`, min font 13 px, 18 tap targets with **0 short**, element spill **0**, and a counter-honesty check that fails a route when the `N FILES` label disagrees with the number of cards in the grid.
- **The filter proof (`storeFilterProof`) drives the page like a hand**, at 414 px — widest phone, where a wrapped row would hurt most — and each step fails with a **name** instead of a Playwright timeout: tap CONFISCATED → URL `?folder=confiscated`, both chips' `aria-pressed` flip, card count equals the CONFISCATED stamps in the unfiltered state, every visible stamp reads CONFISCATED, counter equals cards, CLEAR is present; tap CLEAR → `(none)` and 6 cards; `selectOption("price_asc")` → URL `?sort=price_asc`, `select.value` agrees, prices ascend (12.99 / 14.10 / 14.99 / 16.50 / 17.20 with SOLD OUT last); back to CASE NO. → the query string is empty; then the two server-HTML deep-link checks above.
- **Desktop is byte-identical, not "close".** `/us/store` at 1440 and 1280 against the pre-Step-4 baseline: **0 changed pixels and identical PNG hashes**. A run before that showed 59 px at each width — the header pill reading `CART (1)` instead of `CART (0)` after a cart walk inside the same run; a store-only run has no walk, and the pixels match exactly.
- **Testids the sheet ticks against:** `archive-bar`, `archive-filters`, `archive-chip-all`, `archive-chip-confiscated`, `archive-sort-phone`, `archive-sort-select`, `archive-sort` (desktop), `archive-count`, `archive-clear`, `archive-card`, `archive-price`, `archive-stamp-at-large`, `archive-stamp-confiscated`.
- **Live on production since `d0b4309`, proven on the box rather than asserted.** The running container's image id is `sha256:ed3943f2ee6a…`, which is exactly what pulling the commit tag `sha-d0b4309a271e…` produces, and that tag's manifest index (`sha256:208fd806e0cf…`) is what `:latest` resolves to — the registry and the box agree, read on the box. Served HTML on `outpaws.us`: `/us/store` 6 cards / 5 AT LARGE / 1 CONFISCATED with `store-bar`, `store-chips`, `archive-sort-select`, `archive-count` all present (zero of those markers existed before the deploy); `?folder=confiscated` **1 card, 1 CONFISCATED, 0 AT LARGE**; `?sort=price_asc` renders the phone select with `price_asc` selected; `?folder=not-a-folder&sort=sideways` 6 cards with no empty state. Desktop on production is unchanged: `store=1532` at 1440 and `store=2971` at 1280, the same two numbers the pre-deploy production runs printed.
- **One audit guard changed because production disagreed with it.** `/us/store` at 414 failed live with *"track archive-filters has nothing to swipe"*: production carries **3 chips, 345 px of chip inside a 345 px rail** — they fit. A card carousel that cannot scroll is a defect; a chip rail whose chips fit is the correct result, so tracks now report their `kind` and the check is `if (!t.canScroll && t.kind !== "chips")`. Re-run both directions: production `ROUTES=store` at 414 is 0 problems, local `ROUTES=store` at 320 / 390 / 414 is still 0 problems (3325 / 3599 / 3681). The page moved 0 px for this; the harness was the thing that was wrong.

### Cart + checkout contract (P7 Step 5, **not yet owner-signed** — review sheet pending)

Both pages were starter-white Medusa: white cards, `rounded-rounded`, `bg-black`, a `<table>` on `/us/cart`, and a checkout that **horizontally overflowed the document at every phone width** (`scrollWidth` 409 px at a 320 px viewport, 429 at 390). They are now the dossier theme's two form pages, built to `Cart.dc.html` / `Checkout.dc.html`.

**The dossier primitives are now shared code, in `globals.css` `@layer components`** — the form vocabulary the artboards draw:

| unit | artboard | app | rule |
|---|---|---|---|
| `.ds-card` | `.card` | card body | `#FFFDF7`, 1.5 px ink border, `3px 5px` ink@18% shadow |
| `.ds-head` | `.h` | section head | 13 px mono 700, 0.2em tracking, ink rule out the right |
| `.ds-rw` / `.ds-rw--total` | `.rw` | data row | 15 px / 36 px, dashed ink rule; total row double-ruled |
| `.ds-label` | `.l` | field label | 11 px → **13 px in the app** (label floor) |
| `.fld` | `.fld` | input / select / textarea | underline-only field, 2 px ink, navy focus ring |
| `.ds-opt` | `.sb` | selectable option row | `min-h-11`, fill `band` when selected |
| `.ds-check` | checkbox | checkbox row | 1.125 rem ink box, `accent-dossier-navy` |
| `.ds-tag` | `.tg` | honesty tag | 2 px navy border, 13 px mono |
| `.kw--form` | keycap | submit CTA | desktop cap 6.5 rem / label 2.125 rem; **phone 3.125 rem / 1.25 rem** |

- **One field machine, three form systems.** `Input`, `NativeSelect`, `Checkbox`, `Radio` and `Button` are the shared components under checkout *and* account, so theming them **also retheme the account pages**, which are still otherwise starter layouts. That is a real visual change outside this step's two routes and is stated rather than hidden. `.fld` is a real `<input>`/`<select>`/`<textarea>` class, not a wrapper, so all starter `errors`/`touched` wiring is untouched.
- **The 409 px overflow had one root cause, and it is commented in the file.** `NativeSelect` was `w-full` inside a `grid-cols-2` cell with no `min-width: 0`: a `<select>` sizes to its longest option ("United States of America"), the grid track refused to shrink, and the whole document scrolled sideways at 320 px. Fix: `select.fld { appearance: none; min-width: 0 }` + `flex min-w-0 flex-col` wrapper + the `prune`/`flex-1` grid cells. Measured after: **`scrollWidth === clientWidth` at 320 / 390 / 414 on cart and all three checkout steps.**
- **Inputs are 16 px, not the artboard's 15 px.** The artboard draws `.fld` at 15 px; the app's iOS zoom floor (above) is 16. The label stays 13 px (floor) rather than the drawn 11. Both are deviations from the sheet and are on the pending review list.
- **Four step tabs, not the artboard's three.** `Checkout.dc.html` draws `01 CONTACT / 02 DELIVERY / 03 PAYMENT`; `getCheckoutStep` (starter lib, untouched) is a four-stage machine, and the place the `PLACE ORDER` keycap lives — the review section — needed a tab of its own: **`01 Contact / 02 Delivery / 03 Payment / 04 Custody`**. Active = navy fill, completed = paper card + navy dot, all four are real links (`goTo(step.key)`), testids `checkout-step-<key>`.
- **No fixed phone action bar on the cart.** The PDP has one; the cart deliberately does not — the keycap sits in flow inside the sticky-at-`small:` summary, because a fixed bar over a scrollable item list covers the last row's steppers. Recorded as a decision, not an omission.
- **Tap floors raised above the drawing.** Artboard `.qb` qty buttons are 34 px → phone steppers are `h-11 w-11` (44), `small:` 34 px; the cart product-title link got `-my-1 inline-flex min-h-11`; the checkout bar's Back/logo links are 13 px type and 44 px tall. Phone-only, same lesson as the PDP's shipping link.
- **The test-provider tag is honesty, not a dev flag.** `payment-test` used to render only when `process.env.NODE_ENV === "development"` and was `hidden small:inline-flex`. It is now a `.ds-tag` — *"Test provider · nothing is charged"* — that renders whenever the selected provider is a manual one, in any environment, because the sentence is about the provider, not about the build.
- **Headless UI state, not `data-checked:`.** `Radio`/`RadioGroup`/`Listbox` selection fill is applied from component state through `clx` (`bg-dossier-band font-bold`), because Tailwind here is `^3.0.23` and `data-checked:` attribute variants are a v4 thing. The one exception is `data-[active=true]:` on `Listbox.Option`, which Headless UI sets itself and Tailwind 3 supports.
- **`Radio`'s dot is decoration now.** It was a nested `<button role="radio">` inside a control that is already a radio (duplicate role, and a measured 20×20 tap target). It renders as `aria-hidden`, non-focusable `pointer-events-none`, with `data-state` kept for the fill. The thing that activates is the option row (`delivery-option-radio`), which is a 44 px `.ds-opt`.
- **Harness calibration shipped with the page (both changes in `tools/mobile-check.mjs`, each commented at the site).** (1) An `h2` carrying `.ds-head` is recorded as `labelOnly` and is **excluded from the 24 px display-H2 floor**, because the design's section heads are 13 px mono labels; it stays inside the leaf walk, so a section head under 13 px still fails the run, and a page with *no* display H2 reports `h2Min: null` instead of `Infinity`. (2) `js.stripe.com` / `m.stripe.com` / `m.stripe.network` request failures are allowlisted **by origin**: this machine's network sandbox blocks Stripe's helper frames on every checkout step, and they are not our pages. First-party failures still fail the run.
- **`ENFORCED` now covers `cart,checkout-address,checkout-delivery,checkout-payment`** in the default run, joining `home,pdp`.

### What does NOT carry to mobile

`translate-y` nav stagger, `-rotate-2` / `rotate-2` wordmark and cart-tilt, the `lg:ml-24` style masthead offsets, `absolute` artboard coordinates, and any `hidden small:` content without a mobile replacement. Every hidden desktop block needs an explicit mobile counterpart, or it must be deleted.

## Files changed

- `apps/storefront/tailwind.config.js` — `zine`/`dossier` color groups; `serif`/`space`/`plex`/`stencil` font tokens (existing `@medusajs/ui-preset` and `grey` scale untouched)
- `apps/storefront/src/app/layout.tsx` — `next/font/google` loading + CSS variables on `<html>`
- `apps/storefront/src/styles/globals.css` — `:root` token variables; `.grain-*`, `.tape*`, `.stamp` utilities
- `apps/storefront/TOKENS.md` — this file
- P7 Step 2 (2026-12-16): homepage phone tiers. `apps/storefront/src/styles/globals.css` — `.stage-flow`, `.stage-bleed`, `.hp-track`, `.hp-track-end` and the single `min-width: 1024px` handoff rule. New `src/modules/home/stages/` — `home-copy.ts`, `product-image.ts`, `phone/{hero,vice-drawer,manifesto,stash,caught-on-film}.tsx`; `src/app/[countryCode]/(main)/page.tsx` renders both trees; the five canvas files keep their artboards behind `hidden small:block` and now read the shared copy. Global bits in the same pass: `footer/zine-footer.tsx` (phone stack), `header/zine-header.tsx` + `header/dossier-header.tsx` (wordmark tap floor), `layout/components/mobile-nav.tsx` (backdrop `/55`, hard-offset panel shadow), `common/components/photo/index.tsx` (dev placeholder is `aria-hidden`, not a fake `role="img"` label). Review sheet: `tools/mobile-spec-home.html`.
- P7 Step 3 (2026-12-16): the product page at the phone tiers. `src/styles/globals.css` — the scrolling contract grouped onto `.hp-track, .pdp-tape`, `.pdp-tape`, `.pdp-bleed`, the `.kw--bar` keycap (with its own `:hover`/`:active` shadows after the desktop ones), and the **additive** `@media (max-width: 1023.98px)` block that scales `.pdp-title` and `.kw/.kc/.kt/.ks` without restating the artboard values. `src/lib/util/case-number.ts` (new). `products/templates/product-info-band.tsx` (tape + desktop tree), `products/templates/index.tsx` (fold order, hidden desktop photo column, bar clearance), `products/components/pdp-buybox/index.tsx` (phone EXHIBIT A, phone scale, `sr-only` status, bar mount) and `pdp-buybox/action-bar.tsx` (new, presentational), `pdp-report/{exhibits,section-heading,technical-report,witness-statements}.tsx`, `related-case-files/index.tsx`. Two starter files annotated as not-rendered (`products/templates/product-actions-wrapper/index.tsx`, `products/components/product-actions/mobile-actions.tsx`) — the P7 plan's "build on `mobile-actions`" is superseded, recorded in that file. Review sheet: `tools/mobile-spec-pdp.html`.
- P7 Step 4 (2026-12-19): THE ARCHIVE at the phone tiers, and its URL contract. `src/styles/globals.css` — `.store-chips` added to the grouped swipe rule (`.hp-track, .pdp-tape, .store-chips`) with its own `@media (min-width: 1024px)` restoration, and the `@media (max-width: 1023.98px)` `.store-bar` sticky block at `top: 3.5625rem`. New `src/modules/store/components/archive/query.ts` (`SORTS`/`SortKey`/`DEFAULT_SORT`, `ALL_FILES`/`CONFISCATED`, `readArchiveQuery`, `archiveParams`). `archive/index.tsx` — `initialFolder`/`initialSort` props seeded from the server, the hydration-time URL-reading effect replaced by an address-bar mirror that cleans ignored params, chip testids. `archive/archive-card.tsx` — tab in flow, stamp inside the photo box, `sizes` triple, label-scale name, `.sk` footer. `store/templates/index.tsx` — `searchParams` → `readArchiveQuery(chips)`. `app/[countryCode]/(main)/store/page.tsx` — awaits `searchParams`. Harness `tools/mobile-check.mjs` — `storeFilterProof` (per-step named failures, 4 s bounds), counter-vs-grid honesty, `store` in the enforced set, first-party detail carried on the entry, cancelled-prefetch classification. Review sheet: `tools/mobile-spec-store.html` (pending the owner's ticks).
- P7 Step 5 (2026-12-19): cart + checkout dossier theme at the phone tiers. `src/styles/globals.css` — the dossier primitive block (`.ds-card/.ds-head/.ds-rw/.ds-rw--total/.ds-label/.fld/select.fld/textarea.fld/.ds-opt/.ds-check/.ds-tag/.kw--form`). Shared components re-themed: `common/components/{input,native-select,ui,radio,checkbox}`, `checkout/components/error-message`. Cart: `cart/templates/{index,items,summary,preview}`, `cart/components/{item,sign-in-prompt,empty-cart-message}`; `cart/components/cart-item-select` deleted (its `<table>`-only row was the sole dead row in the tree). Checkout: `checkout/components/{steps (new),addresses,shipping-address,billing_address,shipping,payment,payment-container,payment-test,review,payment-button,discount-code,address-select}`, `checkout/templates/{checkout-form,checkout-summary}`, `app/[countryCode]/(checkout)/checkout/page.tsx`, `app/[countryCode]/(checkout)/layout.tsx`. Harness: `tools/mobile-check.mjs` — cart/checkout routes + address/delivery/payment walk helpers, `clientWidth`-based overflow guard, `labelOnly` heading calibration, Stripe-origin allowlist. Contract above is not yet on a signed review sheet.
- P7 Step 0 (2026-12-16): `apps/storefront/tailwind.config.js` — added the `sm: 640` / `md: 900` phone+tablet tiers and the taxonomy comment above; **no existing screen value was repointed**. `TOKENS.md` §4 — breakpoint table, phone type ramp, interaction floor, header/drawer contract. Review sheet: `tools/mobile-spec.html`.
- P7 Step 1 (2026-12-16): `src/modules/layout/components/mobile-nav.tsx` (new: burger + slide-in drawer, both skins) and the two headers' tier split; `§4` header/drawer contract gained the **measured-portal anchoring rule** (chrome is portal-rendered into the `z-50` sticky header wrapper and positioned from `getBoundingClientRect()` on the band, not from an offset inside the header row), the fixed 56px phone band, and the panel padding that keeps the close target below the band. Verified with `tools/mobile-check.mjs` at 320/390/414 + desktop.
