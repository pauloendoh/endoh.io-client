import { useSearchParams } from "react-router-dom"
import useResourceDialogStore from "store/zustand/domain/resources/useResourceDialogStore"
import { ResourceDto } from "types/domain/relearn/ResourceDto"
import {
  OPEN_RESOURCE_ID_PARAM,
  openedResourceDialogState,
} from "../useSyncResourceDialogWithUrl/useSyncResourceDialogWithUrl"

// Opens the resource dialog and adds ?openResourceId to the URL,
// so the dialog can be closed/reopened with browser back/forward
export function useOpenResourceDialogWithUrl() {
  const { setInitialValue } = useResourceDialogStore()
  const [, setSearchParams] = useSearchParams()

  return (resource: ResourceDto) => {
    setInitialValue(resource)

    if (!resource.id) return
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current)
        params.set(OPEN_RESOURCE_ID_PARAM, String(resource.id))
        return params
      },
      { state: openedResourceDialogState }
    )
  }
}
