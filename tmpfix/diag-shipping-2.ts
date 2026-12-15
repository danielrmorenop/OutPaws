import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

// temp diagnostic — logs keep to single quotes so the log line stays greppable
const q = (v: unknown) => JSON.stringify(v).replace(/"/g, "'")

export default async function diag({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const ff = container.resolve(Modules.FULFILLMENT) as any

  for (const prov of ['fl', 'ca', 'ak']) {
    try {
      const opts = await ff.listShippingOptionsForContext({
        fulfillment_set_id: 'fuset_01M6G05YPG5Q31ZQ49X2G645XH',
        address: { country_code: 'us', province_code: prov },
      })
      logger.info(`module match ${prov}: ${opts.length} -> ${opts.map((o: any) => o.name).join(', ')}`)
    } catch (e) {
      logger.info(`module match ${prov} threw: ${(e as Error).message}`)
    }
  }

  const all = await ff.listShippingOptions(
    {},
    { relations: ['rules', 'service_zone', 'calculated_price'] }
  )
  for (const o of all) {
    logger.info(
      `opt ${o.name} zone=${o.service_zone?.name} enabled=${o.enabled} ` +
        `data=${q(o.data)} rules=${q(o.rules)} calc=${q(o.calculated_price)}`
    )
  }
}
