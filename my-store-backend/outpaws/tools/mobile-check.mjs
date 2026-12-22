/**
 * P7 verification harness — phone-width screenshots + layout assertions.
 *
 * NOT part of the app: nothing under `src/` imports this, and Playwright is
 * installed OUTSIDE the repo (see the command below) so the storefront's
 * dependency tree and the shipped image stay untouched.
 *
 * Usage (storefront must be running, or point BASE at any deployment):
 *
 *   mkdir -p /tmp/pw && cd /tmp/pw && npm i playwright && npx playwright install chromium
 *   BASE=http://localhost:8000 WIDTHS=320,390,414 \
 *     node /home/oner/Documents/Dev/OutPaws/my-store-backend/outpaws/tools/mobile-check.mjs
 *
 * (Playwright is resolved from that scratch install, not from this repo —
 * `ESM import "playwright"` resolves relative to THIS file, so the fallback
 * below points at the directory instead. Point PLAYWRIGHT_DIR elsewhere if the
 * scratch install lives somewhere else. Never `npm i playwright` inside the
 * repo: it would put Playwright in the storefront's dependency tree and the
 * shipped image.)
 *
 * What it checks on every page:
 *   - horizontal overflow at the given width (the classic mobile failure:
 *     `document.scrollWidth > innerWidth + 1`) — reported with the widest
 *     offending elements so the fix is findable,
 *   - console errors / failed requests,
 *   - that the phone chrome (burger + cart pill) exists below `small:` and the
 *     desktop nav row does NOT, and the inverse at 1440,
 *   - the drawer contract: open → focus moves into the panel, body scroll is
 *     locked, Esc closes it and focus returns to the burger.
 *
 * P7 Step 2 added four more measurements, taken in the browser rather than
 * trusted from comments (the 1440 cqw canvas is exactly the thing that looked
 * fine in code and rendered 4 px body copy on a phone):
 *   - TYPE floor: computed font-size of every visible leaf of text, plus the
 *     H1/H2 sizes (TOKENS.md §4: body >= 16, mono labels >= 13, H1 >= 28,
 *     H2 >= 24 below `sm:`). The 16px floor is for prose (`p`); the 13px
 *     floor is for every leaf, including divs whose only element children are
 *     `<br>` — that is how the PDP's 12px WITNESS/SUBJECT metadata finally got
 *     measured instead of being skipped as a container.
 *   - TAP floor: every visible link/button is a 44px row.
 *   - DUAL-TREE guard: the homepage renders each section twice (phone flow +
 *     cqw canvas); exactly one of the two may be visible, and no headline may
 *     be visible twice.
 *   - TRACK guard: a horizontal swiper must scroll inside itself and never
 *     grow `document.scrollWidth`.
 *
 * P7 Step 3 (the PDP) added:
 *   - the floors and the TRACK guard are enforced on `/us/products/*` too —
 *     `ENFORCED` is the set of routes P7 has actually rebuilt, so an
 *     un-rebuilt page still only reports numbers.
 *   - BAR guard: the phone action bar exists below `small:` and not above it,
 *     it is flush with the bottom edge, the page pads itself to clear it, and
 *     — the one that matters — BOTH add-to-cart keycaps report the SAME label
 *     and the SAME disabled state, because a second CTA that disagrees with
 *     the first is worse than no second CTA. Tapping the bar's keycap must
 *     move both labels and the cart count (state parity, measured through a
 *     real addToCart against the local backend).
 *   - FOLD guard: the phone order the owner signed is NAME → PHOTO → PRICE,
 *     asserted from the rendered geometry rather than from JSX order, since the
 *     photo now comes from inside the buybox.
 *   - PAGE HEIGHT is recorded per route/width: the whole point of Step 3 was
 *     4295px at 390px, and a number in the log is how a future regression on
 *     that gets caught.
 *
 * P7 harness debt, paid (2026-12-19) — three fixes to the AUDIT, not the site,
 * each of them owed by the Step 5 log because the harness itself lost or lied
 * about a number:
 *   - PER-ROUTE PRINTING. The run built one `report` array and printed it once,
 *     at the end. The Step 5 sweep crashed after 15 checks of real measurements
 *     and the crash ate every one of them, so the log records "a crash today
 *     threw away 15 checks of real numbers". Each entry now prints the moment
 *     its route finishes (see `emit`), and the array is still printed at the end,
 *     so anything that parses the tail of the output is unaffected.
 *   - PAGE HEIGHT, actually carried. The header promised it since Step 3 and the
 *     report never had it — likely because the name `PAGE_HEIGHT` in this file
 *     belongs to the VIEWPORT height (the browser window the probe renders in),
 *     so the promise had no free name left. The document height is now
 *     `entry.pageHeight`, read from the DOM: the phone shots are `fullPage` at
 *     `deviceScaleFactor: 2`, so a 3591px page writes a 7182px PNG and a number
 *     taken off the image would be exactly 2x the number the log compares.
 *   - FIRST-PARTY FAILURE FAILS THE ROUTE, BY NAME. A route whose own chunks 400
 *     is not a mobile bug, it is a build/server mismatch — the incident the Step
 *     5 log records is a `next start` on `:8000` serving a `.next` that a later
 *     build had pulled out from under it, and the audit read that broken page's
 *     floors as if the page were healthy. Same-origin failures now land on the
 *     entry as `firstPartyFailures` and fail that route, with a message that
 *     names which of the two causes it is. The one exception is a first-party
 *     request the browser CANCELLED (net::ERR_ABORTED — an idle `?_rsc=` prefetch
 *     the audit navigated away from): it answered nothing, it is the audit's own
 *     footwork, and it is carried on the entry as `abortedFirstParty` and printed
 *     instead of failing the route. Anything that ANSWERED badly still fails.
 *     The Step 5 third-party allowlist is untouched and stays separate: a blocked
 *     `js.stripe.com` is the sandbox this audit runs in, not the storefront.
 *
 * P7 Step 7 — the logged-in account views join the sweep. Four routes
 * (account-overview /us/account, account-orders /us/account/orders,
 * account-addresses /us/account/addresses, account-profile /us/account/profile)
 * are added to ROUTES and to the ENFORCED default, on the same floor set as the
 * other rebuilt routes (16 px reading copy, 28 px H1, 44 px taps, 13 px
 * everything else). The pre-existing unauthenticated `account` row is untouched.
 *
 * These routes need a session, so `establishAuth` runs ONCE per run before the
 * sweep and only when an auth route is in scope: it drives the REAL login form
 * (fill, submit, prove the dashboard rendered — the account nav only exists once
 * a customer is resolved), and if the customer does not exist it creates them
 * through the REAL signup form and logs in again (signup tolerates an existing
 * identity, so it is idempotent). The captured `_medusa_jwt` is injected into
 * each auth route's OWN fresh BrowserContext — "share that context" means share
 * the authenticated SESSION, not one literal context, because one shared context
 * would smear console/request failures across the per-route report this harness
 * exists to keep clean. The desktop rows inject the same cookie once per width.
 *
 * Dev seeding for these views (one completed order + two addresses for
 * review@example.com) is done out-of-band with a deterministic Store API script
 * against the emailpass auth endpoint — never by writing rows into Postgres, and
 * never against production.
 */
import { mkdirSync } from "node:fs"
import { pathToFileURL } from "node:url"
import { join } from "node:path"

// Playwright is NOT a repo dependency (see the header). `import "playwright"`
// resolves relative to this file — inside the repo it would never find the
// scratch install — so try the normal resolution first and fall back to the
// absolute path of the scratch directory.
let chromium
let devices

try {
  ;({ chromium, devices } = await import("playwright"))
} catch {
  const dir = process.env.PLAYWRIGHT_DIR || "/tmp/pw"

  ;({ chromium, devices } = await import(
    pathToFileURL(join(dir, "node_modules/playwright/index.mjs")).href
  ))
}

const BASE = process.env.BASE || "http://localhost:8000"

// P7 harness debt (2026-12-19) — FIRST-PARTY means "same origin as BASE", which
// is how the audit tells a broken storefront from the noise around it: `/_next/`
// chunks and CSS, `/us/...` documents, the favicon and the opengraph image are
// ours, and when any of them 400s the page this run is measuring is not the page
// the build produced. `new URL().origin` is the comparison rather than a string
// prefix, because `http://localhost:8000.us-evil.example` starts with the BASE
// string and is not the same site.
// The third-party allowlist from Step 5 stays where it is (inside the route
// loop, above this check in every handler): Stripe's helper frames cannot load
// in this sandbox and must never be counted here.
const BASE_ORIGIN = new URL(BASE).origin

const isFirstParty = (url = "") => {
  try {
    return new URL(url).origin === BASE_ORIGIN
  } catch {
    // `about:blank`, `data:` and friends have no origin to compare against.
    // Calling them not-first-party cannot hide a stale bundle: a chunk always
    // arrives with a real URL.
    return false
  }
}

// Which first-party failure it was, because the two causes get fixed in
// different places and the whole point of this guard is that the run SAYS which
// one it found instead of reporting a mystery layout number:
//   - `/_next/static/...` (the build's own chunk/stylesheet URLs) is the stale
//     `.next` signature. Recorded verbatim from the Step 5 forensics: the
//     `next start` on `:8000` had been running since 11:51 on a `.next` that a
//     later build had deleted out from under it, and the audit measured that
//     broken page as if it were the current one.
//   - any other first-party URL is markup pointing at something the app does not
//     have — the account footer's `/us/customer-service` dead link was found
//     exactly this way, because Next prefetches a footer link once it is in the
//     viewport, so the 404 shows up without anyone clicking it.
const firstPartyCause = (url = "") => {
  if (/\/_next\/(static|data)\//.test(url)) {
    return (
      "STALE-BUILD SIGNATURE: the document loaded but the build's own chunk or stylesheet did not. " +
      "The server is serving a page whose bundle is gone (a `.next` pulled out from under a running " +
      "`next start`). Delete `.next`, rebuild, restart the server — and do not read ONE number off " +
      "this run until it is green, because a page with no CSS reports a completely different (and " +
      "completely false) set of floors, font sizes and page heights."
    )
  }

  if (/\.(js|mjs|css|woff2?|png|jpe?g|svg|ico|json)(\?|$)/i.test(url)) {
    return (
      "a first-party asset this page asked for and did not get — same stale-build family if it lives " +
      "under the build output; check the server before believing the layout numbers."
    )
  }

  return (
    "a same-origin PAGE that answered 400+: the markup links to a route the app does not have " +
    "(that is how the account footer's `/us/customer-service` got named). Not a stale build — a " +
    "missing page or a dead link, and it still fails this route."
  )
}

// OUT is used literally, so two runs — e.g. the same routes against the
// pre-change build and against the current one, for a pixel diff — would
// overwrite each other's shots. RUN=<name> nests a run in its own folder under
// OUT, which is what the Step 5 regression check uses.
const OUT = process.env.RUN
  ? `${process.env.OUT || "/tmp/p7-shots"}/${process.env.RUN}`
  : process.env.OUT || "/tmp/p7-shots"
const WIDTHS = (process.env.WIDTHS || "320,390,414")
  .split(",")
  .map((w) => parseInt(w, 10))
// VIEWPORT height (the window the probe renders in), NOT the page height — the
// document height is `entry.pageHeight`. The name collision is worth stating:
// this constant is why the header's PAGE HEIGHT promise sat unimplemented for
// two steps.
const PAGE_HEIGHT = Number(process.env.PAGE_HEIGHT || 900)
// ROUTES=home,store narrows the run while iterating on one page.
const ONLY = process.env.ROUTES ? process.env.ROUTES.split(",") : null

