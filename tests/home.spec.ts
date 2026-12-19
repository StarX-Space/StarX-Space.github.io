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
      await expect(page.getByText(english?"In design":"设计阶段")).toBeVisible()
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

test("Static navigation and translations survive disabled scripts",async({browser,baseURL})=>{
  const ctx = await browser.newContext({javaScriptEnabled:false, baseURL})
  const page = await ctx.newPage()
  if(!process.env.SITE_URL) await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    return route.fulfill({path:resolve('dist','.'+path+(path.endsWith('/')?'index.html':''))})
  })
  await page.goto('/zh/')
  await expect(page.getByRole("heading",{name:"关于 StarX"})).toBeVisible()
  await page.locator("header [data-language]").click()
  await expect(page.getByText("About StarX")).toBeVisible()
  await expect(page.locator("#animate")).toBeHidden()
  await ctx.close()
})
