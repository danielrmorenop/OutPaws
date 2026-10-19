/**
 * P4.3a — Homepage hero image slots (Main.dc.html `.ph` ×2).
 *
 * When real photography lands, set `src` to a public URL (e.g.
 * `"/home/hero-large.jpg"`). While `src` is null, the hero stage renders
 * the design's gradient placeholder and caption — and only when
 * showPlaceholders() is on (NEXT_PUBLIC_APP_PLACEHOLDERS); otherwise the
 * slot (photo, tape and caption) is omitted entirely.
 */
export type HomeImageSlot = {
  /** Public image URL, or null for "no photo yet". */
  src: string | null
  /** `<img alt>` used when src is set. */
  alt: string
  /** Design placeholder caption (the bracket copy), shown in the placeholder. */
  caption: string
}

export type UgcKey = "ugc1" | "ugc2" | "ugc3" | "ugc4"

export const homeImages: Record<
  "heroLarge" | "heroSmall" | UgcKey,
  HomeImageSlot
> = {
  heroLarge: {
    src: null,
    alt: "Dog asleep on a messy rug, bottle toy mid-chew",
    caption: "35MM / HARD FLASH — DOG ASLEEP ON A MESSY RUG, BOTTLE TOY MID-CHEW",
  },
  heroSmall: {
    src: null,
    alt: "Dog squinting into the sun on the porch",
    caption: "PORCH, 4PM — DOG SQUINTING INTO SUN",
  },

  /* P4.3b — "Caught on film" UGC strip (Main.dc.html `[UGC]` ×4). Same rules:
     set `src` when the photos land; while null, the slot renders its
     placeholder only when showPlaceholders() is on, and the WHOLE section
     hides when no slot has a src and placeholders are off. */
  ugc1: {
    src: null,
    alt: "Customer dog mid-flip with a squeaker toy, hard flash",
    caption: "UGC 01",
  },
  ugc2: {
    src: null,
    alt: "Customer dog on the couch with the rope toy, morning light",
    caption: "UGC 02",
  },
  ugc3: {
    src: null,
    alt: "Customer dog with the PAW cones, rug chaos",
    caption: "UGC 03",
  },
  ugc4: {
    src: null,
    alt: "Customer dog on the balcony with a bottle toy",
    caption: "UGC 04",
  },
}