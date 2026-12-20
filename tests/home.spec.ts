import { test as base, expect } from "@playwright/test"
import { resolve } from "node:path"

// Exercise the compiled Pages artifact without a development server.
const test = base.extend<{ localSite: void }>({
  localSite: [async ({ page, baseURL }, use) => {
    const errors: string[] = []
    page.on("pageerror", e => errors.push(e.message))
    page.on("response", res => { if (res.status() >= 400) errors.push(res.url()) })
    if (!process.env.SITE_URL) {
      await page.route("**/*", async route => {
        const {origin,pathname} = new URL(route.request().url())
        if (origin !== baseURL) {
          errors.push(origin)
          return route.abort()
        }
        const file = pathname.endsWith("/") ? pathname+"index.html" : pathname
        await route.fulfill({path:resolve("dist", "."+file)})
      })
    }
    await use()
    expect(errors).toEqual([])
  }, {auto:true}],
})

for (const width of [320,390,768,1024,1440]) {
  test('Bilingual site at '+width+'px', async ({page}) => {
    await page.setViewportSize({width,height:width<600?780:900})
    await page.goto("/")
    for (const english of [true,false]) {
      await expect(page.locator("html")).toHaveAttribute("lang",english?"en":"zh-CN")
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator("h1")).toContainText(english?"satellite missions":"开源测控软件")
      await expect(page.locator('article h3')).toHaveText(['StarX Console','StarX Mission API','StarX Core'])
      await expect(page.getByText(english?"In design":"设计阶段").filter({ visible: true })).toBeVisible()
      await expect(page.locator('main')).not.toContainText(/NOAA|Beijing|北京|仰角|UTC/i)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      expect(await page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth>0))).toBe(true)
      const hero = await page.locator("h1").boundingBox()
      const nav = await page.locator("header").boundingBox()
      expect(nav!.y+nav!.height).toBeLessThan(hero!.y)
      const header = page.locator('header')
      await expect(header.getByText('GitHub')).toHaveAttribute('href','https://github.com/StarX-Space')
      await header.locator('[data-language]').click()
    }
    await expect(page.locator("html")).toHaveAttribute("lang","en")
    await page.locator('.explore').click()
    await expect(page.locator('#software h2')).toBeInViewport()
    await page.locator('footer nav a').nth(1).click()
    await expect(page.locator('#open-source h2')).toBeInViewport()
    await expect(page.getByText(/GitHub issues are public/)).toBeVisible()
    await expect(page.getByText("Discuss a pilot")).toHaveAttribute('href','https://github.com/StarX-Space/.github/issues/new')
    await page.locator('footer [data-language]').click()
    await expect(page.locator('#company h2')).toBeInViewport()
    await page.getByText("插画与署名").click()
    await expect(page.getByText(/不代表实际站点/)).toBeVisible()
    await page.getByText("返回顶部").click()
    await expect(page.getByRole('heading',{level:1})).toBeInViewport()
  })
}

test("Motion is optional and can be paused from the keyboard", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"})
  await page.goto("/")
  await page.getByRole('button',{name:'Resume animation'}).press('Enter')
  await page.getByRole('button',{name:'Pause animation'}).press('Space')
  await expect(page.getByRole('button',{name:'Resume animation'})).toBeVisible()
})

const productLinks = [
  { name: "StarX Console", hash: "#console", en: "one timeline", zh: "同一条时间轴" },
  { name: "StarX Mission API", hash: "#mission-api", en: "Python notebook", zh: "Python 笔记本" },
  { name: "StarX Core", hash: "#core", en: "Decode telemetry locally", zh: "在本地解码遥测" },
]

test("Product links keep the same description and design status across languages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const { name, hash, en, zh } of productLinks) {
    await page.goto("/" + hash)
    const heading = page.getByRole("heading", { name, exact: true })
    const row = page.getByRole("article").filter({ has: heading })
    await expect(heading).toBeInViewport()
    await expect(row).toContainText(en)
    await expect(row.getByText("In design")).toBeInViewport()
    await expect(heading.getByRole("link")).toHaveAttribute("href", hash)
    await page.locator("header").getByRole("link", { name: "中文" }).click()
    await expect(page).toHaveURL("/zh/" + hash)
    await expect(heading).toBeInViewport()
    await expect(row).toContainText(zh)
    await expect(row.getByText("设计阶段")).toBeInViewport()
    await page.reload()
    await expect(heading).toBeInViewport()
    await page.locator("footer").getByRole("link", { name: "English" }).click()
    await expect(page).toHaveURL("/" + hash)
    await expect(heading).toBeInViewport()
  }
})

