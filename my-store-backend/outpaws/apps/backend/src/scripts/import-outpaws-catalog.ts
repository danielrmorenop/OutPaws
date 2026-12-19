/**
 * OutPaws real catalogue — the products that exist as edited photos.
 *
 *   npx medusa exec ./src/scripts/import-outpaws-catalog.ts
 *
 * Why this instead of the admin CSV import: the CSV import cannot reliably set
 * a full per-product image set, and Medusa writes the image URL permanently
 * into each product row the first time. This script sets thumbnail + images +
 * option + variant + prices in one deterministic pass, and it is idempotent —
 * existing handles are skipped, so re-running is safe.
 *
 * PREREQUISITE: the resized photos must already be public at MEDIA_BASE below,
 * with these exact keys (source: img-web/ in the repo root, produced by the
 * resize pass — originals stay in img/):
 *   static/brews-01.jpg … -04.jpg
 *   static/steak-01.jpg … -04.jpg
 *   static/paw-joint-01.jpg … -04.jpg
 *   static/chill-pill-01.jpg … -04.jpg
 *   static/big-smoke-01.jpg … -04.jpg
 *   static/smoke-break-01.jpg … -04.jpg
 *
 * Catalogue shape (owner decision, 2026-12-15): **no variants, no choices.**
 * One product per plush. The old "Top Shelf Squeaker" idea (one product, seven
 * bottle options) is retired: beer is its own product (Brews), and Dom
 * Pawrignon / Champagne / Tequila / etc. each become their own product with
 * their own photo set once the stock and photos exist.
 *
 * Medusa's createProductsWorkflow rejects products with no options, and the
 * Admin UI itself solves that by creating a synthetic exclusive option titled
 * "Default option" (value "Default option value") with a "Default variant".
 * This script does the same, so imported products look identical in admin to
 * ones hand-created there. The storefront hides that option for one-variant
 * products (see apps/storefront/.../pdp-buybox).
 *
 * NOT here yet: La Chancla, Dom Pawrignon and the rest of the drink line. Add
 * a block to CATALOG and re-run — existing handles are skipped, so only what
 * is new gets created.
 */
import {
  createCollectionsWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
} from '@medusajs/medusa/core-flows'
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'
import { CASE_NUMBERS, caseSku } from './outpaws-case-order'

/**
 * Must match FILE_S3_FILE_URL + FILE_S3_PREFIX on the box (compose passes both
 * to the backend container). Plain bucket address is the decision of record —
 * do not move to a branded CDN domain later without rewriting these rows.
 */
const MEDIA_BASE =
  process.env.OUTPAWS_MEDIA_BASE ||
  'https://outpaws-media.s3.us-east-2.amazonaws.com/static'

/**
 * Grams. One plush in a padded mailer is around 3 oz; a two-item order lands
 * near 8 oz. Shipping is a flat per-state rate, so this only feeds label
 * printing — it never changes what the customer is charged.
 */
const PACKED_WEIGHT_G = 85
const CURRENCY = 'usd'

const DEFAULT_OPTION_TITLE = 'Default option'
const DEFAULT_OPTION_VALUE = 'Default option value'
const DEFAULT_VARIANT_TITLE = 'Default variant'

const img = (slug: string, i: number) => `${MEDIA_BASE}/${slug}-${String(i).padStart(2, '0')}.jpg`
const imgs = (slug: string, n: number) => Array.from({ length: n }, (_, i) => img(slug, i + 1))

const SAFETY = 'For dogs only. Supervise play and retire it when it starts to come apart.'

type CatalogProduct = {
  handle: string
  title: string
  subtitle: string
  description: string
  images: string[]
  price: number
}

const CATALOG: CatalogProduct[] = [
  {
    handle: 'steak',
    title: 'Steak',
    subtitle: 'Dry-aged. Never cooked.',
    description: `A big marbled cut, bone in, still in the styrofoam tray. He will take it off the counter and you will let him. Squeaker inside, no freezer burn, no talk. ${SAFETY}`,
    images: imgs('steak', 4),
    price: 14.99,
  },
  {
    handle: 'chill-pill',
    title: 'Chill Pill',
    subtitle: '100 mg. Take one, leave the room.',
    description: `One oversized capsule, 100 mg of absolutely nothing, embroidered in case the vet asks. For the dog who has seen too much and needs to sit down. ${SAFETY}`,
    images: imgs('chill-pill', 4),
    price: 12.99,
  },
  {
    handle: 'brews',
    title: 'Brews',
    subtitle: 'Plush beer can. Squeaker inside.',
    description: `Two plush cans of the good stuff, minus the good stuff. Squeaker inside, cold-looking fur, no warm tailgate beer. He takes the can, you keep the real one. ${SAFETY}`,
    images: imgs('brews', 4),
    price: 14.1,
  },
  {
    handle: 'paw-joint',
    title: 'Paw Joint',
    subtitle: 'Rolled tight. Squeaker inside.',
    description: `Hand-rolled, tipped red, gone by morning. PAW stitched on the filter, because he has taste and you enabled it. ${SAFETY}`,
    images: imgs('paw-joint', 4),
    price: 17.2,
  },
  {
    handle: 'big-smoke',
    title: 'Big Smoke',
    subtitle: 'Plush cigar. Squeaker inside.',
    description: `All the swagger of a fat cigar, none of the smoke. A banded torpedo with a squeaker inside, for the dog who runs the room. ${SAFETY}`,
    images: imgs('big-smoke', 4),
    price: 24.1,
  },
  {
    handle: 'smoke-break',
    title: 'Smoke Break',
    subtitle: 'Plush cigarette. Take five.',
    description: `One plush cigarette, orange tip, no filter, no excuses. For the dog who needs to step outside and think about what they did. ${SAFETY}`,
    images: imgs('smoke-break', 4),
    price: 16.5,
  },
]

