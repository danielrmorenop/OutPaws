"use client"

import { HttpTypes } from "@medusajs/types"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

/**
 * Which checkout step the bag hands off to. Unchanged from the starter: the
 * funnel is `?step=` driven and all four sections are on one page, so this only
 * decides where the reader lands.
 */
function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if ((cart?.shipping_methods?.length ?? 0) === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

/**
 * P7 Step 5 — the custody summary, ported from the `.card` + `.h` + `.rw` units
 * in `Cart.dc.html` ("CUSTODY SUMMARY", dashed 36px rows, the total in the
 * artboard's heavy mono).
 *
 * Against the starter: `CartTotals` is a stack of `txt-medium` (14px) rows with
 * no rule between them and a plain `h-10` (40px) button — the audit measured that
 * CTA at 40px tall, under the 44px floor, and 6 tap targets under it on this page.
 * The rows here are 15px mono on a 36px dashed line (the artboard value, one px
 * under the comfortable end of the ramp) and the CTA is the design's keycap
 * (`.kw--form`: 104px cap on desktop, 50px on phone).
 *
 * `discount_total` rather than the `discount_subtotal` the starter's
 * `CartTotals` props declare: the store API returns both, but only
 * `discount_total` is on HttpTypes.StoreCart, and the other subtotals
 * (`item_subtotal`, `shipping_subtotal`) are typed, so the mix was a starter
 * leftover rather than a rule.
 *
 * Shipping shows as "AT CHECKOUT" when no method is chosen yet: the artboard
 * prints the same, and it is the truth — the zone is resolved from the address.
 */
const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)
  const currency = cart.currency_code

  const money = (amount: number | null | undefined) =>
    convertToLocale({ amount: amount ?? 0, currency_code: currency })

  const total = money(cart.total)

  return (
    <div className="ds-card flex min-w-0 flex-col gap-3 small:p-7">
      <h2 className="ds-head" data-testid="cart-summary-heading">
        Custody summary
      </h2>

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
        <span data-testid="cart-shipping" data-value={cart.shipping_subtotal ?? 0}>
          {cart.shipping_subtotal
            ? money(cart.shipping_subtotal)
            : "At checkout"}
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
          {total}
        </span>
      </div>

      <DiscountCode cart={cart} />

      <LocalizedClientLink
        href={`/checkout?step=${step}`}
        data-testid="checkout-button"
        className="kw kw--form mt-2"
      >
        <span className="kc">
          <span className="kt whitespace-normal small:whitespace-nowrap">
            PROCEED
          </span>
          <span className="ks whitespace-nowrap">
            {`TO CHECKOUT \u00B7 ${total}`}
          </span>
        </span>
      </LocalizedClientLink>

      <p className="mt-1 font-plex text-base leading-[1.6] text-dossier-ink-soft">
        Ships in a plain brown sleeve. Zones are keyed to the delivery state, so
        the freight line settles once the address is on file.
      </p>
    </div>
  )
}

export default Summary
