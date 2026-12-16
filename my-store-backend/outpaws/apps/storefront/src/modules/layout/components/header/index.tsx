"use client"

import { usePathname } from "next/navigation"
import DossierHeader from "./dossier-header"
import ZineHeader from "./zine-header"

/**
 * OutPaws header (P3.1) — one header, two variants.
 *
 * Variant selection is a **path check** (chosen over route-based layouts: the
 * starter mounts a single <Nav /> in the (main) layout for every main route,
 * so keeping that single server-side mount point and only swapping the
 * rendered variant client-side is the simplest change and keeps the live,
 * server-rendered cart count in one place).
 *
 * - "zine" — homepage only: the pathname is just `/{countryCode}`.
 * - "dossier" — every other page (/store, /zine, /cart, /account, …).
 *
 * Both variants carry their own phone chrome (P7 Step 1, `../mobile-nav`):
 * below the `small:` 1024 tier the nav links live in a slide-in drawer and a
 * compact cart pill replaces the desktop one, so the mobile behaviour is one
 * component shared by both skins rather than a third variant.
 *
 * Overflow is clipped so the tilted elements never create horizontal scroll.
 */
export default function Header({ cartCount }: { cartCount: number }) {
  const pathname = usePathname() ?? "/"

  // Routes live under [countryCode]/(main)/…, so the homepage is the bare
  // "/{countryCode}" (optionally with a trailing slash) and anything with an
  // extra segment is a dossier page.
  const segments = pathname.split("/").filter(Boolean)
  const isZine = segments.length <= 1

  return (
    <div className="sticky top-0 inset-x-0 z-50" data-testid="site-header">
      {isZine ? (
        <ZineHeader cartCount={cartCount} />
      ) : (
        <DossierHeader cartCount={cartCount} />
      )}
    </div>
  )
}