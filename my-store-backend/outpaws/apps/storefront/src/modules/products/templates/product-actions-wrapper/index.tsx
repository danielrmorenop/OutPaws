import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProductActions from "@modules/products/components/product-actions"

/**
 * Fetches real time pricing for a product and renders the product actions component.
 *
 * NOT RENDERED on `/[countryCode]/products/[handle]`: nothing in `src/app` or
 * `src/modules` imports this file (checked while P7 Step 3 rebuilt the PDP for
 * phones). The PDP's pricing and add-to-cart live in one client component —
 * `@modules/products/components/pdp-buybox` — which also owns the fixed phone
 * action bar (`pdp-buybox/action-bar.tsx`). This starter wrapper, and the
 * component tree below it (`product-actions`, `option-select`,
 * `templates/product-info`, `product-tabs`, `related-products`,
 * `image-gallery`, `product-price`, `product-onboarding-cta`), is dead code
 * kept from the Medusa template; if it is ever deleted, do it in a dedicated
 * cleanup commit, not inside a mobile pass — that is how the desktop PDP stays
 * provably untouched.
 */
export default async function ProductActionsWrapper({
  id,
  region,
}: {
  id: string
  region: HttpTypes.StoreRegion
}) {
  const product = await listProducts({
    queryParams: { id: [id] },
    regionId: region.id,
  }).then(({ response }) => response.products[0])

  if (!product) {
    return null
  }

  return <ProductActions product={product} region={region} />
}
