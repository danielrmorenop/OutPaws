"use client"

import { Fragment, useEffect, useMemo, useState } from "react"

import {
  ALL_FILES,
  ArchiveQuery,
  CONFISCATED,
  DEFAULT_SORT,
  SORTS,
  SortKey,
  archiveParams,
} from "./query"
import ArchiveCard from "./archive-card"

/**
 * P4.1 — THE ARCHIVE: client-side filter/sort/pagination shell.
 *
 * Server-fetched data (up to 100 products + collections) arrives as plain
 * serializable props; ALL interactivity is client-side state so nothing
 * round-trips to the backend (MASTERPLAN: "All interactivity in the
 * template is client-side; the only server-side work is the initial fetch").
 *
 * Design source: `my-store-frontend/The Archive (shop all)-html/Archive.dc.html`:
 * - `.fl` / `.fl.on` — filter chips (1.5px ink border, mono 700 13px .1em;
 *   active = ink fill / paper text)
 * - "SORT: NEWEST ▾" — compact sort menu (reuses the sort-options concept of
 *   the old `sort-products` component, re-skinned to the dossier palette)
 * - `.rowg` — 3-col grid, 48px gap (→ 2 cols on tablet, 1 on mobile)
 * - `.shelf` — the 14px walnut shelf bar under every full row of 3
 *   (desktop/3-col only, where the design artboard shows it)
 * - "PULL MORE FILES ↓" — pagination button in the chip style
 */

export type ArchiveItem = {
  id: string
  handle: string
  title: string
  caseNo: string
  /** `CASE 001` digits from the SKU; null when the case number has none. */
  caseIndex: string | null
  price: string | null
  priceNumber: number | null
  soldOut: boolean
  collectionId: string | null
  collectionName: string | null
  image: string | null
  createdAt: string
}

export type ArchiveCollection = {
  id: string
  title: string
}

/**
 * "PULL MORE FILES" page size — the ONLY place the page size lives.
 * To test pagination, set this to 3 (any number) and hard-refresh.
 */
const PAGE_SIZE = 12

// P7 Step 4 — the five orders live in `./query`, next to the URL params that
// carry them, so the desktop menu, the phone `<select>` and the address bar
// read one table.
export type { ArchiveQuery } from "./query"

type ArchiveProps = {
  items: ArchiveItem[]
  collections: ArchiveCollection[]
  /**
   * P7 Step 4 — the folder and the order the ADDRESS BAR asked for, already
   * validated on the server (`readArchiveQuery` in `./query`). Seeding state
   * from these props is what makes a shared `/us/store?folder=…` link paint
   * the right folder in the server HTML instead of filtering a beat after
   * hydration.
   */
  initialFolder?: string
  initialSort?: SortKey
}

