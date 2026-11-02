"use client"

import ZineFooter from "./zine-footer"

/**
 * OutPaws footer (P3.2 follow-up) — ONE footer on EVERY page.
 *
 * The dossier variant was removed by request: the zine footer now renders on
 * the homepage, /store, product pages, /zine, and every other main route.
 * The (main) layout mounts a single <Footer /> for every main route, so this
 * stays the thin client wrapper that the server template renders.
 *
 * Desktop-only for now (mobile pass is P7); flex layout with tokens and no
 * absolute pixel coordinates, so nothing breaks at narrow widths.
 */
export default function Footer() {
  return <ZineFooter />
}