"use client"

import { useLayoutEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * P3.4 — page chrome shared by EVERY route (paper background, base typography,
 * link hover, grain overlay).
 *
 * Variant selection uses the SAME approach as the header
 * (components/header/index.tsx): a `usePathname` path check.
 *
 * - "zine" — homepage only: the pathname is just `/{countryCode}`.
 * - "dossier" — every other page (/store, /zine, /cart, /account, …).
 *
 * The visuals (paper background, body font, link hover) are pure CSS keyed on
 * html[data-zine] (see globals.css), with the dossier group as the default —
 * correct for every non-homepage route. The attribute is initialized before
 * first paint by the inline script in src/app/layout.tsx, and the effect below
 * keeps it in sync when the user navigates client-side (usePathname re-renders
 * on route change).
 *
 * This component renders the ONE grain overlay for the whole site: fixed,
 * full-viewport, aria-hidden, pointer-events:none (it never intercepts clicks
 * on links, buttons, or forms — nothing underneath becomes unclickable), and
 * layered at z-60 — ABOVE the page content (z-0…z-20) AND above the sticky
 * header, mobile CTA bar, cart dropdown, and modals (all z-50), so the film
 * sits on top of everything including the header, dropdowns and modals.
 */
export default function PageChrome() {
  const pathname = usePathname() ?? "/"

  // Routes live under [countryCode]/(main)/…, so the homepage is the bare
  // "/{countryCode}" (optionally with a trailing slash) and anything with an
  // extra segment is a dossier page.
  const segments = pathname.split("/").filter(Boolean)
  const isZine = segments.length <= 1

  useLayoutEffect(() => {
    const root = document.documentElement
    if (root.getAttribute("data-zine") !== String(isZine)) {
      root.setAttribute("data-zine", String(isZine))
    }
  }, [isZine])

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-60 ${
        isZine ? "grain-zine" : "grain-dossier"
      }`}
    />
  )
}
