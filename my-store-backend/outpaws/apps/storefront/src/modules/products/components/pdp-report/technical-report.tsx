/**
 * P4.2b — "TECHNICAL REPORT": the FORM OP-TR-01 spec card (left, flexible)
 * and the rotated THREAT LEVEL box (right, fixed 360px / 22.5rem).
 *
 * Spec sources (real data first):
 *   Material            → product.material
 *   Fill                → product.metadata.spec_fill
 *   Dimensions          → product.length/width/height (cm) — only when ALL
 *                         three exist, e.g. "23 x 7 x 6 CM"
 *   Weight              → product.weight (grams) → ounces, 1 decimal —
 *                         P4.3a: the whole row is omitted when weight is
 *                         missing or converts to 0.0 OZ (placeholder [OZ]
 *                         included)
 *   Audible output      → product.metadata.spec_audible_output
 *   Recommended for     → product.metadata.spec_recommended_for
 *   Cleaning            → product.metadata.spec_cleaning
 * (No "Crinkle" row — THETASK.md §2.2: "no 'Crinkle' line".)
 *
 * A row with no real value renders its design placeholder (e.g. [FILL],
 * "Loud", [WASH INSTRUCTIONS]) ONLY when placeholders are on; otherwise the
 * row is hidden, and a group with no rows is hidden too. The threat box is
 * always real content (level defaults to 4, overridable by integer
 * metadata.threat_level 1–5), so the section itself never disappears.
 */
import type { HttpTypes } from "@medusajs/types"

import { showPlaceholders } from "./show-placeholders"
import PdpSectionHeading from "./section-heading"

/* — Threat level (design .tb) — */

const THREAT_LABELS: Record<number, string> = {
  1: "MILD",
  2: "LOW",
  3: "MODERATE",
  4: "HIGH",
  5: "EXTREME",
}

function threatLevel(
  metadata: HttpTypes.StoreProduct["metadata"],
): number {
  const value = (metadata ?? ({} as Record<string, unknown>))[
    "threat_level"
  ]
  const n =
    typeof value === "string"
      ? parseInt(value, 10)
      : typeof value === "number"
        ? value
        : NaN
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 4
}

/* — Spec rows — */

type Row = { label: string; real: string | null; placeholder: string }
type Group = { label: string; rows: Row[] }

function metaString(
  metadata: HttpTypes.StoreProduct["metadata"],
  key: string,
): string | null {
  const value = (metadata ?? ({} as Record<string, unknown>))[key]
  if (typeof value === "string" && value.trim()) return value.trim()
  if (typeof value === "number") return String(value)
  return null
}

/** grams → ounces, 1 decimal (design: "2.1 OZ"). */
const gramsToOunces = (grams: number): string =>
  `${(grams / 28.349523125).toFixed(1)} OZ`

