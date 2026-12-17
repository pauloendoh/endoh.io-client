import { expect, test } from "@playwright/test"
import {
  clickAddResourceButton,
  createTag,
  deleteAllTags,
  loginAsTempUser,
} from "../_utils/ui"

test.describe("Relearn", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTempUser(page)
  })

  test("should create and delete all tags", async ({ page }) => {
    await createTag(page, "tag test")
    await deleteAllTags(page)
    await expect(page.locator(".tag-item")).toHaveCount(0)
  })

  test("Should autocomplete 'Duration' if the resource is a Youtube video", async ({
    page,
  }) => {
    await clickAddResourceButton(page)
    await page
      .locator('[name="url"]')
      .fill("https://www.youtube.com/watch?v=mW61VTLhNjQ")

    await expect(page.locator("#estimatedTime")).toHaveValue("00:04h", {
      timeout: 10_000,
    })
  })
})
