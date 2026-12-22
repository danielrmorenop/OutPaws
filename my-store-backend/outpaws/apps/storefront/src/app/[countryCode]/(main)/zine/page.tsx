/**
 * Zine page — `/{countryCode}/zine` (fixes the header "Zine" 404; follow-up
 * to P3.1). Flow-layout port of the design reference
 * `my-store-frontend/Manifesto & Intel-html/Manifesto.dc.html`
 * ("Manifesto & Intel").
 *
 * Follows the MASTERPLAN "Design fidelity notes": the design's absolute
 * artboard coordinates (1440×3560 canvas) are translated into a responsive
 * flex/grid flow; every color/font/size uses the zine TOKENS.md tokens or
 * arbitrary Tailwind classes with the design's exact values — no hardcoded
 * values in plain CSS, no `x-dc` runtime.
 *
 * Sections (design order):
 *  § 01 — The Manifesto (big Bodoni statement, editors sign-off, origin line)
 *  § 02 — The Zine (tilted 35mm flash-photograph placeholders + "Caught.")
 *
 * (The design's § 03 Intel Hub — the four social channel cards — and the
 * Form OP-9 statement form MOVED to the /contact page on 2026-12-22, the
 * contact-us commission: the owner asked for them on their own page, linked
 * in the menu on desktop and mobile. Their placeholders and flags moved with
 * them and live in that page's comments. The owner said the zine page itself
 * is a later visit.)
 *
 * FLAGS (static placeholders, per the design's own brackets):
 *  - Photo frames now carry the real dog photos (public/img; originals in
 *    the repo-root /img folder) — the design's bracket captions survive as
 *    the placeholder-path text only.
 *  - (The social-handle and SUBMIT-STATEMENT flags moved to /contact with
 *    the blocks they describe.)
 */

import Photo from "@modules/common/components/photo"

export const metadata = {
  title: "OutPaws — Manifesto & Intel",
}

/* Real photos (public/img, originals in the repo-root /img folder) drop
 * into the design's six flash slots. `alt` describes the ACTUAL photo
 * (accessibility text); `caption` keeps the design's bracket copy for the
 * placeholder path. Assignment keeps the caption fit (porch→balcony,
 * lounge/messy-rug→rug shot, outdoor slots→field shot) and no column
 * repeats the same photo in adjacent rows. */
const flashFrames = [
  { src: "/img/dog-balcony-toy.jpg", alt: "Beige dog on a balcony ledge chewing a green toy, houses in the background", caption: "[35MM FLASH — dog on a sun-bleached porch]", tilt: -3, aspect: "4/3", fig: "Fig. 01 — porch, 4 p.m." },
  { src: "/img/dog-messy-rug-toys.jpg", alt: "Tan dog lying on a messy living-room rug with a torn green plush toy", caption: "[LATE-NIGHT LOUNGE — dog near an ashtray-height table]", tilt: 2, aspect: "4/5" },
  { src: "/img/dog-held-rope-toy.jpg", alt: "Beagle mid-chew on a multicolored rope toy held by a hand, grassy field", caption: "[BEACH PARKING LOT — dog, hard flash]", tilt: 3, aspect: "4/3" },
  { src: "/img/dog-messy-rug-toys.jpg", alt: "Tan dog on the messy rug, shredded plush toy beside its paw", caption: "[MESSY RUG — dog and bottle plush, 2 A.M.]", tilt: -2, aspect: "4/3", fig: "Fig. 04 — 2:14 a.m." },
  { src: "/img/dog-held-rope-toy.jpg", alt: "Close crop of a beagle with a rope toy between its teeth", caption: "[TILE FLOOR — dog, close crop]", tilt: 4, aspect: "4/5" },
  { src: "/img/dog-balcony-toy.jpg", alt: "Beige dog on a balcony rail, green toy in mouth", caption: "[PORCH SWING — dog, grain]", tilt: -3, aspect: "4/3" },
]