// The routes P7 has actually rebuilt — the floors, the track guard and the
// route-specific guards are ENFORCED here and merely REPORTED everywhere else,
// so a page that has not had its phone pass yet still shows its numbers
// without failing the build (TASKLOG keeps the per-step status).
// ENFORCED=home,pdp,cart overrides which routes fail the run on a floor miss,
// so a page can be measured (REPORTED) before its phone pass and enforced after.
const ENFORCED = new Set(
  (process.env.ENFORCED ||
    "home,pdp,store,cart,checkout-address,checkout-delivery,checkout-payment,account,account-overview,account-orders,account-addresses,account-profile,order-details,order-confirmed,privacy-policy,terms-of-use,shipping-policy,contact").split(",").map((s) => s.trim())
// P7 Step 6 adds `account`: the login/register views had their phone pass
// (14 px body token on the 12 px lines, 44 px tap boxes on the two text
// buttons), so the floors bite there now instead of merely reporting.
// P7 Step 7 adds the four logged-in account views (overview / orders /
// addresses / profile) to the same enforced floor set — 16 px reading copy,
// 28 px H1, 44 px taps, 13 px everything else — the set the other rebuilt
// routes already live under. The unauthenticated `account` row is unchanged.
// P7 Step 8 adds the two post-purchase views — order-details (the order detail
// inside the account dashboard) and order-confirmed (the landing a customer
// reaches after checkout) — to the same enforced floor set. Both are walked
// against the seeded order order_01MADWZKVJWJYBZHYNG4WYC7RZ (display #1),
// which is "pending" under pp_system_default — nothing is charged and no
// payment is ever captured, so "pending" is the correct state, not a faked
// completion.
)

// The one width that pays for the live add-to-cart proof (see the PDP guards):
// the widest phone width in the run — the one a real handset reports — so the
// run writes one cart into the dev backend, not one per phone width.
const PARITY_WIDTH = Math.max(0, ...WIDTHS.filter((w) => w < 1024))

// P7 Step 5 — the money path is IN the audit now, and it is driven with real
// state, not a bare URL: `walk` says how far up the funnel the cart has to be
// pushed before the route is measured (cart -> address -> delivery -> payment),
// because `/us/checkout` with no cart just redirects to /cart and an empty cart
// measures the empty state, not the page. That is exactly how checkout stayed
// broken for this long: it was not in the route list, so nothing saw it.
// `chrome: false` means the route has no site header (the checkout tree has its
// own bar), so the burger/drawer contract does not apply to it.
const ROUTES = [
  { path: "/us", name: "home" },
  { path: "/us/store", name: "store" },
  { path: "/us/products/chill-pill", name: "pdp" },
  { path: "/us/cart", name: "cart", walk: "cart" },
  { path: "/us/checkout?step=address", name: "checkout-address", walk: "address", chrome: false },
  { path: "/us/checkout?step=delivery", name: "checkout-delivery", walk: "delivery", chrome: false },
  { path: "/us/checkout?step=payment", name: "checkout-payment", walk: "payment", chrome: false },
  { path: "/us/zine", name: "zine" },
  { path: "/us/account", name: "account" },
  // P7 Step 7 — the logged-in account views, walked in the ONE authenticated
  // context this run establishes (see `establishAuth` before the sweep). The
  // existing `account` row above is the UNAUTHENTICATED login view and is left
  // exactly as it was; these four share the path family but carry `auth: true`
  // so the route loop injects the `_medusa_jwt` cookie captured by the single
  // login. Same floor set as the other rebuilt routes (ENFORCED below).
  { path: "/us/account", name: "account-overview", auth: true },
  { path: "/us/account/orders", name: "account-orders", auth: true },
  { path: "/us/account/addresses", name: "account-addresses", auth: true },
  { path: "/us/account/profile", name: "account-profile", auth: true },
  // P7 Step 8 — the post-purchase pass. order-details lives inside the account
  // dashboard, so it rides the ONE authenticated session (`auth: true`, the
  // same `_medusa_jwt` injection the four account views above use; without a
  // customer the account layout renders the login view, not the dashboard).
  // It is walked against the seeded order, which is "pending" under
  // pp_system_default — that is the correct state, not a faked completion.
  { path: "/us/account/orders/details/order_01MADWZKVJWJYBZHYNG4WYC7RZ", name: "order-details", auth: true },
  // order-confirmed is the landing a customer reaches after checkout. It is a
  // PUBLIC route, not behind the account dashboard, and the dev backend's order
  // retrieval answers WITHOUT a customer token (verified: the page renders the
  // same OrderCompletedTemplate for a guest and for the owner — HTTP 200, no
  // redirect, for the "pending" seeded order), so it is walked unauthenticated:
  // what a guest checkout actually hits. The template renders regardless of
  // Medusa status, so this is the real landing case, not a faked completion.
  { path: "/us/order/order_01MADWZKVJWJYBZHYNG4WYC7RZ/confirmed", name: "order-confirmed" },
  // Legal-pages commission (2026-12-22) — the three new /content/* pages join
  // the sweep as PUBLIC routes built to the floors from the start (stencil H1
  // 32px, body 16px, 13px mono labels, 44px contact taps), so they are
  // ENFORCED like the rebuilt routes. The first-party guard also makes these
  // rows the proof the wiring resolves: a footer/register/PDP link pointing
  // at a missing page 400s as first-party on the route that carries it.
  { path: "/us/content/privacy-policy", name: "privacy-policy" },
  { path: "/us/content/terms-of-use", name: "terms-of-use" },
  { path: "/us/content/shipping-policy", name: "shipping-policy" },
  // Contact-us commission (2026-12-22) — the /contact page (Intel Hub channel
  // cards + FORM OP-9, extracted from the zine) joins the sweep as a PUBLIC
  // route built to the floors from the start (13px labels/captions, 16px body,
  // stencil H1 32px, 44px taps), so it is ENFORCED like the rebuilt routes.
  { path: "/us/contact", name: "contact" },
]

// How far each route's cart has to be pushed, in funnel order.
const WALK_STEPS = ["cart", "address", "delivery", "payment"]

mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const report = []

/**
 * P7 harness debt (2026-12-19) — print the entry when its ROUTE finishes.
 *
 * WHY: the sweep used to print one `console.log(JSON.stringify(report))` at the
 * very end, and the Step 5 run proved what that costs — it crashed mid-sweep with
 * 15 routes already measured, and the crash took every one of those real numbers
 * with it (the log: "a crash today threw away 15 checks of real numbers"). A tool
 * whose verdict depends on the whole run surviving to the end is not an audit.
 *
 * The output shape is deliberate, so both readers work without a parser change:
 *   - the human line starts with `[` and carries the numbers the TASKLOG quotes
 *     (page height, document width, min font, tap targets, spill);
 *   - the entry itself follows as ONE JSON object on ONE line, so
 *     `grep '^{' | jq -s .` rebuilds the whole report from a partial run — which
 *     is the entire point, since a partial run is now worth something;
 *   - the full array is still printed at the end (see FULL REPORT below), so
 *     `raw_decode` over the tail of stdout keeps working.
 */
const emit = (entry) => {
  report.push(entry)

  const problems = entry.problems || []
  const failed =
    !!entry.error ||
    entry.status >= 400 ||
    !!entry.overflow ||
    !!entry.firstPartyFailures?.length ||
    problems.length > 0
  const at = (v) => (v === undefined || v === null ? "n/a" : v)
  const desktopHeights = entry.pageHeights
    ? Object.entries(entry.pageHeights)
        .map(([r, h]) => `${r}=${h}`)
        .join(" ")
    : null

  const bits = [
    entry.pageHeights
      ? `PAGE HEIGHTS ${desktopHeights}`
      : `PAGE HEIGHT ${at(entry.pageHeight)}px`,
    `doc ${at(entry.innerWidth)}/${at(entry.scrollWidth)}`,
    `min font ${at(entry.minFontSize)}px`,
  ]

  if (entry.tapTargets) {
    bits.push(
      `taps ${entry.tapTargets.count} (${entry.tapTargets.short.length} short)`
    )
  }

  if (entry.spill) {
    bits.push(`spill ${entry.spill.count}`)
  }

  if (entry.firstPartyFailures) {
    bits.push(`first-party failures ${entry.firstPartyFailures.length}`)
  }

  // Reported, never fatal: a cancelled App Router prefetch answered nothing.
  if (entry.abortedFirstParty) {
    bits.push(`cancelled prefetches ${entry.abortedFirstParty.length}`)
  }

  bits.push(`${problems.length} problems`)

  console.log(
    `\n[${entry.width}px ${entry.route}] ${failed ? "FAIL" : "PASS"} — ${bits.join(" | ")}`
  )

  if (entry.error) {
    console.log(`  error: ${entry.error}`)
  }

  for (const p of problems.slice(0, 10)) {
    console.log(`  problem: ${p}`)
  }

  if (problems.length > 10) {
    console.log(`  problem: … ${problems.length - 10} more, all in the JSON`)
  }

  console.log(JSON.stringify(entry))
}

// THE VIEWPORT BUG THIS GUARD HAD, found while measuring the money path
// (2026-12-19): it compared `document.scrollWidth` against `window.innerWidth`,
// but under Chromium mobile emulation `innerWidth` GROWS to the width of the
// overflowing content, so a 390px page that is really 409px wide reported
// `scrollWidth == innerWidth` and read as clean. That is how the checkout
// overflow survived every earlier sweep even though the route was measured.
// The layout viewport is `documentElement.clientWidth`, which does NOT grow —
// verified at 320 and 390 against the visual viewport (clientWidth 320/390,
// innerWidth 409, visualViewport 320/390) — so that is the denominator, and the
// two other widths are recorded so the next reader sees all three numbers.
const overflowInfo = async (page) => {
  return page.evaluate(() => {
    const doc = document.documentElement
    let offenders = []
    let widestRight = null
    const scrollWidth = Math.max(doc.scrollWidth, document.body.scrollWidth)
    const layoutWidth = doc.clientWidth || window.innerWidth

    // This walk now runs at EVERY width, not only when the document scrolls,
    // because it also produces the two numbers that tell an overhang from a real
    // overflow. The Step 3 forensics: at 390 the tilted PDP threat box paints
    // ~5px past its column (bbox 27->363 in a 32.5->357.5 column) while
    // `scrollWidth === clientWidth` — `scrollWidth` alone says "clean", the
    // widest painted right edge says "there is a box over there", and only the
    // first one is a failure. Culprits are still ONLY hunted when the document
    // actually scrolls: decorated elements past the viewport inside an
    // overflow-x-clip container (the tilted zine masthead, the stage
    // compositions) are the design, and listing them as offenders is how the old
    // report generated noise.
    // Coordinates are document-space (`+ window.scrollX`) so the number survives
    // a probe that runs after something scrolled sideways; every current caller
    // measures at scroll 0, where it is the same number.
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect()

      if (r.width < 1 || r.height < 1) {
        continue
      }

      const right = r.right + window.scrollX

      widestRight = widestRight === null ? right : Math.max(widestRight, right)

      if (
        scrollWidth > layoutWidth + 1 &&
        (r.right > layoutWidth + 1 || r.left < -1)
      ) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || "").toString().slice(0, 90),
          left: Math.round(r.left),
          right: Math.round(r.right),
        })
      }
    }

    return {
      scrollWidth,
      innerWidth: layoutWidth,
      inflatedInnerWidth: window.innerWidth,
      visualWidth: window.visualViewport ? window.visualViewport.width : null,
      // PAGE HEIGHT — the header promise, kept. From the DOM, never from the
      // PNG: the phone shots are `fullPage` at `deviceScaleFactor: 2`, so store
      // at 390 writes a 7182px-tall image for a 3591px page, and the log's
      // regression numbers (PDP 5622 -> 4299 at 390) are CSS pixels. The `max`
      // over html/body is deliberate: a body with a bottom margin can out-report
      // the html box, and a page that under-fills the viewport reports the
      // viewport back, so the larger of the two is the document.
      pageHeight: Math.max(doc.scrollHeight, document.body.scrollHeight),
      widestRight: widestRight === null ? null : Math.round(widestRight),
      offenders: offenders.slice(0, 6),
    }
  })
}

