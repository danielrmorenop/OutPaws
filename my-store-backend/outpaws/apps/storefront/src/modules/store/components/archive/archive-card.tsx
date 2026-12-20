import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { ArchiveItem } from "./index"

/**
 * P4.1 — Manila-folder case card for THE ARCHIVE product grid.
 *
 * Port of the `.fd` (folder) unit in
 * `my-store-frontend/The Archive (shop all)-html/Archive.dc.html`:
 * - `.tab`  — the "CASE NO. <SKU>" folder tab (top:-31px, 6px top radius,
 *   no bottom border)
 * - `.fb`   — folder body (1.5px ink border, manila fill with a faint
 *   horizontal-line texture — design `.fb` repeating-linear-gradient —
 *   4px 6px 0 hard shadow, lifts -5px on hover)
 * - `.ph`   — the photo, rendered through the shared <Photo flat variant="dossier">
 *   (white border + shadow, NO tilt/tape — the Archive-card style the Photo
 *   component was built for, P3.5)
 * - `.st`   — the inventory stamp, bottom-right of the photo:
 *   "AT LARGE" (dossier.navy) when purchasable, "CONFISCATED" (dossier.ink)
 *   when every variant is out of stock
 * - `.nm`   — product name, IBM Plex Mono 700 17px, .06em, uppercase
 * - `.rw`   — price row: "$[PRICE]" (or "SOLD OUT") + "OPEN FILE →"
 * - `.sk`   — dotted divider + "CASE 000X / [COLLECTION]" footer line
 *
 * The WHOLE folder is the link to the PDP (design: `.fd` is an <a>),
 * "OPEN FILE →" is plain text, not a nested link.
 */
export default function ArchiveCard({ item }: { item: ArchiveItem }) {
  const confiscated = item.soldOut

  return (
    <LocalizedClientLink
      href={`/products/${item.handle}`}
      data-testid="archive-card"
      className="group relative block"
    >
      {/* .tab — CASE NO. [SKU] */}
      <span className="z-10 block w-fit rounded-t-md border-[1.5px] border-b-0 border-dossier-ink bg-dossier-manila px-4 pt-1.5 pb-1 font-plex font-bold tracking-[0.14em] text-[0.8125rem] small:absolute small:-top-[1.9375rem] small:left-0 small:inline-block small:w-auto small:text-xs">
        CASE NO. {item.caseNo}
      </span>

      {/* .fb — folder body */}
      {/* .fb — manila fill + the design's faint horizontal-line texture
          (repeating 1px lines every 4px at 5% brown) layered as background
          image over the `dossier-manila` background-color */}
      <div className="border-[1.5px] border-dossier-ink bg-dossier-manila bg-[repeating-linear-gradient(0deg,rgba(120,90,40,0.05)_0_1px,transparent_1px_4px)] px-[1.375rem] pt-[1.375rem] pb-[1.125rem] shadow-[0.25rem_0.375rem_0_rgba(59,38,22,0.25)] transition-transform duration-[120ms] group-hover:-translate-y-[0.3125rem]">
        {/* .pw + .ph — photo + stamp */}
        <div className="relative mb-5">
          <Photo
            flat
            variant="dossier"
            aspect="11/10"
            src={item.image}
            alt={item.title}
            sizes="(max-width: 639px) 74vw, (max-width: 1023px) 42vw, 26vw"
          />
          {/* .st — inventory stamp (~-4° per P4.1 spec; design artboard shows -6°) */}
          <span
            data-testid={confiscated ? "archive-stamp-confiscated" : "archive-stamp-at-large"}
            className={
              "absolute right-2 bottom-2 z-10 -rotate-4 border-[0.1875rem] bg-dossier-paper/90 px-2.5 py-0.5 font-stencil text-xl leading-none tracking-[0.04em] small:-right-2.5 small:-bottom-4 " +
              (confiscated
                ? "border-dossier-ink text-dossier-ink"
                : "border-dossier-navy text-dossier-navy")
            }
          >
            {confiscated ? "CONFISCATED" : "AT LARGE"}
          </span>
        </div>

        {/* .nm — name */}
        <h2
          data-label="archive-card-name"
          className="font-plex text-[1.1875rem] font-bold tracking-[0.06em] uppercase small:text-[1.0625rem]"
        >
          {item.title}
        </h2>

        {/* .rw — price / open file */}
        <div className="mt-2 flex items-center justify-between font-plex text-[0.8125rem] font-medium">
          <span data-testid="archive-price">
            {confiscated ? "SOLD OUT" : (item.price ?? "—")}
          </span>
          <span>OPEN FILE →</span>
        </div>

        {/* .sk — case number / collection */}
        <div className="mt-2.5 border-t border-dashed border-dossier-ink/50 pt-2 font-plex font-medium tracking-[0.12em] uppercase text-dossier-ink-soft text-[0.8125rem] small:text-[0.6875rem]">
          {item.caseIndex ? `CASE ${item.caseIndex}` : "UNFILED"} /{" "}
          {item.collectionName ?? "UNFILED"}
        </div>
      </div>
    </LocalizedClientLink>
  )
}