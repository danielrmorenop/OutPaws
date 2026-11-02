/**
 * P4.2b — placeholder guard for the PDP report sections.
 *
 * Returns true ONLY when `process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true"`.
 * Next.js inlines NEXT_PUBLIC_* values at build time on BOTH server and
 * client, so this is deterministic and hydration-safe (never diverges
 * between SSR and the browser, unlike `Math.random()` in render).
 *
 * Every UI piece marked "placeholder" in the P4.2b brief (Exhibit B–D
 * gradient frames, the bracketed spec-table values, the witness statements
 * and their [SNAP] corners) renders only when this returns true. With it
 * off, the PDP shows real content only and hides empty sections.
 */
export function showPlaceholders(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true"
}