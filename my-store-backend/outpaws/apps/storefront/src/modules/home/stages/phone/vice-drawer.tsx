/**
 * P7 Step 2 — "The Vice Drawer" at the PHONE TIERS: the sideways rolodex.
 *
 * Signed on `tools/mobile-spec-home.html` (owner, 2026-12-16): the drawer is a
 * horizontal snap track, one card per snap. The owner's call on the mock's
 * fan was "clean gaps" — so the cards do NOT overlap (no negative margins, no
 * accidental clipped taps), but the peek stays, which is what makes it swipe.
 *
 * It is CSS only, like every other track here (`hp-track` in globals.css):
 * `overflow-x: auto` + `scroll-snap-type: x mandatory` on the TRACK, never on
 * the document, so `document.scrollWidth === innerWidth` still holds at 320
 * (the P7 harness fails on that). No JavaScript, no wheel hijack, nothing to
 * polyfill, and it degrades to a plain scrollable row where `scroll-snap` is
 * unsupported. The "swipe →" label in the kicker is the affordance hint,
 * because a peek alone is not one on the first card (TOKENS.md §4: never
 * hover-only, never gesture-only).
 */
import type { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { getProductPrice } from "@lib/util/get-product-price"
import { firstImageUrl } from "../product-image"
import {
  SWIPE_HINT,
  VICE_CTA,
  VICE_HEADLINE_BOTTOM,
  VICE_HEADLINE_TOP,
  VICE_KICKER,
} from "../home-copy"

/* Width is relative to the track, so the next card is always visible behind
   the current one: 298 px in a 342 px column at 390, 228 px at 320. */
const CARD_WIDTH = "calc(100% - 2.75rem)"
/* Small tilts only — see the hero note; the canvas angles are -1.5 / 1.2 / -0.8. */
const CARD_TILTS = [-1, 1, -1] as const

export default function ViceDrawerStagePhone({
  products,
}: {
  /** The vice-files products page.tsx already resolved (max 3). */
  products: HttpTypes.StoreProduct[]
}) {
  return (
    <section
      className="stage-flow"
      aria-label="The Vice Drawer"
      data-testid="home-vice-phone"
    >
      <p className="font-space text-[0.8125rem] tracking-[0.2em] text-zine-cobalt">
        {VICE_KICKER}
        <span className="ml-2 whitespace-nowrap tracking-[0.12em] text-zine-ink/60">
          · {SWIPE_HINT}
        </span>
      </p>

      <h2 className="mt-3 font-serif text-[1.5rem] font-bold leading-[1.05] sm:text-[1.75rem] md:text-[2rem]">
        <span className="block">{VICE_HEADLINE_TOP}</span>
        <span className="block font-medium italic">
          {VICE_HEADLINE_BOTTOM}
        </span>
      </h2>

      <div className="hp-track mt-2" data-testid="track-vice">
        {products.slice(0, CARD_TILTS.length).map((product, i) => {
          const price =
            getProductPrice({ product }).cheapestPrice?.calculated_price ?? null
          const subtitle = product.subtitle?.trim() || null

          return (
            <LocalizedClientLink
              key={product.id ?? product.handle ?? i}
              href={`/products/${product.handle}`}
              className="hp-card-link block"
              style={{ width: CARD_WIDTH }}
              data-testid={`vice-card-${product.handle}`}
            >
              <Photo
                variant="zine"
                tape="zine"
                tapePosition="center"
                tilt={CARD_TILTS[i % CARD_TILTS.length]}
                seed={product.handle ?? `vice-${i}`}
                aspect="19/20"
                src={firstImageUrl(product)}
                alt={product.title ?? ""}
                sizes="84vw"
              />
              {/* 16 px title and subline: on the canvas these were 14 px and
                  12 px of cqw — 3.8 px and 3.3 px at 390. */}
              <p className="mt-3 font-space text-base font-bold uppercase leading-[1.3] tracking-[0.06em]">
                {product.title}
              </p>
              {(subtitle || price) && (
                <p className="mt-1 font-space text-base leading-[1.45]">
                  {subtitle}
                  {price && (
                    <span className="ml-1.5 font-serif text-xl">{price}</span>
                  )}
                </p>
              )}
            </LocalizedClientLink>
          )
        })}
      </div>

      <p className="mt-5">
        <LocalizedClientLink
          href="/store"
          className="hp-card-link inline-flex min-h-11 items-center font-space text-[0.8125rem] uppercase tracking-[0.12em]"
        >
          {VICE_CTA}
        </LocalizedClientLink>
      </p>
    </section>
  )
}
