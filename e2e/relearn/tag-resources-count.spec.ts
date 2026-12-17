import { APIRequestContext, expect, test } from "@playwright/test"
import {
  createResourceViaApi,
  createTagViaApi,
  newTempUserApi,
} from "../_utils/api"

test.describe("GET /relearn/tag", () => {
  let api: APIRequestContext

  test.beforeEach(async () => {
    api = await newTempUserApi()
  })

  test.afterEach(async () => {
    await api.dispose()
  })

  test("devolve resourcesCount em vez da lista de resources", async () => {
    const tag = await createTagViaApi(api, `Tag e2e ${Date.now()}`)
    expect(tag.resourcesCount).toBe(0)

    await createResourceViaApi(api, { title: "Resource 1", tagId: tag.id })
    await createResourceViaApi(api, { title: "Resource 2", tagId: tag.id })

    const res = await api.get("/relearn/tag")
    expect(res.ok()).toBeTruthy()
    const tags: Record<string, unknown>[] = await res.json()

    const found = tags.find((t) => t.id === tag.id)
    expect(found).toBeDefined()
    expect(found).not.toHaveProperty("resources")
    expect(found!.resourcesCount).toBe(2)
  })
})
