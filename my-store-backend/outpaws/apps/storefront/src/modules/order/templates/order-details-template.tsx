"use client"

import { XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  return (
    <div className="flex flex-col justify-center gap-y-4">
      {/* P7 Step 8 — phone-first header. The starter kept the H1 and the
          back-link on one justify-between row at every width; at 320 the
          32px stencil H1 and the link fought for the line (baseline shot:
          both wrapped mid-word). Phone: the H1 stacks over the back-link,
          and the H1 joins the display stencil family at 32px — the Step 7
          orders-page pattern (floor 28; the starter's 30px text-2xl-semi was
          already over the floor but never joined the family, and the family
          is the point). From small: the starter's one-row header comes back
          (justify-between + items-center under small:, gap-2 unchanged). */}
      <div className="flex flex-col gap-2 small:flex-row small:justify-between small:items-center">
        <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase text-dossier-ink">
          Order details
        </h1>
        {/* the starter's classes stay as they are; min-h-11 is ADDITIVE and
            is the tap-floor fix: stacked under the H1 on the phone the link
            is one line and measured 24px tall (baseline measured 48px only
            because the row layout wrapped it to two). min-h-11 = the 44px
            box at every width, the account-nav back-link pattern. */}
        <LocalizedClientLink
          href="/account/orders"
          className="flex gap-2 items-center min-h-11 text-ui-fg-subtle hover:text-ui-fg-base"
          data-testid="back-to-overview-button"
        >
          <XMark /> Back to overview
        </LocalizedClientLink>
      </div>
      {/* P7 Step 8 — the record card. Phone: the starter's white block takes
          the .ds-card skin (1.5px ink border, card fill, hard shadow, 16px
          padding — the order-card pattern from Step 7). From small: the
          starter's white block is restored (bg-white back under small:,
          border/shadow/padding off), so every pre-existing class survives
          there and the desktop structure is unchanged. */}
      <div
        className="ds-card flex flex-col gap-4 h-full w-full small:bg-white small:border-0 small:shadow-none small:p-0"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} showStatus />
        <Items order={order} />
        <ShippingDetails order={order} />
        <OrderSummary order={order} />
        <Help />
      </div>
    </div>
  )
}

export default OrderDetailsTemplate