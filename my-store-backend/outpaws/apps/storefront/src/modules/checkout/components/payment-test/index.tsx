/**
 * P7 Step 5 — the honesty tag (the artboard's `.tg`, ported as `.ds-tag`).
 *
 * Two changes, one of them not about styling. The starter showed this notice
 * only when `NODE_ENV === "development"`, in a Medusa Badge at 10px, hidden
 * below the `small:` breakpoint. So on the deployed store — where the provider
 * is still the manual `pp_system_default` and no card is ever charged — the
 * sentence that tells a customer what kind of checkout they are on was not
 * rendered at all, and on a phone it would have been 10px.
 *
 * It is now 13px mono at every width and it renders for any manual provider, in
 * any environment: the tag describes the PROVIDER, not the build.
 */
const PaymentTest = ({ className }: { className?: string }) => {
  return (
    <span className={`ds-tag ${className ?? ""}`.trim()}>
      Test provider &middot; nothing is charged
    </span>
  )
}

export default PaymentTest
