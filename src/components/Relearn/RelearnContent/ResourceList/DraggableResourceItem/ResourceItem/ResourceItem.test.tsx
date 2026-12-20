import { fireEvent, render, screen } from "@testing-library/react"
import { Location, useLocation } from "react-router-dom"
import useResourceDialogStore from "store/zustand/domain/resources/useResourceDialogStore"
import useSnackbarStore from "store/zustand/useSnackbarStore"
import { buildResourceDto } from "types/domain/relearn/ResourceDto"
import myAxios from "utils/consts/myAxios"
import TestWrapper from "utils/TestWrapper"
import { afterEach, describe, expect, it, vi } from "vitest"
import ResourceItem from "./ResourceItem"

// exposes the router's current location to the tests
const router: { location?: Location } = {}
function RouterSpy() {
  router.location = useLocation()
  return null
}

describe(`<{ResourceItem/> component`, () => {
  describe("When rating a resource via the rating tooltip", () => {
    afterEach(() => {
      vi.restoreAllMocks()
      useResourceDialogStore.getState().setInitialValue(null)
      useSnackbarStore.getState().setSuccessMessage("")
    })

    it("Should show 'Resource rated!' snackbar with an 'Open resource' link that opens the resource and adds ?openResourceId", async () => {
      const resource = buildResourceDto({
        id: 1,
        title: "Syncro",
        url: "https://syncro.vercel.app",
      })
      vi.spyOn(myAxios, "post").mockResolvedValue({
        data: { ...resource, rating: 5 },
      })
      vi.spyOn(myAxios, "get").mockResolvedValue({ data: [] })

      render(
        <TestWrapper initialEntries={["/resources"]}>
          <ResourceItem resource={resource} />
          <RouterSpy />
        </TestWrapper>
      )

      fireEvent.click(await screen.findByText("Rate this resource"))
      fireEvent.click(await screen.findByLabelText("5 Stars"))

      expect(await screen.findByText(/Resource rated!/)).toBeTruthy()
      fireEvent.click(screen.getByText("resource", { selector: "a" }))

      const opened = useResourceDialogStore.getState().initialValue
      expect(opened?.id).toBe(1)
      expect(opened?.rating).toBe(5)
      expect(
        new URLSearchParams(router.location?.search).get("openResourceId")
      ).toBe("1")
    })

    it("Should show 'Rating removed!' without link when removing the rating", async () => {
      const resource = buildResourceDto({
        id: 1,
        title: "Syncro",
        url: "https://syncro.vercel.app",
        rating: 4,
      })
      vi.spyOn(myAxios, "post").mockResolvedValue({
        data: { ...resource, rating: null },
      })
      vi.spyOn(myAxios, "get").mockResolvedValue({ data: [] })

      render(
        <TestWrapper>
          <ResourceItem resource={resource} />
        </TestWrapper>
      )

      fireEvent.click(await screen.findByText(/^4 - /))
      // clicking the selected star again removes the rating (MUI ignores clicks at 0,0 as keyboard events)
      fireEvent.click(await screen.findByLabelText("4 Stars"), {
        clientX: 1,
        clientY: 1,
      })

      expect(await screen.findByText("Rating removed!")).toBeTruthy()
      expect(screen.queryByText("resource", { selector: "a" })).toBeNull()
    })
  })

  describe("When resource has no URL", () => {
    it("Should render a checkbox", async () => {
      render(
        <TestWrapper>
          <ResourceItem resource={buildResourceDto()} />
        </TestWrapper>
      )

      expect(await screen.findByText("Complete this task"))
    })

    describe("When unchecked checkbox is clicked", () => {
      it.skip("Should receive 'Task completed' if the request succeeds", async () => {
        render(
          <TestWrapper>
            <ResourceItem resource={buildResourceDto()} />
          </TestWrapper>
        )

        const checkboxLabel = await screen.findByText("Complete this task")

        checkboxLabel.click()

        screen.logTestingPlaygroundURL()
        expect(
          await screen.findByText("Task completed!", undefined, {
            timeout: 5000,
          })
        )
      })
    })

    describe("When checked checkbox is clicked", () => {
      it.skip("Should receive 'Task uncompleted' message if the request succeeds", async () => {
        render(
          <TestWrapper>
            <ResourceItem
              resource={buildResourceDto({
                completedAt: new Date().toISOString(),
              })}
            />
          </TestWrapper>
        )

        const checkboxLabel = await screen.findByText("Uncomplete this task")
        screen.logTestingPlaygroundURL()
        checkboxLabel.click()

        expect(
          await screen.findByText("Task uncompleted!", undefined, {
            timeout: 5000,
          })
        )
      })
    })
  })
})
