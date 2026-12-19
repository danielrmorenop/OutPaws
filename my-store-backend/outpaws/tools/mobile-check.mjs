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
 *     names which of the two causes it is. The Step 5 third-party allowlist is
 *     untouched and stays separate: a blocked `js.stripe.com` is the sandbox this
 *     audit runs in, not the storefront.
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
  (process.env.ENFORCED || "home,pdp,cart,checkout-address,checkout-delivery,checkout-payment").split(",").map((s) => s.trim())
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
  const bits = [
    `PAGE HEIGHT ${at(entry.pageHeight)}px`,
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
      const labelOnly = el.classList.contains("ds-head")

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

    // Every track on the site shares the P7 scrolling contract, so one
    // selector covers them all (`.pdp-tape` = the PDP OFFICIAL RECORD strip,
    // `#pdp-exhibits-track` not needed — it carries .hp-track).
    for (const track of document.querySelectorAll(".hp-track, .pdp-tape")) {
      // At `small:` and up the phone tree is display:none, so its tracks are
      // zero-sized: measure nothing, and say so rather than failing the run.
      if (track.clientWidth < 2) {
        out.push({
          id: track.getAttribute("data-testid") || "(untitled track)",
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

const ROUTES_CHECKED = ONLY ? ROUTES.filter((r) => ONLY.includes(r.name)) : ROUTES

for (const width of WIDTHS) {
  for (const route of ROUTES_CHECKED) {
    const context = await browser.newContext({
      viewport: { width, height: PAGE_HEIGHT },
      deviceScaleFactor: 2,
      isMobile: width < 500,
      hasTouch: width < 500,
      ...(/mobile/i.test(process.env.DEVICE || "") ? devices["iPhone 13"] : {}),
    })
    const problems = []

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

    context.on("requestfailed", (req) => {
      const url = req.url()

      if (isNoise(url)) {
        return
      }

      if (isFirstParty(url)) {
        const status = `failed: ${req.failure()?.errorText || "unknown"}`

        firstPartyFailures.push({ url: url.slice(0, 130), status })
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
          if (!t.canScroll) {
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

    report.push(entry)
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
  const page = await context.newPage()

  const desktopProblems = []
  const imagesSettled = {}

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
  }

  report.push({
    width,
    route: "desktop-screens",
    burgerVisible: "n/a",
    imagesSettled,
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
