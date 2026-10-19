import type { Metadata } from "next"
import { HttpTypes } from "@medusajs/types"
import { getCollectionByHandle } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { listProducts } from "@lib/data/products"
import HeroStage from "@modules/home/stages/hero-stage"
import ViceDrawerStage from "@modules/home/stages/vice-drawer-stage"

export const metadata: Metadata = {
  title: "OutPaws — Bad habits. Good dog.",
  description:
    "Vice-inspired toys for dogs who've seen things. Squeaks included. Apologies not.",
}

// P4.3a — The Vice Drawer is the first three products of the "vice-files"
// collection (in collection order); if the collection is missing/empty,
// fall back to the three newest products overall. /store/products has no
// collection filter, so the collection is resolved by handle
// (/store/collections?handle=…&fields=*products) and those product ids
// are re-fetched with region-scoped pricing.
const VICE_DRAWER_COLLECTION_HANDLE = "vice-files"
const VICE_DRAWER_COUNT = 3

async function getViceDrawerProducts(
  countryCode: string
): Promise<HttpTypes.StoreProduct[]> {
  let collection: HttpTypes.StoreCollection | null = null
  try {
    collection = await getCollectionByHandle(VICE_DRAWER_COLLECTION_HANDLE)
  } catch {
    collection = null
  }

  const wantedIds = (collection?.products ?? [])
    .map((p) => p.id)
    .filter((id): id is string => Boolean(id))
    .slice(0, VICE_DRAWER_COUNT)

  if (wantedIds.length) {
    const { response } = await listProducts({
      countryCode,
      queryParams: { id: wantedIds, limit: wantedIds.length },
    })
    const byId = new Map(response.products.map((p) => [p.id, p]))
    const ordered = wantedIds
      .map((id) => byId.get(id))
      .filter((p): p is HttpTypes.StoreProduct => Boolean(p))
    if (ordered.length) return ordered
  }

  const { response } = await listProducts({
    countryCode,
    queryParams: { limit: VICE_DRAWER_COUNT, order: "-created_at" },
  })
  return response.products
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params

  const region = await getRegion(countryCode)
  if (!region) {
    return null
  }

  const products = await getViceDrawerProducts(countryCode)

  return (
    /* P4.3a — two "stages" (hero + Vice Drawer) on the 1440 design canvas
       (see src/modules/home/stages). overflow-x-clip: rotated stage
       corners can overshoot the stage edge — clip them instead of letting
       the page scroll horizontally. */
    <main className="w-full overflow-x-clip">
      <HeroStage />
      <ViceDrawerStage products={products} />
    </main>
  )
}
