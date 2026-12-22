import React from "react"

import AddAddress from "../address-card/add-address"
import EditAddress from "../address-card/edit-address-modal"
import { HttpTypes } from "@medusajs/types"

type AddressBookProps = {
  customer: HttpTypes.StoreCustomer
  region: HttpTypes.StoreRegion
}

const AddressBook: React.FC<AddressBookProps> = ({ customer, region }) => {
  const { addresses } = customer
  return (
    <div className="w-full">
      {/* P7 Step 7 — `lg:` (legacy Tailwind default, 1024px) -> `small:`
          (the same 1024px in the project's four-tier taxonomy). Stacked
          single column below 1024, two columns at desktop. */}
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4 flex-1 mt-4">
        <AddAddress region={region} addresses={addresses} />
        {addresses.map((address) => {
          return (
            <EditAddress region={region} address={address} key={address.id} />
          )
        })}
      </div>
    </div>
  )
}

export default AddressBook
