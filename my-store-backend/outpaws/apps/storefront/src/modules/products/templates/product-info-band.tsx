import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

import { caseNumber } from "@lib/util/case-number"

/**
 * P4.2a — the PDP "OFFICIAL RECORD" info band (first visual below the header).
 *
 * Design source: `Product page — clean dossier-html/PDP.dc.html` `.band` —
 * four mono-cells with 1.5px ink rules, 11px uppercase labels, 14px bold
 * values. The band is pure presentational (props only), and its data is
 * fetched in the product page (`listProducts` — with P4.1's fields string,
 * untouched), so this stays a server component.
 *
 * Hydration safety (per THETASK.md): `created_at` is rendered through
 * `Intl.DateTimeFormat` with an EXPLICIT `en-US` locale and `timeZone: "UTC"`,
 * so server and client always format the identical string.
 *
 * P7 Step 3 — the band is the FIRST thing a phone visitor meets, and stacked
 * (its pre-P7 phone form) it measured 276 px tall at 390 px: nearly a third of
 * the screen before the product appears. Two trees now (owner's pick, option B
 * on `tools/mobile-spec-pdp.html`):
 *   - phone: ONE row that scrolls (`.pdp-tape`, the shared swipe contract) —
 *     measured 73 px, and the strip carries all four cells.
 *   - 1024px+: the band exactly as before (`hidden small:grid` + the original
 *     2-col / 4-col utilities), so the desktop pixels do not move.
 * The 2 × 2 alternative that the first sketch assumed was measured at 166 px —
 * "CASE NO. / ALIAS" needs ~150 px of type inside a 135 px cell, so the labels
 * wrap. The tape is what actually wins the space back, and the sheet's numbers
 * were re-measured to say so.
 *
 * Both trees hold the same four cells, so the canonical `data-testid`s stay on
 * the desktop tree (unchanged for anything already scripted) and the phone
 * cells carry `-phone` variants. A `display:none` tree never fetches its
 * images and never counts against the harness's type/tap floors (TOKENS.md §4).
 */

type InfoVariant = HttpTypes.StoreProductVariant & {
  manage_inventory?: boolean
  inventory_quantity?: number
}

const FILED_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "2-digit",
})

const bandCell =
  "border-r-[0.0625rem] border-dossier-ink/35 px-4 py-3 last:border-r-0"
// 11px labels are the design at 1440; on phones 11px is under the mono floor
// (TOKENS.md §4: labels >= 13px), so the phone value is 13px and `small:`
// restores the artboard's 11px.
const bandLabel =
  "mb-1 block font-plex text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft small:text-[0.6875rem]"

type BandCellData = {
  label: string
  value: string
  /** Testid for the value cell (canonical = desktop tree, `-phone` = phone). */
  testid: string
  className?: string
  /** The status cell is the only one whose colour is data-driven. */
  status?: boolean
}

export default function ProductInfoBand({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const variants = (product.variants ?? []) as InfoVariant[]

  // STATUS — same rule as P4.1's archive: CONFISCATED only when EVERY
  // variant is out of stock (one OOS size + one in-stock size = AT LARGE).
  const confiscated =
    variants.length === 0 ||
    !variants.some(
      (v) => v.manage_inventory !== true || (v.inventory_quantity ?? 0) > 0
    )

  // CASE NO. / ALIAS — SKU base (e.g. "OP-0001" from "OP-0001-001") + " - " +
  // title uppercase (per THETASK.md). The strip rule is shared with the phone
  // action bar via `caseNumber` (P7 Step 3), so the bar and the band can never
  // quote a different case number for the same product.
  const caseNo = caseNumber(variants, product.handle)
  const alias = `${caseNo} - ${product.title.toUpperCase()}`

  const cells = (phone: boolean): BandCellData[] => [
    {
      label: "Official record",
      value: "OUTPAWS BUREAU",
      testid: phone ? "pdp-record-phone" : "pdp-record",
    },
    {
      label: "Case no. / alias",
      value: alias,
      testid: phone ? "pdp-case-alias-phone" : "pdp-case-alias",
      className: "break-all",
    },
    {
      label: "Status",
      value: confiscated ? "● CONFISCATED" : "● AT LARGE",
      testid: phone ? "pdp-status-phone" : "pdp-status",
      status: true,
    },
    {
      label: "Filed",
      value: product.created_at
        ? FILED_FORMAT.format(new Date(product.created_at))
        : "—",
      testid: phone ? "pdp-filed-phone" : "pdp-filed",
    },
  ]

  const renderCells = (phone: boolean) =>
    cells(phone).map((cell) => (
      <div key={cell.testid} className={bandCell}>
        <span className={bandLabel}>{cell.label}</span>
        <span
          data-testid={cell.testid}
          className={
            cell.status
              ? clx(
                  "font-plex text-sm font-bold",
                  confiscated ? "text-dossier-ink-soft" : "text-dossier-navy"
                )
              : clx(
                  "font-plex text-sm font-bold text-dossier-ink",
                  cell.className
                )
          }
        >
          {cell.value}
        </span>
      </div>
    ))

  return (
    // P7 Step 3 — `pdp-bleed` (globals.css) cancels the frame's padding below
    // `small:` so the band's ink rules run to the viewport edge on phones; a
    // strip that scrolls to the edge of the screen inside a band that stops 32px
    // short reads as broken. From 1024px the class is inert and the band sits
    // inside the frame exactly as the artboard draws it.
    <div
      data-testid="pdp-info-band"
      className="pdp-bleed border-y-[1.5px] border-dossier-ink bg-dossier-band"
    >
      {/* PHONE — one scrolling row of cells (`.pdp-tape`). No width is set on
          the cells: `flex: 0 0 auto` sizes them to their content, which is what
          keeps "STEE - STEAK" on one line instead of breaking it mid-word. */}
      <div className="pdp-tape small:hidden" data-testid="pdp-info-band-phone">
        {renderCells(true)}
      </div>

      {/* 1024px+ — the pre-P7 tree, class-for-class (grid cols 1fr / 1.4fr /
          1fr / 1fr at large, 2 cols between 1024 and 1439, the alias cell is
          the wide one). */}
      <div className="hidden grid-cols-1 small:grid small:grid-cols-2 large:grid-cols-[1fr_1.4fr_1fr_1fr]">
        {renderCells(false)}
      </div>
    </div>
  )
}
