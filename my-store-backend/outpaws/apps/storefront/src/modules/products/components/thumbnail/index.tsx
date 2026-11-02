import Photo from "@modules/common/components/photo"
import { clx } from "@modules/common/components/ui"
import React from "react"

/**
 * Shared product thumbnail (P3.5) — now renders the OutPaws `<Photo>` frame
 * (dossier variant, `flat={false}`) so product photos look right EVERYWHERE
 * the starter thumbnail is used (store grid, cart, cart dropdown, order
 * pages, account order cards): white border + shadow, a STABLE tilt derived
 * from the product handle (`seed` — never Math.random), and the design's
 * gradient placeholder with a mono caption when a product has no image.
 *
 * The previous starter styling (grey `bg-ui-bg-subtle` card, rounded corners,
 * placeholder icon) is replaced by the design frame; width/aspect steps for
 * each `size` are preserved so no consumer needs changes.
 */

type ThumbnailProps = {
  thumbnail?: string | null
  images?: { url?: string }[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  className?: string
  /** Product handle — seeds the stable tilt (MASTERPLAN: tilt is derived
      from the handle, the same handle always gets the same angle). */
  productHandle?: string
  /** Alt text (defaults to "Product thumbnail"). */
  alt?: string
  "data-testid"?: string
}

const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured,
  className,
  productHandle,
  alt,
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url

  return (
    <Photo
      src={initialImage || undefined}
      alt={alt || "Product thumbnail"}
      seed={productHandle}
      flat={false}
      variant="dossier"
      tape="none"
      aspect={isFeatured ? "11/14" : size === "square" ? "1/1" : "9/16"}
      className={clx(
        {
          "w-[180px]": size === "small",
          "w-[290px]": size === "medium",
          "w-[440px]": size === "large",
          "w-full": size === "full",
        },
        className
      )}
      data-testid={dataTestid}
    />
  )
}

export default Thumbnail
