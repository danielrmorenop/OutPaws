"use client"

import { Button } from "@modules/common/components/ui"

import OrderCard from "../order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    // the populated list stays flow — one card per row, as before
    return (
      <div className="flex flex-col gap-y-8 w-full">
        {orders.map((o) => (
          <div
            key={o.id}
            className="border-b border-gray-200 pb-6 last:pb-0 last:border-none"
          >
            <OrderCard order={o} />
          </div>
        ))}
      </div>
    )
  }

  return (
    /* P7 Step 7 — the empty state speaks in the case-file voice now: a
       .ds-head dossier section head (the same label unit the checkout cards
       carry) instead of the starter's smiley, reading copy at the 16 px
       body floor that promises only what this page can do, and the
       Continue shopping button on the 44 px tap floor (the shared Button
       has been min-h-11 since P7 Step 5). The .ds-head is exempt from the
       24 px display-H2 floor by the harness contract — it is a label, and
       it sits exactly on the 13 px mono floor. */
    <div
      className="w-full flex flex-col items-center gap-y-4"
      data-testid="no-orders-container"
    >
      <h2 className="ds-head">No orders on file</h2>
      <p className="text-large-regular">
        Nothing on file yet. Orders you place will appear here with their
        status and totals.
      </p>
      <div className="mt-4">
        {/* the wrapping <a> is inline by default, and an inline anchor reports
            a ~20px rect even around a 44px button — the harness taps walk
            measures `body a` too, so the anchor gets a real box (inline-block)
            that matches the button it wraps. No visual change. */}
        <LocalizedClientLink href="/" passHref className="inline-block">
          <Button data-testid="continue-shopping-button">
            Continue shopping
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderOverview