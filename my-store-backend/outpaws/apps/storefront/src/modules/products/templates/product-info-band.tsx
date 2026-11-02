import { HttpTypes } from "@medusajs/types"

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
const bandLabel =
  "mb-1 block font-plex text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft"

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

  // CASE NO. / ALIAS — SKU base (e.g. "OP-0001" from "OP-0001-001", same
  // strip rule as P4.1) + " - " + title uppercase (per THETASK.md).
  const skuBase = variants[0]?.sku
    ? variants[0].sku.replace(/[-_/ ][A-Za-z0-9]+$/, "")
    : ""
  const caseNo = skuBase || product.handle
  const alias = `${caseNo} - ${product.title.toUpperCase()}`

  return (
    // grid cols 1fr / 1.4fr / 1fr / 1fr at large (design .band); the alias
    // cell is the wide one. 2 cols on small, 1 on mobile.
    <div
      data-testid="pdp-info-band"
      className="grid grid-cols-1 border-y-[1.5px] border-dossier-ink bg-dossier-band small:grid-cols-2 large:grid-cols-[1fr_1.4fr_1fr_1fr]"
    >
      <div className={bandCell}>
        <span className={bandLabel}>Official record</span>
        <span className="font-plex text-sm font-bold text-dossier-ink">
          OUTPAWS BUREAU
        </span>
      </div>
      <div className={bandCell}>
        <span className={bandLabel}>Case no. / alias</span>
        <span
          data-testid="pdp-case-alias"
          className="font-plex text-sm font-bold break-all text-dossier-ink"
        >
          {alias}
        </span>
      </div>
      <div className={bandCell}>
        <span className={bandLabel}>Status</span>
        <span
          data-testid="pdp-status"
          className={
            confiscated
              ? "font-plex text-sm font-bold text-dossier-ink-soft"
              : "font-plex text-sm font-bold text-dossier-navy"
          }
        >
          {confiscated ? "● CONFISCATED" : "● AT LARGE"}
        </span>
      </div>
      <div className={bandCell}>
        <span className={bandLabel}>Filed</span>
        <span className="font-plex text-sm font-bold text-dossier-ink">
          {product.created_at
            ? FILED_FORMAT.format(new Date(product.created_at))
            : "—"}
        </span>
      </div>
    </div>
  )
}