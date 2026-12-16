import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import React from "react"

/**
 * OutPaws `<Photo>` (P3.5) — the ONE frame component for every photo on the
 * site (MASTERPLAN "Images and content"). The tilt, white border, shadow and
 * tape are styling; the photo itself is data (a `src` prop).
 *
 * Ported from the `.ph` frames in my-store-frontend:
 * - **zine** (Homepage-html/Main.dc.html): 12px `zine.white` border,
 *   shadow `6px 8px 0 rgba(59,38,22,.22)`, placeholder gradient
 *   `linear-gradient(145deg,#7488ab,#3b2616)` + scanlines, Space Mono 11px
 *   caption at the bottom edge.
 * - **dossier** (PDP-html/PDP.dc.html): 10px white border,
 *   shadow `3px 5px 0 rgba(59,38,22,.2)`, placeholder gradient
 *   `linear-gradient(145deg,#7f94b8,#4a3220)` + scanlines, IBM Plex Mono
 *   11px caption at the bottom edge.
 *
 * Behavior notes (MASTERPLAN rules):
 * - The frame ALWAYS has a size: a CSS `aspect-ratio` (default "4/5") is
 *   applied to the frame whether or not a `src` is present, and the root
 *   is block-level so the width resolves from the containing block —
 *   never a zero-sized frame. The placeholder (gradient + mono caption,
 *   `absolute inset-0`) fills the frame exactly like the image would.
 * - Photos of ANY shape are cropped with `object-cover` inside a fixed-aspect
 *   frame (`aspect`, e.g. "4/5") — hero tall, product ~4:5, macro ~4:3.
 * - Tilt is NOT stored anywhere. When no `tilt` prop is given it is derived
 *   from a hash of `seed` (e.g. the product handle) so each photo always gets
 *   the SAME angle. `Math.random()` is NEVER used in render — the hash below
 *   is pure/deterministic (FNV-1a), so server and client always agree (no
 *   hydration mismatches).
 * - Tape uses the existing `.tape` / `.tape-zine` / `.tape-dossier`
 *   utilities (globals.css), positioned on the top edge (`tapePosition`).
 * - When `src` is missing the design's gradient placeholder with a small
 *   mono caption renders instead of a broken-image icon.
 * - `flat` (Archive-card style): white border + shadow only — no tilt, no
 *   tape.
 */

type Tape = "none" | "zine" | "dossier"
type TapePosition = "left" | "center" | "right"
type Variant = "zine" | "dossier"

export type PhotoProps = {
  /** Image URL. When missing, the gradient placeholder + caption renders. */
  src?: string | null
  /** REQUIRED — alt text; doubles as the placeholder's mono caption. */
  alt: string
  /** Tilt in degrees. When omitted, derived stably from `seed` (−3…+3). */
  tilt?: number
  /** Seed for the derived tilt (e.g. the product handle). */
  seed?: string
  /** Tape strip on the top edge. Default "none". Ignored when `flat`. */
  tape?: Tape
  /** Where the tape sits on the top edge. Default "center". */
  tapePosition?: TapePosition
  /** CSS aspect-ratio of the frame, e.g. "4/5". Default "4/5". */
  aspect?: string
  /** `next/image` sizes hint. */
  sizes?: string
  /** Frame variant — zine (homepage) or dossier (everywhere else). */
  variant?: Variant
  /** Archive style: white border + shadow, no tilt, no tape. */
  flat?: boolean
  className?: string
  "data-testid"?: string
}

/** FNV-1a hash of `seed` → stable tilt in −3°…+3° in 0.5° steps.
 *  Pure function of the string — identical on server and client. */
function tiltFromSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const step = (h >>> 0) % 13 // 0…12
  return (step - 6) * 0.5 // −3…+3 in 0.5° steps
}

/* Tape offsets on the top edge (`.tape` supplies position:absolute +
   pointer-events:none from globals.css; rotation is applied by the consumer,
   as in the designs). */
const tapePositions: Record<TapePosition, string> = {
  left: "-top-3 left-3 -translate-x-1/4 -rotate-6",
  center: "-top-3 left-1/2 -translate-x-1/2 -rotate-3",
  right: "-top-3 right-3 translate-x-1/4 rotate-6",
}

