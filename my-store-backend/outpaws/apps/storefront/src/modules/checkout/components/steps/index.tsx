"use client"

import { HttpTypes } from "@medusajs/types"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { clx } from "@modules/common/components/ui"

/**
 * P7 Step 5 — the custody-transfer step strip, ported from the tab row in
 * `Checkout.dc.html` (`01 CONTACT / 02 DELIVERY / 03 PAYMENT`, active tab filled
 * navy `#3F5F98`).
 *
 * Two deviations from the artboard, both deliberate:
 * - FOUR tabs, not three. The artboard draws three because it collapses the
 *   address and freight decisions into one "CUSTODY" panel; this app's funnel has
 *   four `?step=` sections (address, delivery, payment, review), and a strip that
 *   lies about the funnel is worse than one that does not match the artboard.
 * - The tabs are real links on the phone. The audit measured the starter's way
 *   back through the funnel as a 60×17 "Back" text link and a 25×22 "Edit" — both
 *   un-thumbable — and there was no way to jump from the review step back to the
 *   address without scrolling. Every tab is a 44px target.
 *
 * Completed steps show a dot; the step you are on is the navy fill. A step you
 * have not reached yet is still clickable (the sections below re-open in place),
 * but it is dimmed so the funnel reads in order.
 */

const STEPS = [
  { key: "address", num: "01", label: "Contact" },
  { key: "delivery", num: "02", label: "Delivery" },
  { key: "payment", num: "03", label: "Payment" },
  { key: "review", num: "04", label: "Custody" },
] as const

export default function CheckoutSteps({
  cart,
}: {
  cart: HttpTypes.StoreCart | null
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = searchParams.get("step") ?? "address"

  const reached = (key: string) => {
    if (key === "address") {
      return !!cart?.shipping_address?.address_1 && !!cart?.email
    }

    if (key === "delivery") {
      return (cart?.shipping_methods?.length ?? 0) > 0
    }

    if (key === "payment") {
      return !!cart?.payment_collection
    }

    return false
  }

  const goTo = (step: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("step", step)

    return `${pathname}?${params.toString()}`
  }

  return (
    <nav
      aria-label="Checkout steps"
      className="flex w-full min-w-0 flex-wrap gap-1.5"
      data-testid="checkout-steps"
    >
      {STEPS.map((step) => {
        const isActive = step.key === current
        const isDone = reached(step.key)

        return (
          // `pathname` from usePathname() is ALREADY locale-prefixed
          // (/us/checkout), so this is a plain next/link rather than
          // LocalizedClientLink, which would prefix it a second time.
          <Link
            key={step.key}
            href={goTo(step.key)}
            aria-current={isActive ? "step" : undefined}
            data-testid={`checkout-step-${step.key}`}
            className={clx(
              "inline-flex min-h-11 flex-1 basis-[calc(50%-0.375rem)] items-center gap-2 border-[1.5px] px-3 font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] no-underline small:basis-auto",
              isActive
                ? "border-dossier-navy bg-dossier-navy text-dossier-paper"
                : "border-dossier-ink bg-dossier-card text-dossier-ink hover:bg-dossier-band",
              !isActive && !isDone && "opacity-70"
            )}
          >
            <span className={clx("tabular-nums", isActive && "opacity-80")}>
              {step.num}
            </span>
            <span className="truncate">{step.label}</span>
            {isDone && (
              <span
                aria-hidden="true"
                className="ml-auto h-2 w-2 flex-none rounded-full bg-dossier-navy"
              />
            )}
          </Link>
        )
      })}
    </nav>
  )
}
