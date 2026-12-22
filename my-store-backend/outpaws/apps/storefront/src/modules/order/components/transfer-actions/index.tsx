"use client"

import { acceptTransferRequest, declineTransferRequest } from "@lib/data/orders"
import { Button } from "@modules/common/components/ui"
import { useState } from "react"

type TransferStatus = "pending" | "success" | "error"

/**
 * P7 Step 8 pass (transfer pages).
 *
 * The two buttons already ride the Step 5 dossier Button (44px min-height,
 * 15px mono labels — both above the floors); the state machine is kept.
 * What changed: the raw `{errorMessage}` (whatever the backend threw, in
 * red 14px `Text`) is replaced by a styled, honest failure state in dossier
 * voice on the 16px floor, and the success lines dropped the starter's
 * emerald `Text` (whose `txt-medium` class is not defined — it fell back to
 * inherited size) for 16px dossier-navy mono. The button row stacks on
 * phones and restores side-by-side at `sm:` — the desktop structure ships
 * unchanged.
 *
 * Honesty: both handlers call the real token-gated store routes
 * (POST /store/orders/:id/transfer/accept|decline). The token these pages
 * are handed arrives by email in a real flow; this deployment has no email
 * provider, so nobody can actually receive a link yet.
 */
const TransferActions = ({ id, token }: { id: string; token: string }) => {
  const [status, setStatus] = useState<{
    accept: TransferStatus | null
    decline: TransferStatus | null
  } | null>({
    accept: null,
    decline: null,
  })

  const acceptTransfer = async () => {
    setStatus({ accept: "pending", decline: null })

    const { success } = await acceptTransferRequest(id, token)

    setStatus({ accept: success ? "success" : "error", decline: null })
  }

  const declineTransfer = async () => {
    setStatus({ accept: null, decline: "pending" })

    const { success } = await declineTransferRequest(id, token)

    setStatus({ accept: null, decline: success ? "success" : "error" })
  }

  const failed = status?.accept === "error" || status?.decline === "error"

  return (
    <div className="flex flex-col gap-y-4">
      {status?.accept === "success" && (
        <p className="font-plex font-bold text-base text-dossier-navy">
          Order transferred.
        </p>
      )}
      {status?.decline === "success" && (
        <p className="font-plex font-bold text-base text-dossier-navy">
          Order transfer declined.
        </p>
      )}
      {status?.accept !== "success" && status?.decline !== "success" && (
        <div className="flex flex-col sm:flex-row gap-y-3 gap-x-4">
          <Button
            size="large"
            onClick={acceptTransfer}
            isLoading={status?.accept === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            Accept transfer
          </Button>
          <Button
            size="large"
            variant="secondary"
            onClick={declineTransfer}
            isLoading={status?.decline === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            Decline transfer
          </Button>
        </div>
      )}
      {failed && (
        /* Raw error dump -> a styled, honest failure state: what the
           customer can do about it, in customer terms, on the 16px floor. */
        <div className="ds-card flex flex-col gap-y-2 w-full">
          <p className="ds-head">Action not completed</p>
          <p className="font-plex text-base leading-6 text-dossier-ink">
            We couldn&apos;t complete this transfer action. The link may be
            invalid, already used, or the request may have been canceled — a
            transfer works once, from the link tied to the request.
          </p>
        </div>
      )}
    </div>
  )
}

export default TransferActions