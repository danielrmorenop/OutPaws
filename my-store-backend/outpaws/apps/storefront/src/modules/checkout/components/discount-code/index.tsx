"use client"

import React from "react"

import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import ErrorMessage from "../error-message"
import { SubmitButton } from "../submit-button"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

/**
 * P7 Step 5 — the promotion row, in the artboard's `.fld` + small button form
 * (`PROMO CODE ____ [APPLY]` in `Cart.dc.html`).
 *
 * Against the starter, three things: the trigger was a bare 14px text button
 * (a ~20px tap target), the field was the white starter input, and applied codes
 * sat in a Medusa green `Badge` at 13px next to a 14px trash icon with no label —
 * another sub-44px tap. Applied codes are now `.ds-rw` rows (code, value, and a
 * real 44px REMOVE action); the trigger and the input carry the same dossier
 * treatment as every other form control.
 *
 * `id="promotion-input"` is kept explicitly: `addPromotionCode` clears the field
 * by id after applying, and `Input` now derives its id from `name` (which is
 * `code` here), so an explicit id is what keeps that lookup honest.
 */
const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  const { promotions = [] } = cart

  const removePromotionCode = async (code: string) => {
    const validPromotions = promotions.filter(
      (promotion) => promotion.code !== code
    )

    await applyPromotions(
      validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
    )
  }

  const addPromotionCode = async (formData: FormData) => {
    setErrorMessage("")

    const code = formData.get("code")
    if (!code) {
      return
    }
    const input = document.getElementById("promotion-input") as HTMLInputElement
    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    codes.push(code.toString())

    try {
      await applyPromotions(codes)
      setIsOpen(false)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }

    if (input) {
      input.value = ""
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 pt-1" data-testid="discount-section">
      <form action={(a) => addPromotionCode(a)} className="w-full">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex min-h-11 items-center font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink underline underline-offset-4 hover:text-dossier-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
            data-testid="add-discount-button"
          >
            Add a promo code
          </button>
        )}

        {isOpen && (
          <>
            <Input
              id="promotion-input"
              className="mt-1"
              label="Promo code"
              name="code"
              type="text"
              autoFocus={false}
              data-testid="discount-input"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <SubmitButton
                variant="secondary"
                size="medium"
                data-testid="discount-apply-button"
              >
                Apply
              </SubmitButton>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false)
                  setErrorMessage("")
                }}
                className="inline-flex min-h-11 items-center font-plex text-[0.8125rem] uppercase tracking-[0.12em] text-dossier-ink-soft underline underline-offset-4 hover:text-dossier-ink"
              >
                Cancel
              </button>
            </div>

            <ErrorMessage
              error={errorMessage}
              data-testid="discount-error-message"
            />
          </>
        )}
      </form>

      {promotions.length > 0 && (
        <div className="flex w-full min-w-0 flex-col">
          <span className="ds-label !mb-1">Applied</span>
          {promotions.map((promotion) => {
            return (
              <div
                key={promotion.id}
                className="ds-rw gap-3"
                data-testid="discount-row"
              >
                <span
                  className="min-w-0 flex-1 truncate font-plex text-[0.9375rem] font-bold"
                  data-testid="discount-code"
                >
                  {promotion.code}
                  {promotion.is_automatic ? " (automatic)" : ""}
                </span>
                <span className="flex-none font-plex text-[0.9375rem]">
                  {promotion.application_method?.value !== undefined &&
                  promotion.application_method.currency_code !== undefined ? (
                    promotion.application_method.type === "percentage" ? (
                      `${promotion.application_method.value}%`
                    ) : (
                      convertToLocale({
                        amount: +promotion.application_method.value,
                        currency_code:
                          promotion.application_method.currency_code,
                      })
                    )
                  ) : (
                    "applied"
                  )}
                </span>
                {!promotion.is_automatic && (
                  <button
                    type="button"
                    className="inline-flex min-h-11 flex-none items-center px-1 font-plex text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-dossier-ink-soft underline underline-offset-4 hover:text-dossier-stamp"
                    onClick={() => {
                      if (!promotion.code) {
                        return
                      }

                      removePromotionCode(promotion.code)
                    }}
                    data-testid="remove-discount-button"
                  >
                    Remove
                    <span className="sr-only"> discount code from order</span>
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DiscountCode
