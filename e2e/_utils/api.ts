import { APIRequestContext, expect, request } from "@playwright/test"
import { E2E_API_URL } from "../../playwright.config"

export type E2EUser = { username: string; email: string; password: string }

const uniqueSuffix = () =>
  `${Date.now()}${Math.floor(Math.random() * 1000)}`

// Cria um usuário com email e senha (POST /auth/register). Use quando o
// teste precisa de algo que usuário temporário não tem, como trocar username.
export const registerUserViaApi = async (): Promise<E2EUser> => {
  const suffix = uniqueSuffix()
  const user: E2EUser = {
    username: `e2e${suffix}`,
    email: `e2e${suffix}@test.com`,
    password: "123456",
  }

  const anon = await request.newContext({ baseURL: E2E_API_URL })
  const res = await anon.post("/auth/register", {
    data: { ...user, password2: user.password },
  })
  expect(res.ok(), await res.text()).toBeTruthy()
  await anon.dispose()

  return user
}

// Cria um usuário temporário (GET /auth/temp-user) e devolve um client da API
// já autenticado com o token dele.
export const newTempUserApi = async (): Promise<APIRequestContext> => {
  const anon = await request.newContext({ baseURL: E2E_API_URL })
  const res = await anon.get("/auth/temp-user")
  expect(res.ok()).toBeTruthy()
  const { token } = await res.json()
  await anon.dispose()

  return request.newContext({
    baseURL: E2E_API_URL,
    extraHTTPHeaders: { "x-auth-token": token },
  })
}

export const createTagViaApi = async (api: APIRequestContext, name: string) => {
  const res = await api.post("/relearn/tag", {
    data: { id: null, name, color: "#14aaf5", isPrivate: false },
  })
  expect(res.ok()).toBeTruthy()
  return res.json() as Promise<{ id: number; resourcesCount: number }>
}

export const createResourceViaApi = async (
  api: APIRequestContext,
  params: { title: string; tagId: number }
) => {
  const res = await api.post("/relearn/resource", {
    // Os demais campos têm default na entidade Resource
    data: { title: params.title, tag: { id: params.tagId } },
  })
  expect(res.ok()).toBeTruthy()
  return res.json()
}
