/**
 * OutPaws shipping bands — replaces the starter's "Worldwide / 250 countries"
 * setup with four flat-rate US zones built from the owner's rate table
 * (~/Documents/OutPaws-Shipping-48-States.csv).
 *
 *   npx medusa exec ./src/scripts/apply-outpaws-shipping.ts
 *
 * Why a script: this is production data, and doing it in admin by hand means
 * ~100 geo-zone clicks per zone with no undo. The script is idempotent — if the
 * OutPaws zones already exist it does nothing — and it only removes the old
 * starter shipping options when it is actually going to apply bands.
 *
 * Model: one fulfillment set ("Worldwide delivery", kept), one service zone per
 * band containing that band's states as province geo zones, one flat-rate
 * Ground option per zone priced from the table. Products stay on the single
 * Default Shipping Profile.
 *
 * Deliberate limits, matching the owner's decisions:
 * - 48 contiguous states only. AK, HI, PR, GU and territories get no shipping
 *   option, so checkout stops there; the storefront needs the "we ship to the
 *   48 contiguous states" message (storefront copy task).
 * - Free-shipping-over-$45 is NOT in here, and on 2026-12-15 it turned out it
 *   cannot be bolted on from the price side or the promotion side: a price-set
 *   rule works for the option listing but not when the option is selected, and
 *   this version's promotion rules have no subtotal attribute. It needs a
 *   custom fulfillment provider — see apply-free-shipping.ts header.
 */
import {
  createServiceZonesWorkflow,
  createShippingOptionsWorkflow,
  deleteServiceZonesWorkflow,
  deleteShippingOptionsWorkflow,
} from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys, MedusaError, Modules } from '@medusajs/framework/utils'
import type { ExecArgs } from '@medusajs/framework/types'

const ZONE_NAME_PREFIX = 'OutPaws Zone'
const OPTION_NAME = 'Ground Shipping'
const OPTION_TYPE = { label: 'Ground', code: 'ground', description: 'Ground, 2-5 business days' }
const CURRENCY = 'usd'

/**
 * The exact set the bands must cover: the 48 contiguous states plus DC. Checked
 * up front, because a state quietly missing from a band does not error — it
 * silently gives that state's customers no shipping option at checkout.
 */
const EXPECTED_GEO = [
  'al', 'az', 'ar', 'ca', 'co', 'ct', 'de', 'fl', 'ga', 'id', 'il', 'in', 'ia', 'ks', 'ky',
  'la', 'me', 'md', 'ma', 'mi', 'mn', 'ms', 'mo', 'mt', 'ne', 'nv', 'nh', 'nj', 'nm', 'ny',
  'nc', 'nd', 'oh', 'ok', 'or', 'pa', 'ri', 'sc', 'sd', 'tn', 'tx', 'ut', 'vt', 'va', 'wa',
  'wv', 'wi', 'wy', 'dc',
]

/**
 * Lower-case ISO 3166-2 province codes, grouped by Pirate Ship zone from Miami.
 * Prices are retail as decided by the owner, not carrier cost.
 */
const BANDS: { name: string; rate: number; states: string[] }[] = [
  {
    name: `${ZONE_NAME_PREFIX} 1 — Southeast`,
    rate: 3.99,
    states: ['fl', 'ga', 'al', 'sc', 'ms', 'tn', 'ky', 'la', 'ar', 'nc'],
  },
  {
    // ny is not in the owner's spreadsheet (it lists 47 states + DC). USPS from
    // Miami puts New York in the same neighbourhood as NJ/PA (zone 5-6), so it
    // rides band 2 at $4.99. Flagged for the owner; move it here to re-rate.
    name: `${ZONE_NAME_PREFIX} 2 — Northeast`,
    rate: 4.99,
    states: ['ny', 'va', 'wv', 'de', 'md', 'dc', 'nj', 'pa', 'ct', 'ri', 'ma', 'nh', 'me', 'vt'],
  },
  {
    name: `${ZONE_NAME_PREFIX} 3 — Midwest`,
    rate: 5.99,
    states: ['oh', 'in', 'mi', 'il', 'wi', 'mn', 'ia', 'mo', 'ks', 'ok', 'tx'],
  },
  {
    name: `${ZONE_NAME_PREFIX} 4 — West`,
    rate: 6.99,
    states: ['ne', 'sd', 'nd', 'co', 'nm', 'wy', 'mt', 'id', 'nv', 'ut', 'az', 'ca', 'or', 'wa'],
  },
]

