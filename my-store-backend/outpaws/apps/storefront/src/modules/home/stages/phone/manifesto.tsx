/**
 * P7 Step 2 — "The Manifesto" band at the PHONE TIERS.
 *
 * Same cobalt band, same slanted edges, same editors' note — reflowed instead
 * of shrunk. The clip-path is percentage-based, so the slant survives at any
 * width; the phone cut is 3%/97% because the canvas 7%/93% is measured against
 * a 560 px-tall design box and reads as a much steeper wedge once the band is
 * as tall as its own copy (signed on tools/mobile-spec-home.html).
 *
 * Section height comes from the copy, not from the canvas `aspect-ratio`
 * (1440/560 at 390 px was 152 px of band for 60 words).
 */
import {
  MANIFESTO_HEADLINE_BOTTOM,
  MANIFESTO_HEADLINE_TOP,
  MANIFESTO_KICKER,
  MANIFESTO_NOTE_LINES,
  MANIFESTO_NOTE_SIGN,
} from "../home-copy"

export default function ManifestoStagePhone() {
  return (
    <section
      aria-label="The Manifesto"
      className="stage-bleed"
      data-testid="home-manifesto-phone"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-zine-cobalt"
        style={{ clipPath: "polygon(0 3%, 100% 0, 100% 97%, 0 100%)" }}
      />

      <div className="stage-flow relative">
        <p className="font-space text-[0.8125rem] tracking-[0.2em] text-zine-white">
          {MANIFESTO_KICKER}
        </p>

        <h2 className="mt-3 font-serif text-[1.625rem] font-bold leading-[1.1] text-zine-white sm:text-[1.75rem] md:text-[2rem]">
          {MANIFESTO_HEADLINE_TOP}{" "}
          <i className="font-medium italic">{MANIFESTO_HEADLINE_BOTTOM}</i>
        </h2>

        {/* The note box goes full column width instead of the canvas's 340 px
            side column, and the 1.5° rotation is dropped — a rotated
            full-width block reads as a glitch, while the tape keeps its own
            physical rotation. Still `zine-ink` at 85% on the token, never a
            raw hex (the P4.3b rule). */}
        <div
          className="relative mt-7 p-4 font-space text-base leading-[1.7] text-zine-white"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--zine-ink) 85%, transparent)",
          }}
        >
          <span
            aria-hidden="true"
            className="tape tape-zine -top-3 left-6 -rotate-3"
          />
          {MANIFESTO_NOTE_LINES.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
          <span className="mt-5 block">{MANIFESTO_NOTE_SIGN}</span>
        </div>
      </div>
    </section>
  )
}