export default function TechnicalReport({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const ph = showPlaceholders()

  // P4.3a — Weight row: omitted entirely when product.weight is missing
  // (or <= 0) or converts to 0.0 OZ — with the placeholder guard on, even
  // the [OZ] placeholder is not shown for such products.
  const weightOz =
    product.weight != null && product.weight > 0
      ? gramsToOunces(product.weight)
      : null
  const weightRow: Row | null =
    weightOz && weightOz !== "0.0 OZ"
      ? { label: "Weight", real: weightOz, placeholder: "[OZ]" }
      : null

  // Real value first; the design's copy is the placeholder shown only when
  // placeholders are on (e.g. [FILL], "Loud", [WASH INSTRUCTIONS]).
  const rawGroups: Group[] = [
    {
      label: "A. COMPOSITION",
      rows: [
        {
          label: "Material",
          real: product.material ?? null,
          placeholder: "[FABRIC]",
        },
        {
          label: "Fill",
          real: metaString(product.metadata, "spec_fill"),
          placeholder: "[FILL]",
        },
        {
          label: "Dimensions",
          real:
            product.length != null &&
            product.width != null &&
            product.height != null
              ? `${product.length} x ${product.width} x ${product.height} CM`
              : null,
          placeholder: "[L × W × H]",
        },
        ...(weightRow ? [weightRow] : []),
      ],
    },
    {
      label: "B. PERFORMANCE",
      rows: [
        {
          label: "Audible output",
          real: metaString(product.metadata, "spec_audible_output"),
          placeholder: "Loud",
        },
        {
          label: "Recommended for",
          real: metaString(product.metadata, "spec_recommended_for"),
          placeholder: "[SIZE / CHEW LEVEL]",
        },
      ],
    },
    {
      label: "C. CARE",
      rows: [
        {
          label: "Cleaning",
          real: metaString(product.metadata, "spec_cleaning"),
          placeholder: "[WASH INSTRUCTIONS]",
        },
      ],
    },
  ]

  // With placeholders off, drop rows that carry no real value, and any
  // group left empty (design: "groups with no lines are hidden").
  const groups: Group[] = rawGroups
    .map((group) => ({
      label: group.label,
      rows: group.rows.filter((row) => ph || row.real !== null),
    }))
    .filter((group) => group.rows.length > 0)

  const level = threatLevel(product.metadata)

  return (
    <section className="mt-[4rem]" aria-label="Technical report">
      <PdpSectionHeading title="Technical report" />
      <div className="grid grid-cols-1 items-start gap-[2.5rem] small:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)]">
        {/* FORM OP-TR-01 card. P7 Step 3 — the artboard's 40px card padding is
            12% of a phone screen; 20px keeps the form feeling like a form. Row
            leading 36px → 32px (the dotted leader wants air, not bulk), and
            the A./B./C. group labels go to 13px on phones because 12px is
            under the mono floor (TOKENS.md §4). Everything goes back to the
            drawn values at `small:`. */}
        <div className="border-[1.5px] border-dossier-ink bg-dossier-card px-5 py-4 font-plex text-dossier-ink small:px-[2.5rem] small:py-[2rem]">
          <div className="text-sm font-bold tracking-[0.1em] uppercase">
            FORM OP-TR-01 — SUBJECT: {product.title.toUpperCase()}
          </div>
          {groups.map((group) => (
            <div key={group.label}>
              <div className="mt-[1.375rem] mb-[0.125rem] text-[0.8125rem] font-bold tracking-[0.2em] text-dossier-navy small:text-xs">
                {group.label}
              </div>
              {group.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline gap-[0.625rem] text-[0.9375rem] font-medium leading-[2rem] small:leading-[2.25rem]"
                >
                  {row.label}
                  <i
                    aria-hidden="true"
                    className="flex-1 border-b-2 border-dotted border-dossier-ink/55 -translate-y-[0.3125rem]"
                  />
                  {row.real ?? row.placeholder}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* THREAT LEVEL box. P7 Step 3 — the artboard's 110px stencil number is
            wider than a phone's content column once the double border and the
            24px padding are counted, and at 390px the box's PAINTED edges hung
            ~5px past the column on both sides (a 325px column rotated 2° — see
            the flag on the review sheet; it never caused horizontal scroll, it
            just broke the alignment line the header and footer rules hold).
            Phone scale: 84px number, 16px padding, 1° tilt, 20px pips. */}
        <div className="rotate-[1deg] border-[5px] border-double border-dossier-navy bg-dossier-card p-4 text-center text-dossier-navy small:rotate-2 small:p-6">
          <div className="font-plex text-[0.8125rem] font-bold tracking-[0.3em]">
            THREAT LEVEL
          </div>
          <div className="font-stencil text-[5.25rem] leading-[1.05] small:text-[6.875rem]">
            {String(level).padStart(2, "0")}
          </div>
          <div className="font-stencil text-[1.375rem] tracking-[0.06em] small:text-[1.625rem]">
            {THREAT_LABELS[level]}
          </div>
          <div className="my-[0.875rem] flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((n) =>
              n <= level ? (
                <span
                  key={n}
                  className="h-[1.25rem] w-[1.25rem] bg-dossier-navy small:h-[1.75rem] small:w-[1.75rem]"
                />
              ) : (
                <span
                  key={n}
                  className="h-[1.25rem] w-[1.25rem] border-2 border-dossier-navy small:h-[1.75rem] small:w-[1.75rem] small:border-[3px]"
                />
              ),
            )}
          </div>
          <div className="font-plex text-[0.8125rem] font-medium leading-[1.5] text-dossier-ink">
            Will be carried everywhere. Will not be returned.
          </div>
        </div>
      </div>
    </section>
  )
}