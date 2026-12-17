import { expect, Page, test } from "@playwright/test"
import { registerUserViaApi } from "./_utils/api"
import { loginWithPassword } from "./_utils/ui"

// Usuário temporário não tem a opção de trocar username: usa um usuário registrado.
const openUsernameEdit = async (page: Page) => {
  await page.locator("#user-menu-btn").click()
  await page.locator("#settings-user-menu").click()
  await page.locator("#edit-username-btn").click()
}

test.describe("Account settings", () => {
  test.beforeEach(async ({ page }) => {
    const user = await registerUserViaApi()
    await loginWithPassword(page, user)
  })

  test("should change username at config page", async ({ page }) => {
    await openUsernameEdit(page)
    await page.locator("[name='newUsername']").fill(`e2e${Date.now()}`)
    await page.locator("#save-username-button").click()
    await expect(page.locator("#success-message")).toBeVisible()
  })

  test("should check invalid characters at username change", async ({
    page,
  }) => {
    await openUsernameEdit(page)
    await page.locator("[name='newUsername']").fill(new Date().toISOString())
    await page.locator("#save-username-button").click()
    await expect(page.locator("#error-message")).toBeVisible()
  })
})
