import { Button } from "@modules/common/components/ui"
import { useMemo } from "react"

import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  return (
    /* P7 Step 7 — phone-first dossier card. On the phone the card is a
       .ds-card (ink border, card fill, hard shadow) with mono case-file
       labels — ORDER NO. / DATE PLACED / TOTAL — and .ds-rw summary rows;
       from small: the starter desktop structure is restored (white block,
       the divided one-row meta, the 4-column item grid) with the card's own
       type kept in the dossier voice — the branding call Step 6 made on
       login/register. The label chrome is phone-only (small:hidden); the
       row wrappers keep their boxes at desktop and carry the divider
       borders, so no display:contents inheritance question is load-bearing.
       Line-height trap check: no small:text-* here sits next to an
       unprefixed leading-* — the only leading-* (on the stencil id) is
       unprefixed with no small:text-* companion. */
    <div
      className="ds-card flex flex-col small:bg-white small:border-0 small:shadow-none small:p-0"
      data-testid="order-card"
    >
      <div className="mb-4">
        <span className="ds-label small:hidden">Order no.</span>
        <div className="font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          #<span data-testid="order-display-id">{order.display_id}</span>
        </div>
      </div>
      {/* phone: three label/value summary rows stacked; small:: the row
          wrappers sit inline in one row — wrapper borders + padding rebuild
          the starter's divided meta row visually (ds-rw's dashed rule and
          2.25rem leading are phone-only; small: kills both). */}
      <div className="flex flex-col gap-3 small:flex-row small:items-center small:gap-0">
        <div className="ds-rw small:border-0 small:pr-2 small:leading-5">
          <span className="ds-label small:hidden">Date placed</span>
          <span data-testid="order-created-at">
            {new Date(order.created_at).toDateString()}
          </span>
        </div>
        {/* the starter's divided row drew divide-x hairlines between the three
            values; at desktop the wrappers carry them back (gray-200, the same
            token the starter used), on the phone they stay clean. */}
        <div className="ds-rw ds-rw--total small:border-0 small:border-l small:border-gray-200 small:px-2 small:leading-5">
          <span className="ds-label small:hidden">Total</span>
          <span data-testid="order-amount">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
        </div>
        <div className="ds-rw small:border-0 small:border-l small:border-gray-200 small:pl-2 small:leading-5">
          <span className="ds-label small:hidden">Items</span>
          <span>{`${numberOfLines} ${
            numberOfLines > 1 ? "items" : "item"
          }`}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 small:grid-cols-4 gap-4 my-4">
        {order.items?.slice(0, 3).map((i) => {
          return (
            <div
              key={i.id}
              className="flex flex-col gap-y-2"
              data-testid="order-item"
            >
              <Thumbnail thumbnail={i.thumbnail} images={[]} size="full" />
              <div className="flex items-center gap-2 font-plex-mono text-[0.8125rem]">
                <span
                  className="font-semibold"
                  data-testid="item-title"
                >
                  {i.title}
                </span>
                <span>x</span>
                <span data-testid="item-quantity">{i.quantity}</span>
              </div>
            </div>
          )
        })}
        {numberOfProducts > 4 && (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <span className="font-plex-mono text-[0.8125rem]">
              + {numberOfLines - 4}
            </span>
            <span className="font-plex-mono text-[0.8125rem]">more</span>
          </div>
        )}
      </div>
      {/* the shared Button has been a 44px row since P7 Step 5 (min-h-11) —
          the order-details tap clears the floor with no change here */}
      <div className="flex justify-end">
        {/* inline-block anchor = a real box around the 44px button, so the
            harness's `body a` tap walk reads the button's height, not the
            inline anchor's ~20px line box (same fix as the empty state). */}
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          className="inline-block"
        >
          <Button data-testid="order-details-link" variant="secondary">
            See details
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard