"use client"

import isEqual from "lodash/isEqual"
import { useEffect, useMemo, useRef, useState } from "react"

import { addToCart } from "@lib/data/cart"
import { caseNumber } from "@lib/util/case-number"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Photo from "@modules/common/components/photo"
import { clx } from "@modules/common/components/ui"

import PdpActionBar from "./action-bar"

/**
 * P4.2a — the PDP buybox: title / price / description, the option chips, and
 * the "EXECUTE" keycap add-to-cart.
 *
 * Reuses the starter's product-actions STATE LOGIC (option selection,
 * `selectedVariant` matching, `inStock` — including the P4.1 inventory
 * warning: managed inventory + `inventory_quantity`, NOT `allow_backorder`)
 * and the starter's `addToCart` action, re-skinned to the dossier design
 * (PDP.dc.html: `.pt` title, `.pp` price, `.red/.rb` redactions, `.opt`
 * chips, `.kw/.kc` keycap).
 *
 * Keycap state machine (per THETASK.md):
 *   - no option selected  → disabled, main text "SELECT OPTION"
 *   - selected, OOS       → disabled + greyed, "CONFISCATED"
 *   - adding              → "EXECUTING…"
 *   - success             → "IN CUSTODY" for 2 seconds, then resets
 *   - otherwise           → "EXECUTE" / "ADD TO CART - $price"
 *
 * P7 Step 3 (owner-signed on `tools/mobile-spec-pdp.html`) — this component is
 * also the SINGLE OWNER of the phone action bar's state. It already holds
 * `ready / confiscated / isAdding / inCustody` and `handleAddToCart`, so the
 * bar is rendered here from that same state rather than duplicating the
 * machine (the starter's `mobile-actions.tsx` was checked and is NOT rendered
 * on this route at all — see the comment in that file). One state, two
 * buttons, identical labels and identical `disabled` flags: the in-flow keycap
 * stays in the DOM, the bar is an extra instance that never replaces it.
 *
 * Phone fold order (the owner's call, not the sheet's): SUBJECT → NAME →
 * PHOTO → PRICE → details. On desktop the name and the price live in the right
 * column and the photo is the left column, so the phone cannot get that order
 * by re-ordering grid children — the buybox therefore paints its OWN
 * phone-only `EXHIBIT A` frame between the title and the price (`small:hidden`),
 * and the template hides the photo column below `small:`. The hidden column's
 * `next/image` never intersects, so a phone fetches one hero rendition, not
 * two (TOKENS.md §4).
 */

type BuyboxVariant = HttpTypes.StoreProductVariant & {
  manage_inventory?: boolean
  inventory_quantity?: number
}

const CUSTODY_MS = 2000

// P4.2b — deterministic PDP title wrapping. The title box (globals.css
// `.pdp-title`, Black Ops One) fits ~11 characters per line at the design's
// 1440px column, so: 11 chars or fewer → one line; longer → split at the
// word boundary that minimizes the length of the LONGER line (the split is
// always after the first word; equal splits go to the earliest cut). The
// lines are rendered as block spans — no viewport-dependent wrapping.
const TITLE_LINE_LIMIT = 11

function splitTitleLines(title: string): string[] {
  const trimmed = title.trim()
  if (trimmed.length <= TITLE_LINE_LIMIT) return [trimmed]

  const words = trimmed.split(/\s+/)
  if (words.length < 2) return [trimmed]

  let bestA = words.slice(0, -1).join(" ")
  let bestB = words[words.length - 1]
  let bestDelta = Infinity
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ")
    const b = words.slice(i).join(" ")
    const delta = Math.abs(a.length - b.length)
    if (delta < bestDelta) {
      bestA = a
      bestB = b
      bestDelta = delta
    }
  }
  return [bestA, bestB]
}

