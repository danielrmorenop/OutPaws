import { ArrowUpRightMini } from "@medusajs/icons"
import { Text } from "@modules/common/components/ui"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

export default function NotFound() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100dvh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">Page not found</h1>
      {/* P7 Step 8 integration fix: 12 px starter paragraph onto the 16 px
          reading floor; the anchor measured 123x22, min-h-11 gives the flex
          anchor its 44 px box. Same family as the (main) not-found fix. */}
      <p className="font-plex text-base text-ui-fg-base">
        The page you tried to access does not exist.
      </p>
      <Link className="flex gap-x-1 items-center group min-h-11" href="/">
        <Text className="text-ui-fg-interactive">Go to frontpage</Text>
        <ArrowUpRightMini
          className="group-hover:rotate-45 ease-in-out duration-150"
          color="var(--fg-interactive)"
        />
      </Link>
    </div>
  )
}
