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

## Files changed

- `apps/storefront/tailwind.config.js` — `zine`/`dossier` color groups; `serif`/`space`/`plex`/`stencil` font tokens (existing `@medusajs/ui-preset` and `grey` scale untouched)
- `apps/storefront/src/app/layout.tsx` — `next/font/google` loading + CSS variables on `<html>`
- `apps/storefront/src/styles/globals.css` — `:root` token variables; `.grain-*`, `.tape*`, `.stamp` utilities
- `apps/storefront/TOKENS.md` — this file
