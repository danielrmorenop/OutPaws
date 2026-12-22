"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * "Zine" footer — EVERY page (P3.2 follow-up; the dossier variant was removed
 * by request). Port of the footer block in
 * my-store-frontend/Homepage-html/Main.dc.html (lines 95–96).
 *
 * Build notes (per MASTERPLAN "Design fidelity notes"): flex layout, no absolute
 * coordinates. Colors and fonts come exclusively from the TOKENS.md tokens
 * (zine.ink, font-space = Space Mono).
 *
 * - Full-width 2px `zine-ink` rule (design line 95).
 * - One line, Space Mono 12px / .1em: "© OUTPAWS / BUREAU OF CONTRABAND / SHIPS
 *   FROM MIAMI / INSTAGRAM / EMAIL THE ZINE", inside the shared .page-frame
 *   (P4.2b — the 24/64/120px side padding rule), bottom padding `pb-12` so
 *   the line is never cut off, even on short pages where the footer sits
 *   right under the content.
 *
 * P7 Step 2 (owner-signed) — at the PHONE TIERS the items stack in TWO GROUPS:
 * the identity pair, then the ship line plus the two links. Type goes to 13px
 * (the TOKENS.md §4 mono floor, up from the 12px that measured unreadable on a
 * phone) and the links get 44px rows. The signed sheet showed two lines; at
 * 390px the five items at the 13px floor need three (group two is ~396px of
 * type in a 342px column), so the groups wrap — and every "/" is welded to the
 * item after it, because a separator dangling at the end of a line is worse
 * than the extra line. Flagged to the owner rather than buying two lines with
 * sub-floor type.
 * From `small:` (1024px) up the group wrappers go `display: contents` and the
 * row is the pre-P7 single line at 12px again — verified pixel-identical on
 * /us/cart and /us/account at 1440 and 1280.
 *
 * Links (unchanged from P3.2): INSTAGRAM → `#` (placeholder, plain anchor — no
 * real handle yet, so it is not given a countryCode prefix), EMAIL THE ZINE →
 * `/zine` (placeholder target). Both hover to `zine-cobalt`.
 *
 * FLAG: "SHIPS FROM MIAMI" is now CONFIRMED by the owner (2026-12-22, the
 * shipping-policy commission), and the legal links below are real pages.
 * INSTAGRAM and EMAIL THE ZINE remain placeholders pending their own steps.
 *
 * Legal links ADDED 2026-12-22 (owner-commissioned, the step that gave the
 * register's dropped /content/* links something real to point at): a third
 * group — PRIVACY / TERMS / SHIPPING — appended with the structure this file's
 * own FLAG predicted ("the flex row is structured so more items/links can be
 * appended"). Same phone contract as the other links: 13px type, 44px tap
 * rows (`min-h-11 py-3`), and at `small:` the group goes `display: contents`
 * back into the desktop row, which gains the three items — a commissioned
 * desktop change, recorded in TASKLOG, not an accident.
 */
export default function ZineFooter() {
  return (
    <footer>
      {/* Full-width 2px ink rule (design line 95) — full-bleed by design. */}
      <div className="h-[0.125rem] w-full bg-zine-ink" />

      {/* P7 Step 2 follow-up, caught by screenshot diff: the line-height lives
          on the two GROUPS, never on this container. Pre-P7 the row had no
          leading utility, so the 12px items computed 18px by inheriting
          Preflight's `line-height: 1.5` ratio. Setting a leading on the
          container — even `normal` — broke that inheritance, moved the row by
          1px and shifted the ink rule on short pages. At `small:` the groups
          are `display: contents`, so their `leading-[1.5]` still inherits down
          to the items and reproduces those 18px exactly. */}
      <div className="page-frame flex flex-col gap-y-1.5 pt-6 pb-12 font-space text-[0.8125rem] tracking-[0.1em] text-zine-ink small:flex-row small:flex-wrap small:items-center small:gap-x-2 small:gap-y-1 small:text-[0.75rem]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-[1.5] small:contents">
          <span>© OUTPAWS</span>
          {/* Each "/" is welded to the item that follows it, so a wrap can never
              strand a separator at the end of a line. The inner `gap-x-2` is
              the same 8px the row used between those two items, so the desktop
              rhythm is unchanged. */}
          <span className="flex items-center gap-x-2 whitespace-nowrap">
            <span aria-hidden="true">/</span>
            <span>BUREAU OF CONTRABAND</span>
          </span>
        </div>

        {/* The separator BETWEEN the groups exists only where the two groups
            share a line (`small:` and up). Below that the line break IS the
            separator, which is exactly why the grouping was added. */}
        <span aria-hidden="true" className="hidden small:inline">
          /
        </span>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-[1.5] small:contents">
          <span>SHIPS FROM MIAMI</span>
          <span className="flex items-center gap-x-2 whitespace-nowrap">
            <span aria-hidden="true">/</span>
            {/* `contents` at `small:` puts these items straight back into the
                footer's own flex row, so desktop is exactly what it was. */}
            <a
              href="#"
              data-testid="footer-instagram"
              className="min-h-11 whitespace-nowrap py-3 hover:text-zine-cobalt small:min-h-0 small:py-0"
            >
              INSTAGRAM
            </a>
          </span>
          <span className="flex items-center gap-x-2 whitespace-nowrap">
            <span aria-hidden="true">/</span>
            <LocalizedClientLink
              href="/zine"
              data-testid="footer-email-zine"
              className="min-h-11 whitespace-nowrap py-3 hover:text-zine-cobalt small:min-h-0 small:py-0"
            >
              EMAIL THE ZINE
            </LocalizedClientLink>
          </span>
        </div>

        {/* Legal links — owner-commissioned 2026-12-22. Third group, same
            contract as the second: the inter-group separator exists only where
            the groups share a line (`small:` and up); below that the line
            break IS the separator. The first item carries no welded "/" (the
            separator before it does the job), and every link keeps the 44px
            phone tap floor with `min-h-11 py-3`. */}
        <span aria-hidden="true" className="hidden small:inline">
          /
        </span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-[1.5] small:contents">
          <LocalizedClientLink
            href="/content/privacy-policy"
            data-testid="footer-privacy"
            className="min-h-11 whitespace-nowrap py-3 hover:text-zine-cobalt small:min-h-0 small:py-0"
          >
            PRIVACY
          </LocalizedClientLink>
          <span className="flex items-center gap-x-2 whitespace-nowrap">
            <span aria-hidden="true">/</span>
            <LocalizedClientLink
              href="/content/terms-of-use"
              data-testid="footer-terms"
              className="min-h-11 whitespace-nowrap py-3 hover:text-zine-cobalt small:min-h-0 small:py-0"
            >
              TERMS
            </LocalizedClientLink>
          </span>
          <span className="flex items-center gap-x-2 whitespace-nowrap">
            <span aria-hidden="true">/</span>
            <LocalizedClientLink
              href="/content/shipping-policy"
              data-testid="footer-shipping"
              className="min-h-11 whitespace-nowrap py-3 hover:text-zine-cobalt small:min-h-0 small:py-0"
            >
              SHIPPING
            </LocalizedClientLink>
          </span>
        </div>
      </div>
    </footer>
  )
}