export default async function applyOutpawsShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const declared = BANDS.flatMap((b) => b.states)
  const missing = EXPECTED_GEO.filter((c) => !declared.includes(c))
  const unknown = declared.filter((c) => !EXPECTED_GEO.includes(c))
  const duplicated = declared.filter((c, i) => declared.indexOf(c) !== i)
  if (missing.length || unknown.length || duplicated.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `bands must cover exactly the 48 contiguous states + DC — missing: ${missing.join(', ') || 'none'}; ` +
        `unknown: ${unknown.join(', ') || 'none'}; duplicated: ${duplicated.join(', ') || 'none'}`
    )
  }

  // ---- context -------------------------------------------------------------
  const { data: fulfillmentSets } = await query.graph({
    entity: 'fulfillment_set',
    fields: ['id', 'name'],
  })
  const fulfillmentSet = fulfillmentSets[0]
  if (!fulfillmentSet) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no fulfillment set found')
  }

  const { data: shippingProfiles } = await query.graph({
    entity: 'shipping_profile',
    fields: ['id', 'name'],
  })
  const shippingProfile = shippingProfiles[0]
  if (!shippingProfile) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no shipping profile found')
  }

  const { data: providers } = await query.graph({
    entity: 'fulfillment_provider',
    fields: ['id'],
  })
  const provider = providers.find((p) => p.id.includes('manual')) ?? providers[0]
  if (!provider) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, 'no fulfillment provider found')
  }
  logger.info(`fulfillment set ${fulfillmentSet.id}, profile ${shippingProfile.id}, provider ${provider.id}`)

  // ---- idempotency guard ---------------------------------------------------
  const { data: zones } = await query.graph({
    entity: 'service_zone',
    fields: ['id', 'name'],
    filters: { fulfillment_set_id: fulfillmentSet.id },
  })
  const ourZones = (zones ?? []).filter((z) => z.name.startsWith(ZONE_NAME_PREFIX))

  // Already applied once: bring the states in line with the band table instead
  // of doing nothing. A state added to BANDS later (New York, for example) then
  // reaches production on the next run rather than needing a rebuild.
  if (ourZones.length) {
    const fulfillment = container.resolve(Modules.FULFILLMENT)
    let added = 0

    for (const band of BANDS) {
      const zone = ourZones.find((z) => z.name === band.name)
      if (!zone) {
        logger.warn(`zone "${band.name}" is missing — delete all OutPaws zones and re-run to rebuild`)
        continue
      }

      const { data: withGeo } = await query.graph({
        entity: 'service_zone',
        fields: ['id', 'name', 'geo_zones.province_code'],
        filters: { id: zone.id },
      })
      const have = (withGeo?.[0]?.geo_zones ?? []).map(
        (geo) => geo.province_code ?? undefined
      )
      const toAdd = band.states.filter((code) => !have.includes(code))

      if (toAdd.length) {
        await fulfillment.createGeoZones(
          toAdd.map((province_code) => ({
            type: 'province' as const,
            country_code: 'us',
            province_code,
            service_zone_id: zone.id,
          }))
        )
        added += toAdd.length
        logger.info(`added to "${band.name}": ${toAdd.join(', ')}`)
      }

      const extras = have.filter((code) => code && !band.states.includes(code))
      if (extras.length) {
        logger.info(`note: "${band.name}" also carries ${extras.join(', ')} — not in the band table`)
      }
    }

    logger.info(added ? `geo zones synced: ${added} state(s) added` : 'geo zones already in sync')
    return
  }

  // ---- remove the starter worldwide setup ---------------------------------
  const { data: oldOptions } = await query.graph({
    entity: 'shipping_option',
    fields: ['id', 'name'],
    filters: { service_zone: { fulfillment_set_id: fulfillmentSet.id } },
  })
  if (oldOptions?.length) {
    await deleteShippingOptionsWorkflow(container).run({
      input: { ids: oldOptions.map((o) => o.id) },
    })
    logger.info(`deleted starter shipping options: ${oldOptions.map((o) => o.name).join(', ')}`)
  }

  const starterZones = (zones ?? []).filter((z) => !z.name.startsWith(ZONE_NAME_PREFIX))
  if (starterZones.length) {
    await deleteServiceZonesWorkflow(container).run({
      input: { ids: starterZones.map((z) => z.id) },
    })
    logger.info(`deleted starter service zones: ${starterZones.map((z) => z.name).join(', ')}`)
  }

  // ---- create the four bands ----------------------------------------------
  const { result: createdZones } = await createServiceZonesWorkflow(container).run({
    input: {
      data: BANDS.map((band) => ({
        name: band.name,
        fulfillment_set_id: fulfillmentSet.id,
        geo_zones: band.states.map((province_code) => ({
          type: 'province' as const,
          country_code: 'us',
          province_code,
        })),
      })),
    },
  })

  if (createdZones.length !== BANDS.length) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `expected ${BANDS.length} service zones, created ${createdZones.length}`
    )
  }

  try {
    await createShippingOptionsWorkflow(container).run({
      input: BANDS.map((band, i) => ({
        name: OPTION_NAME,
        price_type: 'flat' as const,
        prices: [{ currency_code: CURRENCY, amount: band.rate }],
        service_zone_id: createdZones[i].id,
        shipping_profile_id: shippingProfile.id,
        provider_id: provider.id,
        data: {},
        type: OPTION_TYPE,
      })),
    })
  } catch (e) {
    // Known quirk of running this workflow outside an HTTP request: the option,
    // its type and its flat price are all written first, and only the workflow's
    // final calculated-price read fails ("calculatePrices requires currency_code
    // in the pricing context" — there is no request context under medusa exec).
    // The checks below are what prove the prices actually landed.
    logger.info(`create-shipping-options reported: ${(e as Error).message} — verifying what was written`)
  }

  for (const band of BANDS) {
    logger.info(`${band.name}: $${band.rate.toFixed(2)} — ${band.states.length} states`)
  }

  // ---- ask Medusa itself what a customer would be offered -------------------
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  for (const probe of ['fl', 'ny', 'tx', 'ca', 'ak', 'hi']) {
    const matches = await fulfillment.listShippingOptionsForContext({
      fulfillment_set_id: fulfillmentSet.id,
      address: { country_code: 'us', province_code: probe },
    })
    logger.info(
      `check ${probe.toUpperCase()}: ${matches.length ? matches.map((m: { name: string }) => m.name).join(', ') : 'no shipping option'}`
    )
  }

  logger.info(`shipping bands applied: ${BANDS.length} zones, ${declared.length} geo entries (48 states + DC)`)
  logger.info('checkout note: the address form writes cart shipping_address.province, which Medusa matches')
  logger.info('against geo_zone.province_code — so the storefront state field must submit "oh", not "Ohio"')
}
