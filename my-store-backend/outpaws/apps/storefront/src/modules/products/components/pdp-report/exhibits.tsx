/**
 * P4.2b — "EXHIBITS B–D": product images 2–4, each a dossier <Photo>
 * (tape, design tilts −0.8°/+0.8°/−0.5°) over an "EXHIBIT B/C/D" tag.
 *
 * Data: product-level images first, falling back to the page's
 * (variant-filtered) `images` prop — the same source the P4.1 hero uses.
 * A slot with no real image renders as a gradient placeholder frame ONLY
 * when placeholders are on (alt = the design caption); otherwise the slot
 * is hidden, and when all three are hidden the whole section (heading
 * included) is removed.
 *
 * Design: grid 1.5fr / 1fr / 1fr, 36px (2.25rem) gap, 340px-tall frames at
 * 1440 — so slot B ≈ 10/7 aspect, slots C/D ≈ 19/20.
 */
import type { HttpTypes } from "@medusajs/types"
import Photo from "@modules/common/components/photo"

import { showPlaceholders } from "./show-placeholders"
import PdpSectionHeading from "./section-heading"

type ExhibitsProps = {
  product: HttpTypes.StoreProduct
  images: HttpTypes.StoreProductImage[]
}

type Slot = {
  tag: "B" | "C" | "D"
  /** Design caption shown in the gradient placeholder frame. */
  placeholderCaption: string
  /** Explicit design tilt (degrees) — `Photo` accepts a `tilt` override. */
  tilt: number
  aspect: string
  sizes: string
}

const SLOTS: Slot[] = [
  {
    tag: "B",
    placeholderCaption: "[EXHIBIT B - MACRO]",
    tilt: -0.8,
    aspect: "10/7",
    sizes: "(max-width: 1024px) 92vw, 34vw",
  },
  {
    tag: "C",
    placeholderCaption: "[EXHIBIT C - DETAIL]",
    tilt: 0.8,
    aspect: "19/20",
    sizes: "(max-width: 1024px) 92vw, 22vw",
  },
  {
    tag: "D",
    placeholderCaption: "[EXHIBIT D - SCALE]",
    tilt: -0.5,
    aspect: "19/20",
    sizes: "(max-width: 1024px) 92vw, 22vw",
  },
]

export default function Exhibits({ product, images }: ExhibitsProps) {
  const ph = showPlaceholders()

  const source =
    product.images && product.images.length > 0 ? product.images : images
  const slots = SLOTS.map((slot, i) => ({
    ...slot,
    url: source[i + 1]?.url || null,
  }))

  // Placeholders off + no real image → hide the slot; hide the section
  // entirely when nothing is left to show.
  const visible = slots.filter((slot) => slot.url !== null || ph)
  if (visible.length === 0) return null

  return (
    <section className="mt-[4rem]" aria-label="Exhibits B–D">
      <PdpSectionHeading title="Exhibits B–D" />
      <div className="grid grid-cols-1 gap-[2.25rem] small:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        {visible.map((slot) => (
          <div key={slot.tag}>
            <Photo
              src={slot.url}
              alt={
                slot.url
                  ? `${product.title} — Exhibit ${slot.tag}`
                  : slot.placeholderCaption
              }
              seed={`exhibit-${slot.tag}`}
              variant="dossier"
              tape="dossier"
              tapePosition="left"
              tilt={slot.tilt}
              aspect={slot.aspect}
              sizes={slot.sizes}
              data-testid={`exhibit-${slot.tag.toLowerCase()}`}
            />
            <div className="mt-4">
              <span className="inline-block border-[1.5px] border-dossier-ink bg-dossier-card px-2.5 py-0.5 font-plex text-xs font-bold tracking-[0.16em] uppercase text-dossier-ink">
                Exhibit {slot.tag}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}