import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { caseFileNumber, caseNumber } from "@lib/util/case-number"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import Archive, {
  ArchiveCollection,
  ArchiveItem,
} from "@modules/store/components/archive"
import { readArchiveQuery } from "@modules/store/components/archive/query"

/**
 * P4.1 — THE ARCHIVE (shop all) template.
 *
 * SERVER component: the only server-side work is the initial fetch
 * (MASTERPLAN P4.1) — up to 100 products with variant-level inventory +
 * price, plus collections (to build the filter chips and the "CASE 001 /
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
  owner: Map<string, { id: string; title: string }>
): ArchiveItem => {
  const variants = (product.variants ?? []) as ArchiveVariant[]
  const { cheapestPrice } = getProductPrice({ product })

  // CASE NO. and CASE 00X — both halves come from `@lib/util/case-number`, the
  // single rule the PDP band, the phone action bar, the cart rows and the
  // related rows already read (P7 Step 4 closes the last private copy of the
  // regex, which is why production quoted `CASE NO. / ALIAS STEAK - STEAK` on
  // the PDP and `CASE 0005` on the card for the same product).
  //
  // The file number is derived from the SKU, never from this array's position:
  // the old `index + 1` fallback printed a case number that moved whenever the
  // backend returned the products in a different order.
  const caseNo = caseNumber(variants, product.handle) || "UNFILED"
  const caseIndex = caseFileNumber(caseNo)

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

type StoreTemplateProps = {
  countryCode: string
  /**
   * P7 Step 4 — the raw address-bar query of `/us/store`, passed through by the
   * route. It is read HERE (server side) against the SAME collection list the
   * chips are built from, so a link to a folder paints that folder in the
   * server HTML; an unknown `folder`/`sort` is ignored, never an error.
   */
  searchParams?: Record<string, string | string[] | undefined>
}

const StoreTemplate = async ({
  countryCode,
  searchParams,
}: StoreTemplateProps) => {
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

  const items = products.map((p) => toArchiveItem(p, owner))
  const chips: ArchiveCollection[] = collections
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((c) => ({ id: c.id, title: c.title }))

  // P7 Step 4 — the folder/order the URL asks for, validated against `chips`
  // (the exact list the chips render, so a folder the page CAN show is never
  // rejected as unknown) and handed to the client component as its initial
  // state. This is the difference between a shared `/us/store?folder=…` link
  // painting one folder and painting all six files then collapsing to one.
  const initialQuery = readArchiveQuery(searchParams, chips)

  return (
    // P4.1 polish / P4.2b — shared .page-frame: the SAME horizontal padding
    // as the dossier header, so the Archive's left/right edges align with
    // the header's at every viewport (24px below 1280, 120px at 1440,
    // scaling proportionally up to the 160px ceiling).
    <div className="page-frame w-full pb-24 pt-10">
      {/* Page header — kicker + stencil title + intro copy (design top band) */}
      <header className="flex flex-col gap-6 large:flex-row large:items-end large:justify-between">
        <div>
          <span className="mb-1 block font-plex font-medium tracking-[0.16em] uppercase text-dossier-ink-soft text-[0.8125rem] small:text-[0.6875rem]">
            Evidence locker / all files
          </span>
          <h1
            data-testid="store-page-title"
            className="font-stencil text-[3.5rem] leading-[1] tracking-[0.01em] large:text-[7.25rem]"
          >
            THE ARCHIVE
          </h1>
        </div>
        {/* P7 Step 4 — 14px on desktop, 16px on phone. Both sizes are written
            as arbitrary values on purpose: Tailwind's named `text-*` steps carry
            a line-height with them, and `small:text-sm` inside a media query beat
            the bare `leading-[1.65]` — measured, the desktop copy lost 3px of
            leading per line and every row under the intro moved up. Same trap for
            the phone size. */}
        <p className="font-plex leading-[1.65] text-dossier-ink text-[1rem] small:text-[0.875rem] large:mb-3 large:w-[20.625rem]">
          [{count}] files on record. Some are still at large. The rest have
          been confiscated by someone’s dog.
        </p>
      </header>

      <Archive
        items={items}
        collections={chips}
        initialFolder={initialQuery.folder}
        initialSort={initialQuery.sort}
      />
    </div>
  )
}

export default StoreTemplate