const floorsInfo = async (page) => {
  return page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect()

      if (r.width < 1 || r.height < 1) {
        return false
      }

      const s = getComputedStyle(el)

      return s.visibility !== "hidden" && s.display !== "none"
    }
    const px = (el) => parseFloat(getComputedStyle(el).fontSize)

    const small = []
    const body = []
    const headings = []
    let min = Infinity

    // Leaves only: a container reports its own inherited size, which would
    // hide the small text inside it. A <br> does not make an element a
    // container — "WITNESS: x<br>SUBJECT: y" is two lines of real copy in one
    // div, and the PDP pass is exactly where that showed up: 12px metadata the
    // old leaf test walked straight past.
    for (const el of document.querySelectorAll(
      "main p, main span, main a, main button, main li, main div, main label, main h1, main h2, main h3"
    )) {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim()
      const kids = Array.from(el.children).filter((c) => c.tagName !== "BR")

      if (!text || !visible(el) || kids.length) {
        continue
      }

      // aria-hidden decoration is not copy: the dashed NEW/DROP/VOL.01 stamp
      // is 11px on purpose (it is a graphic, and it is 11/92 of its circle
      // exactly as on the canvas).
      if (el.closest("[aria-hidden='true']")) {
        continue
      }

      const fs = px(el)

      min = Math.min(min, fs)

      if (fs < 13) {
        small.push({
          px: +fs.toFixed(2),
          tag: el.tagName.toLowerCase(),
          text: text.slice(0, 36),
        })
      }

      // Reading copy has its own floor (16px), so the failure says which of
      // the two floors was missed instead of lumping them together. It applies
      // to `p`: in this design the 16px floor is for prose, while 13px mono
      // values inside bordered cards ("RECOMMENDED FOR: will be carried
      // everywhere...") are data at the label floor, exactly as on the canvas.
      // Length alone cannot tell the two apart, so the element can.
      if (el.tagName === "P" && text.length > 40 && fs < 16) {
        body.push({
          px: +fs.toFixed(2),
          tag: el.tagName.toLowerCase(),
          text: text.slice(0, 36),
        })
      }
    }

    for (const el of document.querySelectorAll("main h1, main h2")) {
      if (!visible(el)) {
        continue
      }

      // P7 Step 5 — the dossier card heading is a LABEL, not a display heading.
      // `Cart.dc.html` and `Checkout.dc.html` both draw their section heads as
      // `.h`: 13px IBM Plex Mono, 700, 0.2em tracking, an ink rule running out
      // of the right side. The app ports that unit as `.ds-head` (globals.css).
      // The 24px H2 floor below exists so the starter's grey headings cannot
      // pass as real ones; a page carrying the design's own stencil title
      // ("YOUR BAG", "CUSTODY TRANSFER" — still floored at 28px as an H1) has no
      // display H2 to measure, and a 13px mono label must not read as a failure.
      // This is NOT a blanket exemption: `.ds-head` stays inside the leaf walk
      // above, so a section head under the 13px label floor still fails the run,
      // and `labelOnly` is recorded in the report so the number stays visible.
      // P7 Step 4 — the Archive card name is the design's `.nm` catalogue label
      // (Plex Mono 700: 17px on desktop, 19px on the phone grid). It is an <h2>
      // inside a bordered folder card, not a display heading, so the markup says
      // so with `data-label` and the 24px display floor steps aside for it,
      // exactly as `.ds-head` does. Not an exemption from the label floor: the
      // walk above still fails that text under 13px, and the store guard below
      // re-checks this one by name (>= 17px), so the number cannot drift.
      const labelOnly =
        el.classList.contains("ds-head") || el.dataset.label !== undefined

      headings.push({
        tag: el.tagName.toLowerCase(),
        px: +px(el).toFixed(2),
        labelOnly,
        text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30),
      })
    }

    return {
      min: min === Infinity ? null : +min.toFixed(2),
      small,
      body,
      headings,
      h1Min: Math.min(...headings.filter((x) => x.tag === "h1").map((x) => x.px)),
      // null = the page has no display H2 (only dossier label heads). The
      // enforcement below skips null; the label floor above does not.
      h2Min: (() => {
        const display = headings.filter((x) => x.tag === "h2" && !x.labelOnly)

        return display.length ? Math.min(...display.map((x) => x.px)) : null
      })(),
    }
  })
}

    // P7 Step 5 — element-level spill, REPORTED and not yet enforced.
// The document-level guard (`scrollWidth === clientWidth`) only sees a page that
// scrolls sideways. It stayed silent while a checkout record row spilled its
// value text out of the row's own box and painted across the EDIT button beside
// it: the row is narrower than the text wants, the text does not fit, flex
// refuses to shrink an item under its min-content width, and nothing about the
// DOCUMENT changes. So each element is asked whether its own content is wider
// than its own box. Elements that scroll or clip on purpose (`overflow-x:
// auto/hidden/scroll`, the two swipe tracks) are skipped, because for those the
// spill is the design. Enforcing this needs a pass over the pages that were
// already signed off (the tilted PDP boxes and the tape deliberately overhang),
// so for now the numbers are recorded per route and the run does not fail on
// them — that is the same measured-first rule the floors use.
const elementOverflow = async (page) => {
  return page.evaluate(() => {
    const out = []
    let count = 0

    for (const el of document.querySelectorAll("main *")) {
      const cs = getComputedStyle(el)

      if (cs.overflowX !== "visible" || cs.display === "none") {
        continue
      }

      const over = el.scrollWidth - el.clientWidth

      if (over <= 1) {
        continue
      }

      count += 1
      out.push({
        over,
        tag: el.tagName.toLowerCase(),
        cls: (el.className?.toString?.() || "").slice(0, 44),
        text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30),
      })
    }

    return { count, examples: out.slice(0, 6) }
  })
}

const treeInfo = async (page) => {
  return page.evaluate(() => {
    const count = (sel) =>
      Array.from(document.querySelectorAll(sel)).filter((el) => {
        const r = el.getBoundingClientRect()

        return r.width > 1 && r.height > 1
      }).length
    const seen = {}

    for (const el of document.querySelectorAll("main h1, main h2")) {
      const r = el.getBoundingClientRect()

      if (r.width < 1 || r.height < 1) {
        continue
      }

      const key = (el.textContent || "").replace(/\s+/g, " ").trim()

      seen[key] = (seen[key] || 0) + 1
    }

    return {
      phoneShells: count("main .stage-flow, main .stage-bleed"),
      canvases: count("main .stage"),
      h1: count("main h1"),
      h2: count("main h2"),
      duplicates: Object.entries(seen)
        .filter(([, n]) => n > 1)
        .map(([text]) => text),
    }
  })
}

/**
 * P7 Step 4 — the Archive (/us/store) phone contract, in one pass. Every number
 * it asserts defends a measurement taken off production before this step: chips
 * 118x38 / 71x38 / 136x38, the SORT control a 251x16 button of 12px text, the
 * CONFISCATED stamp spilling 6x10px out of its photo box, the section kicker and
 * the card footer both at 11px, and a page 3,591px tall at 390px.
 */
const storeState = async (page) => {
  return page.evaluate(() => {
    const rect = (el) => {
      const r = el.getBoundingClientRect()

      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    }
    const q = (sel) => document.querySelector(sel)

    const bar = q("[data-testid=archive-bar]")
    const rail = q("[data-testid=archive-filters]")
    const selectEl = q("[data-testid=archive-sort-select]")
    const menu = q("[data-testid=archive-sort]")
    // P7 Step 10 — the pagination control. Measured like the rest: effective
    // visibility is the rect (the Step 9 lesson), and the row's count check
    // reads this to know whether the grid is a slice of the filtered total.
    const pullMore = q("[data-testid=archive-pull-more]")
    const count = q("[data-testid=archive-count]")
    const cardName = q("main h2[data-label=archive-card-name]")

    return {
      bar: bar
        ? { ...rect(bar), pos: getComputedStyle(bar).position, cssTop: getComputedStyle(bar).top }
        : null,
      header: (() => {
        const h = q("[data-testid=site-header]")

        return h ? rect(h) : null
      })(),
      rail: rail
        ? {
            ...rect(rail),
            overflowX: getComputedStyle(rail).overflowX,
            chips: [...rail.querySelectorAll("button")].map((b) => ({
              ...rect(b),
              fs: +parseFloat(getComputedStyle(b).fontSize).toFixed(2),
              text: (b.textContent || "").trim().slice(0, 16),
            })),
          }
        : null,
      select: selectEl
        ? {
            ...rect(selectEl),
            fs: +parseFloat(getComputedStyle(selectEl).fontSize).toFixed(2),
            display: getComputedStyle(selectEl).display,
            options: selectEl.options.length,
            // the order the select actually holds — the deep-link and tap
            // proofs compare against this, not against what was clicked
            value: selectEl.value,
          }
        : null,
      menu: menu ? { ...rect(menu), display: getComputedStyle(menu).display } : null,
      pagination: pullMore
        ? { ...rect(pullMore), fs: +parseFloat(getComputedStyle(pullMore).fontSize).toFixed(2) }
        : null,
      count: count ? (count.textContent || "").trim() : null,
      cardName: cardName ? { fs: +parseFloat(getComputedStyle(cardName).fontSize).toFixed(2) } : null,

      // P7 Step 4 — the three independent readings a filter tap has to agree
      // with: what the address bar says, what the "N FILES" counter says, and
      // what is actually standing in the grid. A highlighted chip proves nothing
      // on its own — that is the check this step was missing.
      url: (() => {
        const u = new URL(window.location.href)
        const params = {}

        for (const [key, value] of u.searchParams.entries()) {
          params[key] = value
        }

        return { path: u.pathname, search: u.search, params }
      })(),
      cards: [...document.querySelectorAll("[data-testid=archive-card]")].map((el) => ({
        name: (el.querySelector("h2[data-label=archive-card-name]")?.textContent || "").trim(),
        price: (el.querySelector("[data-testid=archive-price]")?.textContent || "").trim(),
        stamp: (el.querySelector("[data-testid^=archive-stamp]")?.textContent || "").trim(),
        // P7 Step 4 — the case number is copy this audit had never read, and it
        // is the one that broke quietly once: production printed "CASE NO. BIG"
        // for Big Smoke when the SKU splitter ate the last word of a hyphenated
        // handle. The tab and the footer are separate nodes, so both are read
        // off the card's own rendered text.
        text: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120),
      })),
      pressed: Object.fromEntries(
        [...document.querySelectorAll("[data-testid=archive-chip-all], [data-testid=archive-chip-confiscated]")].map(
          (el) => [
            el.getAttribute("data-testid"),
            el.getAttribute("aria-pressed") === "true",
          ]
        )
      ),
      clear: !!q("[data-testid=archive-clear]"),

      stamps: [...document.querySelectorAll("[data-testid^=archive-stamp]")].map((el) => {
        const pr = rect(el.parentElement)
        const sr = rect(el)

        return {
          text: (el.textContent || "").trim().slice(0, 12),
          // how far the stamp's box pokes out of the photo box, in px (0 = inside)
          over: Math.max(
            Math.round(pr.x - sr.x),
            Math.round(sr.x + sr.w - (pr.x + pr.w)),
            Math.round(pr.y - sr.y),
            Math.round(sr.y + sr.h - (pr.y + pr.h)),
            0
          ),
        }
      }),
    }
  })
}

