/**
 * Shipping Policy — `/{countryCode}/content/shipping-policy`.
 *
 * Legal page commissioned by the owner (2026-12-22), reviewed and approved
 * before wiring and publishing. Rates below are NOT invented: they are read
 * from the live backend data — the four OutPaws geo-zone bands applied to
 * production on 2026-12-15 (apps/backend/src/scripts/apply-outpaws-shipping.ts,
 * owner's rate table). The scope sentence (48 contiguous states + DC, no
 * option for AK/HI/PR/territories) is what the live geo zones enforce.
 *
 * The delivery cadence ("fulfilled daily Monday-Friday") is the owner's own
 * wording; no delivery WINDOW is promised anywhere on this page — the owner
 * declined one. Tracking is not mentioned: no tracking path exists in this
 * deployment, and the standing rule forbids promises the deployment cannot
 * keep.
 *
 * House pattern: RSC, page-frame column, stencil H1 32px, ds-head rules at
 * 13px, body at 16px, contact taps at 44px. The rate table is a plain flex
 * grid (the MASTERPLAN's no-absolute-coordinates rule); no artboard exists
 * for legal pages, so this page follows the dossier tokens, not a mockup.
 */

import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shipping Policy | OutPaws",
  description:
    "Where OutPaws ships, the flat-rate Ground Shipping bands, and the fulfillment cadence.",
}

const BANDS = [
  {
    zone: "Southeast",
    rate: "$3.99",
    states: "FL, GA, AL, SC, MS, TN, KY, LA, AR, NC",
  },
  {
    zone: "Northeast",
    rate: "$4.99",
    states: "NY, VA, WV, DE, MD, DC, NJ, PA, CT, RI, MA, NH, ME, VT",
  },
  {
    zone: "Midwest",
    rate: "$5.99",
    states: "OH, IN, MI, IL, WI, MN, IA, MO, KS, OK, TX",
  },
  {
    zone: "West",
    rate: "$6.99",
    states: "NE, SD, ND, CO, NM, WY, MT, ID, NV, UT, AZ, CA, OR, WA",
  },
]

export default function ShippingPolicyPage() {
  return (
    <div className="page-frame w-full pb-16 font-plex text-dossier-ink">
      <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-dossier-ink-soft">
        OutPaws Goods and Wares LLC — Miami, Florida
      </span>
      <h1 className="mt-4 font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
        Shipping Policy
      </h1>
      <p className="mt-2 text-[0.8125rem] tracking-[0.12em] uppercase text-dossier-ink-soft">
        Last updated: December 22, 2026
      </p>

      <section className="mt-10">
        <h2 className="ds-head">1 — Where we ship</h2>
        <p className="mt-3 text-base leading-[1.7]">
          We ship to the 48 contiguous United States and Washington, D.C.
          Orders destined for Alaska, Hawaii, Puerto Rico, Guam or other
          territories cannot be shipped — checkout offers no shipping option
          for those addresses, by design. Every order ships from Miami,
          Florida.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">2 — Rates</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Flat-rate Ground Shipping per order, priced by the destination
          state&rsquo;s zone:
        </p>
        <div className="mt-4 flex flex-col gap-y-3">
          {BANDS.map((band) => (
            <div
              key={band.zone}
              className="ds-card flex flex-col gap-y-1 small:flex-row small:items-baseline small:gap-x-4"
            >
              <span className="ds-label !mb-0 small:flex-none">
                {band.zone}
              </span>
              <span
                data-testid={`shipping-band-${band.zone.toLowerCase()}`}
                className="text-base font-semibold small:flex-none"
              >
                {band.rate}
              </span>
              <span className="text-[0.8125rem] leading-[1.7] text-dossier-ink-soft">
                {band.states}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-base leading-[1.7]">
          One rate per order regardless of how many plushies are in it.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">3 — When it ships</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Orders are fulfilled daily Monday through Friday. An order placed
          Friday evening or over the weekend does not go out until the
          following Monday.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">4 — Delivery time</h2>
        <p className="mt-3 text-base leading-[1.7]">
          We do not promise a delivery window. Delivery depends on the carrier
          once the sleeve is booked out of the locker; if your order is late,
          write to us and we will chase it.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">5 — Returns and exchanges</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Returns and exchanges are handled case by case — to initiate one,
          contact us within 24 hours of receiving the product (the full terms
          are in the Terms of Use).
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">6 — Contact</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Shipping questions, or a late order:{" "}
          <a
            href="mailto:contact@outpaws.us"
            data-testid="shipping-contact"
            className="inline-block py-2.5 underline underline-offset-2 hover:text-dossier-navy"
          >
            contact@outpaws.us
          </a>
          .
        </p>
      </section>
    </div>
  )
}