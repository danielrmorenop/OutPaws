/**
 * Contact page — `/{countryCode}/contact` (the contact-us commission,
 * 2026-12-22). The owner asked for the zine page's bottom — the § 03 Intel
 * Hub social channel cards and the FORM OP-9 statement form — on their own
 * page, linked in the menu on desktop AND mobile (both header variants feed
 * one link array into the desktop row and the shared MobileNav drawer), and
 * referenced wherever a contact reference already lived: the order help's
 * "Need help?" block, whose comment records the starter's /contact link
 * dropped in Step 8 because the route did not exist. It exists now.
 *
 * Route shape: /contact, not /content/contact-us — the site's history
 * already used /contact (the starter's dead link), and the MASTERPLAN's
 * prelaunch item names it; this page closes that item.
 *
 * EXTRACTION, not rewrite: the cards and the form carry over from
 * (main)/zine/page.tsx verbatim, placeholders and all — the @[HANDLE]
 * handles, the `#` card links, and the static SUBMIT button (type="button",
 * no backend wiring; form integration is a later task, per the zine's own
 * FLAG, which moved here with the form). The design's "[TIMEFRAME]" bracket
 * is the ONE placeholder that got filled (2026-12-22): the owner set the
 * reply promise — "we'll get back to everyone within 48 hrs" — and the form
 * now carries it as "We reply to everyone within 48 hours."
 * The phone floors bite (this route joins the harness ENFORCED set), so
 * the blocks' sub-floor type steps up to the floors: the 11px mono labels
 * and the 12px captions become the 13px mono floor; the inputs were
 * already at the 16px token (the iOS-zoom rule) and stay. Everything else
 * — colors, fonts, the paperclip, the stamp button, the ruled background —
 * is the zine's own design, unchanged. The zine page's full-page paper-grain
 * overlay is NOT carried over: it is a zine-page design flourish, and the
 * contact page keeps the same palette without the noise layer.
 *
 * House pattern: RSC, page-frame column, stencil H1 32px, eyebrow and
 * section rules in the zine voice, body at the 16px token, taps at 44px.
 */

import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us | OutPaws",
  description:
    "Social channels and the statement form — questions, worries, order issues, wholesale.",
}

/* The Intel Hub channel cards — carried over verbatim from the zine page
 * (2026-12-22 contact-us commission). The `#` hrefs and @[HANDLE] handles
 * are the design's own placeholders, kept as-is pending the owner's real
 * handles; the FLAG lives in this file's header. */
const channelCards = [
  {
    label: "Channel 01",
    name: "INSTAGRAM",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" rx="7" />
        <circle cx="16" cy="16" r="5.5" />
        <circle cx="23.5" cy="8.5" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Channel 02",
    name: "TIKTOK",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        <path d="M18 5v15a5 5 0 1 1-5-5" />
        <path d="M18 5c1 4 4 6 8 6" />
      </svg>
    ),
  },
  {
    label: "Channel 03",
    name: "YOUTUBE",
    handle: "@[HANDLE]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="26" height="18" rx="5" />
        <path d="M13 12v8l7-4z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Channel 04",
    name: "THE ZINE (EMAIL)",
    handle: "[SIGN-UP]",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
        <rect x="3" y="7" width="26" height="18" rx="3" />
        <path d="M4 9l12 9 12-9" />
      </svg>
    ),
  },
]

