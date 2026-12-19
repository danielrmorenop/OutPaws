import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * P7 Step 5 — THE BAG, themed to the dossier design and rebuilt for the phone.
 *
 * Port of `my-store-frontend/Cart-html/Cart.dc.html`, which already draws this
 * page in the dossier skin ("YOUR BAG", `Evidence bag / 2 items in custody`, a
 * 1fr + 440px two-column grid, manila cards). Until this step the page was still
 * the white Medusa starter, so at a phone width it read as a different shop from
 * every page around it, and at 320px the starter's `<Table>` had a min-content
 * floor that pushed the document to **378px wide** (measured, TASKLOG).
 *
 * Phone-first per the P7 taxonomy (TOKENS §4): unprefixed rules are the phone,
 * `small:` (1024) brings back the artboard's desktop two-column grid. The summary
 * stacks UNDER the bag on a phone — that is the artboard grid collapsing, not a
 * squeeze — and goes sticky from `small:` up.
 *
 * One deliberate deviation from the artboard: the CTA stays IN FLOW at the bottom
 * of the summary rather than becoming a fixed bottom bar. The PDP earned a fixed
 * bar (`.kw--bar`) because its buy-box is below the fold; the bag's summary is
 * already the last thing on the screen, so a fixed bar would only cost a phone
 * ~90px of viewport to repeat a button that is already visible.
 */

type CartTemplateProps = {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}

const CartTemplate = ({ cart, customer }: CartTemplateProps) => {
  const itemCount =
    cart?.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0

  return (
    <div className="page-frame w-full pb-24 pt-10">
      <header className="flex flex-col gap-5 small:flex-row small:items-end small:justify-between">
        <div className="min-w-0">
          <span className="ds-label">
            Evidence bag / {itemCount} {itemCount === 1 ? "item" : "items"} in
            custody
          </span>
          <h1
            data-testid="cart-page-title"
            className="font-stencil text-[2.5rem] leading-[1.05] tracking-[0.01em] sm:text-[3.5rem] small:text-[6rem]"
          >
            YOUR BAG
          </h1>
        </div>
        <p className="font-plex text-base leading-[1.65] text-dossier-ink small:mb-3 small:w-[20rem]">
          Everything here is held pending a custody transfer. Nothing leaves the
          locker until the transfer form is executed.
        </p>
      </header>

      {cart?.items?.length ? (
        <div
          className="mt-8 grid min-w-0 grid-cols-1 gap-6 small:mt-10 small:grid-cols-[1fr_27.5rem] small:gap-14"
          data-testid="cart-container"
        >
          <div className="flex min-w-0 flex-col gap-4">
            {!customer && <SignInPrompt />}
            <ItemsTemplate cart={cart} />
            <LocalizedClientLink
              href="/store"
              className="mt-1 inline-flex min-h-11 items-center self-start font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink underline underline-offset-4 hover:text-dossier-navy"
            >
              ← Keep browsing the archive
            </LocalizedClientLink>
          </div>

          <div className="min-w-0 small:sticky small:top-24 small:self-start">
            <Summary cart={cart} />
          </div>
        </div>
      ) : (
        <div className="mt-8 small:mt-10">
          <EmptyCartMessage />
        </div>
      )}
    </div>
  )
}

export default CartTemplate
