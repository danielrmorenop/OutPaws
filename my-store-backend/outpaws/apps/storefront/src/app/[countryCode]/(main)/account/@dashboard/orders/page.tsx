import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import Divider from "@modules/common/components/divider"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        {/* P7 Step 7 — the H1 joins the display stencil family at 32 px (the
            floor is 28; Step 6 set this pattern on login/register), and the
            intro copy drops the starter's returns/exchanges promise: no
            returns feature exists, so the page promises only what is true.
            Body copy sits on the 16 px reading floor. */}
        <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          Orders
        </h1>
        <p className="text-large-regular">
          View your orders and their status.
        </p>
      </div>
      <div>
        <OrderOverview orders={orders} />
        <Divider className="mb-8 mt-8" />
        <TransferRequestForm />
      </div>
    </div>
  )
}
