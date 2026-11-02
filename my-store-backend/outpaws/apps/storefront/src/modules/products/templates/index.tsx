import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import Photo from "@modules/common/components/photo"
import PdpBuybox from "@modules/products/components/pdp-buybox"
import RelatedCaseFiles from "@modules/products/components/related-case-files"
import Exhibits from "@modules/products/components/pdp-report/exhibits"
import TechnicalReport from "@modules/products/components/pdp-report/technical-report"
import WitnessStatements from "@modules/products/components/pdp-report/witness-statements"

import ProductInfoBand from "./product-info-band"

/**
 * P4.2a — the PDP "top half" in the dossier theme.
 *
 * Layout (design `Product page — clean dossier-html/PDP.dc.html`):
 *   1. OFFICIAL RECORD info band (4 cells) — `product-info-band`
 *   2. two-column grid: tilted Photo (dossier variant, "EXHIBIT A") +
 *      the buybox (title / price / redacted description / option chips /
 *      EXECUTE keycap) — `pdp-buybox`
 *   3. EXHIBITS B–D (product images 2–4, placeholder frames behind the
 *      NEXT_PUBLIC_SHOW_PLACEHOLDERS guard) — `pdp-report/exhibits`
 *   4. TECHNICAL REPORT (FORM OP-TR-01 spec card + THREAT LEVEL box) —
 *      `pdp-report/technical-report`
 *   5. WITNESS STATEMENTS (placeholder copy only today — no endpoint;
 *      hidden when the guard is off) — `pdp-report/witness-statements`
 *   6. RELATED CASE FILES — `related-case-files`
 *
 * The starter's "Product Information" + "Shipping & Returns" accordion is
 * REMOVED (P4.2b) — the technical report + the buybox custody line carry
 * that content.
 *
 * Product data is fetched in the page route (`listProducts` — P4.1's
 * fields string untouched, per the TASKLOG warning). Horizontal padding is
 * the shared `.page-frame` (P4.2b) — the 24/120px rule, proportional,
 * 160px ceiling.
 */

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate = ({
  product,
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
      className="page-frame w-full pt-[2.5rem] pb-24"
    >
      {/* 1 — OFFICIAL RECORD band (design .band, 48px below the header) */}
      <ProductInfoBand product={product} />

      {/* 2 — photo + buybox. P4.2b: the design's 580px / 564px columns at
          1440 are now PROPORTIONAL fr units (580fr / 564fr, 56px = 3.5rem
          gap), so both columns scale with the rem base and the frame;
          two columns at 1024px and up, stacked below */}
      <div className="mt-[3rem] grid grid-cols-1 gap-[3.5rem] small:grid-cols-[minmax(0,580fr)_minmax(0,564fr)]">
        <div className="flex flex-col items-start">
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
            sizes="(max-width: 1024px) 92vw, 42vw"
            className="w-full"
          />
          <span className="mt-4 inline-block border-[1.5px] border-dossier-ink bg-dossier-card px-2.5 py-0.5 font-plex text-xs font-bold tracking-[0.16em] uppercase text-dossier-ink">
            Exhibit A
          </span>
        </div>

        <PdpBuybox product={product} countryCode={countryCode} />
      </div>

      {/* 3 — EXHIBITS B–D (design: 1.5fr / 1fr / 1fr, 36px gap) */}
      <Exhibits product={product} images={images} />

      {/* 4 — TECHNICAL REPORT (design: 1fr / 360px, 40px gap) */}
      <TechnicalReport product={product} />

      {/* 5 — WITNESS STATEMENTS (hidden when placeholders are off and no
          real data exists yet) */}
      <WitnessStatements />

      {/* 6 — RELATED CASE FILES (design .rel) */}
      <RelatedCaseFiles product={product} countryCode={countryCode} />
    </div>
  )
}

export default ProductTemplate
