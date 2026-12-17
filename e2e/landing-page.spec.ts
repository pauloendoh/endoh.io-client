import { expect, test } from "@playwright/test"
import { registerUserViaApi } from "./_utils/api"
import { loginWithPassword } from "./_utils/ui"

test.describe("Landing Page", () => {
  test("should render the landing page", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "Relearn" })).toBeVisible()
    await expect(page.getByText("Enter with Google")).toBeVisible()
    await expect(page.locator("#temp-user-btn")).toBeVisible()
  })

  test("should login with email and password", async ({ page }) => {
    const user = await registerUserViaApi()
    await loginWithPassword(page, user)
    await expect(page).toHaveURL(/\/resources/)
  })
})
