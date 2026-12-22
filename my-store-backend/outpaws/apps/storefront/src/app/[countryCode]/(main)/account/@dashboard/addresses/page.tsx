import { Metadata } from "next"
import { notFound } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Addresses",
  description: "View your addresses",
}

export default async function Addresses(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        {/* P7 Step 7 — joins the display stencil family (Step 6 pattern;
            `text-2xl-semi` sat under the 28px H1 floor). */}
        <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          Shipping Addresses
        </h1>
        {/* The checkout claim was verified before keeping it: checkout's
            shipping-address step asks to use one of the customer's saved
            addresses (customer.addresses), so saved addresses really are
            offered during checkout. Rephrased to the dossier voice and the
            comma splice is gone; the promise itself is unchanged. */}
        <p className="text-base text-dossier-ink-soft">
          View and update your shipping addresses — you can add as many as you
          like. Saved addresses are offered to you during checkout.
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
