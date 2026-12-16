/**
 * P4.3b — Homepage "Manifesto" band (Main.dc.html y 1850–2410, h 560).
 *
 * Stage method (P4.3a spec): `.stage` (1440-wide design canvas,
 * container-type: inline-size) + inline `aspectRatio: "1440 / 560"`; every
 * child absolutely positioned in `cqw` (design px / 14.4) as inline styles,
 * so the band scales proportionally at any width.
 *
 * - Full-bleed zine cobalt band with the design's slanted edges
 *   (`clip-path: polygon(0 7%, 100% 0, 100% 93%, 0 100%)`).
 * - The dark-ink note box (rgba(59,38,22,.85) = zine-ink at 85%, applied
 *   via color-mix on the token — no raw hex) rotated 1.5°, with the design's
 *   un-rotated tape (110×30 `.tape-zine`) overlapping its top edge.
 * - The design's bracketed line `[KEEP COPY TO 40 WORDS. LEAVE THE EDGES
 *   RAGGED.]` (y 2280) is a note to the designer — NOT rendered.
 */
/* P7 Step 2 — copy shared with ./phone/manifesto.tsx (see ./home-copy).
   The three numbered note lines stay literal here: the canvas sets them with
   <br /> separators inside one flex item, and the phone tree stacks blocks. */
import {
  MANIFESTO_HEADLINE_BOTTOM,
  MANIFESTO_HEADLINE_TOP,
  MANIFESTO_KICKER,
} from "./home-copy"

export default function ManifestoStage() {
  return (
    <section
      className="stage hidden small:block"
      style={{ aspectRatio: "1440 / 560" }}
      aria-label="The Manifesto"
    >
      {/* Full-bleed cobalt band, slanted top/bottom edges (design 1850, h 560) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-zine-cobalt"
        style={{ clipPath: "polygon(0 7%, 100% 0, 100% 93%, 0 100%)" }}
      />

      {/* § 03 kicker (design 80,1950 → local 100) */}
      <p
        className="absolute font-space text-zine-white"
        style={{
          left: "5.5556cqw",
          top: "6.9444cqw",
          margin: 0,
          fontSize: "0.8333cqw",
          letterSpacing: "0.2em",
        }}
      >
        {MANIFESTO_KICKER}
      </p>

      {/* Headline (design 76,1990 → local 140, w 860, 80px/1, white) */}
      <h2
        className="absolute font-serif font-bold text-zine-white"
        style={{
          left: "5.2778cqw",
          top: "9.7222cqw",
          width: "59.7222cqw",
          margin: 0,
          fontSize: "5.5556cqw",
          lineHeight: 1,
        }}
      >
        {MANIFESTO_HEADLINE_TOP}{" "}
        <i className="font-medium italic">{MANIFESTO_HEADLINE_BOTTOM}</i>
      </h2>

      {/* Editors' note box (design 1000,1980 → local 130, w 340, rotate 1.5°) */}
      <div
        className="absolute font-space text-zine-white"
        style={{
          left: "69.4444cqw",
          top: "9.0278cqw",
          width: "23.6111cqw",
          padding: "1.6667cqw",
          boxSizing: "border-box",
          fontSize: "1.0417cqw",
          lineHeight: 1.7,
          /* Design rgba(59,38,22,.85) = zine-ink at 85% — keep on the token */
          backgroundColor: "color-mix(in srgb, var(--zine-ink) 85%, transparent)",
          transform: "rotate(1.5deg)",
        }}
      >
        01 — Dogs don&apos;t do polite.
        <br />
        02 — Taste is a lifestyle, not a price tag.
        <br />
        03 — If it isn&apos;t a little messy, it isn&apos;t ours.
        <br />
        <br />
        — The Editors
      </div>

      {/* Tape on the note box (design 1100,1968 → local 118; un-rotated) */}
      <span
        aria-hidden="true"
        className="tape tape-zine z-10"
        style={{ left: "76.3889cqw", top: "8.1944cqw" }}
      />
    </section>
  )
}