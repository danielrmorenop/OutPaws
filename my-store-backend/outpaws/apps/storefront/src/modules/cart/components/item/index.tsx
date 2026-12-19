"use client"

import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import { caseNumber } from "@lib/util/case-number"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import Spinner from "@modules/common/icons/spinner"
import { useState } from "react"

/**
 * P7 Step 5 — the custody card, ported from the `.card` item unit in
 * `Cart.dc.html`, and its compact twin for the checkout summary (the artboard's
 * 64px-photo row).
 *
 * Three things changed against the starter, all of them measured first:
 * - It was a Medusa `<Table>` row. A table cannot stack, so at 320px the cart
 *   measured **378px wide** (the table's min-content floor) and the photo cell
 *   was `hidden small:table-cell` — a phone row with no photo at all. Both are
 *   gone: this is a card that reflows.
 * - The quantity `<select>` measured 48×20 and the delete button 19×15, both
 *   under the 44px interaction floor (TOKENS §4). The artboard draws −/+ steppers
 *   (`.qb`); those are here, at 44px on the phone (the artboard's 34px box is a
 *   1440-only value) and 34px from `small:` up.
 * - Type: 13px floor everywhere, mono, the artboard's 17px name and 20px price.
 *
 * `caseNumber` is the single-sourced P4.1 rule (P7 Step 3), so a bag line and
 * its case file agree on the CASE NO.
 */

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

// The starter's inventory ceiling, kept as-is: the real per-variant ceiling
// needs the stock locations work (MASTERPLAN), which is not part of this step.
const MAX_QUANTITY = 10

export default function Item({
  item,
  type = "full",
  currencyCode,
}: ItemProps) {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const quantity = item.quantity ?? 1

  const money = (amount: number | null | undefined) =>
    convertToLocale({
      amount: amount ?? 0,
      currency_code: currencyCode,
    })

  // "RELEASE ITEM ×" is the artboard's wording for removing a line. It calls
  // deleteLineItem directly rather than updateLineItem(0): the starter never
  // defined what quantity 0 means at the API edge, and a bag line that silently
  // sits at 0 is worse than one that is gone.
  const releaseItem = async () => {
    setError(null)
    setUpdating(true)

    await deleteLineItem(item.id)
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const changeQuantity = async (next: number) => {
    if (next === quantity || next < 1 || next > MAX_QUANTITY) {
      return
    }

    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity: next,
    })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const unitPrice = money(item.unit_price)
  const lineTotal = money(item.total)

  const variantLabel = [
    item.variant?.title && item.variant.title !== "Default"
      ? item.variant.title
      : null,
    ...(item.variant?.options?.map((option) => option.value) ?? []),
  ]
    .filter(Boolean)
    .join(" / ")

  const photo = (
    <LocalizedClientLink
      href={`/products/${item.product_handle}`}
      className="block w-[5.5rem] shrink-0 small:w-[7.5rem]"
      aria-label={`Open ${item.product_title}`}
    >
      <Photo
        flat
        variant="dossier"
        aspect="1/1"
        src={item.thumbnail ?? item.variant?.thumbnail ?? null}
        alt={item.product_title ?? "Case file"}
        sizes="(max-width: 1023px) 22vw, 120px"
      />
    </LocalizedClientLink>
  )

  if (type === "preview") {
    return (
      <div
        className="flex items-center gap-3 border-b border-dashed border-dossier-ink/40 py-3 last:border-b-0"
        data-testid="product-row"
      >
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className="block w-14 shrink-0"
          aria-label={`Open ${item.product_title}`}
        >
          <Photo
            flat
            variant="dossier"
            aspect="1/1"
            src={item.thumbnail ?? item.variant?.thumbnail ?? null}
            alt={item.product_title ?? "Case file"}
            sizes="56px"
          />
        </LocalizedClientLink>
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            className="truncate font-plex text-[0.8125rem] font-bold uppercase tracking-[0.06em] text-dossier-ink"
            data-testid="product-title"
          >
            {item.product_title}
          </span>
          <span className="font-plex text-[0.8125rem] tracking-[0.1em] uppercase text-dossier-ink-soft">
            QTY {quantity}
            {variantLabel ? ` · ${variantLabel}` : ""}
          </span>
        </div>
        <span
          className="font-plex text-[0.9375rem] font-bold text-dossier-ink"
          data-testid="product-price"
        >
          {lineTotal}
        </span>
      </div>
    )
  }

  return (
    <div
      className="ds-card flex flex-col gap-4 small:flex-row small:items-center small:gap-5"
      data-testid="product-row"
    >
      <div className="flex items-start gap-4 small:contents">
        {photo}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="ds-label !mb-0">
            Case no. {caseNumber([item.variant], item.product_handle) || "UNFILED"}
          </span>
          <LocalizedClientLink
            href={`/products/${item.product_handle}`}
            className="-my-1 inline-flex min-h-11 items-center font-plex text-[1.0625rem] font-bold uppercase tracking-[0.06em] text-dossier-ink hover:text-dossier-navy"
            data-testid="product-title"
          >
            {item.product_title}
          </LocalizedClientLink>
          {variantLabel && (
            <span className="mt-1 font-plex text-[0.8125rem] text-dossier-ink-soft">
              {variantLabel}
            </span>
          )}
          <button
            type="button"
            onClick={releaseItem}
            className="mt-3 inline-flex min-h-11 items-center gap-1 self-start font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink-soft underline underline-offset-4 hover:text-dossier-stamp focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy small:mt-2"
            data-testid="product-delete-button"
          >
            Release item ×
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 small:justify-end">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeQuantity(quantity - 1)}
            disabled={quantity <= 1 || updating}
            aria-label={`One fewer ${item.product_title}`}
            className="flex h-11 w-11 items-center justify-center border-[1.5px] border-dossier-ink bg-dossier-card font-plex text-base font-bold text-dossier-ink hover:bg-dossier-band disabled:opacity-40 small:h-[2.125rem] small:w-[2.125rem] small:text-sm"
          >
            −
          </button>
          <b
            className="min-w-6 text-center font-plex text-[1.0625rem] font-bold text-dossier-ink"
            aria-live="polite"
          >
            {quantity}
          </b>
          <button
            type="button"
            onClick={() => changeQuantity(quantity + 1)}
            disabled={quantity >= MAX_QUANTITY || updating}
            aria-label={`One more ${item.product_title}`}
            className="flex h-11 w-11 items-center justify-center border-[1.5px] border-dossier-ink bg-dossier-card font-plex text-base font-bold text-dossier-ink hover:bg-dossier-band disabled:opacity-40 small:h-[2.125rem] small:w-[2.125rem] small:text-sm"
          >
            +
          </button>
          {updating && <Spinner className="animate-spin" />}
        </div>

        <div className="flex flex-col items-end">
          <b
            className="font-plex text-[1.25rem] font-bold text-dossier-ink small:w-[6.25rem] small:text-right"
            data-testid="product-price"
          >
            {lineTotal}
          </b>
          <span className="font-plex text-[0.8125rem] text-dossier-ink-soft">
            {unitPrice} each
          </span>
        </div>
      </div>

      <ErrorMessage error={error} data-testid="product-error-message" />
    </div>
  )
}
