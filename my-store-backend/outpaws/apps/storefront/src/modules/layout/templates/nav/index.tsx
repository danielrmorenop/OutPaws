import { Suspense } from "react"

import { retrieveCart } from "@lib/data/cart"
import Header from "@modules/layout/components/header"

/**
 * OutPaws header entry point — replaced the starter's "Medusa Store" nav (P3.1).
 *
 * Server component: keeps the starter's cart count logic (retrieveCart + line-item
 * quantity sum, same calculation as the old CartButton → CartDropdown) and hands
 * it to the client Header, which picks the zine (homepage) or dossier variant
 * via a path check. See @modules/layout/components/header.
 */
async function NavInner() {
  const cart = await retrieveCart().catch(() => null)

  const cartCount =
    cart?.items?.reduce((acc: number, item: { quantity: number }) => {
      return acc + item.quantity
    }, 0) ?? 0

  return <Header cartCount={cartCount} />
}

export default function Nav() {
  return (
    <Suspense fallback={<Header cartCount={0} />}>
      <NavInner />
    </Suspense>
  )
}
