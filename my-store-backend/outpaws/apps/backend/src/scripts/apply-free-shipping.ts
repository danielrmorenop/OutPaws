/**
 * Free shipping when the cart's item subtotal reaches $45.
 *
 *   npx medusa exec ./src/scripts/apply-free-shipping.ts
 *
 * ---------------------------------------------------------------------------
 * DO NOT RUN AGAINST PRODUCTION AS-IS. It works for the option *listing* and
 * not for the *selection*, which is the half that sets the price. Verified on
 * production 2026-12-15 with a Florida cart holding 4 steaks ($59.96):
 *
 *   GET  /store/shipping-options?cart_id=   -> calculated_price 0.00  (free)
 *   POST /store/carts/:id/shipping-methods  -> shipping method 3.99
 *
 * Both paths resolve the option's price from a pricing **context built from
 * the cart**, but they fetch different cart fields:
 *   - listing:  listShippingOptionsForCartWorkflow, cartFields =
 *               fieldsForPricingContext -> includes `item_total` -> rule matches
 *   - selecting: listShippingOptionsForCartWithPricingWorkflow, cartFields =
 *               cartFieldsForCalculateShippingOptionsPrices -> NO `item_total`
 *               -> the `item_total gte 45` rule cannot match, so the price
 *               falls back to the band rate
 * The selection path has no pricing-context hook to plug into, and its context
 * carries no cart value the rule could key off instead (`items.*` flattens to
 * per-line arrays, which the rule SQL compares with `IN` only). Promotions are
 * not an answer either: `rule-attributes-map` in this version (2.21.2) offers
 * only customer_group / region / country / sales_channel / product* /
 * shipping_option_type for promotion rules — there is no subtotal rule, so the
 * $45 gate cannot be expressed there at all.
 *
 * What would work, and what to build instead: a custom fulfillment provider
 * (`price_type: calculated`) that reads the cart itself and returns the band
 * rate or 0. That is also the agreed replacement for `pp_system_default`.
 * This script is kept as the pricing-side half of that plan: if the provider
 * ever puts the cart total into the pricing context, the price rows below are
 * already correct.
 *
 * Guard: refuses to run unless OUTPAWS_ALLOW_PRICE_RULE=1 is set.
 * Revert with: npx medusa exec ./src/scripts/revert-free-shipping.ts
 * ---------------------------------------------------------------------------
 *
 * Mechanics, for when it is safe again:
 *
 * Each OutPaws Ground option gets one extra price of 0.00 on its existing
 * price set, in an **active** price list of type **sale**. Both details matter
 * and both are silent: `price_list.status` defaults to `draft` and the
 * calculation query only joins active lists, and a list of the other type
 * (`override`) would replace the band rate outright instead of only winning
 * when the rule matches. The band rate is left in place with no rules of its
 * own, so it keeps matching every cart.
 *
 * Idempotent: an option that already has the free price in the free list is
 * skipped, and the price list is reused rather than recreated.
 */