/* Placeholder fills from Main.dc.html / PDP.dc.html — the blue↔brown
   "mock image" gradient pair + scanlines, which TOKENS.md deliberately left
   un-tokened (decorative, not brand colors). */
const placeholderBackground: Record<Variant, string> = {
  zine: "repeating-linear-gradient(0deg,rgba(255,253,246,.06) 0 1px,transparent 1px 3px),linear-gradient(145deg,#7488ab,#3b2616)",
  dossier:
    "repeating-linear-gradient(0deg,rgba(255,253,246,.06) 0 1px,transparent 1px 3px),linear-gradient(145deg,#7f94b8,#4a3220)",
}

const Photo: React.FC<PhotoProps> = ({
  src,
  alt,
  tilt,
  seed,
  tape = "none",
  tapePosition = "center",
  aspect = "4/5",
  sizes = "(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px",
  variant = "dossier",
  flat = false,
  className,
  "data-testid": dataTestid,
}) => {
  // flat → never tilted; an explicit tilt wins; otherwise a stable angle from
  // the seed (falls back to alt so unseeded photos still vary consistently).
  const degrees = flat
    ? 0
    : tilt !== undefined
      ? tilt
      : tiltFromSeed(seed ?? alt)

  // Frame per variant (MASTERPLAN: zine 12px white border + 6px 8px shadow;
  // dossier 10px white border + 3px 5px shadow). Whites from TOKENS.md.
  const frame =
    variant === "zine"
      ? "border-[12px] border-zine-white shadow-[6px_8px_0_rgba(59,38,22,0.22)]"
      : "border-[10px] border-dossier-card shadow-[3px_5px_0_rgba(59,38,22,0.2)]"

  /* The root must be BLOCK-LEVEL (width:auto), not inline-block: both of its
     children (the `fill` Image and the gradient placeholder) are absolutely
     positioned, so an inline-block sized to its content has 0 intrinsic
     width. With no definite width the frame's `w-full` resolves to 0 and
     `aspect-ratio` can never derive a height — the whole photo collapses to
     zero (only the fixed-size tape strip survives, which is exactly the bug
     seen on /zine). A block-level root with width:auto fills the containing
     block instead, so the aspect-ratio always computes a real height — with
     or without an image. Consumers that want a fixed size pass a width
     utility via `className` (e.g. the product thumbnail's `w-[180px]`),
     which a block root honors directly. */
  return (
    <div
      data-testid={dataTestid}
      className={clx("relative block", className)}
      style={degrees !== 0 ? { transform: `rotate(${degrees}deg)` } : undefined}
    >
      {/* Fixed-aspect frame: differently shaped photos are cropped with
          object-cover so they always fill it. */}
      <div
        className={clx("relative w-full overflow-hidden", frame)}
        style={{ aspectRatio: aspect }}
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            quality={80}
            draggable={false}
            className="object-cover object-center"
          />
        ) : (
          /* Missing image → the design's gradient placeholder with a small
             mono caption (designs: `.ph` flex items-end, 11px caption).
             P7 Step 2: the whole block is `aria-hidden` — it is a dev-only
             layout aid behind the placeholder guard (never rendered in
             production) and not page copy, so it is not announced and is not
             measured against the TOKENS.md §4 type floor. Its mono caption is
             the design's 11px label, and it is the only text on the site
             below that floor. */
          <div
            aria-hidden="true"
            className={clx(
              "absolute inset-0 flex items-end p-2.5 text-left text-[11px] leading-[1.4]",
              variant === "zine"
                ? "font-space text-zine-white"
                : "font-plex text-dossier-card"
            )}
            style={{ backgroundImage: placeholderBackground[variant] }}
          >
            <span>{alt}</span>
          </div>
        )}
      </div>

      {/* Tape is rendered AFTER the frame and given an explicit z-index
          (z-10) so it always paints above the photo — the frame (or any
          transform on it) creates its own stacking context, so we cannot
          rely on DOM paint order alone. `.tape` supplies position:absolute
          + pointer-events:none; `-top-3` overlaps the top edge by ~half
          the tape's height, as in the designs. */}
      {tape !== "none" && !flat && (
        <span
          aria-hidden="true"
          className={clx(
            "tape z-10",
            tape === "zine" ? "tape-zine" : "tape-dossier",
            tapePositions[tapePosition]
          )}
        />
      )}
    </div>
  )
}

export default Photo