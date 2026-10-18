"use client"

import { usePathname } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * "Dossier" header — every non-homepage route (P3.1), port of the header row
 * in my-store-frontend/Product page — clean dossier-html/PDP.dc.html
 * (lines 43–46). The PDP "Official record" info band is a separate component
 * and is intentionally NOT part of this header.
 *
 * 56px tall, 120px horizontal padding at 1440px (scales down at narrower
 * widths so nothing overflows before the P7 mobile pass). Logo: IBM Plex
 * Mono bold 18px / .14em. Nav: IBM Plex Mono 12px / .16em, uppercase,
 * underlined, slash-separated; the current page's link is bold with a
 * thicker underline. Colors/fonts come only from the TOKENS.md tokens
 * (dossier.ink / dossier.ink-soft / dossier.navy, font-plex).
 *
 * Links (P3.1 decisions): The Stash → /store (the catalogue page),
 * Zine → /zine, Cart → /cart, logo → home. ACCOUNT is an added link (the
 * designs have no login link) — FLAGGED.
 * (Follow-up: "Shop" was removed from the nav — only "The Stash" is listed.)
 */

const links = [
  { label: "The Stash", href: "/store", activeOn: "/store" },
  { label: "Zine", href: "/zine", activeOn: "/zine" },
  // FLAG: added — not present in the design; same mono style as the nav.
  { label: "Account", href: "/account", activeOn: "/account" },
]

export default function DossierHeader({ cartCount }: { cartCount: number }) {
  const pathname = (usePathname() ?? "/").toLowerCase()

  const isActive = (activeOn: string) =>
    pathname.endsWith(activeOn) || pathname.includes(`${activeOn}/`)

  const linkClass =
    "whitespace-nowrap underline underline-offset-4 " +
    "text-dossier-ink hover:text-dossier-navy"

  return (
    <header className="overflow-x-clip bg-dossier-paper text-dossier-ink">
      <div className="flex h-14 items-center justify-between gap-x-6 px-6 medium:px-16 large:px-[120px]">
        <LocalizedClientLink
          href="/"
          data-testid="nav-store-link"
          className="shrink-0 whitespace-nowrap font-plex text-[18px] font-bold tracking-[0.14em] text-dossier-ink hover:text-dossier-navy"
        >
          OUTPAWS
          <span aria-hidden="true">®</span>
        </LocalizedClientLink>

        <nav
          aria-label="Main"
          className="flex min-w-0 items-center gap-x-3 font-plex text-xs tracking-[0.16em] uppercase"
        >
          {links.map((link) => (
            <span key={link.label} className="flex items-center gap-x-3">
              <span aria-hidden="true" className="text-dossier-ink-soft">
                /
              </span>
              <LocalizedClientLink
                href={link.href}
                data-testid={link.label === "Account" ? "nav-account-link" : undefined}
                aria-current={isActive(link.activeOn) ? "page" : undefined}
                className={`${linkClass} ${
                  isActive(link.activeOn)
                    ? "font-bold decoration-2"
                    : "font-normal decoration-1"
                }`}
              >
                {link.label}
              </LocalizedClientLink>
            </span>
          ))}
          <span className="flex items-center gap-x-3">
            <span aria-hidden="true" className="text-dossier-ink-soft">
              /
            </span>
            <LocalizedClientLink
              href="/cart"
              data-testid="nav-cart-link"
              aria-current={isActive("/cart") ? "page" : undefined}
              className={`${linkClass} ${
                isActive("/cart") ? "font-bold decoration-2" : "font-normal decoration-1"
              }`}
            >
              Cart ({cartCount})
            </LocalizedClientLink>
          </span>
        </nav>
      </div>

      {/* Thin ink rule beneath the header (design line 47 border-top family). */}
      <div className="border-b border-dossier-ink" />
    </header>
  )
}