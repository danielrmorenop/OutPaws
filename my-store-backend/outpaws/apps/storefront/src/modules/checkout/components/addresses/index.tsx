"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"
import { Heading } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

/**
 * P7 Step 5 — step 01 of the custody transfer, themed to the dossier card and
 * rebuilt for the phone.
 *
 * The starter kept every section of the funnel in the DOM at once: the open step
 * showed its form, the others showed their recorded values at `opacity-50
 * pointer-events-none`. On a 390px phone that read as four greyed-out slabs of
 * small text, and the only way back to a decision was a 60×17 "Back" link
 * (measured by tools/mobile-check.mjs). Here the closed step is a filed record —
 * the values in the artboard's label-over-value treatment, stacked on a phone
 * rather than the desktop `w-1/3` columns — with an EDIT action that is a real
 * 44px target (`edit-address-button` measured 25×22 before).
 *
 * The step number belongs to the step strip (`CheckoutSteps`); the two have to
 * say the same thing or the funnel reads as a lie.
 */
const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <section
      className="ds-card flex min-w-0 flex-col gap-4 small:p-7"
      data-testid="addresses-section"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Heading level="h2" className="ds-head !text-[0.8125rem]">
          01 &middot; Custody details
        </Heading>
        {!isOpen && cart?.shipping_address && (
          <button
            onClick={handleEdit}
            className="ml-auto inline-flex min-h-11 flex-none items-center border-[1.5px] border-dossier-ink bg-dossier-card px-4 font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink hover:bg-dossier-band focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
            data-testid="edit-address-button"
          >
            Edit
          </button>
        )}
      </div>

      {isOpen ? (
        <form action={formAction}>
          <ShippingAddress
            customer={customer}
            checked={sameAsBilling}
            onChange={toggleSameAsBilling}
            cart={cart}
          />

          {!sameAsBilling && (
            <div className="mt-8">
              <Heading level="h3" className="ds-head !mb-4">
                Billing address
              </Heading>

              <BillingAddress cart={cart} />
            </div>
          )}
          <SubmitButton
            className="mt-6 w-full"
            size="large"
            data-testid="submit-address-button"
          >
            Continue to delivery
          </SubmitButton>
          <ErrorMessage error={message} data-testid="address-error-message" />
        </form>
      ) : (
        <div className="flex flex-col gap-5 sm:flex-row sm:gap-8">
          {cart && cart.shipping_address ? (
            <>
              <div
                className="flex min-w-0 flex-1 flex-col sm:w-1/3"
                data-testid="shipping-address-summary"
              >
                <span className="ds-label">Deliver to</span>
                <span className="font-plex text-[0.9375rem] leading-[1.7] text-dossier-ink">
                  {cart.shipping_address.first_name}{" "}
                  {cart.shipping_address.last_name}
                  <br />
                  {cart.shipping_address.address_1}{" "}
                  {cart.shipping_address.address_2}
                  <br />
                  {cart.shipping_address.postal_code}{" "}
                  {cart.shipping_address.city}
                  <br />
                  {cart.shipping_address.country_code?.toUpperCase()}
                </span>
              </div>

              <div
                className="flex min-w-0 flex-1 flex-col sm:w-1/3"
                data-testid="shipping-contact-summary"
              >
                <span className="ds-label">Contact</span>
                <span className="font-plex text-[0.9375rem] leading-[1.7] break-words text-dossier-ink">
                  {cart.shipping_address.phone}
                  <br />
                  {cart.email}
                </span>
              </div>

              <div
                className="flex min-w-0 flex-1 flex-col sm:w-1/3"
                data-testid="billing-address-summary"
              >
                <span className="ds-label">Billing</span>
                <span className="font-plex text-[0.9375rem] leading-[1.7] break-words text-dossier-ink">
                  {sameAsBilling ? (
                    <>
                      Same as the delivery address.
                      <br />
                      <span className="text-dossier-ink-soft">
                        Untick &ldquo;same as shipping&rdquo; in EDIT to bill
                        somewhere else.
                      </span>
                    </>
                  ) : (
                    <>
                      {cart.billing_address?.first_name}{" "}
                      {cart.billing_address?.last_name}
                      <br />
                      {cart.billing_address?.address_1}{" "}
                      {cart.billing_address?.address_2}
                      <br />
                      {cart.billing_address?.postal_code}{" "}
                      {cart.billing_address?.city}
                      <br />
                      {cart.billing_address?.country_code?.toUpperCase()}
                    </>
                  )}
                </span>
              </div>
            </>
          ) : (
            <div>
              <Spinner />
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default Addresses
