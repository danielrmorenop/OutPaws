/**
 * P7 Step 4 — the case-number and trial-stock table, shared by the two data
 * scripts and by the catalog importer, so one product cannot get three
 * different numbers depending on which script touched it last.
 *
 * THE SCHEME (owner's choice, 2026-12-19 — "Option A, I like how it looks"):
 *
 *   OP - 001 - 001
 *   ^     ^     ^
 *   |     |     └ variant number (every product here is a simple product with
 *   |     |                     one variant, so production is all -001 today)
 *   |     └─────── case number, the number the storefront prints
 *   └───────────── bureau prefix
 *
 * The storefront's own rule (`apps/storefront/src/lib/util/case-number.ts`)
 * reads the case number back out of the SKU by cutting the trailing segment,
 * so the Archive card tab, the card footer, the PDP record band, the phone
 * action bar, the cart rows and the related rows all quote `OP-001` / `CASE
 * 001` for the same plush. That is the whole reason the SKUs are numbers now:
 * production carried the handle uppercased (`STEAK`, `BIG-SMOKE`), which made
 * the Archive print `CASE NO. BIG` and the PDP print `CASE NO. / ALIAS
 * STEAK - STEAK` — two wrong labels for one product, in two different ways.
 *
 * The order below is the order of `CATALOG` in `import-outpaws-catalog.ts` —
 * the order the products were authored and created in — NOT alphabetical, so
 * `CASE NO. (0001 FIRST)` sorts the Archive into the order the locker was
 * built. Adding a product means adding it HERE as well: the importer throws
 * rather than minting another word SKU.
 */

export const CASE_PREFIX = 'OP'

/** handle -> case number. Add a row when you add a product to CATALOG. */
export const CASE_NUMBERS: Record<string, number> = {
  steak: 1,
  'chill-pill': 2,
  brews: 3,
  'paw-joint': 4,
  'big-smoke': 5,
  'smoke-break': 6,
}

/**
 * Trial-run stock (owner, 2026-12-19: "add quantity 20 of each product. I'm
 * planning to order about 20 of each for the trial run anyways... have BIG
 * SMOKE be sold out for the test and example").
 *
 * Big Smoke at 0 is on purpose: it is the production proof that the
 * CONFISCATED stamp, the CONFISCATED filter chip and the sold-out path work on
 * real data rather than only against a dev seed. It is also the only product
 * whose add-to-cart keycap must refuse, so it is worth keeping until that path
 * has been walked live.
 */
export const TRIAL_STOCK: Record<string, number> = {
  steak: 20,
  'chill-pill': 20,
  brews: 20,
  'paw-joint': 20,
  'big-smoke': 0,
  'smoke-break': 20,
}

/** `caseSku(1, 0)` -> `OP-001-001`. Variant numbers are 1-based like the case numbers. */
export function caseSku(caseNumber: number, variantIndex: number): string {
  if (!Number.isInteger(caseNumber) || caseNumber < 1) {
    throw new Error(`case number must be a positive integer, got ${caseNumber}`)
  }

  if (!Number.isInteger(variantIndex) || variantIndex < 0) {
    throw new Error(`variant index must be 0-based, got ${variantIndex}`)
  }

  return `${CASE_PREFIX}-${String(caseNumber).padStart(3, '0')}-${String(
    variantIndex + 1
  ).padStart(3, '0')}`
}

/** Reverse lookup for the dry-run tables: `OP-001-001` -> handle. */
export function handleForCaseNumber(caseNumber: number): string | undefined {
  return Object.keys(CASE_NUMBERS).find((h) => CASE_NUMBERS[h] === caseNumber)
}
