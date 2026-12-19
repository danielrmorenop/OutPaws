import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

/**
 * Checkout chrome — OutPaws "dossier" theme (follow-up to P3.1).
 * Replaces the starter's white "Medusa Store" bar: same structure
 * (back-to-cart link, brand mark, spacer), themed with the dossier
 * tokens — IBM Plex Mono (font-plex), ink on paper, navy hover, 1px ink
 * rule. The starter's MedusaCTA block was dropped; branding is OutPaws only.
 */
export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-dossier-paper relative small:min-h-screen">
      <header className="overflow-x-clip border-b border-dossier-ink bg-dossier-paper text-dossier-ink">
        <nav className="page-frame flex h-14 items-center justify-between gap-x-6">
          <LocalizedClientLink
            href="/cart"
            className="flex min-h-11 min-w-0 items-center gap-x-2 whitespace-nowrap font-plex text-[0.8125rem] tracking-[0.16em] uppercase underline underline-offset-4 hover:text-dossier-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="h-4 w-4 shrink-0 rotate-90 text-dossier-ink-soft" size={16} />
            <span className="mt-[0.0625rem] hidden small:inline">
              Back to shopping cart
            </span>
            <span className="mt-[0.0625rem] inline small:hidden">
              Back
            </span>
          </LocalizedClientLink>

          <span aria-hidden="true" className="shrink-0 font-plex text-xs tracking-[0.16em] text-dossier-ink-soft">
            /
          </span>

          <LocalizedClientLink
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-plex text-[1.125rem] font-bold tracking-[0.14em] text-dossier-ink hover:text-dossier-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
            data-testid="store-link"
          >
            OUTPAWS
            <span aria-hidden="true">®</span>
          </LocalizedClientLink>

          <span className="flex-1 basis-0" />
        </nav>
      </header>
      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
    </div>
  )
}
