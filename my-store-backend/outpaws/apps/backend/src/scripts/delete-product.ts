/**
 * Delete one product by handle — the exact path the Admin UI's Delete button
 * takes (same `deleteProductsWorkflow` the DELETE /admin/products/:id route
 * uses), so it lands in admin Trash rather than being a raw DB write.
 *
 *   npx medusa exec ./src/scripts/delete-product.ts
 *
 * Which product to delete is taken from, in order:
 *   1. the handle in OUTPAWS_DELETE_HANDLE (or `--handle <x>`),
 *   2. the starter placeholder handle below.
 *
 * It exists for the "Testing" placeholder that the seed created and that is
 * still published on the live homepage (TASKLOG Phase G flagged it, and it was
 * verified still present on 2026-12-15: Store API count 7 = 6 real + testing).
 * Doing this in admin is 2 clicks, but the box's admin credentials are not in
 * this session and a scripted delete is auditable + re-runnable.
 *
 * Guards, because this runs against production:
 * - the handle must match at least one product, and at most one; more than one
 *   match means the wrong thing was passed, so it stops and lists them.
 * - it never deletes silently: it logs the id/title/status/handle it is about
 *   to delete and the remaining count afterwards.
 * - re-running after a successful delete is a no-op (soft-deleted rows are not
 *   returned by query.graph), so it is safe to retry.
 *
 * What it does NOT do: it does not touch the product's images in S3 (they stay
 * in the bucket as orphans, which is harmless), and it does not remove the
 * product from past orders — soft delete keeps history intact.
 */
import { deleteProductsWorkflow } from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

/** The starter's placeholder product, created by the seed on 2026-11-03. */
const DEFAULT_HANDLE = 'testing'

function handleFromArgs(argv: string[]): string {
  const flag = argv.findIndex((a) => a === '--handle')
  if (flag !== -1 && argv[flag + 1]) {
    return argv[flag + 1]
  }
  return process.env.OUTPAWS_DELETE_HANDLE || DEFAULT_HANDLE
}

export default async function deleteProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const handle = handleFromArgs(process.argv.slice(2))

  const { data: products } = await query.graph({
    entity: 'product',
    fields: ['id', 'title', 'handle', 'status', 'created_at'],
    filters: { handle },
  })

  const found = (products ?? []) as {
    id: string
    title: string
    handle: string
    status: string
    created_at: Date
  }[]

  if (!found.length) {
    logger.info(`no product with handle "${handle}" — nothing to delete`)
    return
  }

  if (found.length > 1) {
    logger.error(
      `"${handle}" matched ${found.length} products, refusing to guess:` +
        found.map((p) => `\n  ${p.id}  ${p.title}`).join('')
    )
    return
  }

  const target = found[0]
  logger.info(
    `deleting product ${target.id} "${target.title}" ` +
      `(handle ${target.handle}, status ${target.status}, ` +
      `created ${target.created_at})`
  )

  await deleteProductsWorkflow(container).run({ input: { ids: [target.id] } })

  const { data: remaining } = await query.graph({
    entity: 'product',
    fields: ['id', 'handle'],
  })
  const left = (remaining ?? []) as { id: string; handle: string }[]
  logger.info(
    `deleted. ${left.length} products remain: ${left
      .map((p) => p.handle)
      .sort()
      .join(', ')}`
  )
  if (left.some((p) => p.handle === target.handle)) {
    logger.error('the product is still present after the delete — verify in admin')
  }
}
