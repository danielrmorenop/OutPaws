/**
 * P7 Step 2 — "The Stash" at the PHONE TIERS.
 *
 * Two things the canvas cannot do at 390 and this can:
 *   1. the collection link row moves ABOVE the collage and wraps (on the
 *      canvas it is pinned at design x 880, which is exactly what landed on
 *      top of the headline at phone width), and
 *   2. the five-slot collage keeps its identity — different widths, aspects
 *      and tilts — as UNEVEN CARDS ON ONE TRACK instead of a tidy grid, then
 *      ends on the "Still looking?" ink card. The owner signed that exit card
 *      in the review sheet: the swipe ends on an ink block, not on the page
 *      edge. It bottom-aligns to the track instead of stretching to the
 *      tallest card.
 *
 * Same data as the canvas: the five newest products (`page.tsx`), slot 1 is
 * the feature card, and every chip links to /store (the Archive's filter chips
 * are client state, so a URL cannot pre-select one — unchanged limitation).
 */
import type { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { firstImageUrl } from "../product-image"
import {
  STASH_EXIT_BOTTOM,
  STASH_EXIT_CTA,
  STASH_EXIT_TOP,
  STASH_HEADLINE_BOTTOM,
  STASH_HEADLINE_TOP,
  STASH_KICKER,
  SWIPE_HINT,
} from "../home-copy"

/* Widths are relative to the track so the collage stays uneven at every
   width. At 390 the track resolves to 342 px, giving 316 / 230 / 210 / 250 /
   250 — the same proportions as the design's five `.ph` slots. */
const TRACK_SLOTS = [
  { width: "calc(100% - 1.625rem)", aspect: "4/5", tilt: -1 },
  { width: "calc(100% - 7rem)", aspect: "1/1", tilt: 1 },
  { width: "calc(100% - 8.25rem)", aspect: "5/6", tilt: -1 },
  { width: "calc(100% - 5.75rem)", aspect: "1/1", tilt: 1 },
  { width: "calc(100% - 5.75rem)", aspect: "27/38", tilt: -1 },
] as const

export default function StashStagePhone({
  products,
  collections,
}: {
  /** Newest-first products (page.tsx), up to the five slots. */
  products: HttpTypes.StoreProduct[]
  /** Real collection titles for the chip row (page.tsx). */
  collections: string[]
}) {
  return (
    <section
      className="stage-flow"
      aria-label="The Stash"
      data-testid="home-stash-phone"
    >
      <p className="font-space text-[0.8125rem] tracking-[0.2em] text-zine-cobalt">
        {STASH_KICKER}
        <span className="ml-2 whitespace-nowrap tracking-[0.12em] text-zine-ink/60">
          · {SWIPE_HINT}
        </span>
      </p>

      <h2 className="mt-3 font-serif text-[1.5rem] font-bold leading-[1.1] sm:text-[1.75rem] md:text-[2rem]">
        {STASH_HEADLINE_TOP}{" "}
        <i className="font-medium italic">{STASH_HEADLINE_BOTTOM}</i>
      </h2>

      {/* Chips: 13 px mono but a 44 px row each (the canvas row had no touch
          padding at all, and its targets were 3 px tall). */}
      <div className="mt-2 flex flex-wrap gap-x-2.5 font-space text-[0.8125rem] uppercase tracking-[0.12em]">
        <LocalizedClientLink
          href="/store"
          className="hp-card-link py-3 text-zine-cobalt underline decoration-2 underline-offset-[5px]"
          data-testid="stash-chip-all"
        >
          All
        </LocalizedClientLink>
        {collections.map((title) => (
          <span key={title} className="flex items-center gap-x-2.5">
            <span aria-hidden="true" className="text-zine-ink/60">
              /
            </span>
            <LocalizedClientLink
              href="/store"
              className="hp-card-link py-3 whitespace-nowrap"
            >
              {title}
            </LocalizedClientLink>
          </span>
        ))}
      </div>

      <div className="hp-track mt-1" data-testid="track-stash">
        {products.slice(0, TRACK_SLOTS.length).map((product, i) => {
          const slot = TRACK_SLOTS[i % TRACK_SLOTS.length]

          return (
            <LocalizedClientLink
              key={product.id ?? product.handle ?? i}
              href={`/products/${product.handle}`}
              className="hp-card-link block"
              style={{ width: slot.width }}
              data-testid={`stash-card-${product.handle}`}
            >
              <Photo
                variant="zine"
                tape="zine"
                tapePosition="center"
                tilt={slot.tilt}
                seed={`home-stash-${product.handle}`}
                aspect={slot.aspect}
                src={firstImageUrl(product)}
                alt={product.title ?? ""}
                sizes="80vw"
              />
              <p className="mt-3 font-space text-base font-bold uppercase leading-[1.3] tracking-[0.06em]">
                {product.title}
              </p>
            </LocalizedClientLink>
          )
        })}

        <LocalizedClientLink
          href="/store"
          className="hp-track-end flex flex-col justify-between bg-zine-ink p-5 text-zine-paper rotate-[1deg]"
          style={{
            width: "calc(100% - 5.125rem)",
            minHeight: "12.5rem",
          }}
          data-testid="stash-exit-card"
        >
          <span className="block font-serif text-[1.625rem] font-bold leading-[1.05]">
            {STASH_EXIT_TOP}
            <br />
            {STASH_EXIT_BOTTOM}
          </span>
          <span className="mt-6 block font-space text-[0.8125rem] uppercase tracking-[0.1em] text-zine-white">
            {STASH_EXIT_CTA}
          </span>
        </LocalizedClientLink>
      </div>
    </section>
  )
}
