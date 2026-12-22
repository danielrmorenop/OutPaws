import { Metadata } from "next"

import InteractiveLink from "@modules/common/components/interactive-link"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100dvh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Page not found</h1>
      {/* P7 Step 8 integration fix: 12 px starter paragraph onto the 16 px
          reading floor; the anchor measured 123x22, min-h-11 gives the flex
          anchor its 44 px box. Same family as the (main) not-found fix. */}
      <p className="font-plex text-base text-ui-fg-base">
        The cart you tried to access does not exist. Clear your cookies and try
        again.
      </p>
      <InteractiveLink className="min-h-11" href="/">
        Go to frontpage
      </InteractiveLink>
    </div>
  )
}
