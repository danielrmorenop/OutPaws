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
 *
 * P7 Step 3 (owner's decision 4 on `tools/mobile-spec-pdp.html`): on phones the
 * three frames are ONE snap track, not a stack. Measured before the pass at
 * 390px, the stacked frames took 1153px — B/C/D were 232/347/345px tall and
 * the TECHNICAL REPORT did not start until y≈1700. The track carries the same
 * tape, the same EXHIBIT tags and the same peek/scroll-snap contract the
 * homepage shipped in Step 2 (`.hp-track`, TOKENS.md §4), and the phone crops
 * every frame to 1/1: at 256px wide the design's three different aspects are
 * what made the stack uneven, and a square row is the cleanest read of an
 * evidence board. Desktop keeps the drawn aspects and the 1.5fr/1fr/1fr grid —
 * the two trees, not one responsive set, because `aspect` reaches Photo as an
 * inline style and cannot be re-cut by a prefix.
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

/** Phone overrides, keyed by tag so a hidden slot cannot shift the tilts of the
 *  ones that remain. Step 2 policy: ±1–1.5° at phone width (the artboard's
 *  bigger tilts read as a rendering mistake), keeping the design's alternating
 *  B−/C+/D− rhythm; every frame square, because the three drawn aspects are
 *  what made the stacked column uneven. */
const PHONE_SLOTS = {
  B: { tilt: -1.2, aspect: "1/1", sizes: "(max-width: 639px) 16rem, 20rem" },
  C: { tilt: 1.2, aspect: "1/1", sizes: "(max-width: 639px) 16rem, 20rem" },
  D: { tilt: -1, aspect: "1/1", sizes: "(max-width: 639px) 16rem, 20rem" },
} as const

const PHONE_CARD = "w-[16rem] sm:w-[20rem]"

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

  const phoneSlots = visible.map((slot) => ({
    ...slot,
    ...PHONE_SLOTS[slot.tag],
  }))

  return (
    <section className="mt-[4rem]" aria-label="Exhibits B–D">
      <PdpSectionHeading
        title="Exhibits B–D"
        hint={visible.length > 1 ? "· swipe →" : undefined}
      />

      {/* PHONE — one snap track (`.hp-track`): cards are 256px (320px from
          `sm:`) so the next card's edge is always visible, which is what makes
          it swipeable without a control. */}
      <div
        className="hp-track small:hidden"
        data-testid="pdp-exhibits-phone"
      >
        {phoneSlots.map((slot) => (
          <div key={slot.tag} className={PHONE_CARD}>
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
              data-testid={`exhibit-${slot.tag.toLowerCase()}-phone`}
            />
            <div className="mt-4">
              <span className="inline-block border-[1.5px] border-dossier-ink bg-dossier-card px-2.5 py-0.5 font-plex text-[0.8125rem] font-bold tracking-[0.16em] uppercase text-dossier-ink">
                Exhibit {slot.tag}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 1024px+ — the design grid, unchanged: 1.5fr / 1fr / 1fr, 36px gap,
          drawn aspects and tilts. */}
      <div className="hidden small:grid small:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] small:gap-[2.25rem]">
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