/**
 * P7 Step 4 — the Archive's FILTER itself, driven with a real tap, plus the two
 * deep-link checks. This exists because the static store checks above only ever
 * LOOKED at the page: they proved the chips are 44px tall and that a file
 * counter exists, and never once that tapping a chip does anything — which is
 * exactly the class of bug a mobile pass creates when it rebuilds the row the
 * filter lives in.
 *
 * A tap has to agree across three readings that cannot conspire with each other:
 * the address bar, the "N FILES" counter, and the cards actually standing in the
 * grid. The highlighted chip is deliberately not trusted with anything.
 *
 * Nothing here writes to the backend: no cart, no order, no keycap. It is safe
 * to run against production, which is where these numbers matter.
 */
const storeFilterProof = async (page, base) => {
  const problems = []
  const steps = {}

  const priceOf = (text) => {
    const m = /\$\s*([\d,]+(?:\.\d+)?)/.exec(text || "")

    return m ? parseFloat(m[1].replace(/,/g, "")) : null
  }

  // A missing control is a RESULT, not a crash. Without this wrapper a chip
  // without its testid throws Playwright's 30s TimeoutError, the route records
  // `error:` instead of a named problem, and every check after it is silently
  // skipped — the same weakness the Step 5 crash taught about the report. Short
  // timeouts here also keep a dead control from eating half a minute per step.
  const step = async (label, fn) => {
    try {
      await fn()

      return true
    } catch (e) {
      problems.push(`${label}: ${String(e.message).split("\n")[0]}`)

      return false
    }
  }

  const TAP_TIMEOUT = 4000
  const confiscatedInBase = base.cards.filter((c) => c.stamp === "CONFISCATED").length
  // P7 Step 10 — when the base grid is a slice (catalogue past one page), the
  // stamps standing in it cannot bound the folder: confiscated files beyond
  // the first page are not counted there. The counter read after the tap
  // carries the truth in that case; this bound is only valid when the grid
  // holds the whole set.
  const baseSliced = !!base.pagination && base.pagination.w > 0 && base.pagination.h > 0
  let filteredOk = false

  // 1. TAP CONFISCATED (the out-of-stock folder).
  filteredOk = await step("tapping CONFISCATED", async () => {
    await page.getByTestId("archive-chip-confiscated").click({ timeout: TAP_TIMEOUT })
    await page.waitForTimeout(350)

    const s = await storeState(page)

    steps.tapConfiscated = {
      url: s.url.search || "(none)",
      count: s.count,
      cards: s.cards.map((c) => `${c.name}/${c.stamp}`),
      pressed: s.pressed,
    }

    if (s.url.params.folder !== "confiscated") {
      problems.push(
        `a CONFISCATED tap left the address bar at "${s.url.search}" (want folder=confiscated)`
      )
    }

    if (s.pressed["archive-chip-confiscated"] !== true) {
      problems.push("after a CONFISCATED tap the chip does not report itself pressed")
    }

    if (s.pressed["archive-chip-all"] === true) {
      problems.push("after a CONFISCATED tap ALL FILES still reports itself pressed")
    }

    if (!baseSliced && s.cards.length !== confiscatedInBase) {
      // (Step 10 note above — when the base grid is a slice this bound says
      // nothing; the counter and the all-CONFISCATED checks below carry it.)
      problems.push(
        `the CONFISCATED folder shows ${s.cards.length} card(s); the unfiltered grid held ${confiscatedInBase} CONFISCATED stamp(s)`
      )
    }

    if (s.cards.some((c) => c.stamp !== "CONFISCATED")) {
      problems.push("the CONFISCATED folder is showing a card stamped AT LARGE")
    }

    const counted = parseInt(s.count ?? "", 10)

    if (Number.isNaN(counted) || counted !== s.cards.length) {
      problems.push(
        `the filter row says "${s.count}" while ${s.cards.length} card(s) stand in the grid`
      )
    }

    if (!s.clear) {
      problems.push("filtered to a folder but no CLEAR control appeared on the phone")
    }
  })

  // 2. TAP CLEAR (needs the state step 1 created).
  if (filteredOk) {
    await step("tapping CLEAR", async () => {
      await page.getByTestId("archive-clear").click({ timeout: TAP_TIMEOUT })
      await page.waitForTimeout(350)

      const s = await storeState(page)

      steps.tapClear = { url: s.url.search || "(none)", count: s.count, cards: s.cards.length }

      if (s.url.params.folder !== undefined) {
        problems.push(`CLEAR left folder=${s.url.params.folder} in the address bar`)
      }

      if (s.cards.length !== base.cards.length) {
        problems.push(
          `CLEAR returned ${s.cards.length} card(s), want the full ${base.cards.length}`
        )
      }

      if (s.clear) {
        problems.push("CLEAR is still offered while the archive is already on ALL FILES")
      }
    })
  }

  // 3. SORT, through the native <select> a thumb actually uses.
  const sortedOk = await step("using the sort select", async () => {
    const select = page.getByTestId("archive-sort-select")

    await select.selectOption("price_asc", { timeout: TAP_TIMEOUT })
    await page.waitForTimeout(350)

    let s = await storeState(page)
    const prices = s.cards.map((c) => priceOf(c.price)).filter((v) => v !== null)

    steps.selectSort = {
      url: s.url.search || "(none)",
      value: s.select?.value ?? null,
      prices: s.cards.map((c) => `${c.name}:${c.price}`),
    }

    if (s.url.params.sort !== "price_asc") {
      problems.push(`sorting low to high left the address bar at "${s.url.search}"`)
    }

    if (s.select?.value !== "price_asc") {
      problems.push(`the native sort select reads "${s.select?.value}", want price_asc`)
    }

    for (let i = 1; i < prices.length; i++) {
      if (prices[i] < prices[i - 1]) {
        problems.push(
          `PRICE: LOW → HIGH is not ascending on the phone (card ${i} is $${prices[i]} after $${prices[i - 1]})`
        )
        break
      }
    }

    // Back to the default order, which must take its param OFF the URL: the
    // canonical archive link is `/us/store` with nothing on the end.
    await select.selectOption("case_no", { timeout: TAP_TIMEOUT })
    await page.waitForTimeout(350)

    s = await storeState(page)

    steps.resetSort = { url: s.url.search || "(none)" }

    if (s.url.search !== "") {
      problems.push(
        `the default folder + order still carries a query string: "${s.url.search}"`
      )
    }
  })

  // 3b. PULL MORE FILES — pagination, proven with a real tap (P7 Step 10).
  // The catalogue is 6 products against a page size of 12 today, so on a
  // 6-product run this step records itself skipped and fails nothing; on a
  // catalogue past 12 the button renders and the tap has to do the thing the
  // spec sheet says it does: add one page of cards and stand down when the
  // last page lands. The page size is restated here on purpose — a pagination
  // proof that guesses the page size proves nothing.
  await step("pulling more files", async () => {
    const s0 = await storeState(page)

    if (!s0.pagination || s0.pagination.w === 0 || s0.pagination.h === 0) {
      steps.pullMore = { skipped: "no page pending — catalogue is within one page" }
      return
    }

    const before = s0.cards.length
    const pullBtn = page.getByTestId("archive-pull-more")
    await pullBtn.click({ timeout: TAP_TIMEOUT })
    await page.waitForTimeout(350)

    const s1 = await storeState(page)
    const gone = (await pullBtn.count()) === 0 || !s1.pagination || s1.pagination.w === 0

    steps.pullMore = {
      before,
      after: s1.cards.length,
      count: s1.count,
      buttonGone: gone,
    }

    const countedTotal = parseInt(s0.count ?? "", 10)
    // P7 Step 10 — the LAST page is partial: a 13-file catalogue adds 1, not
    // 12, on its second page, and that is the correct behaviour. A proof that
    // demands a full page at the tail proves the wrong thing; the page size
    // caps the addition, the filtered total caps what is left.
    if (
      !Number.isNaN(countedTotal) &&
      s1.cards.length !== Math.min(countedTotal, before + 12)
    ) {
      problems.push(
        `PULL MORE FILES added ${s1.cards.length - before} card(s); a page adds at most 12, and the folder holds ${s1.count}`
      )
    }

    if (!gone) {
      problems.push("the PULL MORE FILES button is still offered after the last page")
    }

    if (s1.count !== s0.count) {
      problems.push(
        `the filter row moved during pagination: "${s0.count}" -> "${s1.count}" (the counter is the filtered total, not a page counter)`
      )
    }
  })

  // 4. DEEP LINK, read out of the SERVER markup before hydration. This is the
  // check that decides whether a sent link is worth sending: if the archive
  // applied its own query string in an effect instead of in the server render,
  // the HTML below still holds all six files and this fails HERE rather than
  // flashing on somebody's phone. Independent of the taps above, so it runs even
  // when a control is missing.
  await step("the folder deep link", async () => {
    const deep = await page.goto(`${BASE}/us/store?folder=confiscated&sort=price_asc`, {
      waitUntil: "load",
      timeout: 45000,
    })

    const html = deep ? await deep.text() : ""

    const serverCards = (html.match(/data-testid="archive-card"/g) || []).length
    const serverConfiscated = (html.match(/archive-stamp-confiscated/g) || []).length
    const serverAtLarge = (html.match(/archive-stamp-at-large/g) || []).length

    steps.deepLink = {
      status: deep ? deep.status() : 0,
      serverCards,
      serverConfiscated,
      serverAtLarge,
    }

    if (!deep || deep.status() >= 400) {
      problems.push(`/us/store?folder=confiscated answered http ${deep ? deep.status() : 0}`)
    }

    // P7 Step 10 — same slice lesson as the tap above: when the base grid is
    // a slice, confiscatedInBase undercounts the folder (confiscated files
    // past the first page are not standing in it). The served page carries
    // its own counter; the served cards must match what that counter says the
    // folder holds, capped at one page. The AT LARGE check below still decides
    // whether the counter is for the folder or for the whole grid. The comment
    // strip is not cosmetic, and not a space-replace either: React serves the
    // counter as `8<!-- --> FILE<!-- -->S` — the comments split the NUMBER and
    // the WORD, so they are removed outright (`8 FILES` results).
    const htmlForCounts = html.replace(/<!--[^>]*-->/g, "")
    const serverCountMatch = /(\d+)\s+FILES/i.exec(htmlForCounts)
    const serverCount = serverCountMatch ? parseInt(serverCountMatch[1], 10) : null
    const expectedServerCards =
      baseSliced && serverCount !== null
        ? Math.min(serverCount, 12)
        : confiscatedInBase

    if (serverCards !== expectedServerCards) {
      problems.push(
        `the SERVER put ${serverCards} card(s) in the page for folder=confiscated, want ${expectedServerCards} (the filter is applied after hydration, so a sent link repaints)`
      )
    }

    if (serverAtLarge > 0) {
      problems.push(
        `the server page for folder=confiscated still contains ${serverAtLarge} AT LARGE stamp(s) — it painted the unfiltered grid`
      )
    }

    const s = await storeState(page)

    steps.deepLinkHydrated = {
      count: s.count,
      cards: s.cards.map((c) => c.name),
      select: s.select?.value ?? null,
      pressed: s.pressed,
    }

    if (s.select?.value !== "price_asc") {
      problems.push(`the deep link's sort never reached the phone select (reads "${s.select?.value}")`)
    }

    if (s.pressed["archive-chip-confiscated"] !== true) {
      problems.push("the deep link's folder is not the folder the chips report as open")
    }
  })

  // 5. A PARAM THAT IS NOT A FOLDER. The address bar is a place people type, so
  // a typo gets ALL FILES — never an empty grid, never a 404 — and the lie is
  // then cleaned off the URL.
  await step("unknown folder / sort params", async () => {
    const bogus = await page.goto(`${BASE}/us/store?folder=not-a-folder&sort=sideways`, {
      waitUntil: "load",
      timeout: 45000,
    })

    const bogusHtml = bogus ? await bogus.text() : ""

    steps.bogusParams = {
      status: bogus ? bogus.status() : 0,
      serverCards: (bogusHtml.match(/data-testid="archive-card"/g) || []).length,
      emptyState: /No files in this folder/.test(bogusHtml),
    }

    if (!bogus || bogus.status() >= 400) {
      problems.push(
        `an unknown folder param answered http ${bogus ? bogus.status() : 0}; it must fall back to ALL FILES`
      )
    }

    if (steps.bogusParams.serverCards !== base.cards.length) {
      problems.push(
        `?folder=not-a-folder served ${steps.bogusParams.serverCards} card(s) from the server, want the full ${base.cards.length}`
      )
    }

    if (steps.bogusParams.emptyState) {
      problems.push("?folder=not-a-folder painted the empty state instead of ALL FILES")
    }

    const s = await storeState(page)

    steps.bogusParams.urlAfterHydration = s.url.search || "(none)"
    steps.bogusParams.cardsAfterHydration = s.cards.length

    if (s.url.search !== "") {
      problems.push(
        `the ignored params were left in the address bar ("${s.url.search}") while the page shows ALL FILES`
      )
    }

    if (s.cards.length !== base.cards.length) {
      problems.push(
        `after hydration an unknown folder shows ${s.cards.length} card(s), want ${base.cards.length}`
      )
    }
  })

  // Back to the plain archive, so the chrome contract and the drawer screenshot
  // that follow are taken on the default page, not on a filtered one.
  // Settling matters: this proof navigates four times, and an App Router idle
  // PREFETCH still in flight when the next step clicks gets counted as a
  // first-party `requestfailed`. That is the audit firing on its own footwork —
  // a red route you learn to ignore is worse than no guard — so the page is
  // quieted before control is handed back.
  await step("returning to /us/store", async () => {
    await page.goto(`${BASE}/us/store`, { waitUntil: "load", timeout: 45000 })
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {})
    await page.waitForTimeout(400)
  })

  return { problems, steps, filteredOk, sortedOk }
}

