"use client"

import { Fragment, useMemo, useState } from "react"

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
  caseIndex: string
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

const SORTS = [
  { key: "case_no", label: "CASE NO. (0001 FIRST)" },
  { key: "newest", label: "NEWEST" },
  { key: "price_asc", label: "PRICE: LOW → HIGH" },
  { key: "price_desc", label: "PRICE: HIGH → LOW" },
  { key: "title_asc", label: "TITLE: A → Z" },
] as const

type SortKey = (typeof SORTS)[number]["key"]

type ArchiveProps = {
  items: ArchiveItem[]
  collections: ArchiveCollection[]
}

export default function Archive({ items, collections }: ArchiveProps) {
  const [active, setActive] = useState<string>("all")
  const [sort, setSort] = useState<SortKey>("case_no")
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [menuOpen, setMenuOpen] = useState(false)

  const filtered = useMemo(() => {
    const list =
      active === "all"
        ? items
        : active === "confiscated"
          ? items.filter((item) => item.soldOut)
          : items.filter((item) => item.collectionId === active)

    const sorted = [...list]
    switch (sort) {
      case "case_no":
        // case number ascending — OP-0001 first (numeric: "OP-9" < "OP-10").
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

  const chipClass = (on: boolean) =>
    "border-[1.5px] border-dossier-ink px-4 py-2 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase " +
    (on ? "bg-dossier-ink text-dossier-paper" : "bg-dossier-card hover:bg-dossier-band")

  return (
    <div>
      {/* Filters (.fl / .fl.on) + sort — design: one row, space-between */}
      <div className="mt-[2.125rem] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div
          data-testid="archive-filters"
          className="flex flex-wrap items-center gap-[0.625rem]"
        >
          <button
            type="button"
            aria-pressed={active === "all"}
            onClick={() => select("all")}
            className={chipClass(active === "all")}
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
            aria-pressed={active === "confiscated"}
            onClick={() => select("confiscated")}
            className={chipClass(active === "confiscated")}
          >
            CONFISCATED
          </button>
        </div>

        {/* SORT: NEWEST ▾ */}
        <div className="relative" data-testid="archive-sort">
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
        <p className="mt-16 py-12 text-center font-plex text-sm tracking-[0.14em] uppercase text-dossier-ink-soft">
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
                  (i === 0 ? "mt-[3.875rem]" : "mt-[2.875rem]") +
                  " grid grid-cols-1 gap-12 small:grid-cols-2 large:grid-cols-3"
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
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="border-[1.5px] border-dossier-ink bg-dossier-card px-7 py-3.5 font-plex text-[0.8125rem] font-bold tracking-[0.1em] uppercase hover:bg-dossier-band active:translate-y-[0.125rem]"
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