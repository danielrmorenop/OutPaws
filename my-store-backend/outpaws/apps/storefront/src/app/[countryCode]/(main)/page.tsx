import type { Metadata } from "next"
import { HttpTypes } from "@medusajs/types"
import { getCollectionByHandle, listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { listProducts } from "@lib/data/products"
import CaughtOnFilmStage from "@modules/home/stages/caught-on-film-stage"
import HeroStage from "@modules/home/stages/hero-stage"
import ManifestoStage from "@modules/home/stages/manifesto-stage"
import StashStage from "@modules/home/stages/stash-stage"
import ViceDrawerStage from "@modules/home/stages/vice-drawer-stage"
// P7 Step 2 — the phone twins of the five stages (below `small:`).
import CaughtOnFilmStagePhone from "@modules/home/stages/phone/caught-on-film"
import HeroStagePhone from "@modules/home/stages/phone/hero"
import ManifestoStagePhone from "@modules/home/stages/phone/manifesto"
import StashStagePhone from "@modules/home/stages/phone/stash"
import ViceDrawerStagePhone from "@modules/home/stages/phone/vice-drawer"

export const metadata: Metadata = {
  /* P4.3b — homepage metadata (task spec). Site-wide noindex is set in the
     root layout (`app/layout.tsx` robots) + `app/robots.ts`. */
  title: "OutPaws - Vice-inspired toys for dogs who've seen things",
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

/* P4.3b — The Stash collage: up to the five newest products (slot 1 = the
   large 400×500 slot; slots beyond the product count are omitted in the
   stage). The link row shows "All" + every real collection title — all
   links → /store, since the Archive's filter chips are client state and
   can't be pre-selected via a URL (flagged in TASKLOG). */
const STASH_COUNT = 5

async function getStashData(
  countryCode: string
): Promise<{
  products: HttpTypes.StoreProduct[]
  collections: string[]
}> {
  const { response } = await listProducts({
    countryCode,
    queryParams: { limit: STASH_COUNT, order: "-created_at" },
  })

  let collections: string[] = []
  try {
    const { collections: all } = await listCollections()
    collections = all.map((c) => c.title).filter(Boolean)
  } catch {
    collections = []
  }

  return { products: response.products, collections }
}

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
  const stash = await getStashData(countryCode)

  return (
    /* P4.3a — the five "stages" (hero, Vice Drawer, Manifesto, Stash,
       Caught on film) on the 1440 design canvas (see
       src/modules/home/stages). overflow-x-clip: rotated stage corners can
       overshoot the stage edge — clip them instead of letting the page
       scroll horizontally. The last stage ends at the design's y 3680,
       exactly where the global footer's ink rule starts — no gap.

       P7 Step 2 (owner-signed review sheet, tools/mobile-spec-home.html) —
       TWO trees per section, both rendered, one visible:
         * the phone flow layout (`stages/phone/`), which is the DEFAULT and
           is hidden at 1024px and up by one media query in globals.css;
         * the 1440 cqw canvas, `hidden small:block` on each stage.
       The same products/collections feed both, and both take their copy from
       `stages/home-copy.ts`. Because the invisible tree is `display:none`,
       its `next/image` children never intersect and never download — a phone
       loads only phone-sized photos. The canvas tree is untouched. */
    <main className="w-full overflow-x-clip">
      <HeroStagePhone />
      <ViceDrawerStagePhone products={products} />
      <ManifestoStagePhone />
      <StashStagePhone
        products={stash.products}
        collections={stash.collections}
      />
      <CaughtOnFilmStagePhone />
      <HeroStage />
      <ViceDrawerStage products={products} />
      <ManifestoStage />
      <StashStage products={stash.products} collections={stash.collections} />
      <CaughtOnFilmStage />
    </main>
  )
}
