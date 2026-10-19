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

export const homeImages: Record<"heroLarge" | "heroSmall", HomeImageSlot> = {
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
}