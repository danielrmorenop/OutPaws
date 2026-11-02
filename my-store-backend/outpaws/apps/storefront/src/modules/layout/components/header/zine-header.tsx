"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * "Zine" header — Homepage only (P3.1), port of the header block in
 * my-store-frontend/Homepage-html/Main.dc.html (lines 29–35).
 *
 * Build notes (per MASTERPLAN "Design fidelity notes"): flex layout with
 * small translate-y offsets instead of the design's absolute top coordinates
 * (top:46/30/54/36 → relative +16/0/+24/+6px), and tilts via transform only.
 * Colors and fonts come exclusively from the TOKENS.md tokens
 * (zine.ink / zine.cobalt / zine.white, font-serif = Bodoni Moda,
 * font-space = Space Mono).
 *
 * Links (P3.1 decisions): The Stash → /store (the catalogue page),
 * Zine → /zine, Stockists → # (placeholder), Cart → /cart, logo → home.
 * ACCOUNT is an added link (the designs have no login link) — FLAGGED.
 * (Follow-up: "Shop" was removed from the nav — only "The Stash" is listed.)
 */

const navLinks = [
  { label: "The Stash", href: "/store" },
  { label: "Zine", href: "/zine" },
  { label: "Stockists", href: "#" },
  // FLAG: added — not present in the design; mono style kept identical to the nav.
  { label: "Account", href: "/account" },
]

// Staggered vertical offsets, read off the design's absolute tops
// (46 / 30 / 54 / 36 against the 30px logo line), plus one for Account.
// "Shop" was dropped, so the remaining items keep their design-relative offsets.
const navOffsets = [
  "translate-y-0",
  "translate-y-[1.5rem]",
  "translate-y-[0.375rem]",
  "translate-y-[0.625rem]",
]

const linkClass =
  "font-space text-[0.8125rem] tracking-[0.14em] uppercase whitespace-nowrap " +
  "text-zine-ink hover:text-zine-cobalt"

export default function ZineHeader({ cartCount }: { cartCount: number }) {
  return (
    <header className="overflow-x-clip bg-zine-paper">
      <div className="page-frame flex items-center gap-x-6 py-7 medium:gap-x-12">
        <LocalizedClientLink
          href="/"
          data-testid="nav-store-link"
          className="inline-block shrink-0 -rotate-2 font-serif text-[2.375rem] font-bold leading-none text-zine-ink hover:text-zine-cobalt"
        >
          OutPaws
          <span className="align-super text-[0.875rem]" aria-hidden="true">
            ®
          </span>
        </LocalizedClientLink>

        <nav
          aria-label="Main"
          className="flex flex-1 basis-0 items-center justify-center gap-x-6 small:gap-x-10"
        >
          {navLinks.map((link, i) =>
            link.href === "#" ? (
              <a
                key={link.label}
                href={link.href}
                className={`${linkClass} ${navOffsets[i]}`}
              >
                {link.label}
              </a>
            ) : (
              <LocalizedClientLink
                key={link.label}
                href={link.href}
                data-testid={
                  link.label === "Account" ? "nav-account-link" : undefined
                }
                className={`${linkClass} ${navOffsets[i]}`}
              >
                {link.label}
              </LocalizedClientLink>
            )
          )}
        </nav>

        <LocalizedClientLink
          href="/cart"
          data-testid="nav-cart-link"
          className="shrink-0 rotate-2 whitespace-nowrap bg-zine-white px-3 py-1.5 font-space text-[0.8125rem] tracking-[0.14em] uppercase text-zine-ink hover:text-zine-cobalt"
        >
          Cart ({cartCount})
        </LocalizedClientLink>
      </div>

      {/* Full-width ink rule, 2px, tilted -0.25deg (design line 35). Clipped so
          the rotation never overflows the page width. */}
      <div className="overflow-hidden">
        <div className="h-[0.125rem] w-full -rotate-[0.25deg] bg-zine-ink" />
      </div>
    </header>
  )
}