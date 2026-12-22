"use client"

import { HttpTypes } from "@medusajs/types"
import { Heading, clx } from "@modules/common/components/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import PaymentButton from "../payment-button"

/**
 * P7 Step 5 — step 04, the end of the custody transfer.
 *
 * The starter called this "Review" at 30px white-on-white with a wall of legal
 * boilerplate that named another brand ("Medusa Store's Privacy Policy") — an
 * artifact of the starter, not a policy of this shop, so the copy now names our
 * own terms. The action is the artboard's keycap (see `PaymentButton`), which is
 * the largest thing on the page and a 50px cap on the phone / 104px on desktop.
 *
 * When this step is not the open one, the card shows its status and a real 44px
 * way to get here, instead of the starter's greyed-out, `pointer-events-none`
 * heading that could not be clicked at all.
 */
const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
    ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
      ?.length > 0 &&
    cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (!!cart.payment_collection || paidByGiftcard)

  return (
    <section
      className="ds-card flex min-w-0 flex-col gap-4 small:p-7"
      data-testid="review-section"
    >
      <Heading
        level="h2"
        className={clx("ds-head !text-[0.8125rem]", {
          "opacity-50": !previousStepsCompleted,
        })}
      >
        04 &middot; Custody
      </Heading>

      {isOpen && previousStepsCompleted && (
        <>
          <p className="font-plex text-base leading-[1.7] text-dossier-ink">
            {/* Owner-chosen wording (2026-12-22 legal-pages commission): the
                sentence now names the three policies that EXIST as real pages
                (/content/privacy-policy, /content/terms-of-use,
                /content/shipping-policy) instead of the starter's phantom
                "returns policy". Left unlinked on purpose: this is an ENFORCED
                checkout route, and inline prose links measure under the 44 px
                tap floor — the footer and the pages themselves carry the links. */}
            Executing the transfer means you have read and accepted our Privacy
            Policy, Terms of Use and Shipping Policy, and that the details
            above are right. The case file is then filed and the sleeve is
            booked out of the locker.
          </p>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}

      {!isOpen && (
        <div className="flex min-w-0 flex-col gap-3 small:flex-row small:items-center">
          <div className="ds-rw w-full min-w-0 small:flex-1">
            <span>Status</span>
            <span data-testid="review-status">
              {previousStepsCompleted ? "Ready to execute" : "Needs a step"}
            </span>
          </div>
          <button
            type="button"
            disabled={!previousStepsCompleted}
            onClick={() =>
              router.replace(`${pathname}?step=review`, { scroll: false })
            }
            className="inline-flex min-h-11 w-full flex-none items-center justify-center border-[1.5px] border-dossier-ink bg-dossier-card px-4 font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink hover:bg-dossier-band disabled:cursor-not-allowed disabled:opacity-50 small:w-auto"
            data-testid="edit-review-button"
          >
            Review and execute
          </button>
        </div>
      )}
    </section>
  )
}

export default Review
