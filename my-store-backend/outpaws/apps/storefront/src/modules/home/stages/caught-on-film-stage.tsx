/**
 * P4.3b — Homepage "Caught on film" stage (Main.dc.html y 3370–3680, h 310).
 *
 * P7 Step 2 (owner-signed, tools/mobile-spec-home.html): this canvas renders
 * from `small:` (1024px) up ONLY — `hidden small:block`. Below that the phone
 * flow layout in ./phone/ renders instead, and both trees read their words
 * from ./home-copy so they cannot drift. The canvas itself is byte-identical:
 * no placement, size or style here changed.
 *
 * Stage method (P4.3a spec): `.stage` + inline `aspectRatio: "1440 / 310"`;
 * every child absolutely positioned in `cqw` (design px / 14.4) as inline
 * styles.
 *
 * - Kicker "§ 05 — CAUGHT ON FILM" (design 56,3400 → local 30) and headline
 *   "@outpaws in the wild" (design 52,3428, 64px; second part italic).
 * - Four tilted 150×190 photos (design left/top/tilt, local to the stage)
 *   from the `ugc1`–`ugc4` slots in `@lib/home-images`.
 * - Tag line (design 56,3560 → local 190).
 *
 * Placeholder rules (same as P4.3a hero): a slot with `src: null` renders
 * its gradient placeholder only when showPlaceholders() is on, and the
 * WHOLE section returns null when no UGC slot has a src and placeholders
 * are off.
 *
 * The stage's bottom edge is the design's y 3680 — exactly where the global
 * footer's 2px ink rule starts, so the footer sits directly under the last
 * section with no gap.
 */
import type { UgcKey } from "@lib/home-images"
import { homeImages } from "@lib/home-images"
import Photo from "@modules/common/components/photo"
import { showPlaceholders } from "@modules/products/components/pdp-report/show-placeholders"

// Design UGC slots (Main.dc.html `[UGC]` ×4), local to the stage. All 150×190.
const UGC_SLOTS = [
  { key: "ugc1" as UgcKey, left: "48.6111cqw", top: "0.6944cqw", tilt: -4 }, // 700,3380
  { key: "ugc2" as UgcKey, left: "61.1111cqw", top: "2.7778cqw", tilt: 2 }, // 880,3410
  { key: "ugc3" as UgcKey, left: "73.6111cqw", top: 0, tilt: -2 }, // 1060,3370
  { key: "ugc4" as UgcKey, left: "86.1111cqw", top: "2.0833cqw", tilt: 5 }, // 1240,3400
] as const

/* P7 Step 2 — copy shared with ./phone/caught-on-film.tsx (see ./home-copy). */
import {
  UGC_HEADLINE_BOTTOM,
  UGC_HEADLINE_TOP,
  UGC_KICKER,
  UGC_TAGLINE,
} from "./home-copy"

export default function CaughtOnFilmStage() {
  const ph = showPlaceholders()
  const slots = UGC_SLOTS.map((slot) => ({
    slot,
    image: homeImages[slot.key],
  }))

  // P4.3b §3 — hidden when no UGC image exists and placeholders are off.
  if (!ph && !slots.some(({ image }) => image.src !== null)) return null

  return (
    <section
      className="stage hidden small:block"
      style={{ aspectRatio: "1440 / 310" }}
      aria-label="Caught on film"
    >
      {/* § 05 kicker (design 56,3400 → local 30) */}
      <p
        className="absolute font-space text-zine-cobalt"
        style={{
          left: "3.8889cqw",
          top: "2.0833cqw",
          margin: 0,
          fontSize: "0.8333cqw",
          letterSpacing: "0.2em",
        }}
      >
        {UGC_KICKER}
      </p>

      {/* Headline (design 52,3428 → local 58, 64px/1) */}
      <h2
        className="absolute font-serif font-bold"
        style={{
          left: "3.6111cqw",
          top: "4.0278cqw",
          margin: 0,
          fontSize: "4.4444cqw",
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        {UGC_HEADLINE_TOP}{" "}
        <i className="font-medium italic">{UGC_HEADLINE_BOTTOM}</i>
      </h2>

      {/* Four UGC photos */}
      {slots.map(({ slot, image }) =>
        image.src !== null || ph ? (
          <div
            key={slot.key}
            className="absolute"
            style={{ left: slot.left, top: slot.top, width: "10.4167cqw" }}
          >
            <Photo
              variant="zine"
              tape="zine"
              tapePosition="center"
              tilt={slot.tilt}
              seed={`home-${slot.key}`}
              aspect="15/19"
              src={image.src}
              alt={image.src !== null ? image.alt : image.caption}
              sizes="12vw"
            />
          </div>
        ) : null
      )}

      {/* Tag line (design 56,3560 → local 190, w 520, 13px/1.6) */}
      <p
        className="absolute font-space"
        style={{
          left: "3.8889cqw",
          top: "13.1944cqw",
          width: "36.1111cqw",
          margin: 0,
          fontSize: "0.9028cqw",
          lineHeight: 1.6,
        }}
      >
        {UGC_TAGLINE}
      </p>
    </section>
  )
}