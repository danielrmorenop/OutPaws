import { Metadata } from "next"

import InteractiveLink from "@modules/common/components/interactive-link"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

export default function NotFound() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100dvh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Page not found</h1>
      {/* P7 Step 8 integration fix: the 12px starter paragraph was under
          both floor probes (13 px leaf, 16 px reading) on every route that
          renders this fallback — including the two post-purchase routes,
          which land here for an order id that does not exist. The anchor
          measured 123x22; min-h-11 gives the flex anchor its 44px box. */}
      <p className="font-plex text-base text-ui-fg-base">
        The page you tried to access does not exist.
      </p>
      <InteractiveLink className="min-h-11" href="/">
        Go to frontpage
      </InteractiveLink>
    </div>
  )
}
