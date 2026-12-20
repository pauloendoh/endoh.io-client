import {
  IconButton,
  ListItemButton,
  ListItemText,
  Tooltip,
} from "@mui/material"
import FlexVCenter from "components/_UI/Flexboxes/FlexVCenter"
import { useDefaultSubmitQuestion } from "hooks/questions/useDefaultSubmitQuestion"
import { useCallback, useMemo } from "react"
import { MdShuffle } from "react-icons/md"
import { useLocation, useNavigate } from "react-router-dom"
import useQuestionDialogStore from "store/zustand/dialogs/useQuestionDialogStore"
import useDocsStore from "store/zustand/domain/useDocsStore"
import { isUnansweredQuestion } from "utils/domain/questions/questionFilters"
import getRandomIntInclusive from "utils/math/getRandomIntInclusive"
import { urls } from "utils/urls"

const UnansweredQuestionsListItem = () => {
  const allNotes = useDocsStore((s) => s.questions)

  const openNoteDialog = useQuestionDialogStore((s) => s.openDialog)

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isSelected = pathname === urls.pages.questions.unanswered

  const notesWithoutAnswer = useMemo(
    () => allNotes.filter(isUnansweredQuestion),
    [allNotes],
  )

  const onSubmit = useDefaultSubmitQuestion()

  const openRandomUnansweredQuestion = useCallback(() => {
    const randomIndex = getRandomIntInclusive(0, notesWithoutAnswer.length - 1)

    openNoteDialog({
      initialValue: notesWithoutAnswer[randomIndex],
      onSubmit,
    })
  }, [notesWithoutAnswer])

  return (
    <ListItemButton
      selected={isSelected}
      onClick={() => navigate(urls.pages.questions.unanswered)}
    >
      <ListItemText>
        <FlexVCenter justifyContent="space-between">
          {notesWithoutAnswer.length} unanswered questions
          {notesWithoutAnswer.length > 0 && (
            <Tooltip title="Open random unanswered question">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation()
                  openRandomUnansweredQuestion()
                }}
              >
                <MdShuffle />
              </IconButton>
            </Tooltip>
          )}
        </FlexVCenter>
      </ListItemText>
    </ListItemButton>
  )
}

export default UnansweredQuestionsListItem
