import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"

const Help = () => {
  return (
    <div className="mt-6">
      {/* P7 Step 8 — both starter links promised what this deployment does
          not have. "Contact" pointed at /contact, a route that did not
          exist (the harness measured a first-party 404 at 414, and the link
          itself was an 18px-tall box, under the 44px tap floor); "Returns &
          Exchanges" is a feature that was never built — the orders page
          dropped the same promise in Step 7, and this component is shared
          with the order-completed landing, so the honest version has to work
          on both. The answer to "need help?" was where the record lives: the
          orders list, which is real on both consumers.
          Contact-us commission (2026-12-22): /contact is a REAL route now —
          the contact page exists (channels + statement form), so the contact
          reference comes back as a second .ds-opt row beside the orders one.
          Same 44px anchor-as-target pattern; no rect to fix. The returns
          promise does NOT come back — no returns feature exists (the contact
          page handles returns case-by-case per the owner, and says so). */}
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
      {/* The contact page, real since 2026-12-22 — same .ds-opt 44px row. */}
      <LocalizedClientLink
        href="/contact"
        className="ds-opt w-full"
        data-testid="help-contact-link"
      >
        <span className="font-bold">Write to the bureau</span>
        <span aria-hidden="true">→</span>
      </LocalizedClientLink>
    </div>
  )
}

export default Help