const tapInfo = async (page) => {
  return page.evaluate(() => {
    const short = []
    let count = 0

    for (const el of document.querySelectorAll("body a, body button")) {
      const r = el.getBoundingClientRect()

      if (r.width < 1 || r.height < 1) {
        continue
      }

      count += 1

      // Height is the floor that matters for text links (a link inside a
      // sentence is narrow by nature); width only catches degenerate taps.
      if (r.height < 43 || r.width < 24) {
        short.push({
          text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 36),
          w: Math.round(r.width),
          h: Math.round(r.height),
        })
      }
    }

    return { count, short }
  })
}

const trackInfo = async (page) => {
  return page.evaluate(() => {
    const out = []

    const trackKind = (el) =>
      el.classList.contains("store-chips")
        ? "chips"
        : el.classList.contains("pdp-tape")
          ? "tape"
          : "cards"

    // Every track on the site shares the P7 scrolling contract, so one
    // selector covers them all (`.pdp-tape` = the PDP OFFICIAL RECORD strip,
    // `#pdp-exhibits-track` not needed — it carries .hp-track).
    // P7 Step 4 — `.store-chips` is the Archive filter-chip row: below 640 it is
    // a swipe rail on this same contract, and from 640 up globals.css puts
    // `overflow-x: visible` and wrapping back on the very same element (that
    // reset is what keeps the desktop renders byte-identical). So the rail is
    // measured where it is a rail and reported as absent where it is a row —
    // otherwise the 1280/1440 rows would fail it on "nothing to swipe".
    for (const track of document.querySelectorAll(".hp-track, .pdp-tape, .store-chips")) {
      const phoneOnlyRail =
        // 1024px is this repo's `small:` handoff (tailwind.config.js screens
        // map: sm 640 / md 900 / small 1024), which is where the archive markup
        // stops being phone markup.
        track.classList.contains("store-chips") && window.innerWidth >= 1024

      // At `small:` and up the phone tree is display:none, so its tracks are
      // zero-sized: measure nothing, and say so rather than failing the run.
      if (phoneOnlyRail || track.clientWidth < 2) {
        out.push({
          id: track.getAttribute("data-testid") || "(untitled track)",
          kind: trackKind(track),
          visible: false,
          canScroll: false,
          scrolledPx: 0,
          grewDocument: false,
        })

        continue
      }

      const before = document.documentElement.scrollWidth
      const canScroll = track.scrollWidth > track.clientWidth + 1

      track.scrollLeft = track.scrollWidth

      out.push({
        id: track.getAttribute("data-testid") || "(untitled track)",
        kind: trackKind(track),
        visible: true,
        canScroll,
        scrolledPx: Math.round(track.scrollLeft),
        grewDocument: document.documentElement.scrollWidth > before,
      })
      track.scrollLeft = 0
    }

    return out
  })
}

/**
 * P7 Step 3 — the PDP's phone contract, measured not assumed.
 *
 * `pdpState` reads the two keycaps' accessible text + disabled flags, the bar
 * geometry, the fold order and the page height. `clickBar` then drives a real
 * add-to-cart through the bar and re-reads both keycaps and the cart pill, so
 * "one state, two buttons" is something the harness proves rather than a
 * comment that says it.
 */
const pdpState = async (page) => {
  return page.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel)
      if (!el) return null
      const r = el.getBoundingClientRect()

      return {
        top: Math.round(r.top + window.scrollY),
        h: Math.round(r.height),
        w: Math.round(r.width),
        bottomViewport: Math.round(r.bottom),
        visible: r.width > 1 && r.height > 1,
      }
    }
    // The state line (`.kt`) is what has to match. The small print under it
    // is deliberately NOT the same in both places — the bar has 320px of
    // width to work with, so it says "ADD · $14.99" where the in-flow keycap
    // can afford "ADD TO CART · $14.99". A bar that said "IN CUSTODY" while
    // the keycap said "EXECUTE" is the bug this guards.
    const label = (sel) => {
      const el = document.querySelector(sel)
      const state = el?.querySelector(".kc .kt") || el

      return el
        ? {
            text: (state.textContent || "").replace(/\s+/g, " ").trim(),
            disabled: !!el.disabled,
          }
        : null
    }
    const cap = (sel) => {
      const el = document.querySelector(sel)?.querySelector(".kc")
      if (!el) return null

      return {
        h: Math.round(el.getBoundingClientRect().height),
        labelPx: Math.round(
          parseFloat(
            getComputedStyle(el.querySelector(".kt")).fontSize
          )
        ),
      }
    }
    const band = document.querySelector("[data-testid='pdp-info-band-phone']")

    return {
      bar: rect("[data-testid='pdp-action-bar']"),
      barKeycapLabel: label("[data-testid='pdp-add-to-cart-bar']"),
      keycap: label("[data-testid='pdp-add-to-cart']"),
      keycapCap: cap("[data-testid='pdp-add-to-cart']"),
      barCap: cap("[data-testid='pdp-add-to-cart-bar']"),
      title: rect("[data-testid='pdp-title']"),
      price: rect("[data-testid='pdp-price']"),
      photo: rect("[data-testid='pdp-exhibit-phone']"),
      desktopPhoto: rect("[data-testid='pdp-exhibit']"),
      bandPhoneH: band ? Math.round(band.getBoundingClientRect().height) : null,
      pageH: Math.round(document.documentElement.scrollHeight),
      containerPadBottom: (() => {
        const el = document.querySelector("[data-testid='product-container']")

        return el
          ? Math.round(parseFloat(getComputedStyle(el).paddingBottom))
          : null
      })(),
      cartCount: (
        document
          .querySelector("[data-testid='mobile-cart-link']")
          ?.textContent ?? ""
      ).replace(/\s+/g, " ").trim(),
    }
  })
}

/**
 * P7 Step 5 — drive the funnel for real.
 *
 * `walkCheckout(page, step)` puts a product in the cart through the same
 * controls a shopper uses (the phone action bar when there is one, the in-flow
 * keycap otherwise) and then walks the checkout server actions as far as
 * `step`. Everything is done through the UI on purpose: a store-API cart built
 * by hand would skip the very forms this audit exists to measure (the address
 * form is where the 11 controls and the sideways scroll live).
 */
const addToCartForAudit = async (page) => {
  await page.goto(`${BASE}/us/products/chill-pill`, {
    waitUntil: "load",
    timeout: 45000,
  })
  await page.waitForTimeout(700)

  const bar = page.getByTestId("pdp-add-to-cart-bar")
  const inFlow = page.getByTestId("pdp-add-to-cart")
  const button = (await bar.isVisible().catch(() => false)) ? bar : inFlow

  await button.click()
  // The keycap's 2s custody window plus the Server Action round trip.
  await page.waitForTimeout(2600)
}

const fillAddressForm = async (page) => {
  await page.goto(`${BASE}/us/checkout?step=address`, {
    waitUntil: "load",
    timeout: 45000,
  })
  await page.waitForTimeout(600)

  const fill = async (testid, value) => {
    const input = page.getByTestId(testid)

    if (await input.isVisible().catch(() => false)) {
      await input.fill(value)
    }
  }

  await fill("shipping-first-name-input", "Audit")
  await fill("shipping-last-name-input", "Human")
  await fill("shipping-address-input", "100 Biscayne Blvd")
  await fill("shipping-postal-code-input", "33132")
  await fill("shipping-city-input", "Miami")
  await fill("shipping-email-input", "audit@example.com")
  await fill("shipping-phone-input", "3055550100")

  const country = page.getByTestId("shipping-country-select")

  if (await country.isVisible().catch(() => false)) {
    await country.selectOption({ index: 1 }).catch(() => {})
  }

  // The state field must submit a CODE (oh, not Ohio) or Medusa matches no
  // shipping zone and the delivery step comes back empty — TASKLOG Phase H.
  const province = page.getByTestId("shipping-province-select")

  if (await province.isVisible().catch(() => false)) {
    await province.selectOption({ index: 1 }).catch(() => {})
  }

  await page.getByTestId("submit-address-button").click()
  await page.waitForTimeout(2000)
}

const chooseDeliveryForAudit = async (page) => {
  await page.goto(`${BASE}/us/checkout?step=delivery`, {
    waitUntil: "load",
    timeout: 45000,
  })
  await page.waitForTimeout(700)

  const radio = page.getByTestId("delivery-option-radio").first()

  if (await radio.isVisible().catch(() => false)) {
    await radio.check().catch(() => {})
    await page.getByTestId("submit-delivery-option-button").click()
    await page.waitForTimeout(2000)
  }
}

const walkCheckout = async (page, step) => {
  const target = WALK_STEPS.indexOf(step)

  await addToCartForAudit(page)

  if (target >= 1) {
    await fillAddressForm(page)
  }

  if (target >= 2) {
    await chooseDeliveryForAudit(page)
  }

  if (target >= 3) {
    await page.goto(`${BASE}/us/checkout?step=payment`, {
      waitUntil: "load",
      timeout: 45000,
    })
    await page.waitForTimeout(700)
  }
}

