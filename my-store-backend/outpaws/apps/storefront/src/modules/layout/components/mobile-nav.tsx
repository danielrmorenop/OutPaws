"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { createPortal } from "react-dom"
import { XMark } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * P7 Step 1 — the mobile chrome: hamburger + slide-in drawer (TOKENS.md §4,
 * review sheet `tools/mobile-spec.html`). Rendered by BOTH header variants
 * (zine homepage / dossier everything else) below the `small:` 1024px tier;
 * the desktop rows in zine-header.tsx and dossier-header.tsx are untouched.
 *
 * Why hand-rolled instead of a dependency: the repo already runs a focus-trap
 * primitive in @headlessui/react for the desktop side-menu and the mobile
 * search, and adding a second one (@radix-ui/react-dialog) would mean two
 * competing focus/scroll-lock systems in one app. This is ~100 lines and
 * covers the contract in TOKENS.md §4: scroll-lock, focus trap, focus
 * returned to the trigger, close on Esc / backdrop / route change, and zero
 * layout shift (the chrome is out of flow, so the header row never moves).
 *
 * Placement contract (read this before touching an offset). Pinning the chrome to
 * the header band from inside the header row does not work here: the anchor is a
 * zero-height flex item, so its static position lands mid-row and every offset is
 * measured from a reference that differs between the two skins and across routes.
 * The chrome is therefore portalled into the sticky header wrapper
 * (`[data-testid="site-header"]`, see header/index.tsx) and POSITIONED FROM A
 * MEASUREMENT: `getBoundingClientRect()` on that wrapper's `.page-frame` row gives
 * the band, the burger and the cart pill are `position: fixed` a few px inside it,
 * and the drawer hangs from the band's bottom edge down the viewport. Re-measured
 * on mount, on route change (the skins have different band heights), on resize and
 * on scroll; before the first measurement the chrome is `opacity-0` rather than
 * painted at a guessed position.
 *
 * Why that wrapper and not <body>: the page's <main> is `relative` with z-index
 * auto, and a body-level portal sits after it in DOM order, so the whole header
 * row would swallow the burger's clicks. The sticky wrapper is `z-50`, which in
 * painting order beats `z-index: auto` regardless of DOM order, so the chrome is
 * both on top of the page and clickable.
 *
 * The numbers themselves come straight from TOKENS.md §4: burger 44x44 with a
 * 24px right margin (= the phone page-frame padding at >=390px), cart pill 44px
 * tall at `right-[7rem]` = 24px padding + 44px burger + 12px gap, drawer
 * w-[min(20rem,84vw)] sliding over the page. Because the chrome is out of the
 * flow (`fixed`, `small:hidden`), opening the drawer cannot shift the header row.
 */

export type MobileNavLink = { label: string; href: string; activeOn: string }

const DRAWER_MS = 200

const variants = {
  zine: {
    burger: "border-zine-ink text-zine-ink hover:text-zine-cobalt",
    bar: "bg-zine-ink",
    panel: "bg-zine-paper border-zine-ink",
    head: "text-zine-ink",
    close: "border-zine-ink text-zine-ink hover:text-zine-cobalt",
    link: "text-zine-ink border-zine-ink/20 hover:text-zine-cobalt",
    active: "text-zine-cobalt font-bold decoration-2",
    fine: "text-zine-ink/70",
    pill:
      "bg-zine-white rotate-2 text-zine-ink hover:text-zine-cobalt font-space tracking-[0.1em]",
  },
  dossier: {
    burger: "border-dossier-ink text-dossier-ink hover:text-dossier-navy",
    bar: "bg-dossier-ink",
    panel: "bg-dossier-paper border-dossier-ink",
    head: "text-dossier-ink",
    close: "border-dossier-ink text-dossier-ink hover:text-dossier-navy",
    link: "text-dossier-ink border-dossier-ink/20 hover:text-dossier-navy",
    active: "text-dossier-navy font-bold decoration-2",
    fine: "text-dossier-ink-soft",
    pill:
      "text-dossier-ink underline underline-offset-4 decoration-1 hover:text-dossier-navy font-plex tracking-[0.1em]",
  },
} as const

