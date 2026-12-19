import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart: HttpTypes.StoreCart
}

/**
 * P7 Step 5 — the compact line-item list inside the checkout custody card
 * (the artboard's 64px-photo `.rw` rows in `Checkout.dc.html`).
 *
 * It shares `Item` with the bag and renders its `type="preview"` shape, which is
 * why the table is gone here too: the checkout summary is the narrow column of
 * the 1fr + 416px grid, so at a phone width it becomes full width and a table
 * would set the same min-content floor that made the checkout page 409px wide.
 *
 * Six or more lines scroll inside the card on desktop (the starter's 420px cap);
 * on a phone the card is full width and the list simply stacks, because the
 * summary is already an accordion there and a scroll area inside an accordion is
 * a trap.
 */
const ItemsPreviewTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart.items
  const hasOverflow = items && items.length > 4

  return (
    <div
      className={clx("min-w-0", {
        "max-h-[26rem] overflow-y-scroll overflow-x-hidden no-scrollbar small:max-h-[420px]":
          hasOverflow,
      })}
      data-testid="items-table"
    >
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
                  type="preview"
                  currencyCode={cart.currency_code}
                />
              )
            })
        : repeat(5).map((i) => {
            return <SkeletonLineItem key={i} />
          })}
    </div>
  )
}

export default ItemsPreviewTemplate
