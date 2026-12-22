"use client"

import {
  deleteCustomerAddress,
  updateCustomerAddress,
} from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { stateLabel } from "@lib/us-states"
import { PencilSquare as Edit, Trash } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import CountrySelect from "@modules/checkout/components/country-select"
import StateSelect from "@modules/checkout/components/state-select"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Modal from "@modules/common/components/modal"
import { Button, Heading, clx } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import React, { useActionState, useEffect, useState } from "react"

type EditAddressProps = {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
  isActive?: boolean
}

const EditAddress: React.FC<EditAddressProps> = ({
  region,
  address,
  isActive = false,
}) => {
  const [removing, setRemoving] = useState(false)
  const [successState, setSuccessState] = useState(false)
  const { state, open, close: closeModal } = useToggleState(false)

  const [formState, formAction] = useActionState(updateCustomerAddress, {
    success: false,
    error: null,
  } as { success: boolean; error: string | null })

  const close = () => {
    setSuccessState(false)
    closeModal()
  }

  useEffect(() => {
    if (successState) {
      close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successState])

  useEffect(() => {
    if (formState.success) {
      setSuccessState(true)
    }
  }, [formState])

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  return (
    <>
      {/* P7 Step 7 — the card takes the Step 5 `.ds-card` skin (ink border,
          card fill, offset shadow) instead of the starter gray border. The
          name/company/lines were 12–13px starter Inter; the Edit/Remove
          buttons were bare `<button>`s at 12px with ~20px taps. Now mono
          16px data rows and 44px dossier Buttons. */}
      <div
        className={clx(
          "ds-card flex flex-col justify-between min-h-[220px] h-full w-full transition-colors",
          {
            "border-dossier-navy": isActive,
          }
        )}
        data-testid="address-container"
      >
        <div className="flex flex-col">
          {/* Card name = the design's `.nm` catalogue label (Step 4 archive
              precedent): mono bold uppercase, 19px on the phone grid / 17px
              at desktop, and `data-label` so the harness's 24px display-H2
              floor steps aside for a label inside a bordered record card —
              the same exemption `.ds-head` gets. The 13px label floor still
              applies and 17px clears it with room. */}
          <h2
            data-label="address-card-name"
            className="font-plex text-[1.1875rem] font-bold tracking-[0.06em] uppercase small:text-[1.0625rem] text-dossier-ink text-left"
            data-testid="address-name"
          >
            {address.first_name} {address.last_name}
          </h2>
          {address.company && (
            <p
              className="font-plex text-[0.8125rem] text-dossier-ink-soft"
              data-testid="address-company"
            >
              {address.company}
            </p>
          )}
          <div className="flex flex-col text-left font-plex text-[1rem] text-dossier-ink mt-2">
            <span data-testid="address-address">
              {address.address_1}
              {address.address_2 && <span>, {address.address_2}</span>}
            </span>
            <span data-testid="address-postal-city">
              {address.postal_code}, {address.city}
            </span>
            <span data-testid="address-province-country">
              {address.province && `${stateLabel(address.province)}, `}
              {address.country_code?.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-x-4 mt-3">
          <Button
            variant="transparent"
            size="small"
            className="gap-x-2"
            onClick={open}
            data-testid="address-edit-button"
          >
            <Edit />
            Edit
          </Button>
          <Button
            variant="transparent"
            size="small"
            className="gap-x-2"
            onClick={removeAddress}
            data-testid="address-delete-button"
          >
            {removing ? <Spinner /> : <Trash />}
            Remove
          </Button>
        </div>
      </div>

      <Modal isOpen={state} close={close} data-testid="edit-address-modal">
        <Modal.Title>
          {/* Display voice, the Step 6 stencil pattern scaled to the dialog.
              The shared Modal skin (white panel, 20px close X) is outside
              this file set — flagged to the orchestrator separately. */}
          <Heading className="mb-2 font-stencil !text-[1.75rem] leading-[1.05] tracking-[0.01em] uppercase text-dossier-ink">
            Edit address
          </Heading>
        </Modal.Title>
        <form action={formAction}>
          <input type="hidden" name="addressId" value={address.id} />
          <Modal.Body>
            <div className="grid grid-cols-1 gap-y-2">
              <div className="grid grid-cols-2 gap-x-2">
                <Input
                  label="First name"
                  name="first_name"
                  required
                  autoComplete="given-name"
                  defaultValue={address.first_name || undefined}
                  data-testid="first-name-input"
                />
                <Input
                  label="Last name"
                  name="last_name"
                  required
                  autoComplete="family-name"
                  defaultValue={address.last_name || undefined}
                  data-testid="last-name-input"
                />
              </div>
              <Input
                label="Company"
                name="company"
                autoComplete="organization"
                defaultValue={address.company || undefined}
                data-testid="company-input"
              />
              <Input
                label="Address"
                name="address_1"
                required
                autoComplete="address-line1"
                defaultValue={address.address_1 || undefined}
                data-testid="address-1-input"
              />
              <Input
                label="Apartment, suite, etc."
                name="address_2"
                autoComplete="address-line2"
                defaultValue={address.address_2 || undefined}
                data-testid="address-2-input"
              />
              <div className="grid grid-cols-[144px_1fr] gap-x-2">
                <Input
                  label="Postal code"
                  name="postal_code"
                  required
                  autoComplete="postal-code"
                  defaultValue={address.postal_code || undefined}
                  data-testid="postal-code-input"
                />
                <Input
                  label="City"
                  name="city"
                  required
                  autoComplete="locality"
                  defaultValue={address.city || undefined}
                  data-testid="city-input"
                />
              </div>
              <StateSelect
                name="province"
                autoComplete="address-level1"
                defaultValue={address.province || undefined}
                required
                placeholder="Province / State"
                data-testid="state-select"
              />
              <CountrySelect
                name="country_code"
                region={region}
                required
                autoComplete="country"
                defaultValue={address.country_code || undefined}
                data-testid="country-select"
              />
              <Input
                label="Phone"
                name="phone"
                autoComplete="phone"
                defaultValue={address.phone || undefined}
                data-testid="phone-input"
              />
            </div>
            {/* 12px rose-500 -> 16px dossier stamp; backend error strings
                run long and must stay readable. */}
            {formState.error && (
              <div className="font-plex text-base font-medium text-dossier-stamp py-2">
                {formState.error}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <div className="flex gap-3 mt-6">
              <Button
                type="reset"
                variant="secondary"
                onClick={close}
                data-testid="cancel-button"
              >
                Cancel
              </Button>
              <SubmitButton data-testid="save-button">Save</SubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default EditAddress
