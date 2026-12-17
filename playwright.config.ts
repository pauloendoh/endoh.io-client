import { defineConfig, devices } from "@playwright/test"

// Front (vite dev) e API que os testes usam. Nunca aponte para produção:
// os testes criam usuários temporários, tags e resources.
export const E2E_BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:8000"
export const E2E_API_URL = process.env.E2E_API_URL ?? "http://localhost:3000"

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: E2E_BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
})
