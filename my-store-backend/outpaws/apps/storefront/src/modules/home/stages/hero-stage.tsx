/**
 * P4.3a — Homepage hero "stage" (Main.dc.html y 96–960, under the header
 * ink rule).
 *
 * Stage method (P4.3a spec): the section is the 1440-wide design canvas —
 * `.stage` (position:relative; width:100%; max-width:90rem;
 * margin-inline:auto; container-type:inline-size) plus an inline
 * `aspectRatio: "5 / 3"` (the design box is 1440×864). Every child is
 * absolutely positioned in `cqw` (design px / 14.4, since 1cqw = 1% of the
 * stage width = 14.4px at 1440) — the composition scales proportionally at
 * any width, no horizontal overflow. All placements are inline styles
 * (not Tailwind arbitrary strings), per the P4.3a method.
 *
 * P7 Step 2 (owner-signed, tools/mobile-spec-home.html): this canvas renders
 * from `small:` (1024px) up ONLY — `hidden small:block`. Below that the phone
 * flow layout in ./phone/ renders instead, and both trees read their words
 * from ./home-copy so they cannot drift. The canvas itself is byte-identical:
 * no placement, size or style here changed.
 *
 * Design bug fixed (MASTERPLAN): "Bad habits." wrapped and collided with
 * the intro paragraph — each headline line is now `white-space:nowrap`.
 * In the mock the 158px Bodoni Moda 700 line already overran its 800px h1
 * box, so at 158px it would also overlap the large photo (left 830). Per
 * the P4.3a instruction the headline is set at 140px (9.7222cqw) instead —
 * flagged in TASKLOG.
 *
 * Photos: P3.5 `<Photo />` zine variant with the design's explicit tilts
 * (+3° / −5°), which override its seeded tilt, and top-edge zine tape. A
 * slot renders its gradient placeholder + caption only when
 * showPlaceholders() is on and src is null; otherwise a null slot (with
 * placeholders off) is omitted entirely — including its FIG.01 caption.
 * No Math.random here.
 */
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { homeImages } from "@lib/home-images"
import { showPlaceholders } from "@modules/products/components/pdp-report/show-placeholders"

/* P7 Step 2 — homepage copy is single-sourced in ./home-copy: the phone tree
   in ./phone/ and this canvas must never show different words. */
import {
  FIG01_CAPTION,
  HERO_CTA,
  HERO_HEADLINE_BOTTOM,
  HERO_HEADLINE_TOP,
  HERO_INTRO,
  HERO_KICKER,
} from "./home-copy"

export default function HeroStage() {
  const ph = showPlaceholders()
  const large = homeImages.heroLarge
  const small = homeImages.heroSmall
  // A slot with no src is only shown as a placeholder while the
  // placeholder guard is on (P4.3a §4).
  const showLarge = large.src !== null || ph
  const showSmall = small.src !== null || ph

  return (
    <section
      className="stage hidden small:block"
      style={{ aspectRatio: "5 / 3" }}
      aria-label="OutPaws — the coastal zine"
    >
      {/* ISSUE 01 kicker (design 60,122) */}
      <p
        className="absolute font-space text-zine-cobalt"
        style={{
          left: "4.1667cqw",
          top: "1.8056cqw",
          margin: 0,
          fontSize: "0.8333cqw",
          letterSpacing: "0.2em",
        }}
      >
        {HERO_KICKER}
      </p>

      {/* Headline (design 52,150) — 140px, see header note on the 158px bug */}
      <h1
        className="absolute font-serif"
        style={{
          left: "3.6111cqw",
          top: "3.75cqw",
          width: "55.5556cqw",
          margin: 0,
          fontSize: "9.7222cqw",
          lineHeight: 0.88,
          fontWeight: 700,
          letterSpacing: "-0.03em",
        }}
      >
        <span className="block" style={{ whiteSpace: "nowrap" }}>
          {HERO_HEADLINE_TOP}
        </span>
        <span
          className="block font-medium italic text-zine-cobalt"
          style={{ whiteSpace: "nowrap" }}
        >
          {HERO_HEADLINE_BOTTOM}
        </span>
      </h1>

      {/* Intro paragraph (design 64,520, w 380) */}
      <p
        className="absolute font-space"
        style={{
          left: "4.4444cqw",
          top: "29.4444cqw",
          width: "26.3889cqw",
          margin: 0,
          fontSize: "1.0417cqw",
          lineHeight: 1.6,
        }}
      >
        {HERO_INTRO}
      </p>

      {/* Raid the stash button (design 64,660) → /store */}
      <LocalizedClientLink
        href="/store"
        className="hp-btn absolute font-space"
        style={{
          left: "4.4444cqw",
          top: "39.1667cqw",
          padding: "1.1111cqw 1.9444cqw",
          fontSize: "0.9722cqw",
        }}
      >
        {HERO_CTA}
      </LocalizedClientLink>

      {/* Large photo (design 830,130, 520×660, +3°, tape center) */}
      {showLarge && (
        <div
          className="absolute"
          style={{
            left: "57.6389cqw",
            top: "2.3611cqw",
            width: "36.1111cqw",
          }}
        >
          <Photo
            variant="zine"
            tape="zine"
            tapePosition="center"
            tilt={3}
            seed="home-hero-large"
            aspect="26/33"
            src={large.src}
            alt={large.src !== null ? large.alt : large.caption}
            sizes="36vw"
          />
        </div>
      )}

      {/* Small photo (design 470,560, 270×330, −5°, tape center) */}
      {showSmall && (
        <div
          className="absolute"
          style={{
            left: "32.6389cqw",
            top: "32.2222cqw",
            width: "18.75cqw",
          }}
        >
          <Photo
            variant="zine"
            tape="zine"
            tapePosition="center"
            tilt={-5}
            seed="home-hero-small"
            aspect="9/11"
            src={small.src}
            alt={small.src !== null ? small.alt : small.caption}
            sizes="19vw"
          />
        </div>
      )}

      {/* Stamp — dashed cobalt circle, 12° (design 700,420, 130px) */}
      <div
        aria-hidden="true"
        className="absolute flex items-center justify-center text-center font-space font-bold text-zine-cobalt"
        style={{
          left: "48.6111cqw",
          top: "22.5cqw",
          width: "9.0278cqw",
          height: "9.0278cqw",
          border: "0.2083cqw dashed var(--zine-cobalt)",
          borderRadius: "50%",
          fontSize: "0.8333cqw",
          letterSpacing: "0.1em",
          lineHeight: 1.2,
          transform: "rotate(12deg)",
        }}
      >
        NEW
        <br />
        DROP
        <br />
        VOL. 01
      </div>

      {/* FIG.01 caption (design 840,830) — travels with the large slot */}
      {showLarge && (
        <p
          className="absolute font-space"
          style={{
            left: "58.3333cqw",
            top: "50.9722cqw",
            margin: 0,
            fontSize: "0.7639cqw",
            letterSpacing: "0.12em",
          }}
        >
          {FIG01_CAPTION}
        </p>
      )}
    </section>
  )
}