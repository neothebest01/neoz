import { defineConfig, devices } from "@playwright/test";

const fixtures = process.env.NEOZ_INTEGRATION_TESTS === "1";

export default defineConfig({
  testDir: "./tests",
  testIgnore: fixtures ? undefined : "**/integrations.spec.ts",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  workers: 2,
  use: { baseURL: "http://127.0.0.1:3123", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: { args: ["--enable-unsafe-swiftshader"] } } },
    { name: "firefox", testIgnore: "**/integrations.spec.ts", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", testIgnore: "**/integrations.spec.ts", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: [
    { command: "npm run start -- --hostname 127.0.0.1 --port 3123", url: "http://127.0.0.1:3123", timeout: 30_000 },
    ...(fixtures ? [{ command: "node tests/fixture-server.mjs", url: "http://127.0.0.1:3124", timeout: 120_000 }] : []),
  ],
});
