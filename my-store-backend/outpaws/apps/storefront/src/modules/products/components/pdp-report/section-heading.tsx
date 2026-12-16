/**
 * P4.2b — the PDP section heading (design `.h`): bold Plex Mono uppercase
 * label, 16px (1rem) gap, and an ink rule running to the right edge.
 * Same pattern as `related-case-files` (design margin-top 64px is applied by
 * the consuming `<section className="mt-[4rem]">`).
 *
 * P7 Step 3 — optional `hint`, rendered ONLY below `small:`. On a phone the
 * EXHIBITS row is a swipe track and the peek alone is the affordance, but the
 * homepage (Step 2) also carries a mono `· swipe →` in its kicker, so the
 * dossier gets the same cue rather than a second language. Desktop never sees
 * it: the heading it was drawn with is unchanged.
 */
export default function PdpSectionHeading({
  title,
  hint,
}: {
  title: string
  hint?: string
}) {
  return (
    <div className="mb-[1.625rem] flex items-center gap-4 font-plex text-sm font-bold tracking-[0.22em] uppercase text-dossier-ink">
      {title}
      {hint && (
        <span
          aria-hidden="true"
          className="whitespace-nowrap font-plex text-[0.8125rem] font-medium tracking-[0.12em] text-dossier-ink-soft small:hidden"
        >
          {hint}
        </span>
      )}
      <span
        aria-hidden="true"
        className="flex-1 border-b-[1.5px] border-dossier-ink"
      />
    </div>
  )
}