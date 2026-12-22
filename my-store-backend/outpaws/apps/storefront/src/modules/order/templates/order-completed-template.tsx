import { Heading } from "@modules/common/components/ui"
import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  /* P7 Step 8 — the post-purchase landing joins the phone floors, in the
     same shape Step 7 used on the account overview: a PHONE tree that is
     the default, and the starter desktop tree kept line-for-line below it
     behind `hidden small:block` (its pixels at 1440/1280 stay byte-identical;
     the only desktop change is the required 100vh→dvh step on this file's
     height). The phone tree stacks in the dossier voice (.ds-card / .ds-head
     / .ds-rw / .ds-label) with the Step 6/7 stencil H1 pattern, and it says
     only what is true: the order is on file with its number, what it
     contains, and the two things a customer can genuinely do next — view
     the order in their account, and request a transfer (the transfer request
     endpoint is real; the request form itself lives on /account/orders).
     No email promise (this deployment has no email provider), no payment
     capture claim, no returns or verification claim.
     The phone tree renders its own record/contents/delivery rows from the
     order prop instead of the shared Items/CartTotals/ShippingDetails/
     OrderDetails/Help components: those files belong to the order-details
     worker's set and are being reworked in parallel — the floor and honesty
     fixes that belong inside them (OrderDetails' "we have sent the order
     confirmation details" email promise, Help's "Returns & Exchanges" link
     and its 18px link rows, CartTotals' 14px rows) are reported to the
     orchestrator instead of edited here. */
  return (
    <div className="py-6 min-h-[calc(100dvh-64px)]">
      <div className="content-container flex flex-col justify-center items-center gap-y-10 max-w-4xl h-full w-full">
        {isOnboarding && <OnboardingCta orderId={order.id} />}

        {/* PHONE tree — the default below `small:` */}
        <div
          className="small:hidden w-full px-4 sm:px-6 pb-8 flex flex-col gap-5"
          data-testid="order-confirmed-phone"
        >
          <header className="flex flex-col gap-y-1">
            <span className="ds-label">Order record</span>
            <h1
              className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase text-dossier-ink"
              data-testid="confirmed-h1-phone"
            >
              Thank you!
            </h1>
            <p className="font-plex text-base text-dossier-ink">
              Your order was placed successfully and is on file.
            </p>
          </header>

          <section className="ds-card" data-testid="order-record-phone">
            <h2 className="ds-head !mb-4">Order on file</h2>
            <span className="ds-label">Order no.</span>
            <div
              className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase"
              data-testid="order-display-id-phone"
            >
              #{order.display_id}
            </div>
            <div className="ds-rw mt-3">
              <span>Date placed</span>
              <span
                className="font-bold"
                data-testid="order-date-phone"
                data-value={new Date(order.created_at).toDateString()}
              >
                {new Date(order.created_at).toDateString()}
              </span>
            </div>
            <div className="ds-rw">
              <span>Placed for</span>
              <span
                className="font-bold break-all"
                data-testid="order-email-phone"
                data-value={order.email}
              >
                {order.email}
              </span>
            </div>
            <div className="ds-rw ds-rw--total">
              <span>Total</span>
              <span
                className="font-bold"
                data-testid="order-grand-total-phone"
                data-value={order.total}
              >
                {convertToLocale({
                  amount: order.total,
                  currency_code: order.currency_code,
                })}
              </span>
            </div>
          </section>

          <section className="ds-card" data-testid="order-contents-phone">
            <h2 className="ds-head !mb-4">What's in it</h2>
            {order.items?.length ? (
              <div className="flex flex-col">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="ds-rw"
                    data-testid="order-item-phone"
                    data-value={item.title}
                  >
                    <span>
                      {item.title} x{item.quantity}
                    </span>
                    <span className="font-bold">
                      {convertToLocale({
                        amount: item.unit_price ?? item.total ?? 0,
                        currency_code: order.currency_code,
                      })}
                    </span>
                  </div>
                ))}
                <div className="ds-rw mt-2">
                  <span>Item subtotal</span>
                  <span data-testid="order-item-subtotal-phone">
                    {convertToLocale({
                      amount: order.item_subtotal ?? 0,
                      currency_code: order.currency_code,
                    })}
                  </span>
                </div>
                <div className="ds-rw">
                  <span>Shipping</span>
                  <span data-testid="order-shipping-phone">
                    {convertToLocale({
                      amount: order.shipping_subtotal ?? 0,
                      currency_code: order.currency_code,
                    })}
                  </span>
                </div>
                {/* discount_total is the field StoreOrder actually carries
                    (discount_subtotal is not on the type — the starter's
                    CartTotals reads it off the same order object and gets
                    undefined here) */}
                {!!order.discount_total && (
                  <div className="ds-rw">
                    <span>Discount</span>
                    <span data-testid="order-discount-phone">
                      -
                      {convertToLocale({
                        amount: order.discount_total,
                        currency_code: order.currency_code,
                      })}
                    </span>
                  </div>
                )}
                <div className="ds-rw">
                  <span>Taxes</span>
                  <span data-testid="order-taxes-phone">
                    {convertToLocale({
                      amount: order.tax_total ?? 0,
                      currency_code: order.currency_code,
                    })}
                  </span>
                </div>
                <div className="ds-rw ds-rw--total">
                  <span>Total</span>
                  <span
                    className="font-bold"
                    data-testid="order-contents-total-phone"
                    data-value={order.total}
                  >
                    {convertToLocale({
                      amount: order.total,
                      currency_code: order.currency_code,
                    })}
                  </span>
                </div>
              </div>
            ) : (
              <p className="font-plex text-base text-dossier-ink-soft">
                No line items are recorded on this order.
              </p>
            )}
          </section>

          {order.shipping_address && (
            <section className="ds-card" data-testid="order-delivery-phone">
              <h2 className="ds-head !mb-4">Delivery</h2>
              <div className="ds-rw">
                <span>Ship to</span>
                <span
                  className="font-bold"
                  data-testid="shipping-address-phone"
                >
                  {[order.shipping_address.first_name, order.shipping_address.last_name]
                    .filter(Boolean)
                    .join(" ")}
                </span>
              </div>
              <div className="ds-rw">
                <span>Address</span>
                <span className="font-bold break-all">
                  {[order.shipping_address.address_1, order.shipping_address.address_2]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
              <div className="ds-rw">
                <span>City / ZIP</span>
                <span className="font-bold">
                  {[order.shipping_address.city, order.shipping_address.postal_code]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
              <div className="ds-rw">
                <span>Country</span>
                <span className="font-bold">
                  {order.shipping_address.country_code?.toUpperCase()}
                </span>
              </div>
              {order.shipping_methods?.[0] && (
                <div className="ds-rw">
                  <span>Method</span>
                  <span
                    className="font-bold"
                    data-testid="shipping-method-phone"
                  >
                    {order.shipping_methods[0].name} (
                    {convertToLocale({
                      amount: order.shipping_methods[0].total ?? 0,
                      currency_code: order.currency_code,
                    })}
                    )
                  </span>
                </div>
              )}
              <div className="ds-rw">
                <span>Contact</span>
                <span className="font-bold break-all">
                  {[order.shipping_address.phone, order.email]
                    .filter(Boolean)
                    .join(" / ")}
                </span>
              </div>
            </section>
          )}

          <PaymentDetails order={order} />

          <section data-testid="order-next-steps-phone">
            <h2 className="ds-head !mb-4">Next steps</h2>
            <p className="font-plex text-base text-dossier-ink mb-3">
              This order is recorded here with its number. You can view it in
              your account orders, where you can also request a transfer.
            </p>
            {/* the anchor itself is the 44px target (.ds-opt min-height), so
                there is no Button-in-inline-<a> rect to fix */}
            <LocalizedClientLink
              href="/account/orders"
              className="ds-opt w-full"
              data-testid="account-orders-link-phone"
            >
              <span className="font-bold">View orders in your account</span>
              <span aria-hidden="true">→</span>
            </LocalizedClientLink>
          </section>
        </div>

        {/* DESKTOP tree — the starter layout, every line kept as it was
            today; only the wrapper's visibility classes are new, and the
            dvh step on the height lives on the outer div above. */}
        <div className="hidden small:block w-full">
          <div
            className="flex flex-col gap-4 max-w-4xl h-full bg-white w-full py-10"
            data-testid="order-complete-container"
          >
            <Heading
              level="h1"
              className="flex flex-col gap-y-3 text-ui-fg-base text-3xl mb-4"
            >
              <span>Thank you!</span>
              <span>Your order was placed successfully.</span>
            </Heading>
            <OrderDetails order={order} />
            <Heading level="h2" className="flex flex-row text-3xl-regular">
              Summary
            </Heading>
            <Items order={order} />
            <CartTotals totals={order} />
            <ShippingDetails order={order} />
            <PaymentDetails order={order} />
            <Help />
          </div>
        </div>
      </div>
    </div>
  )
}