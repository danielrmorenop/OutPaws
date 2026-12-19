import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * P7 Step 5 — the sign-in prompt, themed to the dossier card and lifted to the
 * interaction floor. The audit measured this row's "Sign in" as a 74×20 tap (a
 * text-height target with no padding) inside a `bg-white` band — the smallest
 * actionable thing on the cart page. It is now a `.ds-card` band with a 16px
 * line of prose and a bordered, 44px-tall action.
 */
const SignInPrompt = () => {
  return (
    <div
      className="ds-card flex flex-col gap-4 bg-dossier-band small:flex-row small:items-center small:justify-between"
      data-testid="sign-in-prompt"
    >
      <div className="min-w-0">
        <span className="ds-label !mb-1">Already filed with us?</span>
        <p className="font-plex text-base leading-[1.6] text-dossier-ink">
          Sign in and the bag, the addresses and every case number come with you.
        </p>
      </div>
      <LocalizedClientLink
        href="/account"
        data-testid="sign-in-button"
        className="inline-flex min-h-11 flex-none items-center justify-center border-[1.5px] border-dossier-ink bg-dossier-card px-5 font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink no-underline hover:bg-dossier-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
      >
        Open my file
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
