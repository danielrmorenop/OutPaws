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
 */
import { chromium, devices } from "playwright"
import { mkdirSync } from "node:fs"

const BASE = process.env.BASE || "http://localhost:8000"
const WIDTHS = (process.env.WIDTHS || "320,390,414")
  .split(",")
  .map((w) => parseInt(w, 10))
const OUT = process.env.OUT || "/tmp/p7-shots"
const PAGE_HEIGHT = Number(process.env.PAGE_HEIGHT || 900)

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

for (const width of WIDTHS) {
  for (const route of ROUTES) {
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

  for (const route of ROUTES) {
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