export default function PdpBuybox({
  product,
  countryCode,
  image = null,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
  /** EXHIBIT A's resolved source. The template already resolves it (product
      image → thumbnail → page images), and the phone-only frame below has to
      show the SAME file the desktop column shows, so it is passed in. */
  image?: string | null
}) {
  const variants = useMemo(
    () => (product.variants ?? []) as BuyboxVariant[],
    [product.variants]
  )
  const hasOptions = (product.options?.length ?? 0) > 0

  // ---- option selection (starter product-actions logic) ------------------
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    {}
  )

  const setOption = (optionId: string, value: string) =>
    setOptions((prev) => ({ ...prev, [optionId]: value }))

  useEffect(() => {
    // single-variant product: preselect its option values so the keycap
    // is ready immediately (starter behavior). Not gated on hasOptions:
    // Medusa's admin creates simple products with a synthetic "Default
    // option", and the store API returns it, so a one-variant product is
    // ready whether or not its option set is meaningful.
    if (variants.length === 1 && variants[0]?.options) {
      const optionMap = Object.fromEntries(
        variants[0].options.map((o) => [o.option_id, o.value])
      )
      setOptions(optionMap)
    }
  }, [variants])

  const selectedVariant = useMemo(() => {
    // A one-variant product resolves to that variant immediately. Without
    // this, products carrying Medusa's default single option never produced
    // a selectedVariant, and the keycap sat on "SELECT OPTION" disabled.
    if (variants.length === 1) {
      return variants[0]
    }
    return variants.find(
      (variant) =>
        hasOptions &&
        isEqual(
          Object.fromEntries(
            (variant.options ?? []).map((o) => [o.option_id, o.value])
          ),
          options
        )
    )
  }, [options, variants, hasOptions])

  // Starter's inStock rule (P4.1): managed inventory + quantity wins;
  // unmanaged items are always buyable; backorders are purchasable.
  const isPurchasable = (v: BuyboxVariant) =>
    v.manage_inventory
      ? (v.inventory_quantity ?? 0) > 0 || v.allow_backorder === true
      : true

  const inStock = selectedVariant ? isPurchasable(selectedVariant) : false

  // A chip value is "sold out" when NO in-stock variant carries it —
  // those are struck through + disabled (design .opt.oos).
  const inStockValues = useMemo(() => {
    const byOption = new Map<string, Set<string>>()
    variants
      .filter(isPurchasable)
      .forEach((v) =>
        (v.options ?? []).forEach((o) => {
          if (!o.option_id) return
          if (!byOption.has(o.option_id)) byOption.set(o.option_id, new Set())
          byOption.get(o.option_id)!.add(o.value)
        })
      )
    return byOption
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variants])

  // ---- price: lowest, or selected variant (THETASK.md) ------------------
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: selectedVariant?.id,
  })
  const price = variantPrice ?? cheapestPrice

  // ---- keycap state machine ---------------------------------------------
  const [isAdding, setIsAdding] = useState(false)
  const [inCustody, setInCustody] = useState(false)
  const custodyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  useEffect(
    () => () => {
      if (custodyTimer.current) clearTimeout(custodyTimer.current)
    },
    []
  )

  // Ready = a real choice has been made. A one-variant product is always
  // ready (selectedVariant resolves to its only variant above); only true
  // multi-variant products need the shopper to pick first.
  const ready =
    hasOptions && variants.length > 1 ? !!selectedVariant : variants.length > 0
  const confiscated = ready && !inStock

  const handleAddToCart = async () => {
    if (!ready || confiscated || isAdding || inCustody) return
    const variantId = selectedVariant?.id ?? variants[0]?.id
    if (!variantId) return

    setIsAdding(true)
    try {
      await addToCart({
        variantId,
        quantity: 1,
        countryCode,
      })
    } catch {
      setIsAdding(false)
      return
    }

    setIsAdding(false)
    setInCustody(true)
    custodyTimer.current = setTimeout(() => setInCustody(false), CUSTODY_MS)
  }

  const mainLabel = inCustody
    ? "IN CUSTODY"
    : isAdding
      ? "EXECUTING…"
      : !ready
        ? "SELECT OPTION"
        : confiscated
          ? "CONFISCATED"
          : "EXECUTE"

  // P7 Step 3 — the bar's sub-line is the dossier's own language, not a
  // generic "Add to cart": it repeats the state the keycap is in, so the two
  // instances can never contradict each other.
  const barSubLabel = inCustody
    ? "In custody"
    : confiscated
      ? "Status: confiscated"
      : price
        ? `ADD \u00B7 ${price.calculated_price}`
        : "ADD"

  // The CASE NO. the OFFICIAL RECORD band quotes — same helper, same product.
  const caseNo = caseNumber(variants, product.handle)

  // Description blocks (design .pd) — split into paragraphs; [[...]] runs
  // become redaction bars sized to the hidden text (design .rb width =
  // chars × 0.72em, approximated in ch below).
  const descriptionBlocks = useMemo(() => {
    return (product.description ?? "")
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) =>
        block.split(/(\[\[.*?\]\])/g).map((part, i) => {
          const redacted =
            part.length > 4 && part.startsWith("[[") && part.endsWith("]]")
          return redacted ? (
            <span
              key={i}
              aria-hidden="true"
              className="redaction-bar"
              style={{ width: `${(part.length - 4) * 0.72}ch` }}
            />
          ) : (
            <span key={i}>{part}</span>
          )
        })
      )
  }, [product.description])

  return (
    <div className="flex flex-col">
      {/* SUBJECT label (design .l — 11px mono uppercase, ink-soft). P7: 11px is
          under the phone mono floor, so the phone gets 13px and `small:` puts
          the artboard's 11px back. */}
      <span className="mb-4 block font-plex text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft small:text-xs">
        Subject
      </span>

      {/* Title (design .pt — plain-CSS .pdp-title in globals.css: inline-block
          box, 5px ink border, 62px/1 Black Ops One 400, rotate(-1.5deg)).
          P4.2b: the wrap is deterministic — splitTitleLines() returns 1 or
          2 lines rendered as block spans (the old ~9em max-width wrapped
          differently per viewport). P7 Step 3: the box scales in plain CSS
          (62px/5px border → 40px/4px below `small:`), which is why nothing
          changes here. */}
      <h1 data-testid="pdp-title" className="pdp-title">
        {splitTitleLines(product.title).map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </h1>

      {/* PHONE — EXHIBIT A under the name (the owner's fold order: NAME, PHOTO,
          PRICE, details). Same frame the desktop column renders — dossier
          variant, 14/17, centred tape, tilt seeded from the handle — so the two
          trees cannot disagree about which photo is the exhibit. `small:hidden`
          keeps desktop exactly as drawn, and a display:none subtree never
          intersects, so the phone never fetches twice. */}
      <div
        className="mt-5 flex w-full flex-col items-start small:hidden"
        data-testid="pdp-exhibit-phone-wrap"
      >
        <Photo
          data-testid="pdp-exhibit-phone"
          variant="dossier"
          seed={product.handle}
          tape="dossier"
          tapePosition="center"
          aspect="14/17"
          src={image}
          alt={product.title}
          sizes="92vw"
          className="w-full"
        />
        <span className="mt-4 inline-block border-[1.5px] border-dossier-ink bg-dossier-card px-2.5 py-0.5 font-plex text-[0.8125rem] font-bold tracking-[0.16em] uppercase text-dossier-ink">
          Exhibit A
        </span>
      </div>

      {/* Price (design .pp + .pl bounty label). P7: 46px → 32px on phones —
          still the loudest number on the screen after the name box, and it
          keeps the name box + photo + price inside one fold. */}
      <div className="mt-6 flex items-baseline gap-3">
        {price && (
          <span
            data-testid="pdp-price"
            className="font-plex text-[2rem] font-bold leading-none text-dossier-ink small:text-[2.875rem]"
          >
            {price.calculated_price}
          </span>
        )}
        <span className="font-plex text-[0.8125rem] font-bold tracking-[0.16em] uppercase text-dossier-ink-soft small:text-xs">
          Bounty
        </span>
      </div>

      {/* Description (design .pd — 16px Plex Mono, 1.65 leading) */}
      {descriptionBlocks.map((nodes, i) => (
        <p
          key={i}
          className="mt-4 font-plex text-base leading-[1.65] text-dossier-ink first:mt-8"
        >
          {nodes}
        </p>
      ))}
      {/* Option chips (design .opt — 1.5px ink border; .on = ink fill;
          .oos = struck + disabled). P7: the chip is a tap target, so the phone
          row is 47px tall and 13px type; `small:` restores the artboard's
          12px/8px padding. */}
      {hasOptions && variants.length > 1 && (
        <div className="mt-8">
          {product.options?.map((option) => (
            <div key={option.id} className="mt-4">
              {/* Option label (design .l) — a block-level small label sitting
                  ABOVE its chips, not inline beside them. */}
              <span className="mb-1 block font-plex text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft small:text-[0.6875rem]">
                {option.title}
              </span>
              <div className="flex flex-wrap gap-2">
                {(option.values ?? []).map((optValue) => {
                  const value = optValue.value
                  const selected = options[option.id] === value
                  const soldOut = !inStockValues.get(option.id)?.has(value)
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={soldOut}
                      aria-pressed={selected}
                      onClick={() => setOption(option.id, value)}
                      className={clx(
                        "border-[1.5px] border-dossier-ink px-4 py-3.5 font-plex text-[0.8125rem] font-bold uppercase small:py-2 small:text-sm",
                        selected
                          ? "bg-dossier-ink text-dossier-card"
                          : "bg-dossier-card text-dossier-ink hover:bg-dossier-band",
                        soldOut &&
                          "cursor-not-allowed opacity-50 line-through hover:bg-dossier-card"
                      )}
                    >
                      {value}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EXECUTE keycap (design .kw/.kc/.kt/.ks — see globals.css). The phone
          scale lives in that CSS; the one JSX change is that a phone cap may
          break its label onto two lines (`SELECT OPTION` at 26px is wider than
          the 320px column's cap), while desktop keeps the design's single
          nowrap line. */}
      <button
        type="button"
        data-testid="pdp-add-to-cart"
        className="kw mt-8 w-full max-w-full"
        disabled={!ready || confiscated || isAdding || inCustody}
        onClick={handleAddToCart}
      >
        <span className="kc">
          <span className="kt whitespace-normal small:whitespace-nowrap">
            {mainLabel}
          </span>
          <span className="ks whitespace-nowrap">
            {`ADD TO CART${price ? ` \u00B7 ${price.calculated_price}` : ""}`}
          </span>
        </span>
      </button>

      {/* P7 Step 3 — the state change (EXECUTE → EXECUTING… → IN CUSTODY) is
          visual on both keycaps; a sighted user sees it, a screen-reader user
          only hears it if something announces it. One polite live region,
          mounted only while something is happening, so the label is never
          announced on page load. */}
      {(isAdding || inCustody) && (
        <span role="status" className="sr-only">
          {mainLabel}
        </span>
      )}

      {/* Custody line (design PDP.dc.html line 70) — sentence case, 12px,
          1.7 leading, on TWO lines: the custody sentence, then the
          "Shipping & returns" pointed at a `#` placeholder until the
          legal-pages commission (2026-12-22): it now links the real Shipping
          Policy page (owner's call: the label stays "Shipping & returns").
          P7: 13px on phones (floor), and the link's hit box is raised to 46px
          with padding + the same negative margin, so the line of type does not
          move — it was the only tap target under the floor on this page.
          The hit box is switched OFF at `small:`, and this is the reason why:
          with `inline-block` + padding still in place, the 1440 and 1280 PDP
          screenshots came back different (a two-line row repainted, 0.22% of
          pixels, max delta 184) even though the type did not move. Desktop has
          no 44px floor to satisfy, so its link goes back to being a plain
          inline `<a>` and the row is byte-identical again.
          `small:leading-[1.7]` is load-bearing, not decoration: Tailwind's
          `text-*` utilities carry a line-height as well as a size, so re-stating
          the size at `small:` without the leading replaced the artboard's 20.4px
          with `text-xs`'s 16px. Same trap as the P7 Step 2 footer — any
          `small:text-*` added to an element that has an unprefixed `leading-*`
          must carry its leading too. */}
      <p className="mt-6 font-plex text-[0.8125rem] leading-[1.7] text-dossier-ink-soft small:text-xs small:leading-[1.7]">
        Press to take custody. Ships in a plain brown sleeve.
        <br />
        {/* Owner decision (2026-12-22 legal-pages commission): the
            starter's `#` placeholder now points at the real Shipping Policy
            page; the label keeps "Shipping & returns" per his call. href
            swap moves no pixels — same element, same classes, same text. */}
        <LocalizedClientLink
          href="/content/shipping-policy"
          data-testid="pdp-shipping-link"
          className="-my-3 inline-block py-3 text-dossier-navy underline underline-offset-2 small:inline small:my-0 small:py-0"
        >
          Shipping &amp; returns
        </LocalizedClientLink>
      </p>

      {/* P7 Step 3 — the phone action bar (owner's "so super col" call). Fixed
          to the bottom, `small:hidden` so desktop never sees it, and driven by
          the state above: same label machine, same disabled flags, same
          handler. It never hides the in-flow keycap. */}
      <PdpActionBar
        title={product.title}
        caseNo={caseNo}
        mainLabel={mainLabel}
        subLabel={barSubLabel}
        disabled={!ready || confiscated || isAdding || inCustody}
        onAddToCart={handleAddToCart}
      />
    </div>
  )
}