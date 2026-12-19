/**
 * P7 Step 4 — give production's variants their real case-number SKUs.
 *
 *   npx medusa exec ./src/scripts/apply-outpaws-case-numbers.ts                      # DRY RUN, writes nothing
 *   OUTPAWS_APPLY=1 npx medusa exec ./src/scripts/apply-outpaws-case-numbers.ts    # writes
 *
 * Why: `import-outpaws-catalog.ts` set `sku: handle.toUpperCase()`, so the live
 * variants are `STEAK`, `BIG-SMOKE`, `PAW-JOINT`, `CHILL-PILL`, `SMOKE-BREAK`.
 * Every case-number label on the site is derived from the SKU, so those rows
 * produced two different wrong answers on two pages of the same product:
 *
 *   /us/store     CASE NO. BIG      ← the strip rule ate the last word of BIG-SMOKE
 *   /us/store     CASE 0004 / Toys  ← positional index, i.e. the fetch order
 *   /us/products/steak   CASE NO. / ALIAS  STEAK - STEAK
 *
 * Both were logged against P7 Step 3 as "pre-existing, proven pre-existing,
 * still owed". This pays the data half; the storefront half is the single
 * case-number rule in `apps/storefront/src/lib/util/case-number.ts`.
 *
 * This script only writes SKUs. Stock is the sibling script
 * (`apply-outpaws-stock.ts`); they are separate because the SKU is a label and
 * stock decides whether a customer can buy anything.
 *
 * Guards, all of them loud rather than silent:
 * - a product in the database that is NOT in CASE_NUMBERS throws. A product
 *   left out of the table does not fail visibly, it keeps a word SKU and the
 *   Archive prints a mangled case number for it. Same class of bug as the
 *   shipping script's "a state left out silently offers no shipping option".
 * - a target SKU already held by a different variant throws, so a re-run can
 *   not shift two products onto one case number.
 * - a handle in the table that is gone from the database warns and moves on:
 *   its number stays retired rather than being reused by accident.
 *
 * Re-runnable: variants that already carry their target SKU are skipped, so
 * applying it twice is a no-op. Nothing is written unless OUTPAWS_APPLY=1.
 */
import { updateProductVariantsWorkflow } from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'
import { CASE_NUMBERS, caseSku } from './outpaws-case-order'

const APPLY_FLAG = 'apply'

/**
 * The switch is an env var or a bare positional word, NOT a `--apply` flag:
 * `medusa exec [file] [args..]` runs its args through yargs with strict flags,
 * so `--apply` dies with "Unknown argument: apply" before the script starts
 * (measured). `OUTPAWS_APPLY=1` is the same pattern `delete-product.ts` already
 * uses for its handle.
 */
const isApply = () =>
  process.env.OUTPAWS_APPLY === '1' || process.argv.slice(2).includes(APPLY_FLAG)

type VariantRow = {
  id: string
  sku: string | null
}

type ProductRow = {
  id: string
  handle: string
  title: string
  variants: VariantRow[]
}

export default async function applyOutpawsCaseNumbers({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const apply = isApply()

  const { data: products } = await query.graph({
    entity: 'product',
    fields: ['id', 'handle', 'title', 'variants.id', 'variants.sku'],
  })

  const rows = (products ?? []) as unknown as ProductRow[]

  if (!rows.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      'no products found — this script expects the OutPaws catalog to exist'
    )
  }

  const handles = new Set(rows.map((p) => p.handle))
  const unlisted = rows
    .filter((p) => CASE_NUMBERS[p.handle] === undefined)
    .map((p) => `${p.handle} (${p.title})`)

  if (unlisted.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `products missing from CASE_NUMBERS in src/scripts/outpaws-case-order.ts: ${unlisted.join(
        ', '
      )}. Add a case number for each — a product left out keeps its word SKU and the storefront prints a mangled case number for it.`
    )
  }

  const retired = Object.keys(CASE_NUMBERS).filter((h) => !handles.has(h))

  for (const handle of retired) {
    logger.warn(
      `CASE_NUMBERS lists "${handle}" but the database has no such product — its case number stays retired (it was deleted, or the catalog import never ran).`
    )
  }

  // ---- build the target table ------------------------------------------------
  const targets: { id: string; from: string; to: string; handle: string }[] = []
  const ownerOfTarget = new Map<string, string>()

  for (const product of rows) {
    const caseNumber = CASE_NUMBERS[product.handle]

    if (!product.variants?.length) {
      logger.warn(
        `${product.handle}: no variants — nothing to number. A product with no variant has no SKU to print.`
      )
      continue
    }

    if (product.variants.length > 1) {
      logger.info(
        `${product.handle}: ${product.variants.length} variants — numbering them ${caseSku(
          caseNumber,
          0
        )} … ${caseSku(caseNumber, product.variants.length - 1)}`
      )
    }

    product.variants.forEach((variant, index) => {
      const to = caseSku(caseNumber, index)
      const holder = ownerOfTarget.get(to)

      if (holder && holder !== variant.id) {
        throw new MedusaError(
          MedusaError.Types.UNEXPECTED_STATE,
          `SKU ${to} is wanted by ${product.handle} but already held by variant ${holder} — two products cannot share one case number.`
        )
      }

      ownerOfTarget.set(to, variant.id)

      if (variant.sku === to) {
        return
      }

      targets.push({
        id: variant.id,
        from: variant.sku || '(none)',
        to,
        handle: product.handle,
      })
    })
  }

  // ---- the table, always printed --------------------------------------------
  const width = Math.max(6, ...targets.map((t) => t.handle.length))

  logger.info(
    `case numbers: ${targets.length} variant(s) to change, ${
      rows.reduce((n, p) => n + (p.variants?.length ?? 0), 0) - targets.length
    } already correct`
  )

  for (const t of targets) {
    logger.info(`  ${t.handle.padEnd(width)}  ${t.from.padEnd(14)} -> ${t.to}`)
  }

  if (!targets.length) {
    logger.info('nothing to do — every variant already carries its case-number SKU')
    return
  }

  if (!apply) {
    logger.info(
      `DRY RUN — nothing was written. Re-run with OUTPAWS_APPLY=1 (or the positional arg \"apply\") to write these ${targets.length} SKUs.`
    )
    return
  }

  // ---- write -----------------------------------------------------------------
  await updateProductVariantsWorkflow(container).run({
    input: {
      product_variants: targets.map((t) => ({ id: t.id, sku: t.to })),
    },
  })

  // ---- verify by re-reading, not by trusting the workflow's return ------------
  const { data: after } = await query.graph({
    entity: 'product_variant',
    filters: { id: targets.map((t) => t.id) },
    fields: ['id', 'sku'],
  })

  const readBack = new Map(
    (after ?? []).map((v) => [v.id, (v as unknown as VariantRow).sku])
  )
  const wrong = targets.filter((t) => readBack.get(t.id) !== t.to)

  if (wrong.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `wrote the SKUs but the database disagrees for: ${wrong
        .map((t) => `${t.handle} (${t.id})`)
        .join(', ')}`
    )
  }

  logger.info(
    `verified: ${targets.length} variant(s) now read their case-number SKU. Next: apply-outpaws-stock.ts, then GET /store/products and look at /us/store.`
  )
}
