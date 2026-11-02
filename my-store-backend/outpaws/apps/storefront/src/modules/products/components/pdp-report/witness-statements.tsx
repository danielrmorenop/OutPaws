/**
 * P4.2b — "WITNESS STATEMENTS": three statement cards.
 *
 * Data: none exists yet — no witness-statement endpoint (THETASK.md §2.3),
 * so the ONLY source today is the clearly-marked placeholder file
 * (`@lib/placeholder-witness-statements`), rendered solely when
 * placeholders are on. With the guard off (or no real statements) the
 * whole section — heading included — is hidden.
 *
 * RULE: when real statements arrive, render them here WITHOUT any
 * schema.org / structured data for reviews or ratings.
 */
import Photo from "@modules/common/components/photo"

import { PLACEHOLDER_WITNESS_STATEMENTS } from "@lib/placeholder-witness-statements"
import { showPlaceholders } from "./show-placeholders"
import PdpSectionHeading from "./section-heading"

export default function WitnessStatements() {
  const ph = showPlaceholders()

  // Real statements don't exist yet (no endpoint); with placeholders off
  // there is nothing real to show, so hide the section entirely.
  const statements = ph
    ? PLACEHOLDER_WITNESS_STATEMENTS
    : []
  if (statements.length === 0) return null

  return (
    <section className="mt-[4rem]" aria-label="Witness statements">
      <PdpSectionHeading title="Witness statements" />
      <div className="grid grid-cols-1 gap-[1.75rem] small:grid-cols-3">
        {statements.map((statement) => (
          <div
            key={statement.reference}
            className="relative border-[1.5px] border-dossier-ink bg-dossier-card p-6 font-plex text-dossier-ink"
            data-testid={`witness-statement-${statement.reference.slice(-3)}`}
          >
            {/* Small flat [SNAP] frame, top-right — placeholder-only. */}
            {ph && (
              <div className="absolute right-[1.125rem] top-[1.125rem] w-[5.25rem]">
                <Photo
                  src={null}
                  alt="[SNAP]"
                  variant="dossier"
                  flat
                  aspect="1/1"
                  sizes="5.25rem"
                />
              </div>
            )}
            <div className="text-[0.8125rem] font-bold tracking-[0.14em] uppercase">
              {statement.reference}
            </div>
            <div className="mt-3 text-xs leading-[1.8]">
              WITNESS: {statement.witness}
              <br />
              SUBJECT (K9): {statement.subject}
            </div>
            <p className="my-4 text-[0.9375rem] leading-[1.6]">
              {statement.testimony}
            </p>
            <div className="text-[0.8125rem] font-bold tracking-[0.1em] uppercase">
              VERDICT: {statement.verdict}/5
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}