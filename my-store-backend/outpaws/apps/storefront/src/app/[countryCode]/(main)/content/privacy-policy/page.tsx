/**
 * Privacy Policy — `/{countryCode}/content/privacy-policy`.
 *
 * Legal page commissioned by the owner (2026-12-22): drafts were reviewed and
 * approved BEFORE this page was wired and published (the standing rule from
 * Step 9 — never fabricate legal copy — is discharged by the owner's review,
 * not skipped). Built only on what is genuinely true of this deployment: the
 * register stores name/email/phone so orders link to the customer, checkout
 * stores billing/shipping addresses and order contents, passwords are stored
 * as salted hashes, and no analytics or advertising trackers are wired.
 *
 * House pattern: React Server Component, page-frame column (the shared
 * 24/64/120px side-padding rule), stencil display H1 at 32px, ds-head section
 * rules at the 13px mono floor, reading copy at the 16px body token, and the
 * contact link at the 44px tap floor (inline-block + padding, the Step 7
 * anchor-rect lesson). Desktop carries the same tree — this route is new, so
 * there is no prior desktop structure to preserve.
 *
 * FLAG (owner-commissioned copy, recorded in TASKLOG): the marketing-list
 * paragraph describes email marketing this deployment cannot send yet — the
 * email provider step has not landed (no mailbox is configured). The owner
 * reviewed and approved publishing it ahead of the infrastructure; it becomes
 * true when the email step lands. Same for the contact address.
 */

import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy | OutPaws",
  description:
    "What OutPaws stores about you, why, and how to have it removed.",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="page-frame w-full pb-16 font-plex text-dossier-ink">
      <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-dossier-ink-soft">
        OutPaws Goods and Wares LLC — Miami, Florida
      </span>
      <h1 className="mt-4 font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
        Privacy Policy
      </h1>
      <p className="mt-2 text-[0.8125rem] tracking-[0.12em] uppercase text-dossier-ink-soft">
        Last updated: December 22, 2026
      </p>

      <section className="mt-10">
        <h2 className="ds-head">1 — Who we are</h2>
        <p className="mt-3 text-base leading-[1.7]">
          OutPaws Goods and Wares LLC (&ldquo;OutPaws&rdquo;, &ldquo;we&rdquo;)
          is a Florida limited liability company operating this store at
          outpaws.us from 2945 Bridgeport Ave, Unit K, Miami, FL 33133.
          Questions about this policy go to{" "}
          <a
            href="mailto:contact@outpaws.us"
            data-testid="privacy-contact"
            className="inline-block py-2.5 underline underline-offset-2 hover:text-dossier-navy"
          >
            contact@outpaws.us
          </a>
          .
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">2 — What we collect</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Only what this store actually needs to sell to you and ship to you:
        </p>
        <ul className="mt-3 flex flex-col gap-y-2 text-base leading-[1.7]">
          <li>
            <strong className="font-semibold">If you create an account:</strong>{" "}
            your name, email address and phone number. Your password is stored
            only as a salted hash — we cannot read it.
          </li>
          <li>
            <strong className="font-semibold">If you place an order:</strong>{" "}
            your billing and shipping addresses, the order contents, and the
            order&rsquo;s status and totals.
          </li>
          <li>
            <strong className="font-semibold">Technical:</strong> a session
            cookie while you are signed in, and the country/locale the site
            serves. No advertising or analytics trackers are installed.
          </li>
        </ul>
        <p className="mt-3 text-base leading-[1.7]">
          We do not collect payment card numbers on this site. When a payment
          processor is connected, it handles payment details under its own
          privacy policy.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">3 — Email marketing</h2>
        <p className="mt-3 text-base leading-[1.7]">
          When you check out, your email address is added to our marketing list
          by default, and you will receive occasional OutPaws emails. Every
          marketing email carries an unsubscribe link, and unsubscribing is
          honored at any time — no questions, no follow-up emails. You can also
          ask us to remove your address entirely at the contact address above.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">4 — Why we use it</h2>
        <p className="mt-3 text-base leading-[1.7]">
          To link your orders to your account so you can see your order history,
          to ship your order (shipping and billing address), and to send the
          marketing email described above. We do not sell your personal data,
          and we do not use it for advertising networks.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">5 — Where it lives</h2>
        <p className="mt-3 text-base leading-[1.7]">
          The data is stored in a database on a server we operate, and product
          images live in cloud object storage we operate. Access to the server
          is restricted to the people who run this store.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">6 — Your choices</h2>
        <p className="mt-3 text-base leading-[1.7]">
          Your profile and addresses are editable in your account area. Email
          changes are not — write to us instead. To have your account and its
          data removed, or to unsubscribe from marketing email, write to{" "}
          <a
            href="mailto:contact@outpaws.us"
            data-testid="privacy-contact-2"
            className="inline-block py-2.5 underline underline-offset-2 hover:text-dossier-navy"
          >
            contact@outpaws.us
          </a>
          .
        </p>
      </section>

      <section className="mt-8">
        <h2 className="ds-head">7 — Changes to this policy</h2>
        <p className="mt-3 text-base leading-[1.7]">
          If this policy changes, the &ldquo;Last updated&rdquo; date above
          changes, and the updated policy is posted at this address.
        </p>
      </section>
    </div>
  )
}