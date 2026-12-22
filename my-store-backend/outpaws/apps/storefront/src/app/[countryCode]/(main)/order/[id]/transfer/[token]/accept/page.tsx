import { acceptTransferRequest } from "@lib/data/orders"
import TransferImage from "@modules/order/components/transfer-image"

/**
 * P7 Step 8 pass (transfer pages).
 *
 * Floors/voice: starter gray column; the H1 was 20px gray and misspelled
 * its headline word (twice), and the failure branch dumped the raw
 * `{error}` — whatever the backend threw — to the customer in red 14px.
 * The typo is fixed, the H1 rides the Step 7 stencil pattern (32px, floor
 * 28), and the reading copy sits on the 16px floor in dossier voice. The
 * block stays phone-first; `small:` restores the desktop column
 * (w-2/5 mx-auto mt-10 mb-20) exactly as it shipped.
 *
 * Honesty: this page runs the real token-gated route
 * POST /store/orders/:id/transfer/accept at render. Success means the
 * order-change was confirmed and the order now belongs to the account tied
 * to the request. The raw error is never shown — the failure state says in
 * customer terms what can go wrong. Note: the token that puts a customer
 * on this page arrives by email in a real flow, and this deployment has no
 * email provider, so nobody can actually receive a link yet.
 */
export default async function TransferPage({
  params,
}: {
  params: { id: string; token: string }
}) {
  const { id, token } = params

  const { success } = await acceptTransferRequest(id, token)

  return (
    <div className="flex flex-col gap-y-4 items-start w-full px-4 sm:px-6 small:w-2/5 small:mx-auto mt-10 mb-20">
      <TransferImage />
      <div className="flex flex-col gap-y-6 w-full">
        {success && (
          <>
            <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
              Order transferred
            </h1>
            <p className="font-plex text-base leading-6 text-dossier-ink-soft">
              Order {id} has been transferred to the new owner.
            </p>
          </>
        )}
        {!success && (
          /* Raw {error} dump -> a styled, honest failure state: what the
             customer can do about it, in customer terms, on the 16px floor. */
          <div className="ds-card flex flex-col gap-y-2 w-full">
            <p className="ds-head">Transfer not completed</p>
            <p className="font-plex text-base leading-6 text-dossier-ink">
              We couldn&apos;t complete this transfer. The link may be invalid,
              already used, or the request may have been canceled — a transfer
              works once, from the link tied to the request.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}