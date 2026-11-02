import { getBaseURL } from "@lib/util/env"
import localFont from "next/font/local"
import { Metadata } from "next"
import PageChrome from "@modules/layout/components/page-chrome"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  /* P4.3b — site-wide noindex until go-live: every page is noindex/nofollow
     (Next renders `<meta name="robots" content="noindex, nofollow">`)
     unless indexing is explicitly enabled. Robots.txt (app/robots.ts) is
     gated on the same flag. NEXT_PUBLIC_* is inlined at build time on both
     server and client, so this is deterministic and hydration-safe. */
  robots: {
    index: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
    follow: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  },
}

/* OutPaws brand type — SELF-HOSTED via next/font/local (see TOKENS.md).
   We vendor the latin woff2 files under ./fonts instead of fetching from
   Google. Google intermittently answers the css2 request with extensionless
   `/l/font?kit=...` URLs, which Turbopack's next/font/google resolver can't
   infer a type for and bails with
     Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'
   ("next/font/google queries have exactly one entry") — vercel/next.js#99114.
   Vending the files removes that CDN failure mode from the build entirely.
   Same --font-* variable names as before, so nothing else in the app changes.
   Each call passes its explicit `variable` name: next/font's types only
   expose `.variable` on the return value when a `variable` argument is given
   (T extends undefined ? NextFont : NextFontWithVariable). */
const bodoni = localFont({
  src: [
    { path: "./fonts/bodoni-moda-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/bodoni-moda-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-bodoni",
})
const bodoniItalic = localFont({
  src: [
    { path: "./fonts/bodoni-moda-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-bodoni-italic",
})
const spaceMono = localFont({
  src: [
    { path: "./fonts/space-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/space-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-space-mono",
})
const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-plex-mono",
})
const blackOpsOne = localFont({
  src: "./fonts/black-ops-one-400.woff2",
  weight: "400",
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
