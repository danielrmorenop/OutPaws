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
| Page H1 (PDP name) | `font-serif` bold | 1.75rem (28) | 2.125rem | 3rem |
| Section H2 | `font-serif` | 1.5rem (24) | 1.75rem | 2.125rem |
| Body | `font-plex` / `font-space` | 1rem / 1.5 line-height — **never below 16px**, it is also the input zoom floor | 1rem | 1rem |
| Eyebrow / nav label | `font-space` uppercase `tracking-[0.14em]` | 0.8125rem (keeps the identity; mono does not need shrinking) | 0.8125rem | 0.8125rem |
| Price | `font-serif` | 1.25rem | 1.5rem | 1.5rem |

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

### What does NOT carry to mobile

`translate-y` nav stagger, `-rotate-2` / `rotate-2` wordmark and cart-tilt, the `lg:ml-24` style masthead offsets, `absolute` artboard coordinates, and any `hidden small:` content without a mobile replacement. Every hidden desktop block needs an explicit mobile counterpart, or it must be deleted.

## Files changed

- `apps/storefront/tailwind.config.js` — `zine`/`dossier` color groups; `serif`/`space`/`plex`/`stencil` font tokens (existing `@medusajs/ui-preset` and `grey` scale untouched)
- `apps/storefront/src/app/layout.tsx` — `next/font/google` loading + CSS variables on `<html>`
- `apps/storefront/src/styles/globals.css` — `:root` token variables; `.grain-*`, `.tape*`, `.stamp` utilities
- `apps/storefront/TOKENS.md` — this file
- P7 Step 0 (2026-12-16): `apps/storefront/tailwind.config.js` — added the `sm: 640` / `md: 900` phone+tablet tiers and the taxonomy comment above; **no existing screen value was repointed**. `TOKENS.md` §4 — breakpoint table, phone type ramp, interaction floor, header/drawer contract. Review sheet: `tools/mobile-spec.html`.
- P7 Step 1 (2026-12-16): `src/modules/layout/components/mobile-nav.tsx` (new: burger + slide-in drawer, both skins) and the two headers' tier split; `§4` header/drawer contract gained the **measured-portal anchoring rule** (chrome is portal-rendered into the `z-50` sticky header wrapper and positioned from `getBoundingClientRect()` on the band, not from an offset inside the header row), the fixed 56px phone band, and the panel padding that keeps the close target below the band. Verified with `tools/mobile-check.mjs` at 320/390/414 + desktop.
