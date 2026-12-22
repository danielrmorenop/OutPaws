/**
 * Terms of Use — `/{countryCode}/content/terms-of-use`.
 *
 * The route shape matches the old starter dead link (`/content/terms-of-use`)
 * exactly, so every reference that pointed here can be restored as-is.
 *
 * Legal page commissioned by the owner (2026-12-22) and reviewed/approved
 * BEFORE wiring and publishing — the Step 9 standing rule (never fabricate
 * legal copy) is discharged by that review. Built only on what is genuinely
 * true: the seller entity and Florida jurisdiction are the owner's, the
 * shipping scope is the live geo-zone reality (48 contiguous states + DC),
 * and the returns stance is the owner's case-by-case policy with the 24-hour
 * request window he set. Payment, tax and notification clauses promise only
 * what this deployment can deliver (or, where the owner commissioned copy the
 * infrastructure does not yet carry, the TASKLOG flags it plainly).
 *
 * House pattern: RSC, page-frame column, stencil H1 32px, ds-head section
 * rules at 13px, body at the 16px token, contact taps at 44px.
 */

import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Terms of Use | OutPaws",
  description:
    "The terms that govern using outpaws.us and ordering from OutPaws.",
}

export default async function TermsOfUsePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  return (
    <div className="page-frame w-full pb-16 font-plex text-dossier-ink">
      <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-dossier-ink-soft">
        OutPaws Goods and Wares LLC — Miami, Florida
      </span>
      <h1 className="mt-4 font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
        Terms of Use
      </h1>
      <p className="mt-2 text-[0.8125rem] tracking-[0.12em] uppercase text-dossier-ink-soft">
        Last updated: December 22, 2026
      </p>

      <section className="mt-10">
        <h2 className="ds-head">1 — The seller</h2>
        <p className="mt-3 text-base leading-[1.7]">
          These terms govern use of outpaws.us and purchases from it. The
          seller is OutPaws Goods and Wares LLC, a Florida limited liability
          company at 2945 Bridgeport Ave, Unit K, Miami, FL 33133. By using the
          site or placing an order, you agree to these terms.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">2 — Accounts</h2>
        <p className="mt-3 text-base leading-[1.7]">
          You can browse and order without an account. If you create one, your
          name, email and phone number are stored so your orders can be linked
          to you. You are responsible for keeping your account credentials
          secure.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">3 — Orders and pricing</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Prices are shown in US dollars. Orders are confirmed when checkout
          completes. We may refuse or cancel an order that cannot be fulfilled
          — for example, an order to a destination we do not ship to — and will
          tell you if that happens.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">4 — Shipping</h2>
        <p className="mt-3 text-base leading-[1.7]">
          We ship to the 48 contiguous United States and Washington, D.C. only
          — Alaska, Hawaii, Puerto Rico and territories cannot receive orders,
          and checkout offers no shipping option for those addresses, by
          design. Shipping is flat-rate Ground Shipping priced by destination
          zone; the current rates are on the{" "}
          {/* Cross-link carries the countryCode explicitly — a plain
              /content/* href would drop the locale prefix this site serves
              every route under (the LocalizedClientLink client-side pattern
              has no server-component twin, so the prefix is built here). */}
          <Link
            href={`/${countryCode}/content/shipping-policy`}
            data-testid="terms-shipping-link"
            className="inline-block py-2.5 underline underline-offset-2 hover:text-dossier-navy"
          >
            Shipping Policy
          </Link>
          . Orders are fulfilled daily Monday through Friday; an order placed
          Friday evening or over the weekend ships the following Monday.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">5 — Returns and exchanges</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Returns and exchanges are handled case by case. To initiate one,
          contact us within 24 hours of receiving the product at{" "}
          <a
            href="mailto:contact@outpaws.us"
            data-testid="terms-contact"
            className="inline-block py-2.5 underline underline-offset-2 hover:text-dossier-navy"
          >
            contact@outpaws.us
          </a>{" "}
          with your order number. We will work with you on the resolution for
          each case.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">6 — Email marketing</h2>
        <p className="mt-3 text-base leading-[1.7]">
          When you check out, your email address is added to our marketing list
          by default. Every marketing email carries an unsubscribe link, and
          unsubscribing is honored at any time.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">7 — Intellectual property</h2>
        <p className="mt-3 text-base leading-[1.7]">
          The site&rsquo;s content — text, design and product imagery — belongs
          to OutPaws Goods and Wares LLC. Product photos of the plushies are
          the business&rsquo;s own.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">8 — Disclaimers</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Products are provided as-is to the extent permitted by law. Product
          descriptions and imagery aim to be accurate; the plushies are toys
          for dogs, and chew guidelines live on the product pages.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">9 — Governing law</h2>
        <p className="mt-3 text-base leading-[1.7]">
          These terms are governed by the laws of the State of Florida, and
          any dispute falls under the jurisdiction of Florida courts.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">10 — Changes to these terms</h2>
        <p className="mt-3 text-base leading-[1.7]">
          We may update these terms; the &ldquo;Last updated&rdquo; date above
          changes when we do, and the current version is always the one posted
          at this address.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">11 — Contact</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Questions about these terms, or about an order:{" "}
          <a
            href="mailto:contact@outpaws.us"
            data-testid="terms-contact-2"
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