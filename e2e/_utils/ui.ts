import { expect, Page } from "@playwright/test"
import { E2EUser } from "./api"

// Usuário temporário: não depende de nenhum dado no banco. Ao entrar, o app
// cria a tag "General" e abre /resources/tag/:id.
export const loginAsTempUser = async (page: Page) => {
  await page.goto("/")
  await page.locator("#temp-user-btn").click()
  await expect(page).toHaveURL(/\/resources\/tag\/\d+/)
}

export const loginWithPassword = async (page: Page, user: E2EUser) => {
  await page.goto("/")
  await page.locator("#email").fill(user.email)
  await page.locator("#password").fill(user.password)
  await page.locator("#auth-submit-button").click()
  await expect(page.locator("#user-menu-btn")).toBeVisible()
}

export const createTag = async (page: Page, tagName: string) => {
  await page.locator("#add-public-tag").click()
  await page.getByLabel("tag-name-input").fill(tagName)
  await page.locator("#save-tag-button").click()
  await expect(page.locator(".tag-item", { hasText: tagName })).toBeVisible()
}

export const deleteAllTags = async (page: Page) => {
  const tags = page.locator(".tag-item")
  while ((await tags.count()) > 0) {
    const before = await tags.count()
    await tags.first().hover()
    await page.getByRole("button", { name: "tag-more" }).click()
    await page.locator("#delete-tag-button").click()
    await page.locator("#confirm-button").click()
    await expect(tags).toHaveCount(before - 1)
  }
}

export const clickAddResourceButton = async (page: Page) => {
  await page.locator("#add-resource-button").click()
}
