/**
 * P4.3a — Homepage "Vice Drawer" stage (Main.dc.html y 960–1850).
 *
 * P7 Step 2 (owner-signed, tools/mobile-spec-home.html): this canvas renders
 * from `small:` (1024px) up ONLY — `hidden small:block`. Below that the phone
 * flow layout in ./phone/ renders instead, and both trees read their words
 * from ./home-copy so they cannot drift. The canvas itself is byte-identical:
 * no placement, size or style here changed.
 *
 * Stage method (P4.3a spec): `.stage` (position:relative; width:100%;
 * max-width:90rem; margin-inline:auto; container-type:inline-size) plus an
 * inline `aspectRatio: "1440 / 890"` (the design box is 1440×890). Every
 * child is absolutely positioned in `cqw` (design px / 14.4, since
 * 1cqw = 1% of the stage width = 14.4px at 1440) as inline styles — the
 * whole composition scales proportionally at any width.
 *
 * Cards: the first three products of the `vice-files` collection (page
 * fetches, falling back to the three newest products when the collection
 * is missing/empty). Card slot order follows the design's three .card
 * boxes — left/top/width/tilt/photo-aspect per card, taken from
 * Main.dc.html. Product data: title, subtitle, first image
 * (product.images[0], else the first variant image) and the cheapest
 * variant's region-scoped price (getProductPrice → cheapestPrice).
 * A slot with no product renders nothing. Photos use the P3.5 `<Photo />`
 * zine variant with the design tilt overriding the seeded tilt.
 */
import type { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { getProductPrice } from "@lib/util/get-product-price"

// Design card slots (Main.dc.html .card ×3), cqw = design px / 14.4.
const CARD_SLOTS = [
  {
    left: "3.8889cqw", // 56
    top: "20.1389cqw", // 290 (local: 386 − 96)
    width: "26.3889cqw", // 380
    tilt: -1.5,
    aspect: "19/20", // 380×400
  },
  {
    left: "36.1111cqw", // 520
    top: "26.3889cqw", // 380 (local: 476 − 96)
    width: "27.7778cqw", // 400
    tilt: 1.2,
    aspect: "20/21", // 400×420
  },
  {
    left: "69.4444cqw", // 1000
    top: "18.75cqw", // 270 (local: 366 − 96)
    width: "26.3889cqw", // 380
    tilt: -0.8,
    aspect: "19/20", // 380×400
  },
] as const

/* P7 Step 2 — the image rule and the copy are shared with the phone tree
   (./phone/vice-drawer.tsx); this canvas used to own its own copies. */
import {
  VICE_CTA,
  VICE_HEADLINE_BOTTOM,
  VICE_HEADLINE_TOP,
  VICE_KICKER,
} from "./home-copy"
import { firstImageUrl } from "./product-image"

export default function ViceDrawerStage({
  products,
}: {
  products: HttpTypes.StoreProduct[]
}) {
  const cards = CARD_SLOTS.map((slot, i) => {
    const product = products[i]
    if (!product) return null

    const price =
      getProductPrice({ product }).cheapestPrice?.calculated_price ?? null
    const subtitle = product.subtitle?.trim() || null
    const subLine = [subtitle, price].filter(Boolean).join(" ")

    return (
      <LocalizedClientLink
        key={product.id ?? i}
        href={`/products/${product.handle}`}
        className="hp-card-link absolute block"
        style={{ left: slot.left, top: slot.top, width: slot.width }}
      >
        <Photo
          variant="zine"
          tape="zine"
          tapePosition="center"
          tilt={slot.tilt}
          seed={product.handle}
          aspect={slot.aspect}
          src={firstImageUrl(product)}
          alt={product.title}
          sizes="28vw"
        />
        <p
          className="font-space font-bold uppercase"
          style={{
            margin: "0.9722cqw 0 0",
            fontSize: "0.9722cqw",
            letterSpacing: "0.06em",
          }}
        >
          {product.title}
        </p>
        {subLine && (
          <p
            className="font-space"
            style={{ margin: "0.2778cqw 0 0", fontSize: "0.8333cqw" }}
          >
            {subLine}
          </p>
        )}
      </LocalizedClientLink>
    )
  })

  return (
    <section
      className="stage hidden small:block"
      style={{ aspectRatio: "1440 / 890" }}
      aria-label="The Vice Drawer"
    >
      {/* § 02 kicker (design 56,960 → local 0) */}
      <p
        className="absolute font-space text-zine-cobalt"
        style={{
          left: "3.8889cqw",
          top: 0,
          margin: 0,
          fontSize: "0.8333cqw",
          letterSpacing: "0.2em",
        }}
      >
        {VICE_KICKER}
      </p>

      {/* Headline (design 52,990 → local 30) */}
      <h2
        className="absolute font-serif"
        style={{
          left: "3.6111cqw",
          top: "2.0833cqw",
          margin: 0,
          fontSize: "6.1111cqw",
          lineHeight: 1,
          fontWeight: 700,
        }}
      >
        <span className="block" style={{ whiteSpace: "nowrap" }}>
          {VICE_HEADLINE_TOP}
        </span>
        <span className="block font-medium italic" style={{ whiteSpace: "nowrap" }}>
          {VICE_HEADLINE_BOTTOM}
        </span>
      </h2>

      {cards}

      {/* "See the whole drawer →" (design 1000,1760 → local 800) → /store */}
      <LocalizedClientLink
        href="/store"
        className="hp-card-link absolute font-space"
        style={{
          left: "69.4444cqw",
          top: "55.5556cqw",
          fontSize: "0.9028cqw",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {VICE_CTA}
      </LocalizedClientLink>
    </section>
  )
}