"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@modules/common/components/ui"
import { confirmEmailVerification } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type VerificationState = "verifying" | "success" | "error"

const VerifyAccount = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>("verifying")
  // Guard against the effect running twice in React Strict Mode, which would
  // consume the single-use token before the customer sees the result.
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current) {
      return
    }
    confirmed.current = true

    if (!token) {
      setState("error")
      return
    }

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="max-w-sm w-full flex flex-col items-center text-center gap-y-4"
      data-testid="verify-account-page"
    >
      {/* P7 Step 7 — `text-large-semi` sat under the 28px H1 floor; this
          joins the display stencil family (the Step 6 pattern at 32px). The
          body copy keeps its 16px size and moves onto the dossier ink. */}
      <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
        Email verification
      </h1>

      {state === "verifying" && (
        <p className="text-base text-dossier-ink">
          Verifying your email...
        </p>
      )}

      {state === "success" && (
        <>
          {/* Honest as written: the token goes to the real
              `sdk.auth.verification.confirm` endpoint. */}
          <p className="text-base text-dossier-ink">
            Your email is verified. You can now sign in to your account.
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="primary">Go to sign in</Button>
          </LocalizedClientLink>
        </>
      )}

      {state === "error" && (
        <>
          {/* The old copy ended "Sign in to receive a new verification
              email." That promise cannot be kept here: this deployment has
              no email provider configured, so a resend would not actually
              arrive. The copy now states only what is true — the token is
              dead — and the button leads to sign-in. */}
          <p className="text-base text-dossier-ink">
            This verification link is invalid or has expired.
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="secondary">Go to sign in</Button>
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default VerifyAccount
