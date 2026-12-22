import { declineTransferRequest } from "@lib/data/orders"
import TransferImage from "@modules/order/components/transfer-image"

/**
 * P7 Step 8 pass (transfer pages).
 *
 * Same treatment as the sibling accept page: starter gray column -> the
 * Step 7 stencil H1 (32px, floor 28) and 16px dossier reading copy; the
 * raw `{error}` dump to the customer is replaced by a styled, honest
 * failure state. The block stays phone-first; `small:` restores the
 * desktop column (w-2/5 mx-auto mt-10 mb-20) exactly as it shipped.
 *
 * Honesty: this page runs the real token-gated route
 * POST /store/orders/:id/transfer/decline at render. Success means the
 * pending request was declined and the order stays with its current
 * owner. The token that puts a customer on this page arrives by email in
 * a real flow, and this deployment has no email provider, so nobody can
 * actually receive a link yet.
 */
export default async function TransferPage({
  params,
}: {
  params: { id: string; token: string }
}) {
  const { id, token } = params

  const { success } = await declineTransferRequest(id, token)

  return (
    <div className="flex flex-col gap-y-4 items-start w-full px-4 sm:px-6 small:w-2/5 small:mx-auto mt-10 mb-20">
      <TransferImage />
      <div className="flex flex-col gap-y-6 w-full">
        {success && (
          <>
            <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
              Order transfer declined
            </h1>
            <p className="font-plex text-base leading-6 text-dossier-ink-soft">
              Transfer of order {id} has been declined. The order stays with
              its current owner.
            </p>
          </>
        )}
        {!success && (
          /* Raw {error} dump -> a styled, honest failure state: what the
             customer can do about it, in customer terms, on the 16px floor. */
          <div className="ds-card flex flex-col gap-y-2 w-full">
            <p className="ds-head">Transfer not declined</p>
            <p className="font-plex text-base leading-6 text-dossier-ink">
              We couldn&apos;t decline this transfer. The link may be invalid,
              already used, or the request may have been accepted or canceled
              already — a transfer link works once.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}