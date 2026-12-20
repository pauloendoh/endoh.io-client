import { QuestionDto } from "types/domain/questions/QuestionDto"

export type QuestionListType = "unanswered" | "to-refine"

export const isUnansweredQuestion = (q: QuestionDto) =>
  q.question.trim().length > 0 && q.description.trim().length === 0

export const isQuestionToRefine = (q: QuestionDto) => q.toRefine

// used by the "to refine or unanswered" sidebar item
export const isUnansweredQuestionToRefine = (q: QuestionDto) =>
  isQuestionToRefine(q) && isUnansweredQuestion(q)

export const filterQuestionsByListType = (
  questions: QuestionDto[],
  listType: QuestionListType,
) => {
  const filterFn =
    listType === "unanswered" ? isUnansweredQuestion : isQuestionToRefine
  return questions.filter(filterFn)
}
