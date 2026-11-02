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
 *  § 03 — The Intel Hub (4 channel cards)
 *  Form OP-9 — Official Statement (static statement form)
 *  Bureau footer line
 *
 * FLAGS (static placeholders, per the design's own brackets):
 *  - Social handles are @[HANDLE]; card links are `#` placeholders.
 *  - "SUBMIT STATEMENT" is type="button" — no backend wiring yet
 *    (form integration belongs to a later P3/P4 task).
 *  - Photo frames now carry the real dog photos (public/img; originals in
 *    the repo-root /img folder) — the design's bracket captions survive as
 *    the placeholder-path text only.
 */

import Photo from "@modules/common/components/photo"

export const metadata = {
  title: "OutPaws — Manifesto & Intel",
}

const channelCards = [
  {
    label: "Channel 01",
    name: "INSTAGRAM",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="7" />
        <circle cx="16" cy="16" r="5.5" />
        <circle cx="23.5" cy="8.5" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Channel 02",
    name: "TIKTOK",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <path d="M18 5v15a5 5 0 1 1-5-5" />
        <path d="M18 5c1 4 4 6 8 6" />
      </svg>
    ),
  },
  {
    label: "Channel 03",
    name: "YOUTUBE",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="26" height="18" rx="5" />
        <path d="M13 12v8l7-4z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Channel 04",
    name: "THE ZINE (EMAIL)",
    handle: "[SIGN-UP]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="26" height="18" rx="3" />
        <path d="M4 9l12 9 12-9" />
      </svg>
    ),
  },
]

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

      {/* § 03 — THE INTEL HUB */}
      <section className="mt-24">
        <div className="mb-7 flex items-center gap-4 font-bold text-sm tracking-[0.22em] uppercase">
          § 03 — The Intel Hub
          <span aria-hidden="true" className="flex-1 border-b-[1.5px] border-zine-ink" />
        </div>
        <div className="grid gap-[1.375rem] sm:grid-cols-2 lg:grid-cols-4">
          {channelCards.map((card) => (
            <a
              key={card.label}
              href="#"
              className="block border-[1.5px] border-zine-ink bg-zine-white p-[1.375rem] hover:bg-[#EFE8D3]"
            >
              <span className="mb-1 block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                {card.label}
              </span>
              <span className="my-3 flex size-16 items-center justify-center rounded-full border-[3px] border-zine-cobalt text-zine-cobalt">
                {card.icon}
              </span>
              <b className="block text-[0.9375rem]">{card.name}</b>
              <span className="mt-1 block text-xs">{card.handle}</span>
            </a>
          ))}
        </div>
      </section>

      {/* FORM OP-9 — OFFICIAL STATEMENT */}
      <section className="mx-auto mt-20 w-full max-w-[56.25rem]">
        <div className="relative border-[1.5px] border-zine-ink bg-zine-white px-8 py-10 shadow-[4px_6px_0_rgba(59,38,22,0.2)] [background-image:repeating-linear-gradient(transparent_0_35px,rgba(63,95,152,0.22)_35px_36px)] sm:px-12">
          {/* paperclip (design: 40×108, top right, grey #7d8187 → ink at 50%) */}
          <svg width="40" height="108" viewBox="0 0 40 110" className="absolute -top-11 right-12 text-zine-ink/50" aria-hidden="true">
            <path d="M12 30V84a8 8 0 0 0 16 0V20a12 12 0 0 0-24 0V86a16 16 0 0 0 32 0V40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>

          <p className="text-sm font-bold tracking-[0.18em]">
            FORM OP-9 — OFFICIAL STATEMENT
          </p>
          <h3 className="my-6 font-serif text-4xl leading-[1.1] font-bold sm:text-[2.625rem]">
            Got a question?{" "}
            <i className="font-medium text-zine-cobalt">Or a worry?</i>
          </h3>

          <form>
            <label htmlFor="zine-nm" className="mb-1 block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
              Name of witness
            </label>
            <input
              id="zine-nm"
              type="text"
              placeholder="[YOUR NAME]"
              className="mb-[1.375rem] w-full border-0 border-b-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
            />

            <label htmlFor="zine-em" className="mb-1 block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
              Contact address
            </label>
            <input
              id="zine-em"
              type="email"
              placeholder="[YOUR EMAIL]"
              className="mb-[1.375rem] w-full border-0 border-b-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
            />

            <span className="mb-2 block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
              Nature of statement
            </span>
            <div className="mb-[1.375rem] flex flex-wrap gap-x-[1.375rem] leading-[2.25rem]">
              <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                <input type="radio" name="zine-topic" defaultChecked className="mr-2" />
                QUESTION
              </label>
              <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                <input type="radio" name="zine-topic" className="mr-2" />
                WORRY
              </label>
              <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                <input type="radio" name="zine-topic" className="mr-2" />
                ORDER ISSUE
              </label>
              <label className="whitespace-nowrap text-sm font-medium">
                <input type="radio" name="zine-topic" className="mr-2" />
                WHOLESALE
              </label>
            </div>
            <label htmlFor="zine-tx" className="mb-1 block text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
              Statement
            </label>
            <textarea
              id="zine-tx"
              rows={5}
              placeholder="[STATE YOUR CASE]"
              className="resize-none border-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
            />

            <div className="mt-5 flex flex-col gap-x-8 gap-y-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[21.25rem] text-xs leading-[1.7]">
                All statements are read by a human. Replies within
                [TIMEFRAME].
              </p>
              {/* FLAG: no zine red token exists (zine group: paper/ink/cobalt/white);
                  the design's stamp red #B5382B is applied as arbitrary classes
                  (MASTERPLAN allows arbitrary values for un-tokened colors). */}
              <button
                type="button"
                className="shrink-0 -rotate-3 border-[0.4375rem] border-double border-[#B5382B] px-7 py-3.5 text-center font-stencil text-[2.75rem] leading-none tracking-[0.04em] text-[#B5382B]/90 hover:bg-[#B5382B]/10 active:scale-[0.97] active:-rotate-6"
              >
                SUBMIT
                <br />
                STATEMENT
              </button>
            </div>
          </form>
        </div>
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