export default function Archive({
  items,
  collections,
  initialFolder = ALL_FILES,
  initialSort = DEFAULT_SORT,
}: ArchiveProps) {
  const [active, setActive] = useState<string>(initialFolder)
  const [sort, setSort] = useState<SortKey>(initialSort)
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [menuOpen, setMenuOpen] = useState(false)

  // P7 Step 4 — the address bar mirrors the open folder and the order
  // (`?folder=`, `?sort=`), and that mirror runs both ways:
  //   IN  — the server reads the params and seeds this component through
  //         `initialFolder` / `initialSort`, so a sent link shows the folder it
  //         names in its very first paint. `/us/store` is server-rendered
  //         (`ƒ` in the build output), so this page CAN read its own query
  //         string; an effect-based read was the earlier shape and it cost a
  //         visible repaint of the grid on every deep link.
  //   OUT — a tap rewrites the params with `history.replaceState`, which is
  //         what makes the phone filter row testable from the outside: the
  //         audit taps CONFISCATED and then checks three independent things —
  //         the address bar, the "N FILES" counter and the cards actually in
  //         the grid — rather than trusting the highlighted chip.
  //
  // The write is skipped when the address bar already says what the state says
  // (the normal case on a deep link), and a param the server IGNORED — a folder
  // that does not exist — is cleaned off the URL here, so the address bar stops
  // claiming a folder the page is not showing.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const wanted = archiveParams({ folder: active, sort })
    const keys = ["folder", "sort"] as const

    const dirty = keys.some((key) => params.get(key) !== wanted[key])

    if (!dirty) {
      return
    }

    for (const key of keys) {
      const value = wanted[key]

      if (value === null) {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    }

    const qs = params.toString()

    window.history.replaceState(
      null,
      "",
      qs ? `${window.location.pathname}?${qs}` : window.location.pathname
    )
  }, [active, sort])

  const filtered = useMemo(() => {
    const list =
      active === ALL_FILES
        ? items
        : active === CONFISCATED
          ? items.filter((item) => item.soldOut)
          : items.filter((item) => item.collectionId === active)

    const sorted = [...list]
    switch (sort) {
      case "case_no":
        // case number ascending — OP-001 first (numeric: "OP-9" < "OP-10").
        // id as tie-breaker so equal case numbers keep a stable order.
        sorted.sort(
          (a, b) =>
            a.caseNo.localeCompare(b.caseNo, undefined, { numeric: true }) ||
            a.id.localeCompare(b.id)
        )
        break
      case "price_asc":
        sorted.sort(
          (a, b) => (a.priceNumber ?? Infinity) - (b.priceNumber ?? Infinity)
        )
        break
      case "price_desc":
        sorted.sort(
          (a, b) => (b.priceNumber ?? -Infinity) - (a.priceNumber ?? -Infinity)
        )
        break
      case "title_asc":
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
      default:
        // newest first — created_at desc
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }
    return sorted
  }, [items, active, sort])

  const shown = filtered.slice(0, visible)

  // Shelves group cards into rows of 3 (the desktop grid column count) —
  // the shelf bar sits under every full row of the design artboard.
  const rows: ArchiveItem[][] = []
  for (let i = 0; i < shown.length; i += 3) {
    rows.push(shown.slice(i, i + 3))
  }

  const select = (value: string) => {
    setActive(value)
    setVisible(PAGE_SIZE)
  }
  const pickSort = (key: SortKey) => {
    setSort(key)
    setVisible(PAGE_SIZE)
    setMenuOpen(false)
  }
  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? SORTS[0].label

  // P7 Step 4 — measured production chips were 118x38 / 71x38 / 136x38: the
  // label (13px) already cleared the type floor, the height was 6px short of
  // the 44px tap floor, which is the only reason this row failed the audit.
  // `min-h` + `inline-flex` are the phone fix; `small:` puts the 38px desktop
  // chip back exactly as it renders today.
  const chipClass = (on: boolean) =>
    "inline-flex min-h-[2.75rem] items-center border-[1.5px] border-dossier-ink px-4 py-2 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase small:inline-block small:min-h-0 " +
    (on ? "bg-dossier-ink text-dossier-paper" : "bg-dossier-card hover:bg-dossier-band")

  return (
    <div>
      {/* Filters (.fl / .fl.on) + sort — design: one row, space-between.
          Phone (<640): the row is a sticky bar (`.store-bar`, globals.css) under
          the pinned header, the chips ride the shared swipe rail (`.store-chips`)
          and SORT becomes a native <select> so a thumb can reach all five
          options through the OS picker. `small:` and up: the same markup with
          its desktop utilities re-applied — one wrapping row, the custom SORT
          button and menu — and nothing sticky. */}
      <div
        data-testid="archive-bar"
        className="store-bar mt-[2.125rem] small:flex small:flex-wrap small:items-center small:justify-between small:gap-x-6 small:gap-y-4"
      >
        <div
          data-testid="archive-filters"
          className="store-chips flex items-center gap-[0.625rem]"
        >
          <button
            type="button"
            data-testid="archive-chip-all"
            aria-pressed={active === ALL_FILES}
            onClick={() => select(ALL_FILES)}
            className={chipClass(active === ALL_FILES)}
          >
            ALL FILES
          </button>
          {collections.map((collection) => (
            <button
              key={collection.id}
              type="button"
              aria-pressed={active === collection.id}
              onClick={() => select(collection.id)}
              className={chipClass(active === collection.id)}
            >
              {collection.title}
            </button>
          ))}
          <button
            type="button"
            data-testid="archive-chip-confiscated"
            aria-pressed={active === CONFISCATED}
            onClick={() => select(CONFISCATED)}
            className={chipClass(active === CONFISCATED)}
          >
            CONFISCATED
          </button>
        </div>

        {/* Phone-only row: native sort select, then how many files the open
            folder holds and a way back to ALL FILES. All of this is
            `small:hidden` — desktop keeps the custom menu below, untouched.
            The select is deliberately native: the custom menu's 12px items in a
            16px-tall button (measured 251x16) cannot be operated reliably with
            a thumb, and a <select> hands the list to the OS. */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 small:hidden">
          <div
            data-testid="archive-sort-phone"
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <label
              htmlFor="archive-sort-select"
              className="font-plex text-[0.8125rem] font-bold tracking-[0.14em] uppercase"
            >
              SORT
            </label>
            <div className="relative min-w-0 flex-1">
              <select
                id="archive-sort-select"
                value={sort}
                data-testid="archive-sort-select"
                onChange={(event) => pickSort(event.target.value as SortKey)}
                className="min-h-[2.75rem] w-full min-w-0 appearance-none border-[1.5px] border-dossier-ink bg-dossier-card py-2 pl-3 pr-8 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase"
              >
                {SORTS.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[0.8125rem]"
              >
                ▾
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              data-testid="archive-count"
              className="font-plex text-[0.8125rem] tracking-[0.12em] uppercase text-dossier-ink-soft"
            >
              {filtered.length} FILE{filtered.length === 1 ? "" : "S"}
            </span>
            {active !== ALL_FILES && (
              <button
                type="button"
                data-testid="archive-clear"
                onClick={() => select(ALL_FILES)}
                className="inline-flex min-h-[2.75rem] items-center border-[1.5px] border-dashed border-dossier-ink bg-dossier-card px-3 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase hover:bg-dossier-band"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        {/* SORT: NEWEST ▾ — `small:` and up only, exactly as it renders today */}
        <div className="relative hidden small:block" data-testid="archive-sort">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="font-plex text-xs tracking-[0.14em] uppercase"
          >
            SORT: {sortLabel} ▾
          </button>
          {menuOpen && (
            <>
              {/* invisible backdrop closes the menu on outside click */}
              <div
                aria-hidden="true"
                className="fixed inset-0 z-20"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute top-full right-0 z-30 mt-2 min-w-[15rem] border-[1.5px] border-dossier-ink bg-dossier-card py-1">
                {SORTS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => pickSort(option.key)}
                    className={
                      "block w-full px-4 py-2 text-left font-plex text-xs tracking-[0.1em] uppercase " +
                      (sort === option.key
                        ? "bg-dossier-ink text-dossier-paper"
                        : "hover:bg-dossier-band")
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* The grid (.rowg) with shelf bars (.shelf) between full rows */}
      {shown.length === 0 ? (
        <p className="mt-16 py-12 text-center font-plex tracking-[0.14em] uppercase text-dossier-ink-soft text-[1rem] small:text-[0.875rem]">
          No files in this folder — try another.
        </p>
      ) : (
        <>
          {rows.map((row, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <div
                  aria-hidden="true"
                  className="mt-[1.875rem] hidden h-[0.875rem] bg-[linear-gradient(#5a3d26,#3b2616)] shadow-[0_6px_0_rgba(59,38,22,0.2)] large:block"
                />
              )}
              <div
                className={
                  // P7 Step 4 — one column on a phone does not need the 48px
                  // column gap or the 62/46px row slabs the desktop grid uses,
                  // so they go to 24px and 20/24px below `small:`, which restores
                  // today's exact values from 1024 up.
                  //
                  // Measured, and the honest version: this cut did NOT shorten
                  // the page. The page came out 8px TALLER at 390 (3591 -> 3599;
                  // 3417 -> 3325 at 320), because what the tighter grid gave
                  // back was taken by two other changes in the same pass: the
                  // CASE NO. tab moved into the flow above each card (on desktop
                  // it is absolutely positioned into the space above the card),
                  // and the sticky filter row gained a line. The wins here are
                  // the 44px tap targets, the type floors and the end of the
                  // stamp spill, not length; the owner was shown both numbers
                  // and does not need the phone page shorter.
                  (i === 0 ? "mt-5 small:mt-[3.875rem]" : "mt-6 small:mt-[2.875rem]") +
                  " grid grid-cols-1 gap-6 small:grid-cols-2 small:gap-12 large:grid-cols-3"
                }
              >
                {row.map((item) => (
                  <ArchiveCard key={item.id} item={item} />
                ))}
              </div>
            </Fragment>
          ))}

          {/* PULL MORE FILES ↓ */}
          {visible < filtered.length && (
            <div className="mt-[3.5rem] flex justify-center">
              {/* P7 Step 10 — the testid is the audit's handle on this control,
                  and `min-h-11` puts the button on the 44 px tap floor before
                  it can ever paint: the catalogue is 6 products against a page
                  size of 12, so the button renders nowhere today and this is a
                  zero-visual-change fix — when the catalogue passes 12 it goes
                  live at the floor, measured, not hoped. */}
              <button
                type="button"
                data-testid="archive-pull-more"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="min-h-11 border-[1.5px] border-dossier-ink bg-dossier-card px-7 py-3.5 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase hover:bg-dossier-band active:translate-y-[0.125rem]"
              >
                PULL MORE FILES ↓
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}