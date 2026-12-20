/**
 * P7 Step 4 — the Archive's filter/sort URL contract, in one file.
 *
 * Two consumers, one truth:
 *  - IN (server): `store/templates` calls `readArchiveQuery` on the route's
 *    `searchParams` and seeds the client component with the result, so
 *    `/us/store?folder=confiscated&sort=price_asc` arrives ALREADY filtered and
 *    sorted in the server HTML. The grid never paints six files and then
 *    collapses to one, which is what an effect-based read did: the param was
 *    applied after hydration, so a sent link showed the sender's folder only
 *    once JS had loaded, and the flash was the bug.
 *  - OUT (client): `archive/index.tsx` writes the same two params back with
 *    `history.replaceState` after a tap, so "which folder is open" is readable
 *    from outside the app — the audit taps a chip and checks the address bar as
 *    well as the grid.
 *
 * An unknown param is not an error and not a 404: it is IGNORED and the archive
 * renders ALL FILES. The address bar is a place people type, and an empty grid
 * under "no files in this folder" is the worst answer a typo can get. The
 * ignored param is then cleaned off the URL by the client (see the effect in
 * `archive/index.tsx`), so the address bar never keeps lying about a folder
 * that does not exist.
 *
 * The sort table lives HERE rather than in the component, because the desktop
 * menu, the phone `<select>` and the URL all list the same five orders and must
 * not be able to disagree about which ones exist.
 */

export const SORTS = [
  { key: "case_no", label: "CASE NO. (001 FIRST)" },
  { key: "newest", label: "NEWEST" },
  { key: "price_asc", label: "PRICE: LOW → HIGH" },
  { key: "price_desc", label: "PRICE: HIGH → LOW" },
  { key: "title_asc", label: "TITLE: A → Z" },
] as const

export type SortKey = (typeof SORTS)[number]["key"]

/** The order the archive shows when the address bar asks for nothing. */
export const DEFAULT_SORT: SortKey = SORTS[0].key

/** The folder that means "everything": written as NO param, not as `folder=all`. */
export const ALL_FILES = "all"

/** The one folder that is not a collection: everything currently CONFISCATED. */
export const CONFISCATED = "confiscated"

export type ArchiveQuery = {
  folder: string
  sort: SortKey
}

/** Next 15 hands a searchParam value to us as `string | string[] | undefined`. */
const firstValue = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value

/**
 * Read the address bar on the server. `collections` must be the SAME list the
 * chips are built from, or a link to a folder the page can show would be
 * rejected as unknown.
 */
export function readArchiveQuery(
  searchParams: Record<string, string | string[] | undefined> | undefined,
  collections: { id: string }[]
): ArchiveQuery {
  const folder = firstValue(searchParams?.folder)
  const sort = firstValue(searchParams?.sort)

  const folders = new Set<string>([
    ALL_FILES,
    CONFISCATED,
    ...collections.map((collection) => collection.id),
  ])

  return {
    folder: folder && folders.has(folder) ? folder : ALL_FILES,
    sort: SORTS.some((option) => option.key === sort)
      ? (sort as SortKey)
      : DEFAULT_SORT,
  }
}

/**
 * The params the CURRENT state deserves, with the default state written as
 * nothing so the canonical archive URL stays `/us/store` with no query string.
 * `null` means "this param must not be in the URL".
 */
export function archiveParams(state: {
  folder: string
  sort: SortKey
}): { folder: string | null; sort: string | null } {
  return {
    folder: state.folder === ALL_FILES ? null : state.folder,
    sort: state.sort === DEFAULT_SORT ? null : state.sort,
  }
}
