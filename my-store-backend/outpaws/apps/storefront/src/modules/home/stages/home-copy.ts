/**
 * P7 Step 2 — homepage copy in ONE place.
 *
 * Every homepage section is drawn twice: the 1440 px `cqw` canvas in
 * `stages/*.tsx` (rendered from `small:`/1024 up) and the phone flow layout in
 * `stages/phone/*.tsx` (rendered below it). The words must be identical in
 * both trees, so they live here — a copy edit is one line, not two.
 *
 * Nothing in this file is styling. Both trees import it.
 */

/* § 01 hero (Main.dc.html y 96–960) */
export const HERO_KICKER = "ISSUE 01 / THE COASTAL ZINE"
export const HERO_HEADLINE_TOP = "Bad habits."
export const HERO_HEADLINE_BOTTOM = "Good dog."
export const HERO_INTRO =
  "Vice-inspired toys for dogs who've seen things. Squeaks included. Apologies not."
export const HERO_CTA = "Raid the stash →"
export const FIG01_CAPTION = "FIG. 01 — 2:14 A.M., FLASH ON."
export const HERO_STAMP = ["NEW", "DROP", "VOL. 01"]

/* § 02 the Vice Drawer (y 960–1850) */
export const VICE_KICKER = "§ 02 — THE VICE DRAWER"
export const VICE_HEADLINE_TOP = "Contraband,"
export const VICE_HEADLINE_BOTTOM = "but cute."
export const VICE_CTA = "See the whole drawer →"

/* § 03 the Manifesto (y 1850–2410). The design's bracketed
   `[KEEP COPY TO 40 WORDS. LEAVE THE EDGES RAGGED.]` is a note to the
   designer — not rendered in either tree. */
export const MANIFESTO_KICKER = "§ 03 — THE MANIFESTO"
export const MANIFESTO_HEADLINE_TOP = "We don't make toys."
export const MANIFESTO_HEADLINE_BOTTOM = "We make evidence."
export const MANIFESTO_NOTE_LINES = [
  "01 — Dogs don't do polite.",
  "02 — Taste is a lifestyle, not a price tag.",
  "03 — If it isn't a little messy, it isn't ours.",
]
export const MANIFESTO_NOTE_SIGN = "— The Editors"

/* § 04 the Stash (y 2410–3370) */
export const STASH_KICKER = "§ 04 — THE STASH"
export const STASH_HEADLINE_TOP = "Everything"
export const STASH_HEADLINE_BOTTOM = "we've got."
export const STASH_EXIT_TOP = "Still"
export const STASH_EXIT_BOTTOM = "looking?"
export const STASH_EXIT_CTA = "View all →"

/* § 05 caught on film (y 3370–3680) */
export const UGC_KICKER = "§ 05 — CAUGHT ON FILM"
export const UGC_HEADLINE_TOP = "@outpaws"
export const UGC_HEADLINE_BOTTOM = "in the wild"
export const UGC_TAGLINE =
  "Tag #outpaws. Flash on. Mess in frame. Best shots run in the next issue."

/* Phone-only affordance hint next to a section kicker (TOKENS.md §4: never
   rely on hover, and the peek plus this label is the swipe affordance). */
export const SWIPE_HINT = "swipe →"
