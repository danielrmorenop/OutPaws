import React from "react"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="flex-1 small:py-12" data-testid="account-page">
      <div className="flex-1 content-container h-full max-w-5xl mx-auto bg-white flex flex-col">
        <div className="grid grid-cols-1  small:grid-cols-[240px_1fr] py-12">
          <div>{customer && <AccountNav customer={customer} />}</div>
          <div className="flex-1">{children}</div>
        </div>
        {/* The stock "Got questions? / Customer Service" footer block went with
            its `/customer-service` link: the route never existed (404 at every
            phone width — the mobile audit's one failing check, named by Next's
            footer-link prefetch), and there is no support channel to honestly
            point at — no email provider, no wired form, no FAQ content in the
            app. The zine's FORM OP-9 statement form is a static placeholder
            (its SUBMIT button has no wiring), so linking it here would advertise
            a channel that cannot receive a statement. A questions affordance
            comes back with the step that wires a real support channel. */}
      </div>
    </div>
  )
}

export default AccountLayout
