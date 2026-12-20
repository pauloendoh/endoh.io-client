import { buildQuestionDto } from "types/domain/questions/QuestionDto"
import { describe, expect, it } from "vitest"
import {
  filterQuestionsByListType,
  isUnansweredQuestionToRefine,
} from "./questionFilters"

describe("filterQuestionsByListType", () => {
  const answered = buildQuestionDto({ id: 1, question: "Q", description: "A" })
  const unanswered = buildQuestionDto({
    id: 2,
    question: "Q",
    description: " ",
  })
  const empty = buildQuestionDto({ id: 3, question: "", description: "" })
  const toRefine = buildQuestionDto({
    id: 4,
    question: "",
    description: "A",
    toRefine: true,
  })
  const all = [answered, unanswered, empty, toRefine]

  it("returns only questions with text and no answer for 'unanswered'", () => {
    expect(filterQuestionsByListType(all, "unanswered")).toEqual([unanswered])
  })

  it("returns only questions marked toRefine for 'to-refine'", () => {
    expect(filterQuestionsByListType(all, "to-refine")).toEqual([toRefine])
  })
})

describe("isUnansweredQuestionToRefine", () => {
  it("returns only questions marked toRefine that have text and no answer", () => {
    const unansweredToRefine = buildQuestionDto({
      id: 1,
      question: "Q",
      description: "",
      toRefine: true,
    })
    const answeredToRefine = buildQuestionDto({
      id: 2,
      question: "Q",
      description: "A",
      toRefine: true,
    })
    const emptyToRefine = buildQuestionDto({
      id: 3,
      question: " ",
      description: "",
      toRefine: true,
    })
    const unansweredNotToRefine = buildQuestionDto({
      id: 4,
      question: "Q",
      description: "",
    })

    const all = [
      unansweredToRefine,
      answeredToRefine,
      emptyToRefine,
      unansweredNotToRefine,
    ]
    expect(all.filter(isUnansweredQuestionToRefine)).toEqual([
      unansweredToRefine,
    ])
  })
})
