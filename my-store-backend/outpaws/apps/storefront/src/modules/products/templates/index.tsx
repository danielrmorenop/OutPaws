import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import Photo from "@modules/common/components/photo"
import PdpBuybox from "@modules/products/components/pdp-buybox"
import RelatedCaseFiles from "@modules/products/components/related-case-files"
import ProductTabs from "@modules/products/components/product-tabs"

import ProductInfoBand from "./product-info-band"

/**
 * P4.2a — the PDP "top half" in the dossier theme.
 *
 * Layout (design `Product page — clean dossier-html/PDP.dc.html`):
 *   1. OFFICIAL RECORD info band (4 cells) — `product-info-band`
 *   2. two-column grid: tilted Photo (dossier variant, "EXHIBIT A") +
 *      the buybox (title / price / redacted description / option chips /
 *      EXECUTE keycap) — `pdp-buybox`
 *   3. RELATED CASE FILES — `related-case-files`
 *   4. the starter's "Product Information" + "Shipping & Returns"
 *      accordion — KEPT per THETASK.md (it is where the shipping/returns
 *      wording call will ultimately land)
 *
 * Product data is fetched in the page route (`listProducts` — P4.1's
 * fields string untouched, per the TASKLOG warning). Horizontal padding
 * matches the dossier header + P4.1 archive: 120px at 1440 / 64 at 1280 /
 * 24 below (MASTERPLAN P4 "horizontal padding rule").
 */

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate = ({
  product,
  region,
  countryCode,
  images,
}: ProductTemplateProps) => {
  if (!product || !product.id) {
    return notFound()
  }

  const firstImage =
    product.images?.[0]?.url ||
    product.thumbnail ||
    images?.[0]?.url ||
    null

  return (
    <div
      data-testid="product-container"
      className="w-full px-6 pt-10 pb-24 medium:px-16 large:px-[120px]"
    >
      {/* 1 — OFFICIAL RECORD band (design .band, 48px below the header) */}
      <ProductInfoBand product={product} />

      {/* 2 — photo + buybox (design .row: 580px / 1fr, 56px gap; two columns
          at 1024px and up, stacked below) */}
      <div className="mt-12 grid grid-cols-1 gap-14 small:grid-cols-[minmax(0,580px)_minmax(0,1fr)]">
        <div className="flex flex-col items-start small:max-w-[580px]">
          {/* EXHIBIT photo — dossier variant: 10px white border, tilt from
              the product-handle seed, dossier tape (design: .ph + .tag).
              `w-full` is REQUIRED: this column is a flex container with
              `items-start`, and Photo's root is a block with no intrinsic
              width (both children are absolutely positioned) — as a
              shrink-to-fit flex item it would collapse to 0px and the
              frame (image AND placeholder) would vanish. */}
          <Photo
            data-testid="pdp-exhibit"
            variant="dossier"
            seed={product.handle}
            tape="dossier"
            tapePosition="center"
            aspect="14/17"
            src={firstImage}
            alt={product.title}
            sizes="(max-width: 1024px) 92vw, 580px"
            className="w-full"
          />
          <span className="mt-4 inline-block border-[1.5px] border-dossier-ink bg-dossier-card px-2.5 py-0.5 font-plex text-xs font-bold tracking-[0.16em] uppercase text-dossier-ink">
            Exhibit A
          </span>
        </div>

        <PdpBuybox product={product} countryCode={countryCode} />
      </div>

      {/* 3 — RELATED CASE FILES (design .rel) */}
      <RelatedCaseFiles product={product} countryCode={countryCode} />

      {/* 4 — the starter's accordion (Product Information / Shipping &
          Returns) — kept for the pending wording call (THETASK.md). */}
      <div className="mt-16" data-testid="product-tabs-container">
        <ProductTabs product={product} />
      </div>
    </div>
  )
}

export default ProductTemplate
