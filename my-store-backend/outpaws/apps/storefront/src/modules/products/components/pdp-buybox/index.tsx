"use client"

import isEqual from "lodash/isEqual"
import { useEffect, useMemo, useRef, useState } from "react"

import { addToCart } from "@lib/data/cart"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

/**
 * P4.2a — the PDP right column: title / price / description, the option
 * chips, and the "EXECUTE" keycap add-to-cart.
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
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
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
      {/* SUBJECT label (design .l — 11px mono uppercase, ink-soft) */}
      <span className="mb-4 block font-plex text-xs font-medium tracking-[0.16em] uppercase text-dossier-ink-soft">
        Subject
      </span>

      {/* Title (design .pt — plain-CSS .pdp-title in globals.css: inline-block
          box, 5px ink border, 62px/1 Black Ops One 400, rotate(-1.5deg)).
          P4.2b: the wrap is deterministic — splitTitleLines() returns 1 or
          2 lines rendered as block spans (the old ~9em max-width wrapped
          differently per viewport). */}
      <h1 data-testid="pdp-title" className="pdp-title">
        {splitTitleLines(product.title).map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </h1>

      {/* Price (design .pp + .pl bounty label) */}
      <div className="mt-6 flex items-baseline gap-3">
        {price && (
          <span
            data-testid="pdp-price"
            className="font-plex text-[2.875rem] font-bold leading-none text-dossier-ink"
          >
            {price.calculated_price}
          </span>
        )}
        <span className="font-plex text-xs font-bold tracking-[0.16em] uppercase text-dossier-ink-soft">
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
          .oos = struck + disabled) */}
      {hasOptions && variants.length > 1 && (
        <div className="mt-8">
          {product.options?.map((option) => (
            <div key={option.id} className="mt-4">
              {/* Option label (design .l) — a block-level small label sitting
                  ABOVE its chips, not inline beside them. */}
              <span className="mb-1 block font-plex text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-dossier-ink-soft">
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
                        "border-[1.5px] border-dossier-ink px-4 py-2 font-plex text-sm font-bold uppercase",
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

      {/* EXECUTE keycap (design .kw/.kc/.kt/.ks — see globals.css) */}
      <button
        type="button"
        data-testid="pdp-add-to-cart"
        className="kw mt-8 w-full max-w-full"
        disabled={!ready || confiscated || isAdding || inCustody}
        onClick={handleAddToCart}
      >
        <span className="kc">
          <span className="kt whitespace-nowrap">{mainLabel}</span>
          <span className="ks whitespace-nowrap">
            {`ADD TO CART${price ? ` \u00B7 ${price.calculated_price}` : ""}`}
          </span>
        </span>
      </button>

      {/* Custody line (design PDP.dc.html line 70) — sentence case, 12px,
          1.7 leading, on TWO lines: the custody sentence, then the
          "Shipping & returns" link. "Shipping & returns" is a # placeholder;
          the starter's full accordion below is where the real wording lands. */}
      <p className="mt-6 font-plex text-xs leading-[1.7] text-dossier-ink-soft">
        Press to take custody. Ships in a plain brown sleeve.
        <br />
        <a href="#" className="text-dossier-navy underline underline-offset-2">
          Shipping &amp; returns
        </a>
      </p>
    </div>
  )
}