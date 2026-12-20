import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import ResourceItem from "components/Relearn/RelearnContent/ResourceList/DraggableResourceItem/ResourceItem/ResourceItem"
import ConfirmationDialog from "components/_UI/Dialogs/ConfirmationDialog"
import { Location, NavigateFunction, useLocation, useNavigate } from "react-router-dom"
import useRelearnStore from "store/zustand/domain/resources/useRelearnStore"
import useResourceDialogStore from "store/zustand/domain/resources/useResourceDialogStore"
import useConfirmDialogStore from "store/zustand/useConfirmDialogStore"
import { buildResourceDto } from "types/domain/relearn/ResourceDto"
import TestWrapper from "utils/TestWrapper"
import { beforeEach, describe, expect, it } from "vitest"
import ResourceDialog from "./ResourceDialog"

const resource = buildResourceDto({
  id: 42,
  title: "My resource title",
  url: "https://example.com",
})

// exposes the router's current location and navigate function to the tests
const router: { location?: Location; navigate?: NavigateFunction } = {}
function RouterSpy() {
  router.location = useLocation()
  router.navigate = useNavigate()
  return null
}

const renderResourcesPage = () =>
  render(
    <TestWrapper initialEntries={["/resources?foo=bar"]}>
      <ResourceItem resource={resource} />
      <ResourceDialog />
      <ConfirmationDialog />
      <RouterSpy />
    </TestWrapper>
  )

const altClickResource = () =>
  fireEvent.click(screen.getByText(resource.title), { altKey: true })

const findDialogTitleInput = () => screen.findByDisplayValue(resource.title)

const expectDialogClosed = () =>
  waitFor(() => expect(screen.queryByDisplayValue(resource.title)).toBeNull())

describe("<ResourceDialog/> synced with ?openResourceId", () => {
  beforeEach(() => {
    useRelearnStore.setState({ resources: [resource], tags: [] })
    useResourceDialogStore.setState({ initialValue: null })
    useConfirmDialogStore.setState({ confirmDialogIsOpen: false })
  })

  it("alt+click opens the dialog and adds ?openResourceId, keeping other params", async () => {
    renderResourcesPage()

    // mounting without the param must not navigate (no extra history entry)
    expect(router.location?.key).toBe("default")

    altClickResource()

    expect(await findDialogTitleInput())
    expect(router.location?.pathname).toBe("/resources")
    const params = new URLSearchParams(router.location?.search)
    expect(params.get("openResourceId")).toBe("42")
    expect(params.get("foo")).toBe("bar")
  })

  it("browser back closes the dialog and forward reopens it", async () => {
    renderResourcesPage()
    altClickResource()
    await findDialogTitleInput()

    act(() => router.navigate!(-1))

    await expectDialogClosed()
    expect(router.location?.search).toBe("?foo=bar")

    act(() => router.navigate!(1))

    expect(await findDialogTitleInput())
    expect(router.location?.search).toContain("openResourceId=42")
  })

  it("closing the dialog goes back in history instead of pushing a new entry", async () => {
    renderResourcesPage()
    altClickResource()
    const input = await findDialogTitleInput()

    fireEvent.keyDown(input, { key: "Escape" })

    await expectDialogClosed()
    // back to the initial entry -> a later browser back won't reopen the dialog
    expect(router.location?.key).toBe("default")
    expect(router.location?.search).toBe("?foo=bar")
  })

  it("browser back with unsaved changes asks before discarding and keeps the dialog open", async () => {
    renderResourcesPage()
    altClickResource()
    const input = await findDialogTitleInput()

    fireEvent.change(input, { target: { value: "Changed title" } })
    await screen.findByDisplayValue("Changed title")

    act(() => router.navigate!(-1))

    expect(await screen.findByText("Discard changes?"))
    expect(screen.getByDisplayValue("Changed title"))
    await waitFor(() =>
      expect(router.location?.search).toContain("openResourceId=42")
    )

    fireEvent.click(screen.getByText("Yes"))

    await waitFor(() =>
      expect(screen.queryByDisplayValue("Changed title")).toBeNull()
    )
    expect(router.location?.search).toBe("?foo=bar")
  })
})
