import { HttpTypes } from "@medusajs/types"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const formatStatus = (str: string) => {
    const formatted = str.split("_").join(" ")

    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  return (
    <div>
      {/* P7 Step 8 — honesty first. The starter's opening line promised an
          order-confirmation email ("We have sent the order confirmation
          details to …") that this deployment cannot send: there is no email
          provider here, so the promise is fiction. The honest record says
          what is true on BOTH consumers of this component (the order details
          page and the order-completed landing): the order is on file, and
          this page lists it. Reading copy sits on the 16px floor (the
          starter's line was 14px txt-medium). The starter's order-email
          testid lived on that line and dies with it — nothing else in the
          repo references it, and the shipping Contact column still shows the
          email on the record. */}
      <p className="font-plex text-base text-dossier-ink">
        Your order is on file. What you ordered, where it ships and what it
        costs are all listed on this page.
      </p>

      {/* The meta rows were stacked txt-medium (14px Inter) lines with a
          no-op text-compact-small wrapper. Dossier record voice: .ds-rw
          summary rows (15px mono, label left / value right, dashed rule —
          the Cart.dc.html unit the cart summary already ships), with the
          label kept visible at every width so the desktop keeps its
          context. Stacked on the phone; the two status rows sit side by
          side from small:, as the starter had them. */}
      <div className="mt-4 flex flex-col gap-3">
        <div className="ds-rw">
          <span>Order date</span>
          <span data-testid="order-date">
            {new Date(order.created_at).toDateString()}
          </span>
        </div>
        <div className="ds-rw">
          <span>Order number</span>
          <span data-testid="order-id">{order.display_id}</span>
        </div>
      </div>

      {showStatus && (
        <div className="mt-4 flex flex-col gap-3 small:flex-row small:gap-x-4">
          <div className="ds-rw">
            <span>Order status</span>
            <span data-testid="order-status">
              {formatStatus(order.fulfillment_status)}
            </span>
          </div>
          {/* the starter spelled this one "sata-testid" — a dead attribute
              (no test ever matched it); it is a real data-testid now. */}
          <div className="ds-rw">
            <span>Payment status</span>
            <span data-testid="order-payment-status">
              {formatStatus(order.payment_status)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderDetails