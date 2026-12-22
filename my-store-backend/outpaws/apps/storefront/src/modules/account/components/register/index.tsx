"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { signup } from "@lib/data/customer"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="max-w-sm flex flex-col items-center"
      data-testid="register-page"
    >
      {/* P7 Step 6 — same enforced floors as login: stencil display H1 at 32 px,
          reading copy at the 16 px body token. */}
      <h1 className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase mb-6">
        Become a member
      </h1>
      <p className="text-center text-base text-ui-fg-base mb-4">
        Create your profile to open a case file.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-4 text-center text-base text-ui-fg-base bg-ui-bg-subtle border border-ui-border-base rounded-rounded p-4"
          data-testid="register-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please check your inbox to verify your email, then sign in.
        </div>
      )}
      <form className="w-full flex flex-col" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        {/* Legal links — Step 9's history, now completed. Step 9 dropped the
            two /content/* starter links because the pages they pointed at did
            not exist (404, the same family as the customer-service and
            /contact drops), and inventing legal copy would be dishonest. The
            owner commissioned real drafts on 2026-12-22, reviewed and approved
            them BEFORE this wiring, and the pages now exist at
            /content/privacy-policy and /content/terms-of-use — the same route
            shape the starter links used, so the references restore as-is.
            The data sentence stays exactly as Step 9 worded it (it is true),
            and the links join it. Both links carry inline-block + padding so
            their tap boxes clear the 44 px floor on this ENFORCED route — the
            Step 7 inline-anchor-rect lesson. */}
        <span className="text-center text-ui-fg-base text-base-regular mt-6">
          By creating an account, your name, email and phone number are stored
          in this site&apos;s database so your orders can be linked to you.{" "}
          <LocalizedClientLink
            href="/content/privacy-policy"
            data-testid="register-privacy-link"
            className="underline inline-block py-2.5"
          >
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink
            href="/content/terms-of-use"
            data-testid="register-terms-link"
            className="underline inline-block py-2.5"
          >
            Terms of Use
          </LocalizedClientLink>
          .
        </span>
        <SubmitButton className="w-full mt-6" data-testid="register-button">
          Join
        </SubmitButton>
      </form>
      <span className="text-center text-ui-fg-base text-base-regular mt-6">
        Already a member?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="underline inline-block py-2.5"
        >
          Sign in
        </button>
        .
      </span>
    </div>
  )
}

export default Register
