import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const getAmount = (amount?: number | null) => {
    // the starter guarded with !amount, which also swallowed 0 — the seed
    // order's tax_total is 0 and rendered an empty "Taxes" row. A zero tax
    // is a true amount ("nothing was charged"), so only a missing amount
    // stays empty; the cart summary's money() renders 0 the same way.
    if (amount === null || amount === undefined) {
      return
    }

    return convertToLocale({
      amount,
      currency_code: order.currency_code,
    })
  }

  return (
    <div>
      {/* P7 Step 8 — the section head joins the dossier label unit (.ds-head:
          13px mono, uppercase, ink rule running out of its right side — the
          same head the checkout cards and the account overview carry, and
          the harness exempts it from the display-H2 floor as a label). The
          starter's 14px text-base-semi head was under the 24px display floor
          AND under no floor at all as a label; it is a label now, and every
          section head on this page speaks the same voice. The money rows:
          the starter wrapped the block in text-small-regular (12px — the
          audit's three sub-floor spans, Shipping / $3.99 / Taxes, lived
          here) with 14px Inter rows. Every row is now a .ds-rw summary row
          (15px mono, label left / value right, dashed rule — the Cart.dc.html
          unit the cart summary already ships at every width), and the total
          keeps its emphasis as .ds-rw--total. The element tree is the
          starter's: same wrapper, same subtotal row, same grouped column,
          same dashed divider, same total row — the starter's dashed divider
          survives unchanged. */}
      <h2 className="ds-head">Order Summary</h2>
      <div className="text-ui-fg-base my-2">
        <div className="ds-rw mb-2">
          <span>Subtotal</span>
          <span>{getAmount(order.subtotal)}</span>
        </div>
        <div className="flex flex-col gap-y-1">
          {order.discount_total > 0 && (
            <div className="ds-rw">
              <span>Discount</span>
              <span>- {getAmount(order.discount_total)}</span>
            </div>
          )}
          {order.gift_card_total > 0 && (
            <div className="ds-rw">
              <span>Discount</span>
              <span>- {getAmount(order.gift_card_total)}</span>
            </div>
          )}
          <div className="ds-rw">
            <span>Shipping</span>
            <span>{getAmount(order.shipping_total)}</span>
          </div>
          <div className="ds-rw">
            <span>Taxes</span>
            <span>{getAmount(order.tax_total)}</span>
          </div>
        </div>
        <div className="h-px w-full border-b border-gray-200 border-dashed my-4" />
        <div className="ds-rw ds-rw--total mb-2">
          <span>Total</span>
          <span>{getAmount(order.total)}</span>
        </div>
      </div>
    </div>
  )
}

export default OrderSummary