/**
 * P7 Step 7 — the ONE authenticated session this run shares.
 *
 * The logged-in account views (overview / orders / addresses / profile) all
 * render from the `_medusa_jwt` cookie the storefront sets on a successful
 * login (src/lib/data/cookies.ts). This establishes that session ONCE per run
 * through the REAL login form — fill the fields, submit, and prove the
 * dashboard rendered, not the login view: the account nav (`account-nav` on
 * desktop, `mobile-account-nav` on the phone) only exists once the layout
 * resolved a customer, and one of the two is in the DOM at every width, so
 * that marker says logged-in without guessing.
 *
 * Idempotent by design: if the customer does not exist, the login lands on an
 * error and the REAL signup form (`/us/account` -> the "Join us" register view)
 * creates them, then we log in again. The signup action itself tolerates an
 * existing identity ("Identity with email already exists" is caught and
 * treated as OK in src/lib/data/customer.ts), so re-running never duplicates.
 *
 * "Share that context" is honoured as share the authenticated SESSION: the
 * captured cookie is injected into each authenticated route's OWN fresh
 * BrowserContext in the sweep below. One literal context shared across routes
 * would smear console/request failures across the per-route report, which is
 * exactly the isolation this harness is built to keep.
 */
const AUTH_EMAIL = process.env.AUTH_EMAIL || "review@example.com"
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || "Outpaws1!"

const isDashboard = () =>
  !!document.querySelector("[data-testid='account-nav'], [data-testid='mobile-account-nav']")

const establishAuth = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  const notes = []

  // Attempt 1 — the real login form.
  await page.goto(`${BASE}/us/account`, { waitUntil: "load", timeout: 45000 })
  await page.waitForTimeout(400)
  await page.fill("[data-testid='email-input']", AUTH_EMAIL)
  await page.fill("[data-testid='password-input']", AUTH_PASSWORD)
  await page.click("[data-testid='sign-in-button']")
  await page.waitForTimeout(3000)
  await page.goto(`${BASE}/us/account`, { waitUntil: "load", timeout: 45000 })
  await page.waitForTimeout(600)
  let up = await page.evaluate(isDashboard)

  // Attempt 2 (idempotent) — the customer does not exist: create them through
  // the real signup form, then log in. On the login view `register-button` is
  // the "Join us" toggle; once the register view is up the SAME testid is the
  // "Join" submit (the two views are exclusive), so the selector drives both in
  // sequence. Signup's completeLogin creates the customer record and re-logs in
  // to obtain a customer-bound token, so the cookie that follows is valid.
  if (!up) {
    notes.push("login did not reach the dashboard; attempting the real signup form")
    await page.goto(`${BASE}/us/account`, { waitUntil: "load", timeout: 45000 })
    await page.waitForTimeout(400)
    await page.click("[data-testid='register-button']")
    await page.waitForSelector("[data-testid='first-name-input']", { timeout: 10000 })
    await page.fill("[data-testid='first-name-input']", "Review")
    await page.fill("[data-testid='last-name-input']", "Owner")
    await page.fill("[data-testid='email-input']", AUTH_EMAIL)
    await page.fill("[data-testid='phone-input']", "3055550100")
    await page.fill("[data-testid='password-input']", AUTH_PASSWORD)
    await page.click("[data-testid='register-button']")
    await page.waitForTimeout(3500)
    await page.goto(`${BASE}/us/account`, { waitUntil: "load", timeout: 45000 })
    await page.waitForTimeout(600)
    up = await page.evaluate(isDashboard)
    if (!up) notes.push("signup + login still did not reach the dashboard")
  }

  const jwt = (await ctx.cookies()).find((c) => c.name === "_medusa_jwt")
  await ctx.close()

  return { token: jwt?.value ?? null, dashboard: up, notes }
}

const ROUTES_CHECKED = ONLY ? ROUTES.filter((r) => ONLY.includes(r.name)) : ROUTES

// P7 Step 7 — establish the ONE authenticated session before the sweep, and
// only when the run actually walks an authenticated route. The captured
// `_medusa_jwt` is injected into each auth route's fresh context (and into the
// desktop context), so this is one login for the whole run, not one per route.
const NEEDS_AUTH = ROUTES_CHECKED.some((r) => r.auth)
let authToken = null
let authNotes = []

if (NEEDS_AUTH) {
  const auth = await establishAuth()

  authToken = auth.token
  authNotes = auth.notes

  console.log(
    `\n[auth] ${authToken ? "AUTHENTICATED" : "NOT authenticated"} as ${AUTH_EMAIL} — dashboard=${auth.dashboard}${authNotes.length ? ` (${authNotes.join("; ")})` : ""}`
  )

  if (!authToken) {
    console.log(
      "[auth] no _medusa_jwt captured — the authenticated routes will report this instead of measuring a dashboard"
    )
  }
}

