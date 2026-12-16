import type { HttpTypes } from "@medusajs/types"

/**
 * P7 Step 2 — the card image rule, shared by the canvas stages and their phone
 * twins: `product.images[0]`, else the first variant image, else null.
 *
 * This used to be copy-pasted inside `vice-drawer-stage.tsx` and
 * `stash-stage.tsx`; with a phone tree for each section it would have become
 * four copies.
 */
export function firstImageUrl(product: HttpTypes.StoreProduct): string | null {
  const productImage = product.images?.[0]?.url
  if (productImage) {
    return productImage
  }

  const variantImage = (product.variants?.[0]?.images ?? [])[0]?.url

  return variantImage ?? null
}
