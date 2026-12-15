/**
 * Undo apply-free-shipping: delete the free-shipping price list (its prices
 * cascade with it), leaving the four band rates as the only shipping prices.
 * Used on 2026-12-15 to take the probe back out of production after the
 * listing/selection mismatch — see the header of apply-free-shipping.ts.
 *
 *   npx medusa exec ./src/scripts/revert-free-shipping.ts
 *
 * The title must stay in sync with LIST_FREE in apply-free-shipping.ts.
 * Idempotent: with no such price list it logs and exits.
 */
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const FREE_FROM = 45
const LIST_FREE = `OutPaws — Free shipping at $${FREE_FROM}+`

export default async function revertFreeShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pricing = container.resolve(Modules.PRICING) as any

  const { data: lists } = await query.graph({
    entity: 'price_list',
    fields: ['id', 'title'],
    filters: { title: LIST_FREE },
  })
  if (!lists?.length) {
    logger.info('no free-shipping price list present — nothing to revert')
    return
  }
  for (const l of lists as { id: string; title: string }[]) {
    const { data: prices } = await query.graph({
      entity: 'price',
      fields: ['id', 'amount'],
      filters: { price_list_id: l.id },
    })
    logger.info(`deleting ${l.title} (${l.id}) with ${prices?.length ?? 0} prices`)
  }
  await pricing.deletePriceLists(lists.map((l: { id: string }) => l.id))
  logger.info('reverted; band rates are now the only shipping prices')
}
