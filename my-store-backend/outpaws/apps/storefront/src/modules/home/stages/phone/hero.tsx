/**
 * P7 Step 2 — the homepage hero at the PHONE TIERS (320–1023).
 *
 * The 1440 px canvas version (`../hero-stage.tsx`, absolute `cqw` placements)
 * is `hidden` below `small:` and this is what renders instead — a flow column,
 * never a scaled-down artboard (MASTERPLAN rule 5, TOKENS.md §4). Signed on
 * `tools/mobile-spec-home.html` (owner, 2026-12-16):
 *
 *   kicker → masthead → large photo (+tape, +FIG. 01 caption) → intro →
 *   "Raid the stash" → second photo + NEW DROP stamp side by side.
 *
 * Type: masthead 28 px at phone → 34 at `sm:` (640) → 40 at `md:` (900); body
 * never below 16 px. The canvas `white-space: nowrap` (a desktop collision
 * fix) is NOT carried — at 28 px both lines fit without it.
 *
 * Carries from the canvas: the real aspect ratios (26/33 and 9/11), the zine
 * frame (12 px `zine.white` border + `6px 8px` ink shadow), the centre tape,
 * the striped `.hp-btn` slab. Does not carry: the +3° / −5° tilts — at phone
 * width they read as a rendering mistake, so they are cut to ±1.5°, and the
 * `cqw` type scale, which resolved to 4 px body copy at 390 px.
 */
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { homeImages } from "@lib/home-images"
import { showPlaceholders } from "@modules/products/components/pdp-report/show-placeholders"
import {
  FIG01_CAPTION,
  HERO_CTA,
  HERO_HEADLINE_BOTTOM,
  HERO_HEADLINE_TOP,
  HERO_INTRO,
  HERO_KICKER,
  HERO_STAMP,
} from "../home-copy"

/* The stamp is decorative (aria-hidden) and keeps the canvas circle at a fixed
   phone size instead of 9.0278cqw, which resolved to 26 px at 390 px. */
const STAMP_SIZE = "5.75rem"

export default function HeroStagePhone() {
  const ph = showPlaceholders()
  const large = homeImages.heroLarge
  const small = homeImages.heroSmall
  const showLarge = large.src !== null || ph
  const showSmall = small.src !== null || ph

  return (
    <section
      className="stage-flow"
      aria-label="OutPaws — the coastal zine"
      data-testid="home-hero-phone"
    >
      <p className="font-space text-[0.8125rem] tracking-[0.2em] text-zine-cobalt">
        {HERO_KICKER}
      </p>

      <h1 className="mt-3 font-serif text-[1.75rem] font-bold leading-[1.05] tracking-[-0.02em] sm:text-[2.125rem] md:text-[2.5rem]">
        <span className="block">{HERO_HEADLINE_TOP}</span>
        <span className="block font-medium italic text-zine-cobalt">
          {HERO_HEADLINE_BOTTOM}
        </span>
      </h1>

      {/* Large photo: full column width, the design's 26/33, tape + slight
          tilt. `sizes` matches the rendered width so next/image asks for the
          right S3 rendition on a phone. */}
      {showLarge && (
        <div className="mt-5 w-full">
          <Photo
            variant="zine"
            tape="zine"
            tapePosition="center"
            tilt={1.5}
            seed="home-hero-large"
            aspect="26/33"
            src={large.src}
            alt={large.src !== null ? large.alt : large.caption}
            sizes="92vw"
          />
        </div>
      )}
      {showLarge && (
        <p className="mt-3 font-space text-[0.8125rem] tracking-[0.12em] text-zine-ink">
          {FIG01_CAPTION}
        </p>
      )}

      <p className="mt-5 max-w-[34ch] font-space text-base leading-[1.6]">
        {HERO_INTRO}
      </p>

      <div className="mt-6">
        <LocalizedClientLink
          href="/store"
          className="hp-btn inline-flex min-h-11 items-center px-5 py-3 font-space text-[0.875rem]"
          data-testid="home-hero-cta"
        >
          {HERO_CTA}
        </LocalizedClientLink>
      </div>

      {/* Second photo + the NEW DROP stamp, side by side. On the canvas the
          stamp floats mid-composition; here it is pinned to the photo it
          belongs to, so it can never land on top of the headline. */}
      <div className="mt-9 flex items-center gap-5">
        {showSmall && (
          <div className="w-[46%]">
            <Photo
              variant="zine"
              tape="zine"
              tapePosition="center"
              tilt={-1.5}
              seed="home-hero-small"
              aspect="9/11"
              src={small.src}
              alt={small.src !== null ? small.alt : small.caption}
              sizes="42vw"
            />
          </div>
        )}
        <span
          aria-hidden="true"
          className="flex shrink-0 flex-col items-center justify-center text-center font-space text-[0.6875rem] font-bold leading-[1.2] tracking-[0.1em] text-zine-cobalt"
          style={{
            width: STAMP_SIZE,
            height: STAMP_SIZE,
            border: "2px dashed var(--zine-cobalt)",
            borderRadius: "50%",
            transform: "rotate(12deg)",
          }}
        >
          {HERO_STAMP.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </div>
    </section>
  )
}
