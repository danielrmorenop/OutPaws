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
    src: "/img/dog-messy-rug-toys.jpg",
    alt: "Tan dog lying on a messy rug, torn green plush toy mid-crime",
    caption: "35MM / HARD FLASH — DOG ASLEEP ON A MESSY RUG, BOTTLE TOY MID-CHEW",
  },
  heroSmall: {
    src: "/img/dog-balcony-toy.jpg",
    alt: "Beige dog on a balcony ledge, green toy in mouth",
    caption: "PORCH, 4PM — DOG SQUINTING INTO SUN",
  },

  /* P4.3b — "Caught on film" UGC strip (Main.dc.html `[UGC]` ×4). Same rules:
     set `src` when the photos land; while null, the slot renders its
     placeholder only when showPlaceholders() is on, and the WHOLE section
     hides when no slot has a src and placeholders are off. */
  /* ugc1–ugc3 carry the real photos (public/img — see repo-root /img
     originals); ugc4 stays null until a fourth shot lands — with
     placeholders off, the null slot is omitted rather than faked. */
  ugc1: {
    src: "/img/dog-held-rope-toy.jpg",
    alt: "Beagle mid-chew on a multicolored rope toy, grassy field",
    caption: "UGC 01",
  },
  ugc2: {
    src: "/img/dog-messy-rug-toys.jpg",
    alt: "Tan dog on a messy living-room rug, torn plush toy in the frame",
    caption: "UGC 02",
  },
  ugc3: {
    src: "/img/dog-balcony-toy.jpg",
    alt: "Beige dog on the balcony rail, green toy in mouth",
    caption: "UGC 03",
  },
  ugc4: {
    src: null,
    alt: "Customer dog on the balcony with a bottle toy",
    caption: "UGC 04",
  },
}