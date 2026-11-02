/**
 * P4.2b — the PDP section heading (design `.h`): bold Plex Mono uppercase
 * label, 16px (1rem) gap, and an ink rule running to the right edge.
 * Same pattern as `related-case-files` (design margin-top 64px is applied by
 * the consuming `<section className="mt-[4rem]">`).
 */
export default function PdpSectionHeading({ title }: { title: string }) {
  return (
    <div className="mb-[1.625rem] flex items-center gap-4 font-plex text-sm font-bold tracking-[0.22em] uppercase text-dossier-ink">
      {title}
      <span
        aria-hidden="true"
        className="flex-1 border-b-[1.5px] border-dossier-ink"
      />
    </div>
  )
}