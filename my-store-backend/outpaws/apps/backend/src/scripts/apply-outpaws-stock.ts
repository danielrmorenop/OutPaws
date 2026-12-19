/**
 * P7 Step 4 — real stock, so AT LARGE / CONFISCATED stop being decoration.
 *
 *   npx medusa exec ./src/scripts/apply-outpaws-stock.ts                      # DRY RUN, writes nothing
 *   OUTPAWS_APPLY=1 npx medusa exec ./src/scripts/apply-outpaws-stock.ts           # writes
 *
 * Why: every variant was imported with `manage_inventory: false` and
 * `allow_backorder: true`, and the database has **zero inventory levels**. The
 * storefront's rule is "CONFISCATED only when every variant is out of stock",
 * evaluated as `manage_inventory ? inventory_quantity > 0 : in stock` — so with
 * inventory unmanaged, every product is permanently AT LARGE, the CONFISCATED
 * chip on /us/store can never match anything, and checkout will sell a plush
 * that does not exist.
 *
 * The owner's rule (2026-12-19): CONFISCATED means sold out — 0 left — and AT
 * LARGE means available for sale. That only becomes true when the data does it,
 * so this writes it:
 *
 *   manage_inventory: true, allow_backorder: false,
 *   one inventory item per variant, and a level at the sales channel's stock
 *   location with the trial quantity (20 each, Big Smoke 0 as the deliberate
 *   sold-out example).
 *
 * Guards:
 * - every product in the database must appear in TRIAL_STOCK, or the script
 *   throws. A product left out would be switched to managed inventory with no
 *   level, which reads as sold out — a silent "we are out of steak" is the worst
 *   way to discover a missing table row.
 * - exactly one stock location, resolved from the sales channels. Two locations
 *   means the quantity has to be split between them, which is a decision, not
 *   something this script guesses.
 * - a product with more than one variant throws: "20 of this product" is
 *   ambiguous across variants and belongs in admin, not in a guess here.
 * - re-runnable: existing items and levels are updated to the table's quantity
 *   rather than duplicated, and the variant flags are idempotent.
 */
import {
  batchInventoryItemLevelsWorkflow,
  createInventoryItemsWorkflow,
  updateProductVariantsWorkflow,
} from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys, MedusaError, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'
import { TRIAL_STOCK } from './outpaws-case-order'

const APPLY_FLAG = 'apply'

/** Env var or bare positional, because yargs rejects a `--apply` flag (see the
 * same note in apply-outpaws-case-numbers.ts). */
const isApply = () =>
  process.env.OUTPAWS_APPLY === '1' || process.argv.slice(2).includes(APPLY_FLAG)

type LevelRow = {
  id: string
  location_id: string
  stocked_quantity: number
  reserved_quantity: number
}

type ItemRow = {
  id: string
  sku: string | null
  location_levels?: LevelRow[]
}

type VariantRow = {
  id: string
  sku: string | null
  manage_inventory?: boolean
  allow_backorder?: boolean
  inventory_items?: ItemRow[]
}

type ProductRow = {
  handle: string
  title: string
  variants: VariantRow[]
}

