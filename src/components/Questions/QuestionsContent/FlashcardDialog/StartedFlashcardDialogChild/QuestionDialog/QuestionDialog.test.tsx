import { act, render, screen, waitFor } from "@testing-library/react"
import useQuestionDialogStore from "store/zustand/dialogs/useQuestionDialogStore"
import { buildQuestionDto } from "types/domain/questions/QuestionDto"
import TestWrapper from "utils/TestWrapper"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import QuestionDialog from "./QuestionDialog"

// makes MUI's useMediaQuery see a mobile (max-width) or desktop screen
const mockScreen = (isMobile: boolean) => {
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({
        matches: isMobile && query.includes("max-width"),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      } as MediaQueryList)
  )
}

const renderAndOpenDialog = () => {
  render(
    <TestWrapper initialEntries={["/questions"]}>
      <QuestionDialog />
    </TestWrapper>
  )

  act(() =>
    useQuestionDialogStore.getState().openDialog({
      initialValue: buildQuestionDto({ question: "What is a closure?" }),
      onSubmit: () => {},
    })
  )
}

describe("<QuestionDialog/> fullscreen on mobile", () => {
  beforeEach(() => {
    useQuestionDialogStore.setState({ isOpen: false })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("is fullscreen on mobile screens", async () => {
    mockScreen(true)
    renderAndOpenDialog()

    expect(await screen.findByDisplayValue("What is a closure?"))
    const paper = screen.getByRole("dialog")
    await waitFor(() =>
      expect(paper.className).toContain("MuiDialog-paperFullScreen")
    )
  })

  it("is not fullscreen on desktop screens", async () => {
    mockScreen(false)
    renderAndOpenDialog()

    expect(await screen.findByDisplayValue("What is a closure?"))
    const paper = screen.getByRole("dialog")
    expect(paper.className).not.toContain("MuiDialog-paperFullScreen")
    expect(paper.className).toContain("MuiDialog-paperWidthXs")
  })
})
