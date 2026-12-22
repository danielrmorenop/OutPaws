import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

import Divider from "@modules/common/components/divider"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  return (
    <div>
      {/* P7 Step 8 — the head joins the dossier label unit (.ds-head, the
          checkout-card eyebrow-with-rule; the starter's 32px text-3xl-regular
          Heading became a label so every section head on this page speaks
          the same voice, and the harness exempts .ds-head from the
          display-H2 floor as a label). The three w-1/3 columns were the
          page's only measured spill at 320: the Contact column's email
          painted 55px past its box, on top of the Method column. Phone: the
          columns stack full-width (the spill cannot recur — a full-width
          column wraps instead of overpainting). From small: the starter's
          three-column row is restored (w-1/3 + items-start + gap-x-8 back
          under small:, the column boxes unchanged). Values move from 14px
          Inter to the 15px mono record voice; the column eyebrows become
          .ds-label (its 0.25rem bottom margin is the starter's mb-1). */}
      <h2 className="ds-head my-6">Delivery</h2>
      <div className="flex flex-col gap-y-6 small:flex-row small:items-start small:gap-x-8">
        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-address-summary"
        >
          <p className="ds-label">Shipping Address</p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
          </p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {order.shipping_address?.country_code?.toUpperCase()}
          </p>
        </div>

        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-contact-summary"
        >
          <p className="ds-label">Contact</p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {order.shipping_address?.phone}
          </p>
          {/* break-all: the email is one long token; at phone width a
              wrapped column must be able to break it, never overpaint. */}
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-all">
            {order.email}
          </p>
        </div>

        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-method-summary"
        >
          <p className="ds-label">Method</p>
          <p className="font-plex text-[0.9375rem] text-dossier-ink break-words">
            {(order.shipping_methods?.[0] as { name?: string })?.name} (
            {convertToLocale({
              amount: order.shipping_methods?.[0]?.total ?? 0,
              currency_code: order.currency_code,
            })}
            )
          </p>
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default ShippingDetails