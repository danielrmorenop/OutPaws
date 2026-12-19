import { HttpTypes } from "@medusajs/types"

/**
 * THE case-number rule, single-sourced (P4.1 archive → P7 Step 3 PDP → P7 Step 4
 * the whole page set). Four call sites used to carry their own copy of the
 * regex, which is how three pages ended up quoting three different case
 * numbers for one product on production.
 *
 * The convention (P7 Step 4, owner-chosen scheme A) is
 * `OP-001-001` = `<PREFIX>-<case number>-<variant number>`, so:
 *
 *   SKU `OP-001-001`  → case number `OP-001`  → file number `001`
 *   card tab          `CASE NO. OP-001`
 *   card footer / PDP / cart / related rows   `CASE 001`
 *
 * **The strip is conditional, and that is the bug fix.** The old rule cut the
 * trailing `-segment` from ANY SKU, so the word SKUs production actually
 * carried (`BIG-SMOKE`, `PAW-JOINT`, `CHILL-PILL`, `SMOKE-BREAK`) lost their
 * last word and the Archive printed `CASE NO. BIG`, `CASE NO. PAW`,
 * `CASE NO. CHILL`, `CASE NO. SMOKE`. A SKU is only cut when what survives is
 * still a case number — letters, a separator, digits. Anything else (`STEAK`,
 * `BIG-SMOKE`, a bare `OP-001`) is returned whole: a whole SKU is a bad label,
 * a half-eaten one is a wrong one.
 */

/** Trailing `-segment` of a SKU, as P4.1 defined it. */
const TRAILING_SEGMENT = /[-_/ ][A-Za-z0-9]+$/

/** What a surviving case number has to look like: `OP-001`, not `BIG`. */
const CASE_SHAPE = /^[A-Za-z]+[-_ ]\d+$/

export function caseNumber(
  variants: (HttpTypes.StoreProductVariant | undefined | null)[] | undefined,
  fallback?: string
): string {
  const sku = variants?.[0]?.sku?.trim()

  if (!sku) {
    return fallback ?? ""
  }

  const stripped = sku.replace(TRAILING_SEGMENT, "")

  return CASE_SHAPE.test(stripped) ? stripped : sku
}

/**
 * The file number inside a case number — the digits every page displays as
 * `CASE 001`. Taken from the SKU, never from a position in a fetched array:
 * the Archive and the related rows used to fall back to `index + 1`, which
 * meant a product's printed case number changed with the order the backend
 * happened to return it in.
 *
 * Returns null when the case number carries no digits, so callers say
 * `UNFILED` instead of inventing a number.
 */
export function caseFileNumber(caseNo: string): string | null {
  const digits = caseNo.match(/(\d+)\s*$/)?.[1]

  return digits ? digits.padStart(3, "0") : null
}

/** The whole `CASE 001` label, or `UNFILED` when there is no number to show. */
export function caseLabel(
  variants: (HttpTypes.StoreProductVariant | undefined | null)[] | undefined,
  fallback?: string
): string {
  const file = caseFileNumber(caseNumber(variants, fallback))

  return file ? `CASE ${file}` : "UNFILED"
}
