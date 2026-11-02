/**
 * One-off maintenance — strips malformed price columns from product import/export
 * CSVs in `apps/backend/static`.
 *
 * A bad import produced a column literally named `Variant Price Usa [USD]`. Medusa's
 * CSV importer turned that into price rows with `currency_code = '[usd]'`, which
 * crashed the admin product/variant page. This script removes any price column
 * whose header ends in a bracketed token (e.g. `[USD]`) while keeping the valid
 * `Variant Price USD` / `Variant Price EUR` columns untouched.
 *
 * It is CSV-parse aware (handles quoted fields containing commas/quotes), makes a
 * `.bak` copy of each original before overwriting, and is a no-op for files that
 * have no malformed column.
 *
 * Run:  npx medusa exec ./src/scripts/sanitize-import-csv.ts
 */
import { parse } from 'csv-parse/sync'
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from 'node:fs'
import { join } from 'node:path'
import type { ExecArgs } from '@medusajs/framework/types'

// Matches a price column with a trailing bracketed token, e.g. "Variant Price Usa [USD]".
const MALFORMED_COLUMN = /^variant price .*\[.*\]$/i

function escapeCell(value: unknown): string {
  const cell = value == null ? '' : String(value)
  if (/[",\r\n]/.test(cell)) {
    return '"' + cell.replace(/"/g, '""') + '"'
  }
  return cell
}

function sanitizeCsv(filePath: string): void {
  const original = readFileSync(filePath, 'utf8')
  const records: string[][] = parse(original, {
    bom: true,
    columns: false,
    relax_column_count: true,
    skip_empty_lines: true,
    relax_quotes: true,
  })

  if (!records.length) {
    return
  }

  const header = records[0]
  const keepIndexes = header
    .map((name, index) => ({ name, index }))
    .filter(({ name }) => !(name && MALFORMED_COLUMN.test(String(name).trim())))
    .map(({ index }) => index)

  const removed = header
    .map((name, index) => ({ name, index }))
    .filter(({ name }) => name && MALFORMED_COLUMN.test(String(name).trim()))
    .map(({ name }) => String(name).trim())

  if (!removed.length) {
    console.log(`SKIP (no malformed column): ${filePath}`)
    return
  }

  const cleanedRecords = records.map((row) =>
    keepIndexes.map((i) => (row[i] != null ? row[i] : ''))
  )
  const cleaned =
    cleanedRecords.map((row) => row.map(escapeCell).join(',')).join('\r\n') +
    '\r\n'

  // Keep the original as a backup before overwriting.
  const backupPath = filePath + '.bak'
  if (!existsSync(backupPath)) {
    writeFileSync(backupPath, original, 'utf8')
  }
  writeFileSync(filePath, cleaned, 'utf8')

  console.log(
    `CLEANED: ${filePath} — removed column(s) [${removed.join(', ')}], ` +
      `${cleanedRecords.length - 1} data row(s), backup at ${backupPath}`
  )
}

export default async function sanitizeImportCsv({ container }: ExecArgs) {
  const staticDir = join(process.cwd(), 'static')
  const files = readdirSync(staticDir).filter((f) => f.toLowerCase().endsWith('.csv'))

  console.log(`Scanning ${staticDir} for malformed price columns…\n`)
  for (const file of files) {
    sanitizeCsv(join(staticDir, file))
  }
  console.log('\nDone.')
}
