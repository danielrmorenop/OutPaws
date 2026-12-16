/**
 * P7 Step 2 — "Caught on film" at the PHONE TIERS.
 *
 * Four tilted 150 px snapshots on the canvas become four ~196 px snapshots on
 * their own snap track: at 27% canvas scale they were 41 px each, which is not
 * a photograph. This is the one section where a swipe is obviously correct —
 * they are snapshots, not products — and it is the same CSS `hp-track` as the
 * other two.
 *
 * They are NOT links: the UGC photos go nowhere today (no social pages yet),
 * so they get no fake tap target. Same placeholder rule as the canvas: with
 * placeholders off and no `src` in any slot, the whole section returns null.
 * Only `ugc1`–`ugc3` have photography today (`ugc4` is null in
 * `@lib/home-images`), so three cards render here and on desktop.
 */
import type { UgcKey } from "@lib/home-images"
import { homeImages } from "@lib/home-images"
import Photo from "@modules/common/components/photo"
import { showPlaceholders } from "@modules/products/components/pdp-report/show-placeholders"
import {
  SWIPE_HINT,
  UGC_HEADLINE_BOTTOM,
  UGC_HEADLINE_TOP,
  UGC_KICKER,
  UGC_TAGLINE,
} from "../home-copy"

/* ~196 px in a 342 px track at 390; the peek keeps the swipe discoverable. */
const UGC_WIDTH = "calc(100% - 9.125rem)"
/* The canvas angles (-4 / 2 / -2 / 5) do not carry — see the hero note. */
const UGC_TILTS = [-1, 1, -1, 1] as const
const UGC_KEYS: UgcKey[] = ["ugc1", "ugc2", "ugc3", "ugc4"]

export default function CaughtOnFilmStagePhone() {
  const ph = showPlaceholders()
  const slots = UGC_KEYS.map((key, i) => ({
    key,
    tilt: UGC_TILTS[i % UGC_TILTS.length],
    image: homeImages[key],
  })).filter(({ image }) => image.src !== null || ph)

  if (!ph && !slots.some(({ image }) => image.src !== null)) {
    return null
  }

  return (
    <section
      className="stage-flow"
      aria-label="Caught on film"
      data-testid="home-ugc-phone"
    >
      <p className="font-space text-[0.8125rem] tracking-[0.2em] text-zine-cobalt">
        {UGC_KICKER}
        <span className="ml-2 whitespace-nowrap tracking-[0.12em] text-zine-ink/60">
          · {SWIPE_HINT}
        </span>
      </p>

      <h2 className="mt-3 font-serif text-[1.5rem] font-bold leading-[1.1] sm:text-[1.75rem] md:text-[2rem]">
        {UGC_HEADLINE_TOP}{" "}
        <i className="font-medium italic">{UGC_HEADLINE_BOTTOM}</i>
      </h2>

      <div className="hp-track mt-2 gap-3.5" data-testid="track-ugc">
        {slots.map(({ key, tilt, image }) => (
          <div key={key} style={{ width: UGC_WIDTH }}>
            <Photo
              variant="zine"
              tape="zine"
              tapePosition="center"
              tilt={tilt}
              seed={`home-${key}`}
              aspect="15/19"
              src={image.src}
              alt={image.src !== null ? image.alt : image.caption}
              sizes="52vw"
            />
          </div>
        ))}
      </div>

      <p className="mt-4 max-w-[32ch] font-space text-base leading-[1.6]">
        {UGC_TAGLINE}
      </p>
    </section>
  )
}
