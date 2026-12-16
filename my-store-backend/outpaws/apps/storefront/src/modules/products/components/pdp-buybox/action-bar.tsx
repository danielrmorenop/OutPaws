"use client"

/**
 * P7 Step 3 — the phone PDP action bar (owner's pick, decision 3 on
 * `tools/mobile-spec-pdp.html`).
 *
 * A dossier strip pinned to the bottom of the viewport: the SUBJECT line and
 * the CASE NO. on the left, the EXECUTE keycap on the right, cut from the SAME
 * keycap CSS at 46px instead of 128px (`.kw--bar` in globals.css). It exists
 * because the keycap otherwise sits 1.3 screens below the fold — on a phone the
 * add-to-cart is the one control that should never be off screen.
 *
 * Deliberately presentational: it takes `mainLabel / subLabel / disabled /
 * onAddToCart` from `pdp-buybox`, which is the single owner of the state
 * machine. That is what keeps the two keycaps in lockstep — no second machine,
 * no drift, and no chance of the bar offering "EXECUTE" while the in-flow
 * keycap is greyed out.
 *
 * Rules it has to keep (TOKENS.md §4):
 * - `small:hidden` — desktop keeps the buybox it was drawn with.
 * - `env(safe-area-inset-bottom)` padding, so the bar does not land under the
 *   iOS home indicator; the template pads its own bottom to clear the bar.
 * - The inner gutter is the SAME clamp as `.page-frame`, so the strip's copy
 *   starts on the same line as the page's copy.
 * - One action per bar. The starter's mobile tree put two buttons (quantity +
 *   add) in a bar; nested scroll targets on a phone is how you get a stuck
 *   page, and quantity is not part of the PDP design.
 */

export type PdpActionBarProps = {
  /** The product name, uppercase-stamped by the strip's own type. */
  title: string
  /** The CASE NO. the OFFICIAL RECORD band shows ("" until a SKU exists). */
  caseNo: string
  /** Same label the in-flow keycap is showing (EXECUTE / EXECUTING… / ...). */
  mainLabel: string
  /** Sub-line under the label, mirroring the state (ADD · $14.99, ...). */
  subLabel: string
  /** Mirrors the in-flow keycap's disabled flags exactly. */
  disabled: boolean
  onAddToCart: () => void
}

export default function PdpActionBar({
  title,
  caseNo,
  mainLabel,
  subLabel,
  disabled,
  onAddToCart,
}: PdpActionBarProps) {
  return (
    <div
      data-testid="pdp-action-bar"
      role="group"
      aria-label="Add to cart"
      className="fixed inset-x-0 bottom-0 z-50 border-t-[1.5px] border-dossier-ink bg-dossier-card px-[clamp(1.5rem,8.33vw,7.5rem)] pb-[calc(0.5625rem+env(safe-area-inset-bottom))] pt-[0.5625rem] small:hidden"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span
            data-testid="pdp-action-bar-title"
            className="block truncate font-plex text-[0.9375rem] font-bold uppercase tracking-[0.06em] text-dossier-ink"
          >
            {title}
          </span>
          <span
            data-testid="pdp-action-bar-case"
            className="block truncate font-plex text-[0.8125rem] uppercase tracking-[0.1em] text-dossier-ink-soft"
          >
            {caseNo ? `Case ${caseNo}` : "Not yet filed"}
          </span>
        </div>

        <button
          type="button"
          data-testid="pdp-add-to-cart-bar"
          className="kw kw--bar flex-none"
          disabled={disabled}
          onClick={onAddToCart}
        >
          <span className="kc">
            <span className="kt whitespace-nowrap">{mainLabel}</span>
            <span className="ks whitespace-nowrap">{subLabel}</span>
          </span>
        </button>
      </div>
    </div>
  )
}