export default function MobileNav({
  variant,
  links,
  cartCount,
  note,
  pillRight = "right-[7rem]",
  inset = 6,
}: {
  /** Which header skin we are inside — decides the token classes only. */
  variant: keyof typeof variants
  /** Same links the desktop row shows, plus their active-match path. */
  links: MobileNavLink[]
  /** Server-rendered count, single source, as in the desktop cart pill. */
  cartCount: number
  /** Optional one-line footer note (shipping copy) at the drawer base. */
  note?: string
  /** Right edge of the pill = burger (44px) + 12px gap, unless a variant opts out. */
  pillRight?: string
  /** Px below the band top the phone chrome hangs at. 6 centres the 44px
   *  burger/pill in the 56px dossier band; the zine band carries a taller
   *  wordmark, so its row of controls reads better 2px lower. */
  inset?: number
}) {
  const pathname = usePathname() ?? "/"
  const t = variants[variant]

  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  // [top, bottom] of the sticky header band in viewport px, measured (see above).
  // null = not measured yet (SSR / first paint), so the chrome is hidden rather
  // than painted at a guessed position.
  const [band, setBand] = useState<[number, number] | null>(null)
  // Portal host: the sticky header wrapper, resolved after mount (see above).
  const [host, setHost] = useState<HTMLElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Where the header band actually is. The band is the `page-frame` row inside
  // the sticky wrapper; both exist on every route and in both header variants.
  useLayoutEffect(() => {
    const measure = () => {
      const wrapper = document.querySelector<HTMLElement>('[data-testid="site-header"]')
      if (wrapper) {
        setHost(wrapper)
      }
      const bandEl = wrapper?.querySelector(".page-frame") ?? wrapper
      if (!bandEl) {
        return
      }
      const r = bandEl.getBoundingClientRect()
      setBand((prev) =>
        prev &&
        Math.round(prev[0]) === Math.round(r.top) &&
        Math.round(prev[1]) === Math.round(r.bottom)
          ? prev
          : [r.top, r.bottom]
      )
    }

    measure()
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, { passive: true })

    return () => {
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure)
    }
  }, [pathname])

  // Active match uses the SAME rule as the desktop dossier nav
  // (endsWith / includes) so the drawer and the desktop row never disagree.
  const isActive = (activeOn: string) =>
    pathname.endsWith(activeOn) || pathname.includes(`${activeOn}/`)

  const close = () => setOpen(false)

  // Slide in on the frame after mount; slide out before unmount.
  useEffect(() => {
    if (open) {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current)
        closeTimer.current = null
      }
      const raf = requestAnimationFrame(() => setVisible(true))

      return () => cancelAnimationFrame(raf)
    }
    setVisible(false)
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null
      triggerRef.current?.focus()
    }, DRAWER_MS)

    return () => {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current)
        closeTimer.current = null
      }
    }
  }, [open])

  // Close on route change (drawer links are client-side <a>s, so navigation
  // happens without unmounting the header).
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Body scroll-lock while open (TOKENS.md §4). Restores the previous value.
  useEffect(() => {
    if (!open) {
      return
    }
    const prev = document.body.style.overflow

    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Focus the close button as soon as the panel exists (focus-trap entry).
  useLayoutEffect(() => {
    if (open) {
      panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    }
  }, [open])

  // Esc to dismiss + Tab focus trap inside the panel.
  useEffect(() => {
    if (!open) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        close()

        return
      }
      if (event.key !== "Tab") {
        return
      }
      const panel = panelRef.current

      if (!panel) {
        return
      }
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )

      if (focusable.length === 0) {
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", onKeyDown)

    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const items = [...links, { label: `Cart (${cartCount})`, href: "/cart", activeOn: "/cart" }]

  const chrome = (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="outpaws-mobile-nav"
        onClick={() => setOpen(true)}
        style={{ top: (band?.[0] ?? 0) + inset }}
        className={`fixed right-6 flex h-11 w-11 flex-col items-stretch justify-center gap-1.5 border-2 ${
          band ? "" : "opacity-0"
        } small:hidden ${t.burger}`}
        data-testid="nav-mobile-trigger"
      >
        <span className={`h-0.5 ${t.bar}`} />
        <span className={`h-0.5 ${t.bar}`} />
        <span className={`h-0.5 ${t.bar}`} />
      </button>

      {/* Phone cart pill. Part of the same measured, out-of-flow chrome as the
          burger, so the two can never land on different rows and neither one can
          shift the header band (TOKENS.md §4). The desktop headers keep their own
          cart pill above the `small:` tier. */}
      <LocalizedClientLink
        href="/cart"
        aria-label={`Cart, ${cartCount} items`}
        data-testid="mobile-cart-link"
        style={{ top: (band?.[0] ?? 0) + inset }}
        className={`fixed ${pillRight} flex h-11 min-w-[3.75rem] items-center justify-center whitespace-nowrap px-3 text-[0.8125rem] uppercase ${
          band ? "" : "opacity-0"
        } small:hidden ${t.pill}`}
      >
        Cart ({cartCount})
      </LocalizedClientLink>

      {open && (
        <div
          style={{ top: band?.[1] ?? 0, height: "100vh" }}
          className="fixed inset-x-0 z-50 small:hidden"
          data-testid="mobile-nav-layer"
        >
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={close}
            className={`absolute inset-0 bg-dossier-ink/55 transition-opacity duration-200 ${
              visible ? "opacity-100" : "opacity-0"
            }`}
            data-testid="mobile-nav-backdrop"
          />

          <div
            id="outpaws-mobile-nav"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={`absolute inset-y-0 right-0 flex w-[min(20rem,84vw)] flex-col gap-y-4 border-l-2 shadow-[-0.5rem_0_0_rgba(59,38,22,0.12)] px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-transform duration-200 ease-out ${
              visible ? "translate-x-0" : "translate-x-full"
            } ${t.panel}`}
            data-testid="mobile-nav-panel"
          >
            {/* "MENU" and the close button share one 44px row, and the panel pads
                itself, so the close target sits BELOW the header band instead of
                landing on top of the burger it replaces (TOKENS.md §4). */}
            <div className="flex min-h-11 items-center justify-between gap-x-3">
              <span
                className={`font-space text-[0.8125rem] tracking-[0.14em] uppercase ${t.head}`}
              >
                Menu
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={close}
                className={`flex h-11 w-11 items-center justify-center border-2 ${t.close}`}
                data-testid="mobile-nav-close"
              >
                <XMark className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile main" className="mt-4 flex flex-col">
              {items.map((link) => (
                <LocalizedClientLink
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.activeOn) ? "page" : undefined}
                  className={`flex min-h-11 items-center border-b py-2 font-space text-[0.9375rem] tracking-[0.14em] uppercase underline-offset-4 ${
                    isActive(link.activeOn)
                      ? `underline ${t.active}`
                      : t.link
                  }`}
                  data-testid={`mobile-nav-${link.activeOn.replace(/\//g, "")}`}
                >
                  {link.label}
                </LocalizedClientLink>
              ))}
            </nav>

            {note && (
              <p
                className={`mt-auto pt-6 font-plex text-[0.6875rem] leading-relaxed ${t.fine}`}
              >
                {note}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )

  // Nothing but an empty fragment stays in the tree: the burger, the pill and
  // the drawer all live in the portal host.
  if (!host) {
    return <></>
  }

  return createPortal(chrome, host)
}
