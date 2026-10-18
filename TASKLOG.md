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
