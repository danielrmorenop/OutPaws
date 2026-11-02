/**
 * PLACEHOLDER DATA — P4.2b witness statements (PDP "WITNESS STATEMENTS").
 *
 * This is STATIC COPY, not a data source. There is no witness-statement
 * endpoint yet (THETASK.md §2.3 / §3: "Witness statements → no endpoint —
 * needs a custom store route/module or hardcoded content"). It renders ONLY
 * when the placeholder guard is on (see `showPlaceholders`, driven by
 * NEXT_PUBLIC_SHOW_PLACEHOLDERS); with the guard off the PDP must show real
 * statements only — and none exist yet, so the section is hidden.
 *
 * When real statements arrive (v1.1 backend module per the MASTERPLAN),
 * delete this file and its imports.
 *
 * RULE: do NOT add any schema.org / structured data for reviews or ratings
 * alongside these (per the P4.2b brief).
 */

export type WitnessStatement = {
  /** Design "STATEMENT 001" index line. */
  reference: string
  /** "WITNESS: <NAME, CITY>" value. */
  witness: string
  /** "SUBJECT (K9): <DOG, BREED>" value. */
  subject: string
  /** The testimony paragraph. */
  testimony: string
  /** "VERDICT: <N>/5" score (the design's "[ONE WORD]" is now a 1–5 score). */
  verdict: number
}

export const PLACEHOLDER_WITNESS_STATEMENTS: WitnessStatement[] = [
  {
    reference: "STATEMENT 001",
    witness: "MARCO, MIAMI",
    subject: "BISCUIT, BEAGLE",
    testimony:
      "Brought it home at 6 p.m. By 6:05 it had been carried to every room in the house. We are not getting it back.",
    verdict: 5,
  },
  {
    reference: "STATEMENT 002",
    witness: "DANA, PORTLAND",
    subject: "HOLLY, GOLDEN RETRIEVER",
    testimony:
      "The squeak is a frequency only the dog fully appreciates. The neighbors have been notified.",
    verdict: 5,
  },
  {
    reference: "STATEMENT 003",
    witness: "JORDAN, DENVER",
    subject: "PEPPER, BORDER COLLIE",
    testimony:
      "Mixed feelings about the color, none about the squeak. It has not left her mouth since Tuesday.",
    verdict: 4,
  },
]