test.describe("Static navigation", () => {
  test.use({ javaScriptEnabled: false })

  test("Translations survive disabled scripts", async ({ page }) => {
    await page.goto("/zh/")
    await expect(page.getByRole("heading", { name: "关于 StarX" })).toBeVisible()
    await page.locator("header").getByRole("link", { name: "English" }).click()
    await expect(page.getByRole("heading", { name: "About StarX" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Pause animation" })).toBeHidden()
  })

  test("A keyboard user can open a product link without scripts", async ({ page }) => {
    await page.goto("/zh/")
    const link = page.getByRole("link", { name: "StarX Mission API", exact: true })
    await expect(link).toHaveAttribute("href", "#mission-api")
    await link.press("Enter")
    await expect(page).toHaveURL("/zh/#mission-api")
    await expect(link).toBeInViewport()
  })
})

test("Desktop scrolling eases into the products and reverses the scene", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole("button", { name: "Pause animation" })).toBeVisible()
  const title = page.locator("h1 span").first()
  const earth = page.locator(".scene img")
  const width = () => earth.evaluate(el => el.getBoundingClientRect().width)
  const originalWidth = await width()
  await expect(page.locator(".craft")).not.toHaveCSS("transform", "none")
  const moving = page.waitForFunction(() => scrollY > 0 && scrollY < innerHeight / 2)
  await page.mouse.wheel(0, 24)
  await moving
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(800)
  await expect.poll(width).toBeGreaterThan(originalWidth)
  await expect.poll(() => title.evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1)

  const rotation = () => page.locator(".craft").evaluate(el => new DOMMatrix(getComputedStyle(el).transform).b)
  const initialRotation = await rotation()
  await page.mouse.wheel(0, -24)
  await expect.poll(rotation).not.toBeCloseTo(initialRotation, 2)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(title).toHaveCSS("opacity", "1")
  await expect.poll(width).toBeCloseTo(originalWidth, 0)
})

test("A wheel burst advances one screen and the last screen includes the footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/zh/")
  await expect(page.locator(".craft")).not.toHaveCSS("transform", "none")
  const distanceFromTop = (id: string) => page.locator(id).evaluate(el => Math.abs(el.getBoundingClientRect().top))
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 120)
  await expect.poll(() => distanceFromTop("#software")).toBeLessThanOrEqual(0.5)
  await page.waitForTimeout(250)
  expect(await distanceFromTop("#software")).toBeLessThanOrEqual(0.5)
  await page.mouse.wheel(0, 40)
  await expect.poll(() => distanceFromTop("#open-source")).toBeLessThanOrEqual(0.5)
  await page.mouse.wheel(0, 40)
  await expect.poll(() => distanceFromTop("#company")).toBeLessThanOrEqual(0.5)
  await expect(page.locator("footer")).toBeInViewport({ ratio: 1 })
  await page.mouse.wheel(0, -40)
  await expect.poll(() => distanceFromTop("#open-source")).toBeLessThanOrEqual(0.5)
})

test("A short viewport can reach the bottom of a tall product section before moving on", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 400 })
  await page.goto("/#software")
  await expect(page.locator(".craft")).not.toHaveCSS("transform", "none")
  const end = () => page.locator("#software").evaluate(el => el.getBoundingClientRect().bottom)
  expect(await end()).toBeGreaterThan(400)
  await page.mouse.wheel(0, 48)
  await expect.poll(async () => Math.abs(await end() - 400)).toBeLessThanOrEqual(0.5)
  await expect(page.locator("#core p")).toBeInViewport({ ratio: 1 })
  await page.mouse.wheel(0, 48)
  await expect.poll(async () => Math.abs(await end())).toBeLessThanOrEqual(0.5)
})

test("A reverse wheel gesture interrupts a page turn", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".craft")).not.toHaveCSS("transform", "none")
  await page.mouse.wheel(0, 50)
  await page.waitForFunction(() => scrollY > 60 && scrollY < innerHeight / 2)
  await page.mouse.wheel(0, -50)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator("header")).toBeInViewport()
})

test("Pausing or reducing motion leaves the page readable at every scroll position", async ({ page }) => {
  await page.goto("/zh/")
  const pause = page.getByRole("button", { name: "暂停动画" })
  await pause.click()
  for (const mode of ["pause", "reduce"]) {
    if (mode === "reduce") {
      await page.getByRole("button", { name: "继续动画" }).click()
      await page.emulateMedia({ reducedMotion: "reduce" })
    }
    await expect(page.getByRole("button", { name: "继续动画" })).toBeVisible()
    await page.mouse.wheel(0, 180)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(180)
    await expect(page.locator("h1 span").first()).toHaveCSS("opacity", "1")
    await expect(page.locator(".scene")).toHaveCSS("transform", "none")
    await expect(page.locator(".craft")).toHaveCSS("transform", "none")
    for (const article of await page.getByRole("article").all()) {
      await expect(article).toHaveCSS("opacity", "1")
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
  }
})

test("Products enter in order and direct links stay readable", async ({ page }) => {
  await page.goto("/")
  const first = page.locator("#console")
  const second = page.locator("#mission-api")
  await page.evaluate(() => document.fonts.ready)
  await expect(second).not.toHaveCSS("opacity", "1")
  await second.evaluate(el => window.scrollBy({
    top: el.getBoundingClientRect().top - innerHeight * 0.9, behavior: "instant",
  }))
  await expect(first).toHaveCSS("opacity", "1")
  await expect.poll(() => second.evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1)
  await second.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect(second).toHaveCSS("opacity", "1")
  await page.goto("/zh/#core")
  await expect(page.getByRole("heading", { name: "StarX Core" })).toBeInViewport()
  await expect(page.locator("#core")).toHaveCSS("opacity", "1")
})

test.describe("Touch navigation", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } })

  test("A drag scrolls the page before the finger lifts", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("button", { name: "Pause animation" })).toBeVisible()
    const touch = await page.context().newCDPSession(page)
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 630 }] })
    for (const y of [590, 530, 470, 410]) {
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y }] })
    }
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(130)
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  })
})
