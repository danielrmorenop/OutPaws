/**
 * P4.3b — Homepage "The Stash" stage (Main.dc.html y 2410–3370, h 960).
 *
 * P7 Step 2 (owner-signed, tools/mobile-spec-home.html): this canvas renders
 * from `small:` (1024px) up ONLY — `hidden small:block`. Below that the phone
 * flow layout in ./phone/ renders instead, and both trees read their words
 * from ./home-copy so they cannot drift. The canvas itself is byte-identical:
 * no placement, size or style here changed.
 *
 * Stage method (P4.3a spec): `.stage` (1440-wide design canvas) + inline
 * `aspectRatio: "1440 / 960"`; every child absolutely positioned in `cqw`
 * (design px / 14.4) as inline styles.
 *
 * - Kicker "§ 04 — THE STASH" (design 56,2480 → local 70).
 * - Headline "Everything we've got." (design 52,2510, 88px) — MOCKUP BUG
 *   FIXED (MASTERPLAN + P4.3b brief): in the mock the 88px Bodoni line
 *   collides with the filter row at x 880 / y 2560. The line is now
 *   `white-space:nowrap` (same fix as the P4.3a hero), so it stays one
 *   line and never overlaps the links.
 * - Link row (design 880,2560, 13px/.12em/uppercase): "All" plus each REAL
 *   collection title (page.tsx fetches `listCollections()`), every link →
 *   /store. FLAG: the Archive's filter chips are client state, so a URL
 *   cannot pre-select one — the links all land on /store unfiltered.
 * - Collage: the design's five `.ph` slots (left/top/width/tilt/aspect,
 *   from Main.dc.html y 2670–3330) filled with the FIVE NEWEST products
 *   (page.tsx fetches; slot 1 = the large 400×500 slot); slots beyond the
 *   product count are omitted.
 * - Dark-ink "Still looking? / View all →" box (design 840,3070, 330×240,
 *   rotate 1°) links to /store.
 */
import type { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"

// Design collage slots (Main.dc.html STASH 01–05), local to the stage.
const STASH_SLOTS = [
  { left: "3.8889cqw", top: "20.1389cqw", width: "27.7778cqw", tilt: -1, aspect: "4/5" }, // 56,2700 400×500 (large)
  { left: "34.7222cqw", top: "18.0556cqw", width: "20.1389cqw", tilt: 1.5, aspect: "1/1" }, // 500,2670 290×290
  { left: "36.1111cqw", top: "40.9722cqw", width: "17.3611cqw", tilt: -1.5, aspect: "5/6" }, // 520,3000 250×330
  { left: "58.3333cqw", top: "22.9167cqw", width: "16.6667cqw", tilt: -2, aspect: "1/1" }, // 840,2740 240×240
  { left: "77.0833cqw", top: "19.4444cqw", width: "18.75cqw", tilt: 1, aspect: "27/38" }, // 1110,2690 270×380
] as const

/* P7 Step 2 — the image rule and the copy are shared with the phone tree
   (./phone/stash.tsx); this canvas used to own its own copies. */
import {
  STASH_EXIT_BOTTOM,
  STASH_EXIT_CTA,
  STASH_EXIT_TOP,
  STASH_HEADLINE_BOTTOM,
  STASH_HEADLINE_TOP,
  STASH_KICKER,
} from "./home-copy"
import { firstImageUrl } from "./product-image"

export default function StashStage({
  products,
  collections,
}: {
  /** Newest-first product list (page.tsx); up to the five slots. */
  products: HttpTypes.StoreProduct[]
  /** Real collection titles for the link row (page.tsx). */
  collections: string[]
}) {
  const cards = STASH_SLOTS.map((slot, i) => {
    const product = products[i]
    if (!product) return null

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
          seed={`home-stash-${product.handle}`}
          aspect={slot.aspect}
          src={firstImageUrl(product)}
          alt={product.title}
          sizes="30vw"
        />
      </LocalizedClientLink>
    )
  })

  return (
    <section
      className="stage hidden small:block"
      style={{ aspectRatio: "1440 / 960" }}
      aria-label="The Stash"
    >
      {/* § 04 kicker (design 56,2480 → local 70) */}
      <p
        className="absolute font-space text-zine-cobalt"
        style={{
          left: "3.8889cqw",
          top: "4.8611cqw",
          margin: 0,
          fontSize: "0.8333cqw",
          letterSpacing: "0.2em",
        }}
      >
        {STASH_KICKER}
      </p>

      {/* Headline (design 52,2510 → local 100, 88px) — nowrap: mockup bug
          fixed, it can no longer collide with the link row at x 880. */}
      <h2
        className="absolute font-serif font-bold"
        style={{
          left: "3.6111cqw",
          top: "6.9444cqw",
          margin: 0,
          fontSize: "6.1111cqw",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {STASH_HEADLINE_TOP}{" "}
        <i className="font-medium italic">{STASH_HEADLINE_BOTTOM}</i>
      </h2>

      {/* Collection link row (design 880,2560 → local 150): "All" + real
          collection titles, all → /store (Archive filters are client state). */}
      <div
        className="absolute flex items-center font-space"
        style={{
          left: "61.1111cqw",
          top: "10.4167cqw",
          gap: "0.6944cqw",
          fontSize: "0.9028cqw",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        <LocalizedClientLink href="/store" className="hp-card-link">
          All
        </LocalizedClientLink>
        {collections.map((title) => (
          <span
            key={title}
            className="flex items-center"
            style={{ gap: "0.6944cqw" }}
          >
            <span aria-hidden="true">/</span>
            <LocalizedClientLink href="/store" className="hp-card-link">
              {title}
            </LocalizedClientLink>
          </span>
        ))}
      </div>

      {/* Collage — newest products into the five design slots */}
      {cards}

      {/* "Still looking?" box (design 840,3070 → local 660, 330×240, 1°) → /store */}
      <LocalizedClientLink
        href="/store"
        className="absolute block"
        style={{
          left: "58.3333cqw",
          top: "45.8333cqw",
          width: "22.9167cqw",
          minHeight: "16.6667cqw",
          padding: "1.9444cqw",
          boxSizing: "border-box",
          backgroundColor: "var(--zine-ink)",
          color: "var(--zine-paper)",
          transform: "rotate(1deg)",
        }}
      >
        <span
          className="block font-serif"
          style={{ fontSize: "3.0556cqw", lineHeight: 1 }}
        >
          {STASH_EXIT_TOP} {STASH_EXIT_BOTTOM}
        </span>
        <span
          className="inline-block font-space"
          style={{
            marginTop: "2.3611cqw",
            color: "var(--zine-white)",
            fontSize: "0.9028cqw",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          {STASH_EXIT_CTA}
        </span>
      </LocalizedClientLink>
    </section>
  )
}