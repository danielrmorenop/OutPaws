import { getBaseURL } from "@lib/util/env"
import {
  Black_Ops_One,
  Bodoni_Moda,
  IBM_Plex_Mono,
  Space_Mono,
} from "next/font/google"
import { Metadata } from "next"
import PageChrome from "@modules/layout/components/page-chrome"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

/* OutPaws brand type — loaded at the exact design weights (see TOKENS.md).
   Space Mono and IBM Plex Mono are kept as separate tokens; no picking.
   Each call passes its explicit `variable` name (the same --font-* names as
   before): next/font's types only expose `.variable` on the return value
   when a `variable` argument is given (T extends undefined ? NextFont :
   NextFontWithVariable), so this also fixes the five `font.variable` type
   errors. */
const bodoni = Bodoni_Moda({
  weight: ["500", "700"],
  style: "normal",
  subsets: ["latin"],
  variable: "--font-bodoni",
})
const bodoniItalic = Bodoni_Moda({
  weight: "500",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-bodoni-italic",
})
const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
})
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
})
const blackOpsOne = Black_Ops_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-black-ops",
})

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${bodoni.variable} ${bodoniItalic.variable} ${spaceMono.variable} ${ibmPlexMono.variable} ${blackOpsOne.variable}`}
      // The pre-paint script below mutates <html> (adds data-zine) AFTER the
      // server-rendered markup ships but BEFORE React hydrates, so the browser
      // DOM legitimately carries an attribute the SSR markup does not. Tell
      // React not to report that (any attribute) as a hydration mismatch.
      // suppressHydrationWarning is only honored on <html>/<body>.
      suppressHydrationWarning
    >
      <head>
        {/* P3.4 — set html[data-zine] from the URL BEFORE first paint so the
            homepage never flashes with dossier paper/font. PageChrome
            (rendered in <body>) keeps the attribute in sync on client-side
            navigation. Same path check as the header (components/header/
            index.tsx): bare "/{countryCode}" = zine (homepage), any extra
            segment = dossier. Drives: paper background, body font, link
            hover color — all in globals.css. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=location.pathname.split("/").filter(Boolean);document.documentElement.setAttribute("data-zine",String(s.length<=1));}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {/* P3.4 — the ONE fixed, full-viewport grain overlay for every page
            (zine .16 on the homepage, dossier .09 elsewhere). */}
        <PageChrome />
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
