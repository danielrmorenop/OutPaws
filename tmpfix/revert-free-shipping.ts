import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const LIST_FREE = 'OutPaws — Free shipping at $45+'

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
