import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import CheckoutSteps from "@modules/checkout/components/steps"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Checkout | OutPaws",
}

/**
 * P7 Step 5 — the custody-transfer page, themed and fit for the phone.
 *
 * Port of the frame in `my-store-frontend/Checkout-html/Checkout.dc.html`: the
 * stencil title `CUSTODY TRANSFER` at 84px, the step tabs under it, and the
 * 1fr + 440px grid. The app had none of that — the starter put the funnel in
 * `grid-cols-1 small:grid-cols-[1fr_416px] gap-x-40` with no title at all, so a
 * phone reader scrolled into a wall of unlabeled white boxes and the only way to
 * move between decisions was scrolling.
 *
 * The strip carries FOUR steps, not the artboard's three, because the funnel
 * actually has four (see `CheckoutSteps`). Phone: one column, form first, the
 * money card directly under the header block; the `gap-x-40` (160px) of the
 * starter is a 1440-only value and is `small:` gap 56px here.
 */
export default async function Checkout() {
  const cart = await retrieveCart()

  if (!cart) {
    return notFound()
  }

  const customer = await retrieveCustomer()

  const itemCount = cart.items?.reduce((sum, item) => sum + (item.quantity ?? 0), 0) ?? 0

  return (
    <div className="page-frame w-full pb-24 pt-10">
      <header className="flex flex-col gap-4">
        <span className="ds-label">
          Custody transfer / {itemCount} {itemCount === 1 ? "item" : "items"} on
          the counter
        </span>
        <h1
          data-testid="checkout-page-title"
          className="font-stencil text-[2.25rem] leading-[1.05] tracking-[0.01em] sm:text-[3.25rem] small:text-[5.25rem]"
        >
          CUSTODY TRANSFER
        </h1>
        <p className="max-w-[38rem] font-plex text-base leading-[1.65] text-dossier-ink-soft">
          Four steps, in order. Each one files a record: who takes custody, where
          the sleeve goes, how it is settled, then the execution.
        </p>
        <CheckoutSteps cart={cart} />
      </header>

      <div className="mt-8 grid min-w-0 grid-cols-1 gap-6 small:mt-10 small:grid-cols-[1fr_27.5rem] small:gap-14">
        <div className="flex min-w-0 flex-col gap-5">
          <PaymentWrapper cart={cart}>
            <CheckoutForm cart={cart} customer={customer} />
          </PaymentWrapper>
        </div>

        <CheckoutSummary cart={cart} />
      </div>
    </div>
  )
}
