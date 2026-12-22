import TransferActions from "@modules/order/components/transfer-actions"
import TransferImage from "@modules/order/components/transfer-image"

/**
 * P7 Step 8 pass (transfer pages).
 *
 * Floors/voice: the starter column carried a 20px gray H1, body copy on
 * the `Text` utility whose `txt-medium` class is not defined anywhere (it
 * silently fell back to inherited size), and gray hairlines — none of it
 * on the floors, none of it in the dossier palette. The H1 now rides the
 * Step 7 stencil pattern (32px; the floor is 28) and the reading copy sits
 * on the 16px floor. The block stays phone-first: full width with edge
 * padding on phones; the `small:` breakpoint restores the desktop column
 * (w-2/5 mx-auto mt-10 mb-20) exactly as it shipped.
 *
 * Honesty: the buttons below call the real token-gated store routes
 * (POST /store/orders/:id/transfer/accept|decline). The request that puts
 * an order here runs requestOrderTransferWorkflow, which stores the token
 * on the order-change action and emits TRANSFER_REQUESTED — it sends no
 * email, and this deployment has no email provider, so nobody can actually
 * receive a link yet. The copy describes the flow without promising
 * delivery. The store request endpoint is guest -> registered: an order
 * that already belongs to the requesting customer is rejected outright.
 */
export default async function TransferPage({
  params,
}: {
  params: { id: string; token: string }
}) {
  const { id, token } = params

  return (
    <div className="flex flex-col gap-y-4 items-start w-full px-4 sm:px-6 small:w-2/5 small:mx-auto mt-10 mb-20">
      <TransferImage />
      <div className="flex flex-col gap-y-6 w-full">
        <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          Order transfer request
        </h1>
        <p className="font-plex text-base leading-6 text-dossier-ink-soft">
          You&apos;ve received a request to transfer ownership of order {id}.
          If you requested this transfer, you can approve or decline it below.
        </p>
        {/* starter gray hairline -> the dossier ink rule (1.5px solid ink,
            the same rule .ds-head runs out of its right side). */}
        <div className="w-full border-b-[1.5px] border-dossier-ink" />
        <p className="font-plex text-base leading-6 text-dossier-ink-soft">
          If you accept, ownership of the order moves to the account tied to
          this request.
        </p>
        <p className="font-plex text-base leading-6 text-dossier-ink-soft">
          If you do not recognize this request, no action is required — the
          order stays with its current owner.
        </p>
        <div className="w-full border-b-[1.5px] border-dossier-ink" />
        <TransferActions id={id} token={token} />
      </div>
    </div>
  )
}