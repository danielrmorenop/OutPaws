import { Metadata } from "next"
import { Suspense } from "react"

import VerifyAccount from "@modules/account/components/verify-account"

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Verify your email address to complete your registration.",
}

export default function VerifyAccountPage() {
  return (
    <div className="w-full flex justify-center px-8 py-12">
      {/* P7 Step 7 — fallback voice aligned with the component's 16px
          dossier ink copy while the Suspense boundary resolves. */}
      <Suspense
        fallback={
          <p className="text-base text-dossier-ink">
            Verifying your email...
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
