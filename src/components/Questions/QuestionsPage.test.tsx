import { render, screen, within } from "@testing-library/react"
import { rest } from "msw"
import { setupServer } from "msw/node"
import { DndProvider } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { Route, Routes } from "react-router-dom"
import { resetDocsStore } from "store/zustand/domain/useDocsStore"
import { DocDto } from "types/domain/questions/DocDto"
import { buildQuestionDto } from "types/domain/questions/QuestionDto"
import TestWrapper from "utils/TestWrapper"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"
import QuestionsPage from "./QuestionsPage"

const buildDoc = (p: Partial<DocDto>): DocDto => ({
  id: 0,
  folderId: null,
  title: "",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  lastOpenedAt: "2026-01-01T00:00:00.000Z",
  ...p,
})

const docs = [
  buildDoc({ id: 1, title: "Vieses" }),
  buildDoc({ id: 2, title: "Hábitos" }),
]

const questions = [
  buildQuestionDto({
    id: 1,
    docId: 1,
    question: "Como os vícios são gerados?",
    description: "",
    createdAt: "2026-01-02T00:00:00.000Z",
  }),
  buildQuestionDto({
    id: 2,
    docId: 2,
    question: "Como podemos nos tornar mais pacientes?",
    description: "  ",
    createdAt: "2026-01-01T00:00:00.000Z",
  }),
  buildQuestionDto({
    id: 3,
    docId: 1,
    question: "Pergunta respondida",
    description: "Resposta",
  }),
]

const server = setupServer(
  rest.get("*/define/doc", (_req, res, ctx) => res(ctx.json(docs))),
  rest.get("*/define/question", (_req, res, ctx) => res(ctx.json(questions))),
  rest.get("*/playground/folders", (_req, res, ctx) => res(ctx.json([]))),
)

const renderAt = (path: string) =>
  render(
    <TestWrapper initialEntries={[path]}>
      {/* the sidebar's folder tree uses drag and drop, provided by App.tsx */}
      <DndProvider backend={HTML5Backend}>
        <Routes>
          <Route
            path="/questions/unanswered"
            element={<QuestionsPage listType="unanswered" />}
          />
          <Route
            path="/questions/deck/:deckId"
            element={<div>Deck page</div>}
          />
        </Routes>
      </DndProvider>
    </TestWrapper>,
  )

describe("<QuestionsPage/> on /questions/unanswered", () => {
  beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
  afterEach(() => {
    server.resetHandlers()
    resetDocsStore()
  })
  afterAll(() => server.close())

  it("lists the unanswered questions of all decks with a link to each deck", async () => {
    renderAt("/questions/unanswered")

    expect(
      await screen.findByRole("heading", { name: "2 Unanswered questions" }),
    ).toBeTruthy()

    const rows = screen.getAllByRole("row").slice(1) // skip the header
    expect(rows).toHaveLength(2)

    // newest first
    expect(
      within(rows[0]).getByText("Como os vícios são gerados?"),
    ).toBeTruthy()
    expect(
      within(rows[0])
        .getByRole("link", { name: "Vieses" })
        .getAttribute("href"),
    ).toBe("/questions/deck/1")

    expect(
      within(rows[1]).getByText("Como podemos nos tornar mais pacientes?"),
    ).toBeTruthy()
    expect(
      within(rows[1])
        .getByRole("link", { name: "Hábitos" })
        .getAttribute("href"),
    ).toBe("/questions/deck/2")

    expect(screen.queryByText("Pergunta respondida")).toBeNull()

    // no Notes column (always empty here) and no Priority column
    const headers = screen
      .getAllByRole("columnheader")
      .map((h) => h.textContent)
    expect(headers).not.toContain("Notes")
    expect(headers).not.toContain("Priority")

    // does not redirect to the last opened deck
    expect(screen.queryByText("Deck page")).toBeNull()
  })

  it("shows an empty message when there are no unanswered questions", async () => {
    server.use(
      rest.get("*/define/question", (_req, res, ctx) => res(ctx.json([]))),
    )
    renderAt("/questions/unanswered")

    expect(
      await screen.findByRole("heading", { name: "0 Unanswered questions" }),
    ).toBeTruthy()
    expect(screen.getByText("No questions")).toBeTruthy()
  })
})
