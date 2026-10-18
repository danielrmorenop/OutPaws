"use client"

import { usePathname } from "next/navigation"
import DossierFooter from "./dossier-footer"
import ZineFooter from "./zine-footer"

/**
 * OutPaws footer (P3.2) — one footer, two variants.
 *
 * Variant selection is a **path check** — the SAME approach as the header
 * (see ../header): the (main) layout mounts a single <Footer /> for every main
 * route, so we keep that single server-side mount point and only swap the
 * rendered variant client-side.
 *
 * - "zine" — homepage only: the pathname is just `/{countryCode}`.
 * - "dossier" — every other page (/store, /zine, /cart, /account, …).
 *
 * Desktop-only for now (mobile pass is P7); flex layout with tokens and no
 * absolute pixel coordinates, so nothing breaks at narrow widths.
 */
export default function Footer() {
  const pathname = usePathname() ?? "/"

  // Routes live under [countryCode]/(main)/…, so the homepage is the bare
  // "/{countryCode}" (optionally with a trailing slash) and anything with an
  // extra segment is a dossier page. (Identical check to the header.)
  const segments = pathname.split("/").filter(Boolean)
  const isZine = segments.length <= 1

  return isZine ? <ZineFooter /> : <DossierFooter />
}