import { cancelOrderWorkflow } from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const ORDER_ID = process.env.OUTPAWS_CANCEL_ORDER_ID ?? 'order_01M9XZEM7G3JQQQWWE3FTJFW9C'

export default async function cancelTestOrder({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  logger.info(`cancelling smoke-test order ${ORDER_ID}`)
  const { result } = await cancelOrderWorkflow(container).run({ input: { order_id: ORDER_ID } })
  logger.info(`cancelled. fulfillment_status=${result?.fulfillment_status} payment_status=${result?.payment_status}`)
}