import { ContainerRegistrationKeys, MedusaError, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const ZONE_NAME_PREFIX = 'OutPaws Zone'
const FREE_FROM = 45
const CURRENCY = 'usd'
const LIST_FREE = `OutPaws — Free shipping at $${FREE_FROM}+`

// Only the Southeast zone, so a half-working price can only ever be seen by a
// Florida test cart. See the header: this is the correct behaviour for a probe,
// not a shippable feature.
const PROBE_FIRST = true

export default async function applyFreeShipping({ container }: ExecArgs) {
  if (process.env.OUTPAWS_ALLOW_PRICE_RULE !== '1') {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'apply-free-shipping is disabled: it prices the shipping LISTING free but the SELECTED option at the band rate, so customers see FREE and get charged. Read the file header, then set OUTPAWS_ALLOW_PRICE_RULE=1 if you mean it.'
    )
  }
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  // The published PricingModuleService types lag behind the runtime: per-price
  // rules accept { attribute: [{ operator, value }] } and normalizePrices
  // validates the operator, while the DTO only describes plain key/value rules.
  const pricing = container.resolve(Modules.PRICING) as any

  // ---- which options are in play ------------------------------------------
  const { data: zones } = await query.graph({
    entity: 'service_zone',
    fields: ['id', 'name'],
  })
  const outpawsZones = (zones ?? [])
    .filter((z: { name: string }) => z.name.startsWith(ZONE_NAME_PREFIX))
    .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name))
  if (outpawsZones.length !== 4) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `expected 4 ${ZONE_NAME_PREFIX} zones, found ${outpawsZones.length} — run apply-outpaws-shipping.ts first`
    )
  }
  const targetZones = PROBE_FIRST ? outpawsZones.slice(0, 1) : outpawsZones
  logger.info(
    PROBE_FIRST
      ? `probe run: only ${targetZones[0].name} gets the free price this time`
      : `full run: all ${targetZones.length} zones`
  )

  const { data: options } = await query.graph({
    entity: 'shipping_option',
    fields: ['id', 'name', 'price_type', 'service_zone.name'],
    filters: { service_zone_id: targetZones.map((z: { id: string }) => z.id) },
  })
  if (!options?.length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no OutPaws shipping options for those zones')
  }
  const optionIds = options.map((o: { id: string }) => o.id)

  // ---- price sets ----------------------------------------------------------
  // A price set carries no reference to its option: the binding lives in the
  // `shipping_option_price_set` link, so that is the entity to ask the query
  // layer about. (`price_set` itself has only id + timestamps in the DB, and
  // `pricing.listPriceSets()` has nothing to filter on, so resolving the pair
  // any other way silently finds nothing.)
  const { data: links } = await query.graph({
    entity: 'shipping_option_price_set',
    fields: ['shipping_option_id', 'price_set_id'],
    filters: { shipping_option_id: optionIds },
  })
  if (!links?.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'no shipping_option_price_set links for the OutPaws options — the shipping script may not have run'
    )
  }
  const priceSets = await pricing.listPriceSets(
    { id: links.map((l: { price_set_id: string }) => l.price_set_id) },
    { relations: ['prices'] }
  )
  const pricedSets: { price_set_id: string; rate: number; zone: string }[] = []
  for (const link of links) {
    const optionId = String(link.shipping_option_id)
    const option = options.find((o: { id: string }) => o.id === optionId)
    const ps = priceSets.find((p: { id: string }) => p.id === link.price_set_id)
    if (!ps) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `option ${optionId} links to missing price set ${link.price_set_id}`
      )
    }
    const base = (ps.prices ?? []).filter(
      (p: { currency_code: string; price_list_id?: string | null }) =>
        p.currency_code === CURRENCY && !p.price_list_id
    )
    if (base.length !== 1) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `${option?.name} (${optionId}) has ${base.length} base ${CURRENCY} prices, expected 1`
      )
    }
    pricedSets.push({
      price_set_id: ps.id,
      rate: Number(base[0].amount),
      zone: option?.service_zone?.name ?? optionId,
    })
  }

  // ---- one shared price list for all free prices --------------------------
  const { data: existingLists } = await query.graph({
    entity: 'price_list',
    fields: ['id', 'title'],
    filters: { title: LIST_FREE },
  })
  let listId = existingLists?.[0]?.id as string | undefined
  if (listId) {
    logger.info(`reusing price list ${listId}`)
  } else {
    const created = await pricing.createPriceLists([
      {
        title: LIST_FREE,
        description: `Ground shipping is free once the cart's item subtotal reaches $${FREE_FROM}`,
        // The model defaults status to **draft**, and the price-calculation
        // query only joins price lists with status 'active'. A draft list is
        // silently invisible: the free price exists and never applies.
        status: 'active',
        // 'sale' is the default and it is the type we want: the module then
        // picks the *lower* of (rule-matched list price, base price), and the
        // only other type ('override') would replace the base price outright.
        type: 'sale',
      },
    ])
    listId = created[0].id
    logger.info(`created price list ${listId}`)
  }

  // ---- skip sets that already have the free price --------------------------
  const alreadyInList = new Set<string>()
  const { data: listPrices } = await query.graph({
    entity: 'price',
    fields: ['id', 'price_set_id'],
    filters: { price_list_id: listId, currency_code: CURRENCY, amount: 0 },
  })
  for (const p of listPrices ?? []) {
    alreadyInList.add(p.price_set_id as string)
  }

  const toAdd = pricedSets.filter((s) => !alreadyInList.has(s.price_set_id))
  if (!toAdd.length) {
    logger.info('every targeted option already has the free price — nothing to do')
    return
  }

  await pricing.addPriceListPrices([
    {
      price_list_id: listId,
      prices: toAdd.map((s) => ({
        price_set_id: s.price_set_id,
        currency_code: CURRENCY,
        amount: 0,
        rules: { item_total: [{ operator: 'gte', value: FREE_FROM }] },
      })),
    },
  ])

  for (const s of toAdd) {
    logger.info(`${s.zone}: $0.00 at item_total >= ${FREE_FROM} (band rate $${s.rate.toFixed(2)} still applies below that)`)
  }
  logger.info('check: 4 steaks ($59.96) to FL should ship free, 2 steaks ($29.98) should cost 3.99')
}
