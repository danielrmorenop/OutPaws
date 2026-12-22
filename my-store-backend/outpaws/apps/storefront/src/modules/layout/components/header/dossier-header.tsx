"use client"

import { usePathname } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MobileNav, { MobileNavLink } from "../mobile-nav"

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
 * (P7 Step 1: below the small: 1024 tier the nav links — including the
 * count-bearing Cart entry — live in the shared MobileNav drawer, and the
 * wordmark drops to Plex Mono 16px / .1em so pill + burger fit the 56px band.)
 *
 * Links (P3.1 decisions): The Stash → /store (the catalogue page),
 * Zine → /zine, Cart → /cart, logo → home. ACCOUNT is an added link (the
 * designs have no login link) — FLAGGED. CONTACT is an added link too
 * (2026-12-22 contact-us commission) — FLAGGED, same convention.
 * (Follow-up: "Shop" was removed from the nav — only "The Stash" is listed.)
 */

const links: MobileNavLink[] = [
  { label: "The Stash", href: "/store", activeOn: "/store" },
  { label: "Zine", href: "/zine", activeOn: "/zine" },
  // Added 2026-12-22 (contact-us commission): the Contact page is now a
  // real route (/contact) — the starter's dead link's destination, finally.
  { label: "Contact", href: "/contact", activeOn: "/contact" },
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
      <div className="page-frame flex h-14 items-center justify-between gap-x-6">
        <LocalizedClientLink
          href="/"
          data-testid="nav-store-link"
          className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-plex text-[1rem] font-bold tracking-[0.1em] text-dossier-ink hover:text-dossier-navy small:min-h-0 small:text-[1.125rem] small:tracking-[0.14em]"
        >
          OUTPAWS
          <span aria-hidden="true">®</span>
        </LocalizedClientLink>

        {/* Nav is desktop-tier only (small: 1024); phones get the MobileNav drawer. */}
        <nav
          aria-label="Main"
          className="hidden min-w-0 items-center gap-x-3 font-plex text-xs tracking-[0.16em] uppercase small:flex"
        >
          {/* Slashes appear ONLY between items — never before the first one. */}
          {[...links, { label: `Cart (${cartCount})`, href: "/cart", activeOn: "/cart" }].map(
            (link, index) => (
              <span key={link.href} className="flex items-center gap-x-3">
                {index > 0 && (
                  <span aria-hidden="true" className="text-dossier-ink-soft">
                    /
                  </span>
                )}
                <LocalizedClientLink
                  href={link.href}
                  data-testid={
                    link.label === "Account"
                      ? "nav-account-link"
                      : link.href === "/cart"
                        ? "nav-cart-link"
                        : undefined
                  }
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
            )
          )}
        </nav>
      </div>

      {/* Phone chrome (P7 step 1) — portalled, see the zine header note. */}
      <MobileNav
        variant="dossier"
        links={links}
        cartCount={cartCount}
        note="We ship to the 48 contiguous states and Washington, DC."
      />

      {/* Thin ink rule beneath the header (design line 47 border-top family). */}
      <div className="border-b border-dossier-ink" />
    </header>
  )
}