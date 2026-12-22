"use client"
import { createTransferRequest } from "@lib/data/orders"
import { CheckCircleMiniSolid, XCircleSolid } from "@medusajs/icons"
import { IconButton } from "@modules/common/components/ui"
import Input from "@modules/common/components/input"
import { useActionState } from "react"
// TODO: Re-add Toaster component when needed
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { useEffect, useState } from "react"

/**
 * P7 Step 7 pass.
 *
 * Floors/voice: the section heading was a 14px starter `Heading`, the
 * explainer was 12px (`text-small-regular`), and the field was the STARTER
 * ui `Input` (14px, 40px tall, gray box) — not the dossier `.fld` Input the
 * rest of the account forms ride. The success block carried `text-medim-pl`,
 * which is not a Tailwind class at all (typo; silently fell back to 14px).
 *
 * Honesty: the success copy read "Transfer request email sent to {email}".
 * `createTransferRequest` calls the real store endpoint
 * `POST /store/orders/:id/transfer/request`, which runs
 * `requestOrderTransferWorkflow` — it records an order change with status
 * REQUESTED and emits an event. It sends no email (no notification step in
 * the workflow, and this deployment has no email provider configured), so
 * the promise was false. The copy now says what actually happens: the
 * request is recorded, and the order connects to the account once the
 * request is accepted. Acceptance goes through the token-gated store route
 * `POST /store/orders/:id/transfer/accept`; this storefront ships no UI for
 * it, so nothing more happens from this form on its own.
 */
export default function TransferRequestForm() {
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) {
      setShowSuccess(true)
    }
  }, [state.success, state.order])

  return (
    <div className="flex flex-col gap-y-4 w-full">
      <div className="grid sm:grid-cols-2 items-center gap-x-8 gap-y-4 w-full">
        <div className="flex flex-col gap-y-1">
          {/* 14px starter heading -> the Step 5 `.ds-head` mono eyebrow with
              its ink rule (13px, the floor). */}
          <h3 className="ds-head">Order transfers</h3>
          <p className="text-base text-dossier-ink-soft">
            Can&apos;t find the order you are looking for?
            <br /> Connect an order to your account.
          </p>
        </div>
        <form
          action={formAction}
          className="flex flex-col gap-y-1 sm:items-end"
        >
          <div className="flex flex-col gap-y-2 w-full">
            {/* Starter box input (14px / 40px) -> the dossier `.fld` Input
                (16px, ds-label eyebrow) used by every other account form. */}
            <Input label="Order ID" name="order_id" data-testid="order-id-input" />
            <SubmitButton
              variant="secondary"
              size="small"
              className="w-fit whitespace-nowrap self-end"
            >
              Request transfer
            </SubmitButton>
          </div>
        </form>
      </div>
      {/* 16px dossier stamp instead of 12px/14px rose starter text. */}
      {!state.success && state.error && (
        <p className="font-plex text-base font-medium text-dossier-stamp text-right">
          {state.error}
        </p>
      )}
      {showSuccess && (
        <div className="ds-card flex justify-between items-center gap-4 w-full self-stretch">
          <div className="flex gap-x-3 items-center min-w-0">
            <CheckCircleMiniSolid className="w-5 h-5 text-dossier-navy flex-none" />
            <div className="flex flex-col gap-y-1 min-w-0">
              <p className="font-plex font-bold text-[0.9375rem] text-dossier-ink break-words">
                Transfer for order {state.order?.id} requested
              </p>
              <p className="font-plex text-[0.8125rem] text-dossier-ink-soft">
                The order connects to your account once the request is accepted.
              </p>
            </div>
          </div>
          {/* The starter close icon button measured ~32px (p-2 + 16px icon);
              min-h/w-11 brings it to the 44px floor. */}
          <IconButton
            className="min-h-11 min-w-11 flex-none"
            onClick={() => setShowSuccess(false)}
          >
            <XCircleSolid className="w-5 h-5 text-dossier-ink-soft" />
          </IconButton>
        </div>
      )}
    </div>
  )
}