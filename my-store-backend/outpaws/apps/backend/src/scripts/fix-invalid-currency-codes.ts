/**
 * One-off data repair — removes price rows whose `currency_code` is not a valid
 * ISO-4217 code (e.g. the literal string `[usd]`).
 *
 * Root cause: a product CSV import (column `Variant Price Usa [USD]`) produced
 * price rows with `currency_code = '[usd]'`. Medusa admin renders variant prices
 * with `Intl.NumberFormat(locale, { currency: currency_code })`, which throws
 * `RangeError: Invalid currency code : [usd]` and blanks the whole product/variant
 * view/edit page.
 *
 * Safety: we only DELETE a malformed price row when its `price_set_id` also has a
 * valid 3-letter sibling price, so no variant loses its price. Rows without a
 * valid sibling are left in place and logged for manual review.
 *
 * Idempotent: re-running it finds nothing to delete and is a no-op.
 *
 * Run:  npx medusa exec ./src/scripts/fix-invalid-currency-codes.ts
 */
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'
import pg from 'pg'

export default async function fixInvalidCurrencyCodes({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    logger.error('DATABASE_URL is not set. Cannot connect to the database.')
    return
  }

  // Matches a currency code that is NOT exactly three letters (valid ISO-4217
  // codes used by Medusa are 3 uppercase letters, e.g. `usd`, `eur`).
  const VALID_CODE_SQL = `currency_code ~ '^[a-zA-Z]{3}$'`
  const INVALID_CODE_SQL = `currency_code !~ '^[a-zA-Z]{3}$'`

  const client = new pg.Client({ connectionString })
  await client.connect()

  try {
    const { rows: before } = await client.query(
      `SELECT currency_code, count(1)::int AS n FROM price
       GROUP BY currency_code ORDER BY currency_code`
    )
    logger.info(`Before: ${JSON.stringify(before)}`)

    const { rows: bad } = await client.query(
      `SELECT id, price_set_id, currency_code, amount::text AS amount
       FROM price
       WHERE deleted_at IS NULL AND ${INVALID_CODE_SQL}
       ORDER BY currency_code`
    )

    if (!bad.length) {
      logger.info('No invalid currency_code rows found. Nothing to do.')
      return
    }

    const distinctBadCodes = Array.from(new Set(bad.map((b) => b.currency_code)))
    logger.info(
      `Found ${bad.length} price row(s) with invalid currency_code: ${distinctBadCodes.join(', ')}`
    )

    const toDelete: string[] = []

    for (const row of bad) {
      // Is there a valid sibling price in the same price set?
      const { rows: siblings } = await client.query(
        `SELECT 1 FROM price
         WHERE price_set_id = $1 AND id <> $2 AND deleted_at IS NULL AND ${VALID_CODE_SQL}
         LIMIT 1`,
        [row.price_set_id, row.id]
      )

      if (siblings.length) {
        toDelete.push(row.id)
      } else {
        logger.warn(
          `Keeping ${row.id} (code "${row.currency_code}", amount ${row.amount}) ` +
            `— no valid sibling price in price_set ${row.price_set_id}. Review manually.`
        )
      }
    }

    if (toDelete.length) {
      const { rowCount } = await client.query(
        `DELETE FROM price WHERE id = ANY($1)`,
        [toDelete]
      )
      logger.info(`Deleted ${rowCount} invalid price row(s).`)
    } else {
      logger.info('No rows were safe to delete (see warnings above).')
    }

    const { rows: after } = await client.query(
      `SELECT currency_code, count(1)::int AS n FROM price
       GROUP BY currency_code ORDER BY currency_code`
    )
    logger.info(`After: ${JSON.stringify(after)}`)
  } finally {
    await client.end()
  }
}
