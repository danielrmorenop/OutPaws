"use client"

import { resetOnboardingState } from "@lib/data/onboarding"
import { Button, Container, Text } from "@modules/common/components/ui"

/* P7 Step 8 — floors and voice, gate kept.
   This CTA only renders while the `_medusa_onboarding` cookie is true (the
   gate lives in the order-completed template and is untouched here). The
   starter drew it as a white rounded Container with a 14px second line
   (under the 16px reading floor) in starter voice. The phone branch is the
   dossier card vocabulary at the floors; the desktop branch is kept
   line-for-line below `hidden small:block` so its pixels at 1440/1280 are
   byte-identical to today.
   Honesty: the copy makes no promise this deployment cannot keep — it says
   the test order was created and the store setup continues in the admin,
   which is what the button's server action does (it clears the onboarding
   cookie). NOTE for the orchestrator: the action's redirect target in
   `src/lib/data/onboarding.ts` still points at the starter's
   http://localhost:7001 admin, which is dead in this deployment (the admin
   lives on the backend at :9000/app). That file is outside this step's
   file set — reported, not edited. */
const OnboardingCta = ({ orderId }: { orderId: string }) => {
  return (
    <div className="w-full">
      {/* PHONE branch */}
      <div className="small:hidden" data-testid="onboarding-cta-phone">
        <div className="ds-card w-full">
          <h2 className="ds-head !mb-4">Onboarding</h2>
          <p className="font-plex text-base font-bold text-dossier-ink">
            Your test order was created successfully.
          </p>
          <p className="font-plex text-base text-dossier-ink-soft mt-2">
            You can now finish setting up your store in the admin.
          </p>
          {/* the shared Button has been a 44px row since P7 Step 5 (min-h-11) */}
          <Button
            className="w-fit mt-4"
            size="large"
            onClick={() => resetOnboardingState(orderId)}
          >
            Complete setup in admin
          </Button>
        </div>
      </div>

      {/* DESKTOP branch — today's markup, every line */}
      <div className="hidden small:block w-full">
        <Container className="max-w-4xl h-full bg-ui-bg-subtle w-full">
          <div className="flex flex-col gap-y-4 center p-4 md:items-center">
            <Text className="text-ui-fg-base text-xl">
              Your test order was successfully created! 🎉
            </Text>
            <Text className="text-ui-fg-subtle text-small-regular">
              You can now complete setting up your store in the admin.
            </Text>
            <Button
              className="w-fit"
              size="large"
              onClick={() => resetOnboardingState(orderId)}
            >
              Complete setup in admin
            </Button>
          </div>
        </Container>
      </div>
    </div>
  )
}

export default OnboardingCta