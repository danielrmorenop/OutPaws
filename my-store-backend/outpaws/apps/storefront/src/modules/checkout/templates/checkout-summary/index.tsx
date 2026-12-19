import { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"

/**
 * P7 Step 5 — the custody card that sits beside the form, ported from the right
 * column of `Checkout.dc.html` (photo rows at 64px, `.rw` money rows, the heavy
 * total).
 *
 * Against the starter: `In your Cart` in a 30px heading, `CartTotals` rows at
 * 14px, and `flex-col-reverse` below `small:` — on a phone the money was at the
 * very bottom of a page that is 3000+ px of form, with no way to see it while
 * filling the address in. Here the card is a `<details>` block (open by default)
 * so a phone reader can collapse the goods and keep the total on screen, and it
 * sticks next to the form from `small:` up.
 *
 * The item photos are the design's 64px `.ph` frames, not the starter's 48px
 * cells.
 */
const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const money = (amount: number | null | undefined) =>
    convertToLocale({ amount: amount ?? 0, currency_code: cart.currency_code })

  return (
    <aside className="min-w-0 small:sticky small:top-24 small:self-start">
      <details
        className="ds-card flex min-w-0 flex-col gap-3 small:p-7"
        data-testid="cart-totals-section"
        open
      >
        <summary className="ds-head cursor-pointer list-none select-none !mb-1">
          Custody in progress
        </summary>

        <ItemsPreviewTemplate cart={cart} />

        <div className="ds-rw">
          <span>Subtotal</span>
          <span data-testid="cart-subtotal" data-value={cart.item_subtotal ?? 0}>
            {money(cart.item_subtotal)}
          </span>
        </div>

        {!!cart.discount_total && (
          <div className="ds-rw">
            <span>Discount</span>
            <span
              className="text-dossier-stamp"
              data-testid="cart-discount"
              data-value={cart.discount_total}
            >
              − {money(cart.discount_total)}
            </span>
          </div>
        )}

        <div className="ds-rw">
          <span>Shipping</span>
          <span data-testid="cart-shipping">
            {cart.shipping_subtotal
              ? money(cart.shipping_subtotal)
              : money(cart.shipping_total)}
          </span>
        </div>

        {!!cart.tax_total && (
          <div className="ds-rw">
            <span>Taxes</span>
            <span data-testid="cart-taxes" data-value={cart.tax_total}>
              {money(cart.tax_total)}
            </span>
          </div>
        )}

        <div className="ds-rw ds-rw--total">
          <span>Total</span>
          <span data-testid="cart-total" data-value={cart.total ?? 0}>
            {money(cart.total)}
          </span>
        </div>

        <DiscountCode cart={cart} />
      </details>
    </aside>
  )
}

export default CheckoutSummary