export default function ContactPage() {
  return (
    <div
      className="relative overflow-x-clip pb-20 font-plex text-zine-ink"
      data-testid="contact-page"
    >
      <div className="page-frame w-full">
        {/* Header band — house pattern: zine eyebrow at the 13px floor,
            stencil display H1 at 32px. */}
        <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.24em] text-zine-cobalt">
          § 03 — The Intel Hub
        </span>
        <h1 className="mt-6 font-stencil text-[2rem] leading-[1.05] tracking-[0.01em] uppercase">
          Contact Us
        </h1>
        <p className="mt-4 text-base leading-[1.7]">
          Questions, worries, order issues or wholesale — the bureau is
          listening. Find OutPaws on a channel below, or file a statement.
        </p>

        {/* THE INTEL HUB — the channel cards, verbatim from the zine's § 03,
            lifted to the 13px floor on the label and handle lines. The cards
            are the design's `#` placeholder links pending the owner's real
            handles (FLAG in this file's header); each card's box is far
            above the 44px tap floor by design. */}
        <section className="mt-12">
          <div className="mb-7 flex items-center gap-4 font-bold text-sm tracking-[0.22em] uppercase">
            The Channels
            <span aria-hidden="true" className="flex-1 border-b-[1.5px] border-zine-ink" />
          </div>
          <div className="grid gap-[1.375rem] sm:grid-cols-2 lg:grid-cols-4">
            {channelCards.map((card) => (
              <a
                key={card.label}
                href="#"
                data-testid={`contact-channel-${card.name.toLowerCase().replace(/[^a-z]/g, "-")}`}
                className="block border-[1.5px] border-zine-ink bg-zine-white p-[1.375rem] hover:bg-[#EFE8D3]"
              >
                <span className="mb-1 block text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                  {card.label}
                </span>
                <span className="my-3 flex size-16 items-center justify-center rounded-full border-[3px] border-zine-cobalt text-zine-cobalt">
                  {card.icon}
                </span>
                <b className="block text-[0.9375rem]">{card.name}</b>
                <span className="mt-1 block text-[0.8125rem]">{card.handle}</span>
              </a>
            ))}
          </div>
        </section>

        {/* FORM OP-9 — OFFICIAL STATEMENT. Verbatim from the zine, ids
            renamed contact-* (the zine's page no longer carries the form),
            labels and the reply line lifted to the 13px floor. FLAG (carried
            over): "SUBMIT STATEMENT" is type="button" — no backend wiring
            yet; form integration belongs to a later task. The design's
            "[TIMEFRAME]" bracket is FILLED (2026-12-22): the owner set the
            reply promise — "we'll get back to everyone within 48 hrs" — and
            the page carries it as "We reply to everyone within 48 hours."
            Calendar hours, the owner's wording; if the promise ever becomes
            business days, that is a new owner decision, not an edit here. */}
        <section className="mx-auto mt-16 w-full max-w-[56.25rem]">
          <div className="relative border-[1.5px] border-zine-ink bg-zine-white px-8 py-10 shadow-[4px_6px_0_rgba(59,38,22,0.2)] [background-image:repeating-linear-gradient(transparent_0_35px,rgba(63,95,152,0.22)_35px_36px)] sm:px-12">
            {/* paperclip (design: 40×108, top right, grey #7d8187 → ink at 50%) */}
            <svg width="40" height="108" viewBox="0 0 40 110" className="absolute -top-11 right-12 text-zine-ink/50" aria-hidden="true">
              <path d="M12 30V84a8 8 0 0 0 16 0V20a12 12 0 0 0-24 0V86a16 16 0 0 0 32 0V40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>

            <p className="text-sm font-bold tracking-[0.18em]">
              FORM OP-9 — OFFICIAL STATEMENT
            </p>
            <h3 className="my-6 font-serif text-4xl leading-[1.1] font-bold sm:text-[2.625rem]">
              Got a question?{" "}
              <i className="font-medium text-zine-cobalt">Or a worry?</i>
            </h3>

            <form>
              <label htmlFor="contact-nm" className="mb-1 block text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                Name of witness
              </label>
              <input
                id="contact-nm"
                type="text"
                placeholder="[YOUR NAME]"
                data-testid="contact-name-input"
                className="mb-[1.375rem] w-full border-0 border-b-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
              />

              <label htmlFor="contact-em" className="mb-1 block text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                Contact address
              </label>
              <input
                id="contact-em"
                type="email"
                placeholder="[YOUR EMAIL]"
                data-testid="contact-email-input"
                className="mb-[1.375rem] w-full border-0 border-b-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
              />

              <span className="mb-2 block text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                Nature of statement
              </span>
              <div className="mb-[1.375rem] flex flex-wrap gap-x-[1.375rem] leading-[2.25rem]">
                <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                  <input type="radio" name="contact-topic" defaultChecked className="mr-2" />
                  QUESTION
                </label>
                <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                  <input type="radio" name="contact-topic" className="mr-2" />
                  WORRY
                </label>
                <label className="mr-[1.375rem] whitespace-nowrap text-sm font-medium">
                  <input type="radio" name="contact-topic" className="mr-2" />
                  ORDER ISSUE
                </label>
                <label className="whitespace-nowrap text-sm font-medium">
                  <input type="radio" name="contact-topic" className="mr-2" />
                  WHOLESALE
                </label>
              </div>
              <label htmlFor="contact-tx" className="mb-1 block text-[0.8125rem] font-medium tracking-[0.16em] uppercase text-[#6b5440]">
                Statement
              </label>
              <textarea
                id="contact-tx"
                rows={5}
                placeholder="[STATE YOUR CASE]"
                data-testid="contact-statement-input"
                className="resize-none border-2 border-zine-ink bg-white/60 px-1.5 py-2 text-base font-medium focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-zine-cobalt"
              />

              <div className="mt-5 flex flex-col gap-x-8 gap-y-4 sm:flex-row sm:items-center sm:justify-between">
                {/* The reply line carries the 16px READING token, not the 13px
                    mono floor: it is a <p>, and the harness reads <p> as
                    reading copy (the sweep caught this at 13px on all three
                    phone widths — ENFORCED route). The zine's verbatim 12px
                    steps to the floor it must actually live at. */}
                <p className="max-w-[21.25rem] text-base leading-[1.7]">
                  All statements are read by a human. We reply to everyone
                  within 48 hours.
                </p>
                {/* FLAG: no zine red token exists (zine group: paper/ink/cobalt/white);
                    the design's stamp red #B5382B is applied as arbitrary classes
                    (MASTERPLAN allows arbitrary values for un-tokened colors). */}
                <button
                  type="button"
                  data-testid="contact-submit-button"
                  className="shrink-0 -rotate-3 border-[0.4375rem] border-double border-[#B5382B] px-7 py-3.5 text-center font-stencil text-[2.75rem] leading-none tracking-[0.04em] text-[#B5382B]/90 hover:bg-[#B5382B]/10 active:scale-[0.97] active:-rotate-6"
                >
                  SUBMIT
                  <br />
                  STATEMENT
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}