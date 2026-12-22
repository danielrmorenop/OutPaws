import { Container, Heading, Text } from "@modules/common/components/ui"

import { isStripeLike, paymentInfoMap } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

/* P7 Step 8 — phone-first, honest payment states.
   Floors/voice: the starter drew this as a 24px starter H2 plus 14px labels
   and values in two fixed w-1/3 / w-2/3 columns. The phone branch is the
   dossier vocabulary instead: a 13px mono .ds-head, .ds-rw data rows at
   15px mono, a .ds-tag stating the capture state when the payment record
   exists but captured_at is null (every order in this deployment — the
   manual provider never captures), and, when no payment record exists at
   all, a 16px sentence plus a .ds-tag instead of the starter's empty
   heading over an empty block.
   Honesty: the starter's value line read "{amount} paid at {date}" — a
   payment-capture claim. Nothing in this deployment captures payment
   (pp_system_default never captures; verified repeatedly), and a payment
   record existing is not the same as money having moved, so the claim is
   gone: the amount is labeled for what it is ("amount recorded" on the
   phone rows; the desktop branch keeps its structure with the same
   capture-free wording). No payment record renders "no payment is
   recorded" + a "nothing charged" tag, which is the true state of a
   pending order here.
   Desktop: the starter block is kept line-for-line below `hidden
   small:block` — its structure at 1440/1280 is byte-identical to today
   (the only content change is the capture claim in the amount line, which
   is the honesty mandate, not a layout change). */
const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]

  return (
    <div>
      {/* PHONE branch */}
      <div className="small:hidden" data-testid="payment-details-phone">
        <h2 className="ds-head !mb-4">Payment</h2>
        {payment ? (
          <div className="flex flex-col">
            <div className="ds-rw">
              <span>Method</span>
              <span
                className="font-bold"
                data-testid="payment-method-phone"
              >
                {paymentInfoMap[payment.provider_id]?.title ??
                  payment.provider_id}
              </span>
            </div>
            {/* ternary, not an && chain: payment.data is typed loosely, and
                an && chain would render the unknown operand as a ReactNode
                (the starter's ternary shape, kept for the same reason) */}
            {isStripeLike(payment.provider_id) && payment.data?.card_last4 ? (
              <div className="ds-rw">
                <span>Card</span>
                <span
                  className="font-bold"
                  data-testid="payment-card-phone"
                >
                  **** **** **** {String(payment.data.card_last4)}
                </span>
              </div>
            ) : null}
            <div className="ds-rw ds-rw--total">
              <span>Amount recorded</span>
              <span
                className="font-bold"
                data-testid="payment-amount-phone"
                data-value={payment.amount}
              >
                {convertToLocale({
                  amount: payment.amount,
                  currency_code: order.currency_code,
                })}
              </span>
            </div>
            {/* captured_at is null on every order in this deployment (the
                manual provider never captures), so the honest capture state
                is stated rather than implied by the amount alone */}
            {!payment.captured_at && (
              <span className="ds-tag w-fit" data-testid="payment-captured-phone">
                Not captured
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-y-3">
            <p className="font-plex text-base text-dossier-ink">
              No payment is recorded on this order. Nothing has been charged.
            </p>
            <span className="ds-tag w-fit">Nothing charged</span>
          </div>
        )}
      </div>

      {/* DESKTOP branch — the starter structure, kept as drawn today except
          for the capture claim in the amount line. */}
      <div className="hidden small:block">
        <Heading level="h2" className="flex flex-row text-3xl-regular my-6">
          Payment
        </Heading>
        <div>
          {payment && (
            <div className="flex items-start gap-x-1 w-full">
              <div className="flex flex-col w-1/3">
                <Text className="txt-medium-plus text-ui-fg-base mb-1">
                  Payment method
                </Text>
                <Text
                  className="txt-medium text-ui-fg-subtle"
                  data-testid="payment-method"
                >
                  {paymentInfoMap[payment.provider_id].title}
                </Text>
              </div>
              <div className="flex flex-col w-2/3">
                <Text className="txt-medium-plus text-ui-fg-base mb-1">
                  Payment details
                </Text>
                <div className="flex gap-2 txt-medium text-ui-fg-subtle items-center">
                  <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                    {paymentInfoMap[payment.provider_id].icon}
                  </Container>
                  <Text data-testid="payment-amount">
                    {isStripeLike(payment.provider_id) && payment.data?.card_last4
                      ? `**** **** **** ${payment.data.card_last4}`
                      : `${convertToLocale({
                          amount: payment.amount,
                          currency_code: order.currency_code,
                        })} recorded`}
                  </Text>
                </div>
              </div>
            </div>
          )}
        </div>

        <Divider className="mt-8" />
      </div>
    </div>
  )
}

export default PaymentDetails