export default function ZinePage() {
  return (
    <div className="relative overflow-x-clip pb-20 font-plex text-zine-ink">
      {/* P3.4 follow-up — centered content column: ~120px side padding at
          1440px, stepping down to 64px at 1280px and 24px below — the SAME
          steps as the dossier header (shared `.page-frame`, P4.2b).
          The tilted photo frames keep their deliberate slight overhang past
          the text margin (rotated corners + mx-4); the root's overflow-x-clip
          guarantees that overhang never extends past the viewport edge (no
          horizontal scroll on narrow screens). */}
      <div className="page-frame w-full">
      {/* § 01 — THE MANIFESTO */}
      <section className="pt-16">
        <span className="block text-xs tracking-[0.24em] uppercase text-zine-cobalt">
          § 01 — The Manifesto
        </span>
        <h1 className="mt-10 font-serif text-5xl leading-[0.9] font-bold tracking-[-0.035em] sm:text-7xl lg:text-8xl xl:text-[7.5rem]">
          We don&rsquo;t
          <br />
          make toys.
        </h1>
        <h2 className="mt-4 font-serif text-5xl leading-[0.9] font-medium italic tracking-[-0.03em] text-zine-cobalt sm:text-7xl lg:ml-24 lg:text-8xl xl:ml-48 xl:text-[7.5rem]">
          We make
          <br />
          evidence.
        </h2>
        <div className="mt-16 grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <div>
            <p className="max-w-md text-base leading-[1.7]">
              OutPaws makes toys for dogs with taste and bad habits, and for
              the people who love them anyway. Vice-inspired, never vicious.
              Low-fi luxury, shot on film, chewed on purpose.
            </p>
            <p className="mt-10 text-xs font-bold tracking-[0.2em]">
              — THE EDITORS
            </p>
          </div>
          <div className="lg:self-end">
            <div className="h-px w-full max-w-[33.75rem] bg-zine-ink" />
            <p className="mt-3.5 text-[0.6875rem] tracking-[0.14em]">
              [FOUNDED / PLACE / ONE LINE OF ORIGIN STORY]
            </p>
          </div>
        </div>
      </section>

      {/* § 02 — THE ZINE */}
      <section className="mt-24">
        <span className="block text-xs tracking-[0.24em] uppercase text-zine-cobalt">
          § 02 — The Zine
        </span>
        <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {flashFrames.map((frame) => (
            <figure key={frame.caption} className="mx-4">
              {/* P3.5 follow-up — the shared <Photo> frame (dossier variant,
                  masking tape on the top edge) replaces the hand-rolled
                  placeholder blocks. The caption stays verbatim as the
                  alt text: with no `src` yet, <Photo> renders the dossier
                  gradient placeholder with the caption at the bottom edge.
                  Real 35mm scans drop in later as `src`. The explicit
                  per-frame `aspect` (incl. the old bare `aspect-4/3`
                  utility, which Tailwind v3 never generated and left the
                  frame collapsed to caption-height) drives the frame's
                  aspect-ratio. */}
              <Photo
                src={frame.src}
                alt={frame.src ? frame.alt : frame.caption}
                variant="dossier"
                tape="dossier"
                tilt={frame.tilt}
                aspect={frame.aspect}
              />
              {frame.fig && (
                <figcaption className="mt-3 text-[0.6875rem] font-medium tracking-[0.12em] uppercase">
                  {frame.fig}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
        <p className="mt-14 font-serif text-6xl leading-none font-bold italic sm:text-8xl lg:ml-auto lg:max-w-[30rem] xl:text-[8.125rem]">
          Caught.
        </p>
      </section>

      </div>

      {/* Paper grain (design: full-page feTurbulence overlay, 9% multiply) */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09] mix-blend-multiply" aria-hidden="true">
        <filter id="zine-grain">
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#zine-grain)" />
      </svg>
    </div>
  )
}