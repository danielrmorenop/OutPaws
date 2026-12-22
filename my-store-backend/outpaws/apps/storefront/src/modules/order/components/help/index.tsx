import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"

const Help = () => {
  return (
    <div className="mt-6">
      {/* P7 Step 8 — both starter links promised what this deployment does
          not have. "Contact" pointed at /contact, a route that does not
          exist (the harness measured a first-party 404 at 414, and the link
          itself was an 18px-tall box, under the 44px tap floor); "Returns &
          Exchanges" is a feature that was never built — the orders page
          dropped the same promise in Step 7, and this component is shared
          with the order-completed landing, so the honest version has to work
          on both. The answer to "need help?" is where the record lives: the
          orders list, which is real on both consumers. The link is the .ds-opt
          44px row — the sibling page's shipped pattern, and the anchor itself
          is the target, so there is no Button-in-inline-<a> rect to fix. */}
      <h2 className="ds-head">Need help?</h2>
      <p className="font-plex text-base text-dossier-ink mt-3 mb-4">
        Every order you place stays on file in your account. Open your orders
        list to review any order&apos;s status and totals, or to request a
        transfer of the order.
      </p>
      <LocalizedClientLink
        href="/account/orders"
        className="ds-opt w-full"
        data-testid="help-orders-link"
      >
        <span className="font-bold">View orders in your account</span>
        <span aria-hidden="true">→</span>
      </LocalizedClientLink>
    </div>
  )
}

export default Help