for (const width of WIDTHS) {
  for (const route of ROUTES_CHECKED) {
    const context = await browser.newContext({
      viewport: { width, height: PAGE_HEIGHT },
      deviceScaleFactor: 2,
      isMobile: width < 500,
      hasTouch: width < 500,
      ...(/mobile/i.test(process.env.DEVICE || "") ? devices["iPhone 13"] : {}),
    })
    // P7 Step 7 — the authenticated routes share the ONE session logged in with
    // above: inject the captured `_medusa_jwt` so the route renders the
    // dashboard, not the login view. Every route still gets its own fresh
    // context, so the per-route problem isolation is untouched.
    if (route.auth && authToken) {
      await context.addCookies([
        {
          name: "_medusa_jwt",
          value: authToken,
          domain: new URL(BASE).hostname,
          path: "/",
          httpOnly: true,
          sameSite: "Lax",
        },
      ])
    }
    const problems = []

    if (route.auth && !authToken) {
      problems.push(
        "authenticated route walked with no established session — login and the signup fallback both failed to reach the dashboard"
      )
    }

    context.on("console", (msg) => {
      if (msg.type() === "error") {
        problems.push(`console: ${msg.text().slice(0, 160)}`)
      }
    })
    // P7 Step 5 — third-party noise is allowlisted by origin, deliberately and
    // in one place. Stripe's own helper frames (js.stripe.com, m.stripe.com,
    // m.stripe.network) cannot load from this machine: the network sandbox in
    // which the audit runs blocks them, on every checkout step, whether or not
    // the checkout is healthy. They are not our pages and not our bug. A
    // first-party failure — a missing chunk, a dead route, a 404 on a link —
    // still fails the run, and this list is the only thing that will not.
    const THIRD_PARTY_NOISE = [
      "https://js.stripe.com/",
      "https://m.stripe.com/",
      "https://m.stripe.network/",
    ]
    const isNoise = (url = "") =>
      THIRD_PARTY_NOISE.some((origin) => url.startsWith(origin))

    // P7 harness debt (2026-12-19) — FIRST-PARTY failures are collected on the
    // entry, not just pushed into prose, because the reader has to see WHICH url
    // died and the run has to say what that means before the floors are believed.
    // This is the stale-`.next` signature the Step 5 log owes: that run measured a
    // `next start` on `:8000` whose build directory had been deleted under it, and
    // nothing in the report said so — the page's numbers just looked bad.
    // Two rules keep this honest:
    //   - third-party stays OUT. `isNoise` above is checked first in every
    //     handler, and a non-allowlisted third-party 4xx still reports exactly as
    //     it always did, in `problems`, never here.
    //   - the old `favicon` exemption is gone, and that is a measured decision,
    //     not a tidy-up: `GET /favicon.ico`, `/opengraph-image.jpg` and
    //     `/apple-touch-icon.png` are 200 on production AND on the local build
    //     (curl, 2026-12-19), so a 404 on one of them means the bundle being
    //     served is genuinely wrong — the thing this guard exists to catch.
    // The array is per route, and it also catches a failure during that route's
    // funnel walk, which is the right attribution: the walk is part of measuring
    // this route, in this context.
    const firstPartyFailures = []
    // P7 Step 4 (2026-12-19) — a first-party request that was CANCELLED is
    // reported but does not fail the route, and the distinction is measured, not
    // assumed. What the rule was built to catch is an origin that ANSWERED badly
    // (a 400 chunk, a dead link), and those arrive on the `response` listener
    // below with a status — they still fail, unchanged. A `requestfailed` with
    // net::ERR_ABORTED answers nothing: the browser threw away a speculative
    // App Router `?_rsc=` prefetch, usually because the audit itself navigated or
    // opened the drawer. Measured on this very step: at 414 the archive filter
    // proof navigates four times, and `/us/cart?_rsc=…` aborted in 2/2 runs with
    // the proof and 0/2 with the proof disabled in an otherwise identical run;
    // adding a settle before close made it 2 aborts, which is why the fix is the
    // classification and not the waiting. Keeping these on the entry as
    // `abortedFirstParty` means the number is still visible instead of hidden —
    // a red route you have learned to ignore is worse than no guard at all.
    const abortedFirstParty = []

    context.on("requestfailed", (req) => {
      const url = req.url()

      if (isNoise(url)) {
        return
      }

      const errorText = req.failure()?.errorText || "unknown"

      if (isFirstParty(url)) {
        if (errorText === "net::ERR_ABORTED") {
          abortedFirstParty.push(url.slice(0, 130))

          return
        }

        firstPartyFailures.push({ url: url.slice(0, 130), status: `failed: ${errorText}` })
        problems.push(
          `first-party requestfailed: ${url.slice(0, 130)} — ${firstPartyCause(url)}`
        )

        return
      }

      problems.push(`requestfailed: ${url.slice(0, 120)}`)
    })
    // A 404 shows up in the console as a bare "Failed to load resource", so capture
    // the URL here — that is how the /customer-service dead link got identified.
    context.on("response", (res) => {
      const status = res.status()
      const url = res.url()

      if (status < 400 || isNoise(url)) {
        return
      }

      if (isFirstParty(url)) {
        firstPartyFailures.push({ url: url.slice(0, 130), status })
        problems.push(`first-party http ${status}: ${url.slice(0, 130)} — ${firstPartyCause(url)}`)

        return
      }

      problems.push(`http ${status}: ${url.slice(0, 130)}`)
    })

    const page = await context.newPage()
    const entry = { width, route: route.name, path: route.path }

    try {
      // P7 Step 5 — push the cart up the funnel first, then take the measured
      // route. Every route runs in a fresh context (that is what keeps the
      // numbers independent), so the walk is per route, not per run.
      if (route.walk) {
        await walkCheckout(page, route.walk)
      }

      const res = await page.goto(BASE + route.path, {
        waitUntil: "load",
        timeout: 45000,
      })

      entry.status = res ? res.status() : 0
      await page.waitForTimeout(600)

      const shot = `${OUT}/${width}-${route.name}.png`

      await page.screenshot({ path: shot, fullPage: true })
      entry.shot = shot

      const o = await overflowInfo(page)

      entry.scrollWidth = o.scrollWidth
      entry.innerWidth = o.innerWidth
      entry.overflow = o.scrollWidth > o.innerWidth + 1
      entry.inflatedInnerWidth =
        o.inflatedInnerWidth !== o.innerWidth ? o.inflatedInnerWidth : undefined
      entry.visualWidth = o.visualWidth
      entry.offenders = o.offenders
      // PAGE HEIGHT per route/width, the number the header has promised since
      // Step 3 and the report never carried. Reported at every width and every
      // route, enforced nowhere: the point is that a phone pass makes this
      // smaller and a regression makes it bigger, and that claim needs a number
      // in the log to be checkable (Step 3 shipped 5622 -> 4299 at 390 for the
      // PDP on nothing but this kind of measurement).
      entry.pageHeight = o.pageHeight
      entry.widestRight = o.widestRight

      const f = await floorsInfo(page)
      const spill = await elementOverflow(page)
      const trees = await treeInfo(page)
      const taps = await tapInfo(page)
      const tracks = await trackInfo(page)
      const isHome = route.name === "home"
      const isPdp = route.name === "pdp"
      const isStore = route.name === "store"
      const enforced = ENFORCED.has(route.name)

      entry.minFontSize = f.min
      entry.spill = spill
      entry.smallText = f.small.slice(0, 6)
      entry.bodyText = f.body.slice(0, 6)
      entry.headings = f.headings
      entry.trees = trees
      entry.tapTargets = { count: taps.count, short: taps.short.slice(0, 6) }
      entry.tracks = tracks

      if (isHome) {
        if (width < 1024) {
          if (trees.phoneShells === 0) {
            problems.push("no phone flow shell (.stage-flow) visible at phone width")
          }
          if (trees.canvases > 0) {
            problems.push("a 1440 cqw canvas (.stage) is visible at phone width")
          }
        } else {
          if (trees.canvases === 0) {
            problems.push("no cqw canvas visible at desktop width")
          }
          if (trees.phoneShells > 0) {
            problems.push("a phone flow shell is visible at desktop width")
          }
        }

        if (trees.duplicates.length) {
          problems.push(
            `headline visible more than once: ${trees.duplicates.join(" | ")}`
          )
        }
      }

      if (enforced) {
        for (const t of tracks) {
          if (!t.visible) {
            continue
          }

          if (t.grewDocument) {
            problems.push(`track ${t.id} grew the document when it scrolled`)
          }
          // P7 Step 4 — a card track with nothing to swipe IS a defect (a one-card
          // carousel, or a track that stopped overflowing, is what this guard was
          // written for). The chip rail is not a carousel: it is a rail so chips stay
          // on one line, and when the catalogue has few enough folders for them to fit
          // — production measured 345 px of chip in a 345 px rail at 414, three chips —
          // fitting is the correct outcome. The rail is still measured for the thing
          // that would actually hurt (a scroll that grows the document), and the store
          // branch separately checks every chip's height and label size.
          if (!t.canScroll && t.kind !== "chips") {
            problems.push(`track ${t.id} has nothing to swipe`)
          }
        }
      }

      // Floors are enforced only where P7 has actually rebuilt the page;
      // elsewhere the numbers are recorded, not failed on.
      if (enforced && width < 1024) {
        if (f.small.length) {
          problems.push(
            `type floor: ${f.small.length} label(s) under 13px, e.g. ${JSON.stringify(
              f.small[0]
            )}`
          )
        }
        if (f.body.length) {
          problems.push(
            `type floor: ${f.body.length} reading node(s) under 16px, e.g. ${JSON.stringify(
              f.body[0]
            )}`
          )
        }
        if (f.h1Min < 27.5) {
          problems.push(`type floor: H1 renders at ${f.h1Min}px (want >= 28)`)
        }
        if (f.h2Min !== null && f.h2Min < 23.5) {
          problems.push(`type floor: H2 renders at ${f.h2Min}px (want >= 24)`)
        }
        if (taps.short.length) {
          problems.push(
            `tap floor: ${taps.short.length} target(s) under 44px, e.g. ${JSON.stringify(
              taps.short[0]
            )}`
          )
        }
      }

      if (isStore) {
        const s = await storeState(page)

        // P7 Step 4 — the case number has to be a case number, on every card,
        // at every width: `CASE NO. OP-00X` on the tab and `CASE 00X /
        // <collection>` (or UNFILED) in the footer. Both are asserted from the
        // served text rather than from the SKU, because the bug class is in the
        // display rule. Three or four digits: the dev seed carries OP-001-style
        // numbers and the seed scripts elsewhere have used four, so the pattern
        // is deliberately as wide as the data and no wider.
        for (const c of s.cards) {
          if (!/CASE NO\. OP-\d{3,4}/.test(c.text)) {
            problems.push(
              `store: the card "${c.name}" has no "CASE NO. OP-nnn" tab — reads "${c.text.slice(0, 70)}"`
            )
          }

          if (!/CASE \d{3,4} \/ [A-Za-z-]+|UNFILED/.test(c.text)) {
            problems.push(
              `store: the card "${c.name}" footer is not a case line — reads "${c.text.slice(-60)}"`
            )
          }
        }

        entry.store = s

        // 1024px, not 640: every `small:` restoration in the archive markup
        // (sticky bar off, custom sort menu back, 44px chip minimum off, phone
        // select hidden) fires at `small:`, which means 1024 in this repo. The
        // phone contract runs 320..1023, the same line the floors above use.
        if (width < 1024) {
          // The bar must exist and be pinned where the header stops. Measured:
          // the header holds 0..57px at 320/390/414 (z-index 50), so the bar
          // parks at 57px — higher and it hides under an opaque header, and if
          // it is not sticky at all the folders walk off screen with the first
          // screenful of cards.
          if (!s.bar) {
            problems.push("store: no filter bar on the archive")
          } else if (s.bar.pos !== "sticky") {
            problems.push(`store: filter bar position is ${s.bar.pos}, not sticky`)
          } else if (s.header && Math.round(parseFloat(s.bar.cssTop)) !== s.header.h) {
            // `top: 57px` is only right for as long as the header is 57px tall
            // (measured at 320/390/414). Comparing the bar's own `top` against
            // the header's measured height is the check that survives a header
            // redesign; a hardcoded 57 in the guard would keep passing while the
            // real page hid a few pixels of the row under the header.
            problems.push(
              `store: filter bar sticks at ${s.bar.cssTop} but the header is ${s.header.h}px tall`
            )
          }

          // Chips: 44px tall, 13px label, inside a rail that actually scrolls.
          // Production measured 118x38 / 71x38 / 136x38 in a wrapping row.
          if (!s.rail) {
            problems.push("store: no chip rail on the archive")
          } else if (s.rail.overflowX !== "auto") {
            problems.push(`store: chip rail overflow-x is ${s.rail.overflowX}, not a swipe rail`)
          }

          for (const chip of s.rail?.chips ?? []) {
            if (chip.h < 43) {
              problems.push(`store: chip "${chip.text}" is ${chip.h}px tall (want >= 44)`)
            }

            if (chip.fs < 12.5) {
              problems.push(`store: chip "${chip.text}" label is ${chip.fs}px (want >= 13)`)
            }
          }

          // Native <select> on the phone, custom menu off it. Before the step
          // SORT was a 251x16 button of 12px text whose menu items were 15px
          // tall: no thumb could be trusted to hit them, and the OS picker can.
          //
          // Step 9 — both these checks read EFFECTIVE VISIBILITY (the rect),
          // not the element's own computed display. The phone select row is
          // hidden on desktop by its PARENT's `small:hidden`, and
          // getComputedStyle(select).display never reads "none" for such an
          // element — it stays "inline-block" with a 0x0 rect, so the
          // display-based reading failed the desktop rows against a page that
          // was correct. The guard was the bug, same family as the Step 4
          // chip-rail and first-party-failure fixes.
          if (!s.select || s.select.w === 0 || s.select.h === 0) {
            problems.push("store: no native sort select visible on the phone archive")
          } else {
            if (s.select.h < 43) {
              problems.push(`store: sort select is ${s.select.h}px tall (want >= 44)`)
            }

            if (s.select.fs < 12.5) {
              problems.push(`store: sort select text is ${s.select.fs}px (want >= 13)`)
            }

            if (s.select.options < 5) {
              problems.push(`store: the sort select offers ${s.select.options} of 5 orders`)
            }
          }

          if (s.menu && (s.menu.w > 0 || s.menu.h > 0)) {
            problems.push("store: the desktop sort menu is showing on a phone")
          }

          // A sticky row earns its pixels by saying what it filtered.
          if (!s.count) {
            problems.push("store: no match count in the filter row")
          } else {
            // A sticky filter row earns its pixels by saying what it filtered —
            // and what it says has to be true. Counting the cards in the grid is
            // the only way to know the counter is not just a decoration that
            // repeats the total every time. P7 Step 10 — with a catalogue past
            // one page the grid is a SLICE: the counter reads the filtered total
            // and the grid holds the first page while the PULL MORE control
            // stands by, so the equality only holds when no page is pending.
            // The proof step below taps the button and re-counts.
            const counted = parseInt(s.count, 10)
            const pending = s.pagination && s.pagination.w > 0 && s.pagination.h > 0
            if (pending) {
              if (counted <= s.cards.length) {
                problems.push(
                  `store: the filter row says "${s.count}" with a pending page but only ${s.cards.length} card(s) stand in the grid`
                )
              }
            } else if (counted !== s.cards.length) {
              problems.push(
                `store: the filter row says "${s.count}" while ${s.cards.length} card(s) stand in the grid`
              )
            }
          }

          if (!s.cardName || s.cardName.fs < 16.5) {
            problems.push(
              `store: archive card name renders at ${s.cardName?.fs ?? "nothing"}px (want >= 17)`
            )
          }

          // The stamp used to measure 6x10px outside the photo box. The design
          // keeps it hanging off the corner on desktop, so this is a phone rule.
          for (const stamp of s.stamps) {
            if (stamp.over > 0) {
              problems.push(
                `store: the "${stamp.text}" stamp spills ${stamp.over}px out of its photo box`
              )
            }
          }

          // Sticky only counts if it survives scrolling: park mid-page, and the
          // bar is still on screen, under (not inside) the header.
          if (s.bar && s.header) {
            await page.evaluate(() => window.scrollTo(0, 1800))

            const moved = await page.evaluate(() => {
              const b = document.querySelector("[data-testid=archive-bar]")?.getBoundingClientRect()
              const h = document.querySelector("[data-testid=site-header]")?.getBoundingClientRect()

              return {
                y: b ? Math.round(b.y) : -1,
                scroll: Math.round(window.scrollY),
                gap: b && h ? Math.round(b.y - (h.y + h.height)) : -999,
              }
            })

            entry.storeScrolled = moved

            if (moved.scroll < 1200) {
              problems.push(`store: the page only scrolled to ${moved.scroll}px`)
            }

            if (moved.y < 0 || moved.y > 140) {
              problems.push(`store: the filter bar left the screen when scrolling (y=${moved.y})`)
            }

            if (moved.gap < -1) {
              problems.push(`store: the filter bar overlaps the header by ${-moved.gap}px`)
            }

            // Stuck, the bar's top edge IS the header's bottom edge (measured:
            // 57px for both at every phone width). Anything else is either a
            // paper gap that cards flash through, or an overlap.
            if (s.header && Math.abs(moved.y - s.header.h) > 2) {
              problems.push(
                `store: while stuck the bar sits at y=${moved.y}, want ${s.header.h}px`
              )
            }

            await page.evaluate(() => window.scrollTo(0, 0))
          }

          // The filter itself, with real taps: one width only, the same rule the
          // PDP uses for its add-to-cart proof (this is the width a real handset
          // reports, and the checks navigate, so paying for them three times
          // would buy nothing). It also writes nothing to the backend — no cart,
          // no order — so it is safe against production.
          if (width === PARITY_WIDTH && s.cards.length > 0) {
            const proof = await storeFilterProof(page, s)

            entry.storeFilter = proof.steps

            for (const p of proof.problems) {
              problems.push(p)
            }
          }
        } else {
          // `small:` and up: the desktop row must be exactly what it was — custom
          // menu visible, phone select absent. This is the byte-identity promise
          // written as a check, so a future phone-first class cannot leak.
          // Rect-based effective visibility for both (the Step 9 note above):
          // the select's own display never reads "none" even when hidden.
          if (s.menu && (s.menu.w === 0 || s.menu.h === 0)) {
            problems.push(`store: the desktop sort menu is missing at ${width}px`)
          }

          if (s.select && (s.select.w > 0 || s.select.h > 0)) {
            problems.push(`store: the phone sort select is showing at ${width}px`)
          }
        }
      }

      if (isPdp) {
        const p = await pdpState(page)
        const vp = page.viewportSize()

        entry.pdp = p

        if (width < 1024) {
          // The bar: exists, pinned to the bottom edge, and the page clears it.
          if (!p.bar || !p.bar.visible) {
            problems.push("phone action bar is not visible at phone width")
          } else {
            if (p.bar.bottomViewport > vp.height + 1) {
              problems.push(
                `action bar hangs below the viewport (${p.bar.bottomViewport} > ${vp.height})`
              )
            }
            if (p.containerPadBottom < p.bar.h) {
              problems.push(
                `page padding-bottom ${p.containerPadBottom} does not clear the ${p.bar.h}px bar`
              )
            }
          }

          // The two keycaps must never disagree — same label, same disabled
          // flag — and the in-flow one is never removed.
          if (!p.keycap) {
            problems.push(
              "the in-flow keycap disappeared (the bar is an extra, not a replacement)"
            )
          } else if (
            p.barKeycapLabel &&
            p.keycap.text !== p.barKeycapLabel.text
          ) {
            problems.push(
              `keycap labels differ: in-flow "${p.keycap.text}" vs bar "${p.barKeycapLabel.text}"`
            )
          } else if (
            p.barKeycapLabel &&
            p.keycap.disabled !== p.barKeycapLabel.disabled
          ) {
            problems.push("the two keycaps have different disabled states")
          }

          // The phone order the owner signed: NAME, PHOTO, PRICE.
          const order = [
            ["title", p.title?.top],
            ["photo", p.photo?.top],
            ["price", p.price?.top],
          ]

          if (order.some(([, y]) => y == null)) {
            problems.push("name / photo / price are not all rendered on the phone")
          } else if (!(order[0][1] < order[1][1] && order[1][1] < order[2][1])) {
            problems.push(
              `phone fold order is not NAME -> PHOTO -> PRICE (title ${order[0][1]}, photo ${order[1][1]}, price ${order[2][1]})`
            )
          }

          if (p.bandPhoneH && p.bandPhoneH > 110) {
            problems.push(
              `OFFICIAL RECORD strip is ${p.bandPhoneH}px tall (a stacked band crept back)`
            )
          }

          // State parity + a real add-to-cart, driven through the BAR, on one
          // width only (it writes a cart into the local backend; every width
          // would write three). The widest phone width is the one a real
          // handset reports, so that is the one that pays for the proof.
          if (width === PARITY_WIDTH) {
            const barBtn = page.getByTestId("pdp-add-to-cart-bar")

            await barBtn.click()
            await page.waitForTimeout(250)

            const mid = await pdpState(page)

            entry.barClick = { mid }

            if (mid.barKeycapLabel?.text !== mid.keycap?.text) {
              problems.push(
                `a bar tap desynchronised the keycaps: "${mid.keycap?.text}" vs "${mid.barKeycapLabel?.text}"`
              )
            }

            if (!/EXECUTING|IN CUSTODY/.test(mid.barKeycapLabel?.text ?? "")) {
              problems.push(
                `the bar did not show its working state after a tap (saw "${mid.barKeycapLabel?.text}")`
              )
            }

            // Let the 2s custody window expire, then prove the click actually
            // reached the cart — a cart page in the SAME context (the cart is
            // cookie-scoped, so this is the same cart the bar wrote to).
            await page.waitForTimeout(2800)
            await page.goto(`${BASE}/us/cart`, {
              waitUntil: "load",
              timeout: 45000,
            })
            await page.waitForTimeout(500)

            entry.barClick.cartRows = await page
              .locator('[data-testid="product-row"]')
              .count()
            entry.barClick.emptyCart = await page
              .getByTestId("empty-cart-message")
              .isVisible()
              .catch(() => false)

            if (entry.barClick.cartRows === 0) {
              problems.push("the action bar's keycap did not put anything in the cart")
            }

            const back = await page.goto(`${BASE}${route.path}`, {
              waitUntil: "load",
              timeout: 45000,
            })

            await page.waitForTimeout(500)
            const settled = await pdpState(page)

            entry.barClick.settledKeycap = settled.keycap
            entry.barClick.settledBar = settled.barKeycapLabel
            entry.barClick.cartPill = settled.cartCount

            if (back && back.status() >= 400) {
              problems.push(`the PDP did not reload after the bar tap (http ${back.status()})`)
            }
            if (
              settled.keycap?.text !== settled.barKeycapLabel?.text ||
              settled.keycap?.disabled !== settled.barKeycapLabel?.disabled
            ) {
              problems.push(
                "back on the PDP the two keycaps disagree (the custody window left one stuck)"
              )
            }
          }
        } else if (p.bar && p.bar.visible) {
          problems.push("the phone action bar is visible at desktop width")
        } else if (!p.keycap) {
          problems.push("the desktop keycap lost its testid")
        }
      }

      // The burger / cart-pill / drawer contract belongs to the site header. The
      // checkout tree renders its own bar (`chrome: false` in ROUTES), so these
      // checks would report a missing burger that is not a defect.
      // Put the page back at the top before the chrome contract runs: the
      // probes above scroll, and the phone chrome is positioned from the
      // measured header band, so a click taken mid-reposition is the one race
      // this step hit intermittently.
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(250)

      if (route.chrome !== false) {
        const burger = page.getByTestId("nav-mobile-trigger")
        const mobileCart = page.getByTestId("mobile-cart-link")
        const desktopNav = page.locator('nav[aria-label="Main"]')

        entry.burgerVisible = await burger.isVisible().catch(() => false)
        entry.mobileCartVisible = await mobileCart.isVisible().catch(() => false)
        entry.desktopNavVisible = await desktopNav.isVisible().catch(() => false)

        if (width < 1024) {
          if (!entry.burgerVisible) {
            problems.push("burger not visible at phone width")
          }
          if (entry.desktopNavVisible) {
            problems.push("desktop nav row is visible at phone width")
          }

          if (entry.burgerVisible) {
            await burger.click()

            const panel = page.getByTestId("mobile-nav-panel")

            entry.drawerVisible = await panel.isVisible().catch(() => false)
            entry.focusInsideDrawer = await page.evaluate(() => {
              const panel = document.querySelector(
                "[data-testid='mobile-nav-panel']"
              )

              return !!panel && panel.contains(document.activeElement)
            })
            entry.scrollLocked = await page.evaluate(
              () => document.body.style.overflow === "hidden"
            )
            await page.screenshot({
              path: `${OUT}/${width}-${route.name}-drawer.png`,
            })
            await page.keyboard.press("Escape")
            await page.waitForTimeout(350)
            entry.closedOnEsc = await panel
              .isVisible()
              .then((v) => !v)
              .catch(() => true)
            entry.focusRestored = await page.evaluate(
              () =>
                !!document.querySelector(
                  "[data-testid='nav-mobile-trigger']"
                ) === document.activeElement ||
                document.activeElement?.getAttribute("data-testid") ===
                  "nav-mobile-trigger"
            )
          }
        } else if (entry.burgerVisible) {
          problems.push("burger visible at desktop width")
        }
      }

      entry.problems = problems
    } catch (err) {
      entry.error = String(err).slice(0, 1500)
      entry.problems = problems
    }

    // P7 Step 4 — the first-party DETAIL was being collected and then thrown
    // away: the listeners above build this array and push a problem for each
    // entry, but nothing attached it to the route, so the report could say a
    // route failed on something same-origin without ever naming the URL or the
    // status — the one number that turns a red route into a fixable bug (it is
    // how `/us/customer-service` got named).
    if (firstPartyFailures.length) {
      entry.firstPartyFailures = firstPartyFailures
    }

    // Cancelled App Router prefetches, reported but not fatal (see the
    // `requestfailed` listener above for the measurement behind the split).
    if (abortedFirstParty.length) {
      entry.abortedFirstParty = abortedFirstParty
    }

    // P7 harness debt, wired (2026-12-19): `emit` was defined and never called.
    // `grep -n 'report.push'` found three call sites still pushing straight to
    // the array, so the promised per-route printing was not actually happening —
    // a run against production printed its verdict only at the very end, exactly
    // the failure mode the Step 5 crash proved. Fixed by calling emit() here.
    emit(entry)
    await context.close()
  }
}