export default async function applyOutpawsStock({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const inventory = container.resolve(Modules.INVENTORY)
  const apply = isApply()

  // ---- where the stock lives -------------------------------------------------
  // `stock_locations` is the link name that actually resolves: asked as
  // `locations`, the query layer returns the channel with no locations at all,
  // which reads as "no stock location exists" (measured against the dev DB:
  // `sales_channel + locations` -> [{id, name}] with the field silently absent,
  // while `sales_channel + stock_locations` returns sloc_01M9Y7KP…).
  const { data: channels } = await query.graph({
    entity: 'sales_channel',
    fields: ['id', 'name', 'stock_locations.id', 'stock_locations.name'],
  })

  const locations = new Map<string, string>()

  for (const channel of (channels ?? []) as unknown as {
    stock_locations?: { id: string; name: string }[]
  }[]) {
    for (const location of channel.stock_locations ?? []) {
      locations.set(location.id, location.name)
    }
  }

  if (locations.size !== 1) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `expected exactly one stock location attached to a sales channel, found ${
        locations.size
      } (${[...locations].map(([id, name]) => `${name} ${id}`).join('; ')}). With two locations the trial quantity has to be split between them — decide that in admin, this script will not guess it.`
    )
  }

  const [locationId, locationName] = [...locations][0]

  // ---- what we have, and what the table says we should have ------------------
  const { data: products } = await query.graph({
    entity: 'product',
    fields: [
      'handle',
      'title',
      'variants.id',
      'variants.sku',
      'variants.manage_inventory',
      'variants.allow_backorder',
      'variants.inventory_items.id',
      'variants.inventory_items.sku',
      'variants.inventory_items.location_levels.id',
      'variants.inventory_items.location_levels.location_id',
      'variants.inventory_items.location_levels.stocked_quantity',
      'variants.inventory_items.location_levels.reserved_quantity',
    ],
  })

  const rows = (products ?? []) as unknown as ProductRow[]

  if (!rows.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      'no products found — this script expects the OutPaws catalog to exist'
    )
  }

  const unlisted = rows
    .filter((p) => TRIAL_STOCK[p.handle] === undefined)
    .map((p) => `${p.handle} (${p.title})`)

  if (unlisted.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `products missing from TRIAL_STOCK in src/scripts/outpaws-case-order.ts: ${unlisted.join(
        ', '
      )}. A product switched to managed inventory with no level reads as SOLD OUT, so a missing row is a silent "we are out of it".`
    )
  }

  const plan: {
    handle: string
    variantId: string
    sku: string | null
    quantity: number
    itemId?: string
    levelId?: string
  }[] = []

  for (const product of rows) {
    const quantity = TRIAL_STOCK[product.handle]

    if (!product.variants?.length) {
      logger.warn(
        `${product.handle}: no variants, so there is nothing to stock. Unmanaged products always read AT LARGE; that is what this script exists to stop.`
      )
      continue
    }

    if (product.variants.length > 1) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `${product.handle} has ${product.variants.length} variants — "${quantity} of this product" is ambiguous across them. Set the per-variant quantities in admin, then re-run.`
      )
    }

    const variant = product.variants[0]

    plan.push({
      handle: product.handle,
      variantId: variant.id,
      sku: variant.sku,
      quantity,
      itemId: undefined as string | undefined,
      levelId: undefined as string | undefined, // filled in from inventory_level below
    })
  }

  // ---- the table, always printed --------------------------------------------
  const width = Math.max(6, ...plan.map((p) => p.handle.length))

  logger.info(`stock location: ${locationName} (${locationId})`)

  for (const p of plan) {
    logger.info(
      [
        `  ${p.handle.padEnd(width)}  sku ${String(p.sku).padEnd(14)}`,
        `qty ${String(p.quantity).padStart(3)}`,
        p.itemId ? `item ${p.itemId}` : 'item MISSING -> create',
        p.levelId ? `level ${p.levelId} -> set` : 'level MISSING -> create',
        p.quantity === 0 ? '=> will read CONFISCATED / sold out (on purpose)' : '',
      ].join('  ')
    )
  }

  if (!apply) {
    logger.info(
      `DRY RUN — nothing was written. Re-run with OUTPAWS_APPLY=1 (or the positional arg \"apply\") to set manage_inventory, allow_backorder and ${plan.length} level(s).`
    )
    return
  }

  // ---- inventory items for variants that never got one -----------------------
  // Products imported with manage_inventory: false have no inventory item at
  // all (the dev database had 0 rows in inventory_item), so there is nothing
  // for a level to hang off until the item exists and is linked to the variant.
  // ---- find or create the inventory item for each variant --------------------
  // Resolution is by SKU through the inventory module, NOT through
  // `variants.inventory_items`: through that link, `.id` is the JOIN ROW id
  // (`pvitem_…`), not the inventory item (`iitem_…`), and keying levels off it
  // silently finds nothing (measured — it made a re-run try to create the six
  // levels again and die inside create-inventory-levels).
  const skus = plan.map((p) => p.sku).filter(Boolean) as string[]
  const items = (await inventory.listInventoryItems({ sku: skus })) as unknown as {
    id: string
    sku: string | null
  }[]
  const itemBySku = new Map(items.map((i) => [i.sku ?? '', i.id]))

  for (const p of plan) {
    const existing = p.sku ? itemBySku.get(p.sku) : undefined

    if (existing) {
      p.itemId = existing
    }
  }

  const toCreate = plan.filter((p) => !p.itemId)

  if (toCreate.length) {
    const { result: created } = await createInventoryItemsWorkflow(container).run({
      input: {
        items: toCreate.map((p) => ({
          title: p.handle,
          sku: p.sku ?? undefined,
        })),
      },
    })

    if (created.length !== toCreate.length) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `asked for ${toCreate.length} inventory items, created ${created.length}`
      )
    }

    toCreate.forEach((p, i) => {
      p.itemId = (created[i] as { id: string }).id
    })

    logger.info(`created ${created.length} inventory item(s)`)
  }

  // ---- link item -> variant --------------------------------------------------
  // Module-namespaced keys, the way core-flows' own attachInventoryItemToVariants
  // step does it. The intuitive `link.create({ product_variant: [...],
  // inventory_item: [...] })` throws (measured on the first run of this script):
  // "Module to type product_variant and inventory_item by keys … was not found."
  // remoteLink.create upserts, so re-running this is a no-op rather than a
  // duplicate link.
  await link.create(
    plan.map((p) => ({
      [Modules.PRODUCT]: { variant_id: p.variantId },
      [Modules.INVENTORY]: { inventory_item_id: p.itemId! },
    }))
  )

  logger.info(`linked ${plan.length} inventory item(s) to their variants`)

  // ---- levels: create the ones the location is missing, set the rest ---------
  // Read the existing levels from the inventory_level entity, not through the
  // variant: `variants.inventory_items.location_levels` comes back empty even
  // when the rows exist (measured on the dev database — rows in inventory_level,
  // links in product_variant_inventory_item, nested query still empty), and a
  // second run that thinks the level is missing dies inside
  // create-inventory-levels with a not_found instead of being a no-op.
  const levelRows = (await inventory.listInventoryLevels({
    inventory_item_id: plan.map((p) => p.itemId!).filter(Boolean),
    location_id: locationId,
  })) as unknown as { id: string; inventory_item_id: string; location_id: string }[]

  const existingLevelId = new Map(
    levelRows.map((row) => [`${row.inventory_item_id}|${row.location_id}`, row.id])
  )

  const create: {
    inventory_item_id: string
    location_id: string
    stocked_quantity: number
    reserved_quantity: number
    incoming_quantity: number
  }[] = []
  const update: {
    id: string
    inventory_item_id: string
    location_id: string
    stocked_quantity: number
    reserved_quantity: number
  }[] = []

  for (const p of plan) {
    if (!p.itemId) {
      continue
    }

    const levelId = p.itemId ? existingLevelId.get(`${p.itemId}|${locationId}`) : undefined

    if (levelId) {
      update.push({
        id: levelId,
        inventory_item_id: p.itemId,
        location_id: locationId,
        stocked_quantity: p.quantity,
        reserved_quantity: 0,
      })
    } else {
      create.push({
        inventory_item_id: p.itemId,
        location_id: locationId,
        stocked_quantity: p.quantity,
        reserved_quantity: 0,
        incoming_quantity: 0,
      })
    }
  }

  if (create.length || update.length) {
    await batchInventoryItemLevelsWorkflow(container).run({
      input: {
        ...(create.length ? { create } : {}),
        ...(update.length ? { update } : {}),
      },
    })

    logger.info(`levels: created ${create.length}, updated ${update.length}`)
  }

  // ---- the flags that make the level mean anything ---------------------------
  await updateProductVariantsWorkflow(container).run({
    input: {
      product_variants: plan.map((p) => ({
        id: p.variantId,
        manage_inventory: true,
        allow_backorder: false,
      })),
    },
  })

  // ---- verify by re-reading --------------------------------------------------
  // Read the levels from the inventory_level entity directly. Asking for them
  // through the variant (variants.inventory_items.location_levels) comes back
  // empty even when the rows exist (measured: the rows were in the table, the
  // links were in product_variant_inventory_item, and the nested query still
  // said "no level at sloc_…"), which is the kind of false alarm that makes an
  // operator re-run a write script against production.
  const itemToHandle = new Map(plan.map((p) => [p.itemId!, p.handle]))
  const levelAfter = (await inventory.listInventoryLevels({
    inventory_item_id: plan.map((p) => p.itemId!).filter(Boolean),
    location_id: locationId,
  })) as unknown as {
    inventory_item_id: string
    location_id: string
    stocked_quantity: number
    reserved_quantity: number
  }[]

  const levelByKey = new Map(
    levelAfter.map((row) => [`${row.inventory_item_id}|${row.location_id}`, row])
  )

  const variantsAfter = await query.graph({
    entity: 'product_variant',
    filters: { id: plan.map((p) => p.variantId) },
    fields: ['id', 'manage_inventory', 'allow_backorder', 'sku'],
  })

  const flagByVariant = new Map(
    (variantsAfter.data ?? []).map((v) => [
      (v as unknown as { id: string }).id,
      v as unknown as { manage_inventory: boolean; allow_backorder: boolean },
    ])
  )

  const problems: string[] = []

  for (const p of plan) {
    const flags = flagByVariant.get(p.variantId)

    if (!flags || flags.manage_inventory !== true) {
      problems.push(`${p.handle}: manage_inventory is still off`)
    }

    if (!flags || flags.allow_backorder !== false) {
      problems.push(`${p.handle}: allow_backorder is still on`)
    }

    const level = p.itemId ? levelByKey.get(`${p.itemId}|${locationId}`) : undefined

    if (!level) {
      problems.push(`${p.handle}: no level at ${locationId}`)
      continue
    }

    const available = level.stocked_quantity - level.reserved_quantity

    if (available !== p.quantity) {
      problems.push(
        `${p.handle}: available ${available} at ${locationName}, wanted ${p.quantity}`
      )
    }
  }

  if (problems.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `wrote stock but the database disagrees: ${problems.join('; ')}`
    )
  }

  logger.info(
    `verified: stock is managed at ${locationName}. Availability is stocked - reserved, so Big Smoke is at 0 and must read CONFISCATED on /us/store. Next: GET /store/products with the storefront's own field list and check that variants.manage_inventory and variants.inventory_quantity actually come back.`
  )
}
