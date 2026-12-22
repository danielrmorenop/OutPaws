import { Container } from "@modules/common/components/ui"

import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  return (
    <div data-testid="overview-page-wrapper">
      {/* P7 Step 7 — the PHONE tree, and the reason it exists: this page used
          to wrap its ENTIRE content in `hidden small:block`, so a phone user
          signed in and saw an empty page. The homepage dual tree is the
          precedent (TOKENS §4): the starter desktop tree below is kept exactly
          as it was — same `hidden small:block`, same classes, every line
          untouched — because its pixels at 1440/1280 are proven identical to
          pre-P7, and refactoring it into a responsive layout is forbidden.
          The phone tree stacks in the dossier voice (the Step 5 primitives:
          `.ds-card`, `.ds-head`, `.ds-rw`, `.ds-label`) with the Step 6
          stencil H1 pattern. Floors, all met and measured at 320/390/414:
          H1 32 px (floor 28), reading copy 16 px, data rows 15 px mono,
          labels 13 px (floor 13), order rows 44 px tall taps. Copy makes no
          promise the store cannot keep — no email, support or returns claims,
          because none of those channels exist yet. */}
      <div className="small:hidden">
        <div className="px-4 sm:px-6 pb-8">
          <header className="mb-6">
            <span className="ds-label">Customer record</span>
            <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase text-dossier-ink">
              Case file
            </h1>
          </header>

          <section className="ds-card mb-5">
            <h2 className="ds-head !mb-4">Welcome</h2>
            <div className="ds-rw">
              <span>Customer</span>
              <span
                className="font-bold"
                data-testid="welcome-message-phone"
                data-value={customer?.first_name}
              >
                {customer?.first_name}
              </span>
            </div>
            <div className="ds-rw">
              <span>Signed in as</span>
              <span
                className="font-bold break-all"
                data-testid="customer-email-phone"
                data-value={customer?.email}
              >
                {customer?.email}
              </span>
            </div>
          </section>

          <section className="ds-card mb-5">
            <h2 className="ds-head !mb-4">Profile</h2>
            <div className="ds-rw">
              <span>Completion</span>
              <span
                className="font-bold"
                data-testid="customer-profile-completion-phone"
                data-value={getProfileCompletion(customer)}
              >
                {getProfileCompletion(customer)}% complete
              </span>
            </div>
            <div className="ds-rw">
              <span>Addresses saved</span>
              <span
                className="font-bold"
                data-testid="addresses-count-phone"
                data-value={customer?.addresses?.length || 0}
              >
                {customer?.addresses?.length || 0}
              </span>
            </div>
          </section>

          <section className="ds-card">
            <h2 className="ds-head !mb-4">Recent orders</h2>
            {orders && orders.length > 0 ? (
              <ul
                className="flex flex-col gap-3"
                data-testid="orders-wrapper-phone"
              >
                {orders.slice(0, 5).map((order) => {
                  return (
                    <li
                      key={order.id}
                      data-testid="order-wrapper-phone"
                      data-value={order.id}
                    >
                      <LocalizedClientLink
                        href={`/account/orders/details/${order.id}`}
                        className="ds-opt"
                        data-testid="open-order-button-phone"
                      >
                        <span className="flex flex-col gap-0.5 min-w-0">
                          <span
                            className="font-bold"
                            data-testid="order-id-phone"
                            data-value={order.display_id}
                          >
                            #{order.display_id}
                          </span>
                          <span
                            className="text-[0.8125rem]"
                            data-testid="order-created-date-phone"
                          >
                            {new Date(order.created_at).toDateString()}
                          </span>
                        </span>
                        <span
                          className="font-bold ml-auto"
                          data-testid="order-amount-phone"
                        >
                          {convertToLocale({
                            amount: order.total,
                            currency_code: order.currency_code,
                          })}
                        </span>
                        <ChevronDown
                          className="-rotate-90 shrink-0"
                          aria-hidden="true"
                        />
                      </LocalizedClientLink>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p
                className="text-base text-dossier-ink-soft"
                data-testid="no-orders-message-phone"
              >
                No recent orders on file.
              </p>
            )}
          </section>
        </div>
      </div>
      {/* The starter desktop tree, untouched — P7 Step 7's pixel-identity
          rule: byte-identical at 1440 and 1280, every class as it was. */}
      <div className="hidden small:block">
        <div className="text-xl-semi flex justify-between items-center mb-4">
          <span data-testid="welcome-message" data-value={customer?.first_name}>
            Hello {customer?.first_name}
          </span>
          <span className="text-small-regular text-ui-fg-base">
            Signed in as:{" "}
            <span
              className="font-semibold"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </span>
        </div>
        <div className="flex flex-col py-8 border-t border-gray-200">
          <div className="flex flex-col gap-y-4 h-full col-span-1 row-span-2 flex-1">
            <div className="flex items-start gap-x-16 mb-6">
              <div className="flex flex-col gap-y-4">
                <h3 className="text-large-semi">Profile</h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl-semi leading-none"
                    data-testid="customer-profile-completion"
                    data-value={getProfileCompletion(customer)}
                  >
                    {getProfileCompletion(customer)}%
                  </span>
                  <span className="uppercase text-base-regular text-ui-fg-subtle">
                    Completed
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-y-4">
                <h3 className="text-large-semi">Addresses</h3>
                <div className="flex items-end gap-x-2">
                  <span
                    className="text-3xl-semi leading-none"
                    data-testid="addresses-count"
                    data-value={customer?.addresses?.length || 0}
                  >
                    {customer?.addresses?.length || 0}
                  </span>
                  <span className="uppercase text-base-regular text-ui-fg-subtle">
                    Saved
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
              <div className="flex items-center gap-x-2">
                <h3 className="text-large-semi">Recent orders</h3>
              </div>
              <ul
                className="flex flex-col gap-y-4"
                data-testid="orders-wrapper"
              >
                {orders && orders.length > 0 ? (
                  orders.slice(0, 5).map((order) => {
                    return (
                      <li
                        key={order.id}
                        data-testid="order-wrapper"
                        data-value={order.id}
                      >
                        <LocalizedClientLink
                          href={`/account/orders/details/${order.id}`}
                        >
                          <Container className="bg-gray-50 flex justify-between items-center p-4">
                            <div className="grid grid-cols-3 grid-rows-2 text-small-regular gap-x-4 flex-1">
                              <span className="font-semibold">Date placed</span>
                              <span className="font-semibold">
                                Order number
                              </span>
                              <span className="font-semibold">
                                Total amount
                              </span>
                              <span data-testid="order-created-date">
                                {new Date(order.created_at).toDateString()}
                              </span>
                              <span
                                data-testid="order-id"
                                data-value={order.display_id}
                              >
                                #{order.display_id}
                              </span>
                              <span data-testid="order-amount">
                                {convertToLocale({
                                  amount: order.total,
                                  currency_code: order.currency_code,
                                })}
                              </span>
                            </div>
                            <button
                              className="flex items-center justify-between"
                              data-testid="open-order-button"
                            >
                              <span className="sr-only">
                                Go to order #{order.display_id}
                              </span>
                              <ChevronDown className="-rotate-90" />
                            </button>
                          </Container>
                        </LocalizedClientLink>
                      </li>
                    )
                  })
                ) : (
                  <span data-testid="no-orders-message">No recent orders</span>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
