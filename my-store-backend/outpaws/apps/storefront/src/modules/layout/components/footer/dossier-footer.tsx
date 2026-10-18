"use client"

/**
 * "Dossier" footer — every non-homepage route (P3.2), port of the footer rule in
 * my-store-frontend/Product page — clean dossier-html/PDP.dc.html (line 118).
 *
 * 1.5px `dossier-ink` rule, 18px padding-top, 56px margin-top, one line in IBM
 * Plex Mono 11px / .14em, uppercase: "© OUTPAWS BUREAU OF CONTRABAND / SHIPS FROM
 * MIAMI". Aligned to the page's content left edge with the SAME horizontal
 * padding as the dossier header (`px-6` / `medium:px-16` / `large:px-[120px]`).
 *
 * Colors and fonts come only from the TOKENS.md tokens (dossier.ink,
 * font-plex = IBM Plex Mono). No links (the design shows none) — the flex row is
 * structured so links can be added later (e.g. legal).
 *
 * FLAG: "SHIPS FROM MIAMI" is copy pending confirmation (design mock reads
 * "SHIPS FROM [CITY]").
 */
export default function DossierFooter() {
  return (
    <footer className="bg-dossier-paper">
      <div className="mt-14 border-t-[1.5px] border-dossier-ink px-6 pt-[18px] font-plex text-[11px] tracking-[0.14em] uppercase text-dossier-ink medium:px-16 large:px-[120px]">
        © OUTPAWS BUREAU OF CONTRABAND / SHIPS FROM MIAMI
      </div>
    </footer>
  )
}