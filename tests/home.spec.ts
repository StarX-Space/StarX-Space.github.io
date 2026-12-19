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
