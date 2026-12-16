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
 * P7 Step 3 (phone, owner-signed on `tools/mobile-spec-pdp.html`) — same six
 * sections, in the same order, but the fold changes: the band becomes a
 * scrolling strip (276px of stacked cells → 73px), the name comes first and
 * the buybox supplies the exhibit photo under it, EXHIBITS B–D become a swipe
 * track (1153px of stacked frames → one row), and a fixed add-to-cart bar
 * lives at the bottom of the screen (so the container pads its own bottom to
 * clear it). The whole page measured 4295px at 390px before the pass.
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
      className="page-frame w-full pt-[2.5rem] pb-[calc(5.75rem+env(safe-area-inset-bottom))] small:pb-24"
    >
      {/* 1 — OFFICIAL RECORD band (design .band, 48px below the header).
          Phone: one scrolling strip, full-bleed. 1024px+: the 4-cell grid. */}
      <ProductInfoBand product={product} />

      {/* 2 — photo + buybox. P4.2b: the design's 580px / 564px columns at
          1440 are now PROPORTIONAL fr units (580fr / 564fr, 56px = 3.5rem
          gap), so both columns scale with the rem base and the frame;
          two columns at 1024px and up, stacked below.

          P7 Step 3 — below `small:` the photo COLUMN is hidden and the buybox
          renders its own EXHIBIT A frame, because the phone order the owner
          signed is NAME → PHOTO → PRICE → details: the name lives in the second
          grid item and the photo in the first, so stacking them cannot produce
          that order. One hidden column instead of one duplicated photo tree
          per breakpoint, and `display:none` means the phone fetches a single
          hero rendition. */}
      <div className="mt-[3rem] grid grid-cols-1 gap-[2.25rem] small:grid-cols-[minmax(0,580fr)_minmax(0,564fr)] small:gap-[3.5rem]">
        <div className="hidden small:flex small:flex-col small:items-start">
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

        <PdpBuybox
          product={product}
          countryCode={countryCode}
          image={firstImage}
        />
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
