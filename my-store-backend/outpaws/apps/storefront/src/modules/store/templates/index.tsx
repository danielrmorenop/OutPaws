import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import Archive, {
  ArchiveCollection,
  ArchiveItem,
} from "@modules/store/components/archive"

/**
 * P4.1 — THE ARCHIVE (shop all) template.
 *
 * SERVER component: the only server-side work is the initial fetch
 * (MASTERPLAN P4.1) — up to 100 products with variant-level inventory +
 * price, plus collections (to build the filter chips and the "CASE 000X /
 * [COLLECTION]" footer line). Products are mapped to plain serializable
 * `ArchiveItem`s, and ALL interactivity (filter chips, sort,
 * "PULL MORE FILES" pagination) lives client-side in
 * `@modules/store/components/archive` — no round-trips per interaction.
 *
 * Replaces the old instantsearch-based StoreTemplate (search is now
 * handled by the site-wide /zine search page).
 *
 * Design source: `my-store-frontend/The Archive (shop all)-html/Archive.dc.html`.
 */

const ARCHIVE_LIMIT = 100

type ArchiveVariant = HttpTypes.StoreProductVariant & {
  manage_inventory?: boolean
  inventory_quantity?: number
}

const toArchiveItem = (
  product: HttpTypes.StoreProduct,
  index: number,
  owner: Map<string, { id: string; title: string }>
): ArchiveItem => {
  const variants = (product.variants ?? []) as ArchiveVariant[]
  const { cheapestPrice } = getProductPrice({ product })

  // CASE NO. — first variant SKU with its size/size-suffix stripped
  // (seed SKUs are like "OP-0001-001"); product handle as fallback.
  // (P7 Step 3 put this rule in `@lib/util/case-number` for the PDP; this copy
  // swaps over when the Archive gets its own phone pass in P7 Step 4, so this
  // page's pixels are not touched by a mobile-step refactor.)
  const skuBase = variants[0]?.sku
    ? variants[0].sku.replace(/[-_/ ][A-Za-z0-9]+$/, "")
    : product.handle
  const caseNo = skuBase || "UNFILED"

  // CASE 000X — trailing digits of the SKU, zero-padded; index as fallback.
  const trailing = caseNo.match(/(\d+)$/)?.[1]
  const caseIndex = trailing
    ? trailing.padStart(4, "0")
    : String(index + 1).padStart(4, "0")

  // CONFISCATED only when EVERY variant is out of stock (a product with one
  // OOS size and one in-stock size is still AT LARGE).
  const soldOut =
    variants.length === 0 ||
    !variants.some(
      (v) => v.manage_inventory !== true || (v.inventory_quantity ?? 0) > 0
    )

  const ownerCol = owner.get(product.id)

  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    caseNo,
    caseIndex,
    price: cheapestPrice?.calculated_price ?? null,
    priceNumber: cheapestPrice?.calculated_price_number ?? null,
    soldOut,
    collectionId: ownerCol?.id ?? null,
    collectionName: ownerCol?.title ?? null,
    image:
      product.thumbnail ||
      product.images?.[0]?.url ||
      variants[0]?.images?.[0]?.url ||
      null,
    createdAt: product.created_at ?? "",
  }
}

const StoreTemplate = async ({ countryCode }: { countryCode: string }) => {
  const [productsRes, collectionsRes] = await Promise.all([
    listProducts({
      pageParam: 1,
      queryParams: { limit: ARCHIVE_LIMIT },
      countryCode,
    }),
    listCollections({ fields: "*products" }),
  ])

  const { products, count } = productsRes.response
  const collections = collectionsRes.collections

  // First owning collection per product (chips order, alphabetical).
  const owner = new Map<string, { id: string; title: string }>()
  for (const collection of collections) {
    for (const p of collection.products ?? []) {
      if (!owner.has(p.id)) {
        owner.set(p.id, { id: collection.id, title: collection.title })
      }
    }
  }

  const items = products.map((p, i) => toArchiveItem(p, i, owner))
  const chips: ArchiveCollection[] = collections
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((c) => ({ id: c.id, title: c.title }))

  return (
    // P4.1 polish / P4.2b — shared .page-frame: the SAME horizontal padding
    // as the dossier header, so the Archive's left/right edges align with
    // the header's at every viewport (24px below 1280, 120px at 1440,
    // scaling proportionally up to the 160px ceiling).
    <div className="page-frame w-full pb-24 pt-10">
      {/* Page header — kicker + stencil title + intro copy (design top band) */}
      <header className="flex flex-col gap-6 large:flex-row large:items-end large:justify-between">
        <div>
          <span className="mb-1 block font-plex text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft">
            Evidence locker / all files
          </span>
          <h1
            data-testid="store-page-title"
            className="font-stencil text-[3.5rem] leading-[1] tracking-[0.01em] large:text-[7.25rem]"
          >
            THE ARCHIVE
          </h1>
        </div>
        <p className="font-plex text-sm leading-[1.65] text-dossier-ink large:mb-3 large:w-[20.625rem]">
          [{count}] files on record. Some are still at large. The rest have
          been confiscated by someone’s dog.
        </p>
      </header>

      <Archive items={items} collections={chips} />
    </div>
  )
}

export default StoreTemplate