export default async function importOutpawsCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  // ---- context: sales channel, shipping profile, collection ---------------
  const { data: channels } = await query.graph({
    entity: 'sales_channel',
    fields: ['id'],
  })
  const salesChannel = channels[0]
  if (!salesChannel) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no sales channel found')
  }

  const { data: profiles } = await query.graph({
    entity: 'shipping_profile',
    fields: ['id'],
  })
  const shippingProfile = profiles[0]
  if (!shippingProfile) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no shipping profile found')
  }

  let collectionId: string | undefined
  const { data: existingCollections } = await query.graph({
    entity: 'product_collection',
    fields: ['id'],
    filters: { handle: 'toys' },
  })
  if (existingCollections?.[0]) {
    collectionId = existingCollections[0].id
  } else {
    await createCollectionsWorkflow(container).run({
      input: {
        collections: [{ title: 'Toys', handle: 'toys' }],
      },
    })
    const { data: created } = await query.graph({
      entity: 'product_collection',
      fields: ['id'],
      filters: { handle: 'toys' },
    })
    collectionId = created?.[0]?.id
    logger.info(`created collection toys (${collectionId})`)
  }

  // ---- idempotency: skip anything already imported ------------------------
  const { data: existing } = await query.graph({
    entity: 'product',
    fields: ['id', 'handle'],
    filters: { handle: CATALOG.map((p) => p.handle) },
  })
  const done = new Set((existing ?? []).map((p) => p.handle))
  const todo = CATALOG.filter((p) => !done.has(p.handle))

  if (!todo.length) {
    logger.info('all OutPaws catalogue products already exist — nothing to do')
    return
  }

  // ---- one exclusive default option per product (admin convention) -------
  const { result: createdOptions } = await createProductOptionsWorkflow(container).run({
    input: {
      product_options: todo.map(() => ({
        title: DEFAULT_OPTION_TITLE,
        values: [DEFAULT_OPTION_VALUE],
        is_exclusive: true,
      })),
    },
  })

  if (createdOptions.length !== todo.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `expected ${todo.length} product options, created ${createdOptions.length}`
    )
  }

  // ---- products -----------------------------------------------------------
  const products = todo.map((p, i) => {
    // P7 Step 4 — the SKU is the case number, not the handle. The old line was
    // `sku: p.handle.toUpperCase()`, which is where production's `STEAK` /
    // `BIG-SMOKE` SKUs came from, and with them `CASE NO. BIG` on the Archive
    // and `CASE NO. / ALIAS STEAK - STEAK` on the PDP: every case-number label
    // on the site is derived from the SKU. A product missing from CASE_NUMBERS
    // is an error here, not a quiet fallback to a word SKU.
    const caseNumber = CASE_NUMBERS[p.handle]

    if (caseNumber === undefined) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `no case number for "${p.handle}" — add it to CASE_NUMBERS in src/scripts/outpaws-case-order.ts before importing a product, or it gets a word SKU and the storefront prints a mangled case number for it`
      )
    }

    return {
      handle: p.handle,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      status: ProductStatus.PUBLISHED,
      thumbnail: p.images[0],
      images: p.images.map((url) => ({ url })),
      weight: PACKED_WEIGHT_G,
      shipping_profile_id: shippingProfile.id,
      collection_id: collectionId,
      sales_channels: [{ id: salesChannel.id }],
      options: [{ id: createdOptions[i].id }],
      variants: [
        {
          title: DEFAULT_VARIANT_TITLE,
          sku: caseSku(caseNumber, 0),
          options: { [DEFAULT_OPTION_TITLE]: DEFAULT_OPTION_VALUE },
          prices: [{ currency_code: CURRENCY, amount: p.price }],
          // Stock is tracked by hand for now; flip manage_inventory to true in
          // admin once real quantities exist, otherwise checkout is unlimited.
          manage_inventory: false,
          allow_backorder: true,
          weight: PACKED_WEIGHT_G,
          length: 20,
          width: 15,
          height: 6,
        },
      ],
    }
  })

  await createProductsWorkflow(container).run({
    input: { products: products as never },
  })
  logger.info(`created ${products.length} products, ${products.length} variants`)

  // ---- search index: awaited, so the storefront sees them immediately -----
  const search = container.resolve(Modules.SEARCH)
  const { data: createdProducts } = await query.graph({
    entity: 'product',
    fields: ['id'],
    filters: { handle: todo.map((p) => p.handle) },
  })
  await search.ingest({
    name: 'product.created',
    data: createdProducts.map((product) => ({ id: product.id })),
  } as never)

  logger.info(`imported: ${todo.map((p) => p.handle).join(', ')}`)
  logger.info('verify: the /us homepage, and GET /store/products')
}
