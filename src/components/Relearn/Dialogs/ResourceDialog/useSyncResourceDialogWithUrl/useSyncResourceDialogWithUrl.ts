import { useEffect, useRef } from "react"
import {
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from "react-router-dom"
import useRelearnStore from "store/zustand/domain/resources/useRelearnStore"
import useResourceDialogStore from "store/zustand/domain/resources/useResourceDialogStore"

export const OPEN_RESOURCE_ID_PARAM = "openResourceId"

// Marks a history entry that the app itself pushed with ?openResourceId.
// Closing the dialog on such an entry goes back (navigate(-1)) instead of pushing a new entry.
export const openedResourceDialogState = { openedResourceDialog: true }

type Params = {
  isDirty: boolean
  // called when the user presses browser back while the form has unsaved changes
  onBackWhileDirty: () => void
}

// Keeps the resource dialog in sync with ?openResourceId (including browser back/forward)
export function useSyncResourceDialogWithUrl({
  isDirty,
  onBackWhileDirty,
}: Params) {
  const { resources } = useRelearnStore()
  const { setInitialValue } = useResourceDialogStore()

  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()

  const rawOpenResourceId = searchParams.get(OPEN_RESOURCE_ID_PARAM)
  const openResourceId = Number(rawOpenResourceId) || undefined

  // latest values, so callbacks called later (eg: confirm dialog) don't use stale ones
  const latest = useRef({ location, isDirty, onBackWhileDirty })
  latest.current = { location, isDirty, onBackWhileDirty }

  const previousOpenResourceId = useRef<number>()

  const removeParam = () => {
    const { pathname, search } = latest.current.location
    const params = new URLSearchParams(search)
    params.delete(OPEN_RESOURCE_ID_PARAM)
    navigate({ pathname, search: params.toString() }, { replace: true })
  }

  useEffect(() => {
    const previousId = previousOpenResourceId.current
    previousOpenResourceId.current = openResourceId
    const { initialValue } = useResourceDialogStore.getState()

    if (!openResourceId) {
      // 1. invalid value (eg: ?openResourceId=abc) -> remove it without a new history entry
      if (rawOpenResourceId !== null) {
        removeParam()
        return
      }

      // 2. param was removed (eg: browser back) -> close the dialog it had opened
      if (!previousId || initialValue?.id !== previousId) return

      if (latest.current.isDirty && navigationType === "POP") {
        // keeps the dialog open: returns to the entry with the param and asks before discarding
        navigate(1)
        latest.current.onBackWhileDirty()
        return
      }

      setInitialValue(null)
      return
    }

    // 3. already opened (eg: via alt+click or "Edit")
    if (initialValue?.id === openResourceId) return

    // 4. resources not loaded yet
    if (resources.length === 0) return

    const resource = resources.find((r) => r.id === openResourceId)
    if (resource) {
      setInitialValue(resource)
      return
    }

    // 5. resource not found -> remove the param without a new history entry
    removeParam()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawOpenResourceId, resources])

  const closeAndClearParam = () => {
    // closing first, so the effect above doesn't treat the param removal as a browser back
    setInitialValue(null)

    const { search, state } = latest.current.location
    if (!new URLSearchParams(search).has(OPEN_RESOURCE_ID_PARAM)) return

    if ((state as typeof openedResourceDialogState | null)?.openedResourceDialog) {
      navigate(-1)
      return
    }

    removeParam()
  }

  return { closeAndClearParam }
}
