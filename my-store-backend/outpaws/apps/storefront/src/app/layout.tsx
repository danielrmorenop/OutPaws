import { getBaseURL } from "@lib/util/env"
import {
  Black_Ops_One,
  Bodoni_Moda,
  IBM_Plex_Mono,
  Space_Mono,
} from "next/font/google"
import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

/* OutPaws brand type — loaded at the exact design weights (see TOKENS.md).
   Space Mono and IBM Plex Mono are kept as separate tokens; no picking. */
const bodoni = Bodoni_Moda({
  weight: ["500", "700"],
  style: "normal",
  subsets: ["latin"],
})
const bodoniItalic = Bodoni_Moda({
  weight: "500",
  style: "italic",
  subsets: ["latin"],
})
const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
})
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
})
const blackOpsOne = Black_Ops_One({
  weight: "400",
  subsets: ["latin"],
})

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${bodoni.variable} ${bodoniItalic.variable} ${spaceMono.variable} ${ibmPlexMono.variable} ${blackOpsOne.variable}`}
    >
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
