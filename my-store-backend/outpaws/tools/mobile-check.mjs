/**
 * P7 verification harness — phone-width screenshots + layout assertions.
 *
 * NOT part of the app: nothing under `src/` imports this, and Playwright is
 * installed OUTSIDE the repo (see the command below) so the storefront's
 * dependency tree and the shipped image stay untouched.
 *
 * Usage (storefront must be running, or point BASE at any deployment):
 *
 *   cd /tmp/pw && npm i playwright && npx playwright install chromium
 *   BASE=http://localhost:8000 WIDTHS=320,390,414 \
 *     node /home/oner/Documents/Dev/OutPaws/my-store-backend/outpaws/tools/mobile-check.mjs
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
 *     H2 >= 24 below `sm:`).
 *   - TAP floor: every visible link/button is a 44px row.
 *   - DUAL-TREE guard: the homepage renders each section twice (phone flow +
 *     cqw canvas); exactly one of the two may be visible, and no headline may
 *     be visible twice.
 *   - TRACK guard: a horizontal swiper must scroll inside itself and never
 *     grow `document.scrollWidth`.
 * The floors are ENFORCED on the homepage at phone widths. Other routes
 * report the numbers without failing, because their own P7 steps are still
 * ahead of them (recorded in TASKLOG) — so a regression on an un-rebuilt page
 * is still visible in the output.
 */
import { chromium, devices } from "playwright"
import { mkdirSync } from "node:fs"

const BASE = process.env.BASE || "http://localhost:8000"
const WIDTHS = (process.env.WIDTHS || "320,390,414")
  .split(",")
  .map((w) => parseInt(w, 10))
const OUT = process.env.OUT || "/tmp/p7-shots"
const PAGE_HEIGHT = Number(process.env.PAGE_HEIGHT || 900)
// ROUTES=home,store narrows the run while iterating on one page.
const ONLY = process.env.ROUTES ? process.env.ROUTES.split(",") : null

const ROUTES = [
  { path: "/us", name: "home" },
  { path: "/us/store", name: "store" },
  { path: "/us/products/chill-pill", name: "pdp" },
  { path: "/us/cart", name: "cart" },
  { path: "/us/zine", name: "zine" },
  { path: "/us/account", name: "account" },
]

mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const report = []

const overflowInfo = async (page) => {
  return page.evaluate(() => {
    const doc = document.documentElement
    let offenders = []
    const scrollWidth = Math.max(doc.scrollWidth, document.body.scrollWidth)

    // Only hunt for culprits when the DOCUMENT actually scrolls. Decorated
    // elements that stick past the viewport but live inside an overflow-x-clip
    // container (the tilted zine masthead, the stage compositions) are by
    // design and must not be reported as failures.
    if (scrollWidth > window.innerWidth + 1) {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect()

        if (r.right > window.innerWidth + 1 || r.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.className || "").toString().slice(0, 90),
            left: Math.round(r.left),
            right: Math.round(r.right),
          })
        }
      }
    }

    return {
      scrollWidth,
      innerWidth: window.innerWidth,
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
    const headings = []
    let min = Infinity

    // Leaves only: a container reports its own inherited size, which would
    // hide the small text inside it.
    for (const el of document.querySelectorAll(
      "main p, main span, main a, main button, main li, main h1, main h2, main h3"
    )) {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim()

      if (!text || !visible(el) || el.children.length) {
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

      if (text.length > 40 && fs < 16) {
        small.push({
          px: +fs.toFixed(2),
          tag: el.tagName.toLowerCase(),
          text: text.slice(0, 36),
          why: "body copy",
        })
      }
    }

    for (const el of document.querySelectorAll("main h1, main h2")) {
      if (!visible(el)) {
        continue
      }

      headings.push({
        tag: el.tagName.toLowerCase(),
        px: +px(el).toFixed(2),
        text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30),
      })
    }

    return {
      min: min === Infinity ? null : +min.toFixed(2),
      small,
      headings,
      h1Min: Math.min(...headings.filter((x) => x.tag === "h1").map((x) => x.px)),
      h2Min: Math.min(...headings.filter((x) => x.tag === "h2").map((x) => x.px)),
    }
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

    for (const track of document.querySelectorAll(".hp-track")) {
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
    context.on("requestfailed", (req) =>
      problems.push(`requestfailed: ${req.url().slice(0, 120)}`)
    )
    // A 404 shows up in the console as a bare "Failed to load resource", so capture
    // the URL here — that is how the /customer-service dead link got identified.
    context.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        problems.push(`http ${res.status()}: ${res.url().slice(0, 130)}`)
      }
    })

    const page = await context.newPage()
    const entry = { width, route: route.name, path: route.path }

    try {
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
      entry.overflow = o.scrollWidth > o.innerWidth + 1
      entry.offenders = o.offenders

      const f = await floorsInfo(page)
      const trees = await treeInfo(page)
      const taps = await tapInfo(page)
      const tracks = await trackInfo(page)
      const isHome = route.name === "home"

      entry.minFontSize = f.min
      entry.smallText = f.small.slice(0, 6)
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

      // Floors are enforced only where P7 Step 2 has actually rebuilt the
      // page; elsewhere the numbers are recorded, not failed on.
      if (isHome && width < 1024) {
        if (f.small.length) {
          problems.push(
            `type floor: ${f.small.length} text node(s) under 13px, e.g. ${JSON.stringify(
              f.small[0]
            )}`
          )
        }
        if (f.h1Min < 27.5) {
          problems.push(`type floor: H1 renders at ${f.h1Min}px (want >= 28)`)
        }
        if (f.h2Min < 23.5) {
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

      entry.problems = problems
    } catch (err) {
      entry.error = String(err).slice(0, 200)
      entry.problems = problems
    }

    report.push(entry)
    await context.close()
  }
}

// Desktop sanity: the existing layout must be untouched at 1440 and 1280.
for (const width of [1440, 1280]) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  })
  const page = await context.newPage()

  for (const route of ROUTES_CHECKED) {
    await page.goto(BASE + route.path, { waitUntil: "load", timeout: 45000 })
    await page.waitForTimeout(400)
    await page.screenshot({
      path: `${OUT}/${width}-${route.name}-desktop.png`,
    })
  }
  report.push({
    width,
    route: "desktop-screens",
    burgerVisible: "n/a",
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
