import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart | null
}

/**
 * P7 Step 5 — the bag list. The starter wrapped the line items in a Medusa
 * `<Table>` with a column header row; a table cannot reflow, which is what made
 * the page 378px wide at a 320px phone and made the photo cell
 * `hidden small:table-cell` (no photo on a phone at all).
 *
 * The artboard draws the bag as stacked cards, not a spreadsheet, so the header
 * row is gone and each card carries its own "Case no." eyebrow — the same
 * single-sourced case-number rule the archive and the PDP use (P7 Step 3).
 * Newest line first, as the starter sorted it.
 */
const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items

  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="items-table">
      {items
        ? items
            .sort((a, b) => {
              return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
            })
            .map((item) => {
              return (
                <Item
                  key={item.id}
                  item={item}
                  currencyCode={cart?.currency_code ?? "usd"}
                />
              )
            })
        : repeat(5).map((i) => {
            return <SkeletonLineItem key={i} />
          })}
    </div>
  )
}

export default ItemsTemplate
