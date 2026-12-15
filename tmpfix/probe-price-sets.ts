import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

export default async function probe({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const shapes: [string, any][] = [
    ['link entity', { entity: 'shipping_option_price_set', fields: ['id', 'shipping_option_id', 'price_set_id'] }],
    [
      'option -> price_set',
      {
        entity: 'shipping_option',
        fields: ['id', 'name', 'price_set.id', 'price_set.prices.id', 'price_set.prices.amount'],
      },
    ],
    ['price_set', { entity: 'price_set', fields: ['id', 'prices.id', 'prices.amount', 'prices.rules_count'] }],
  ]

  for (const [label, q] of shapes) {
    try {
      const { data } = await query.graph(q)
      logger.info(`OK ${label}: ${JSON.stringify(data).slice(0, 700)}`)
    } catch (e: any) {
      logger.info(`FAIL ${label}: ${e?.message?.slice(0, 200)}`)
    }
  }
}
