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
 *   FROM MIAMI / INSTAGRAM / EMAIL THE ZINE", aligned to the same 56px left
 *   edge as the zine header (design left:56px → `px-6` / `medium:px-14`).
 * - Comfortable bottom padding (`pb-12`) so the line is never cut off, even on
 *   short pages where the footer sits right under the content.
 *
 * Links (unchanged from P3.2): INSTAGRAM → `#` (placeholder, plain anchor — no
 * real handle yet, so it is not given a countryCode prefix), EMAIL THE ZINE →
 * `/zine` (placeholder target). Both hover to `zine-cobalt`.
 *
 * FLAG: "SHIPS FROM MIAMI" and both link targets are placeholders pending
 * confirmation. No other links added (legal links to be decided later — the flex
 * row is structured so more items/links can be appended).
 */
export default function ZineFooter() {
  return (
    <footer className="bg-zine-paper">
      {/* Full-width 2px ink rule (design line 95). */}
      <div className="h-[2px] w-full bg-zine-ink" />

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-6 pt-6 pb-12 font-space text-[12px] tracking-[0.1em] text-zine-ink medium:px-14">
        <span>© OUTPAWS</span>
        <span aria-hidden="true">/</span>
        <span>BUREAU OF CONTRABAND</span>
        <span aria-hidden="true">/</span>
        <span>SHIPS FROM MIAMI</span>
        <span aria-hidden="true">/</span>
        <a
          href="#"
          data-testid="footer-instagram"
          className="whitespace-nowrap hover:text-zine-cobalt"
        >
          INSTAGRAM
        </a>
        <span aria-hidden="true">/</span>
        <LocalizedClientLink
          href="/zine"
          data-testid="footer-email-zine"
          className="whitespace-nowrap hover:text-zine-cobalt"
        >
          EMAIL THE ZINE
        </LocalizedClientLink>
      </div>
    </footer>
  )
}