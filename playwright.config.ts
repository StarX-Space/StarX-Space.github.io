import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: {
    baseURL: process.env.SITE_URL || "https://starx-space.github.io",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
})
