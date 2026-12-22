import { Metadata } from "next"

import ProfilePhone from "@modules/account/components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import { notFound } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Profile",
  description: "View and update your profile information.",
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        {/* P7 Step 7 — joins the display stencil family (Step 6 pattern;
            `text-2xl-semi` sat under the 28px H1 floor). */}
        <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          Profile
        </h1>
        {/* Copy rewritten against what the page actually renders: the
            password editor is commented out below AND its action is an
            unimplemented stub (`console.info`), so the old promise to
            "change your password" was removed rather than kept. The email
            row is read-only (the backend has no email-update field), so the
            copy says so instead of implying it is editable. */}
        <p className="text-base text-dossier-ink-soft">
          View and update your profile. Your name, phone number, and billing
          address save to your customer record. Your email is tied to your
          login and cannot be changed here.
        </p>
      </div>
      <div className="flex flex-col gap-y-8 w-full">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
        <Divider />
        {/* <ProfilePassword customer={customer} />
        <Divider /> */}
        <ProfileBillingAddress customer={customer} regions={regions} />
      </div>
    </div>
  )
}

const Divider = () => {
  // Starter gray-200 hairline -> a soft dossier-ink rule on the paper.
  return <div className="w-full h-px bg-dossier-ink/20" />
}
