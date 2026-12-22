import { ArrowUpRightMini } from "@medusajs/icons"
import { Text, clx } from "@modules/common/components/ui"
import LocalizedClientLink from "../localized-client-link"
type InteractiveLinkProps = {
  href: string
  children?: React.ReactNode
  onClick?: () => void
  // P7 Step 8 integration fix (additive): the starter's "Go to frontpage"
  // anchor on the not-found pages measured 123x22 — under the 44px tap
  // floor. The anchor is display:flex, so a caller-supplied min-h-11 gives
  // it the 44px box without touching the visual. Existing callers (the
  // categories template) pass nothing and are unchanged.
  className?: string
}

const InteractiveLink = ({
  href,
  children,
  onClick,
  className,
  ...props
}: InteractiveLinkProps) => {
  return (
    <LocalizedClientLink
      className={clx("flex gap-x-1 items-center group", className)}
      href={href}
      onClick={onClick}
      {...props}
    >
      <Text className="text-ui-fg-interactive">{children}</Text>
      <ArrowUpRightMini
        className="group-hover:rotate-45 ease-in-out duration-150"
        color="var(--fg-interactive)"
      />
    </LocalizedClientLink>
  )
}

export default InteractiveLink
