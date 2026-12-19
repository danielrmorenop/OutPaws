import { listProducts } from "@lib/data/products"
import { caseLabel } from "@lib/util/case-number"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"

/**
 * P4.2a — "RELATED CASE FILES" (replaces the starter's related-products
 * heading + cards).
 *
 * Server component. Candidates = other products in the same collection
 * (newest first); if that leaves fewer than two, fall back to the two
 * newest other products store-wide (per THETASK.md). Renders nothing when
 * there is nothing to show.
 *
 * Design source: PDP.dc.html `.rel` — "RELATED CASE FILES" heading with an
 * ink rule running to the edge, then two flat cards: square `flat` photo,
 * "CASE 000X" label, bold Plex-Mono name, price, "OPEN FILE →" (flat cards
 * never tilt, per the Photo component contract).
 */

type RelatedVariant = HttpTypes.StoreProductVariant & {
  manage_inventory?: boolean
  inventory_quantity?: number
}

// P7 Step 4 — the whole "CASE 001" label now comes from `@lib/util/case-number`
// like every other page's. This file used to derive the digits itself and fall
// back to `index + 1`, so a related card printed a case number that was the
// card's POSITION in the list, not the product's file number.

export default async function RelatedCaseFiles({
  product,
  countryCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
}) {
  let candidates: HttpTypes.StoreProduct[] = []

  if (product.collection_id) {
    const collectionRes = await listProducts({
      queryParams: {
        limit: 10,
        collection_id: [product.collection_id],
      },
      countryCode,
    }).catch(() => null)
    candidates = (collectionRes?.response.products ?? []).filter(
      (p) => p.id !== product.id
    )
  }

  if (candidates.length < 2) {
    const allRes = await listProducts({
      queryParams: { limit: 12 },
      countryCode,
    }).catch(() => null)
    const others = (allRes?.response.products ?? []).filter(
      (p) => p.id !== product.id
    )
    // newest first (JS-side so we don't depend on the API's default order)
    others.sort(
      (a, b) =>
        new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()
    )
    candidates = others
  }

  const related = candidates.slice(0, 2)
  if (related.length === 0) return null

  return (
    <section className="mt-[4rem]">
      {/* Design .h — heading + ink rule running to the right edge */}
      <div className="mb-4 flex items-center gap-4 font-plex text-sm font-bold tracking-[0.22em] uppercase text-dossier-ink small:mb-[1.625rem]">
        Related case files
        <span aria-hidden="true" className="flex-1 border-b-[1.5px] border-dossier-ink" />
      </div>

      <div className="grid grid-cols-1 gap-3 small:grid-cols-2 small:gap-6">
        {related.map((p) => {
          const variants = (p.variants ?? []) as RelatedVariant[]
          const { cheapestPrice } = getProductPrice({ product: p })
          const image =
            p.thumbnail ||
            p.images?.[0]?.url ||
            variants[0]?.images?.[0]?.url ||
            null
          return (
            // P7 Step 3 — the row keeps its shape on a phone (flat square
            // photo, CASE label, name, price, OPEN FILE →), it just stops
            // being 190px tall: 80px thumb, 16px padding, and the 11/12px
            // micro-type goes to the 13px mono floor. At 1024px+ every drawn
            // value is back.
            <LocalizedClientLink
              key={p.id}
              href={`/products/${p.handle}`}
              className="flex items-center gap-3 border-[1.5px] border-dossier-ink bg-dossier-card p-4 transition-colors hover:bg-dossier-band small:gap-[1.375rem] small:p-6"
            >
              <div className="w-20 flex-none small:w-[8.75rem]">
                <Photo
                  flat
                  variant="dossier"
                  aspect="1/1"
                  src={image}
                  alt={p.title}
                  sizes="(max-width: 1023px) 5rem, 8.75rem"
                />
              </div>
              <div className="min-w-0">
                <span className="block font-plex text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft small:text-[0.6875rem]">
                  {caseLabel(variants)}
                </span>
                <b className="mt-1 block font-plex text-base font-bold text-dossier-ink small:text-xl">
                  {p.title}
                </b>
                {cheapestPrice && (
                  <div className="my-1.5 font-plex text-[0.9375rem] text-dossier-ink small:text-sm">
                    {cheapestPrice.calculated_price}
                  </div>
                )}
                <span className="font-plex text-[0.8125rem] font-bold tracking-[0.14em] uppercase text-dossier-ink small:text-xs">
                  Open file →
                </span>
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>
    </section>
  )
}