// Desktop sanity: the existing layout must be untouched at 1440 and 1280.
// These screenshots ARE the proof, and the comparison is per-pixel, so the
// shot has to be deterministic. `waitUntil: "load"` is not enough: the dossier
// photos are progressive renditions that keep painting after `load`, and the
// first PDP re-run after Step 3 came back 28% different on an unchanged page
// because one photo was half-painted. So: fonts settled, then every image that
// intersects the first screen complete and decoded, then a short settle.
// Anything still unfinished is recorded in the report, because a pixel diff
// taken at that moment is noise and must not be read as a regression.
for (const width of [1440, 1280]) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  })
  // P7 Step 7 — the desktop rows walk the authenticated routes too, so they
  // need the same ONE session. This context serves every route at the width,
  // so the cookie is injected once here rather than per route.
  if (NEEDS_AUTH && authToken) {
    await context.addCookies([
      {
        name: "_medusa_jwt",
        value: authToken,
        domain: new URL(BASE).hostname,
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ])
  }
  const page = await context.newPage()

  const desktopProblems = []
  const imagesSettled = {}
  const pageHeights = {}

  // The money-path routes need a cart that exists. One context serves every
  // route at this width, so a single walk to the DEEPEST step requested by this
  // run covers them all — the checkout steps are cart state, not session state,
  // so `?step=address` still opens the form after the walk went past it.
  const deepest = ROUTES_CHECKED.reduce(
    (acc, r) =>
      r.walk && WALK_STEPS.indexOf(r.walk) > acc ? WALK_STEPS.indexOf(r.walk) : acc,
    -1
  )

  if (deepest >= 0) {
    await walkCheckout(page, WALK_STEPS[deepest])
  }

  for (const route of ROUTES_CHECKED) {
    await page.goto(BASE + route.path, { waitUntil: "load", timeout: 45000 })

    await page.evaluate(() => document.fonts.ready)

    const settled = await page
      .waitForFunction(
        () => {
          const above = Array.from(document.images).filter((img) => {
            const r = img.getBoundingClientRect()

            return r.bottom > 0 && r.top < window.innerHeight
          })

          return above.every((img) => img.complete && img.naturalWidth > 0)
        },
        null,
        { timeout: 15000 }
      )
      .then(() => true)
      .catch(() => false)

    if (!settled) {
      desktopProblems.push(
        `${route.name} at ${width}: screenshot taken with first-screen images still loading — the pixel diff against the previous build would be noise, not a verdict`
      )
    }

    imagesSettled[route.name] = settled
    await page.waitForTimeout(settled ? 250 : 1500)
    await page.screenshot({
      path: `${OUT}/${width}-${route.name}-desktop.png`,
    })

    // PAGE HEIGHT on the desktop rows too, from the DOM. The pixel diff proves
    // the desktop layout did not move; the height number is what proves WHY it
    // did not move when a phone-only change lands in a shared component.
    pageHeights[route.name] = await page.evaluate(() =>
      Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      )
    )
  }

  emit({
    width,
    route: "desktop-screens",
    burgerVisible: "n/a",
    imagesSettled,
    pageHeights,
    problems: desktopProblems,
  })
  await context.close()
}

await browser.close()

console.log(JSON.stringify(report, null, 2))

const failing = report.filter(
  (r) =>
    r.status >= 400 ||
    r.overflow ||
    (r.problems && r.problems.length) ||
    r.error
)

console.log(
  `\n${failing.length ? "FAIL" : "PASS"} — ${report.length} checks, ${failing.length} with problems`
)
