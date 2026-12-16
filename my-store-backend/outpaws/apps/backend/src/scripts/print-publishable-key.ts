/**
 * DEV ONLY — prints a plaintext publishable API key for a local backend.
 *
 * Why this exists: `src/migration-scripts/initial-data-seed.ts` creates a
 * publishable key but never prints the plaintext (Medusa returns it only at
 * creation time, and the seed discards it), so a freshly migrated local
 * database contains a key that cannot actually be used. This creates one,
 * links it to every sales channel and logs it, ready to paste into
 * `apps/storefront/.env.local` as `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`.
 *
 * Publishable keys are not secrets — they are inlined into the shipped
 * storefront JS bundle — but they are deployment-scoped: never copy a local
 * key into production, and never run this against the production database to
 * look at a value you already have in `deploy/.env`.
 *
 *   cd apps/backend
 *   npx medusa exec ./src/scripts/print-publishable-key.ts
 */
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from '@medusajs/framework/utils'
import { linkSalesChannelsToApiKeyWorkflow } from '@medusajs/medusa/core-flows'
import type { ExecArgs } from '@medusajs/framework/types'

export default async function printPublishableKey({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const apiKeyService = container.resolve(Modules.API_KEY)

  const { data: salesChannels } = await query.graph({
    entity: 'sales_channel',
    fields: ['id', 'name'],
  })

  if (!salesChannels?.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'No sales channel found — run `medusa db:migrate` first.'
    )
  }

  const created = await apiKeyService.createApiKeys([
    {
      title: 'Local storefront (dev)',
      type: 'publishable',
      created_by: '',
    },
  ])
  const key = (
    Array.isArray(created) ? created[0] : created
  ) as unknown as { id: string; token?: string }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: key.id,
      add: salesChannels.map((salesChannel) => salesChannel.id),
    },
  })

  logger.info(
    'publishable key created (dev only) — printed once, by design, and never retrievable again:'
  )
  console.log(`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${key.token}`)
}
