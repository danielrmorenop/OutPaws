import { HttpTypes } from "@medusajs/types"

/**
 * P4.1's case-number rule (archive), single-sourced in P7 Step 3 because the
 * phone action bar needs the same CASE NO. the OFFICIAL RECORD band shows:
 * strip the variant's trailing segment (`OP-0001-001` → `OP-0001`), and fall
 * back to the product handle when there is no SKU.
 *
 * Four call sites used to carry their own copy of the regex
 * (`store/templates`, `related-case-files`, `product-info-band`) — same rule,
 * three files that could drift.
 */
export function caseNumber(
  variants: (HttpTypes.StoreProductVariant | undefined | null)[] | undefined,
  fallback?: string
): string {
  const sku = variants?.[0]?.sku

  return sku ? sku.replace(/[-_/ ][A-Za-z0-9]+$/, "") : (fallback ?? "")
}
