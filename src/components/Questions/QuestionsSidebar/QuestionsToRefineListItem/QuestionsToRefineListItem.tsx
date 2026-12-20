import {
  IconButton,
  ListItem,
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
import {
  isQuestionToRefine,
  isUnansweredQuestionToRefine,
} from "utils/domain/questions/questionFilters"
import getRandomIntInclusive from "utils/math/getRandomIntInclusive"
import { urls } from "utils/urls"

interface Props {
  type: "to-refine" | "both-types"
}

const QuestionsToRefineListItem = ({ ...props }: Props) => {
  const allNotes = useDocsStore((s) => s.questions)

  const [openNoteDialog] = useQuestionDialogStore((s) => [s.openDialog])

  const filteredQuestions = useMemo(() => {
    if (props.type === "to-refine") {
      return allNotes.filter(isQuestionToRefine)
    }

    return allNotes.filter(isUnansweredQuestionToRefine)
  }, [allNotes, props.type])

  const defaultSubmit = useDefaultSubmitQuestion()

  const openRandomQuestionToRefine = useCallback(() => {
    const randomIndex = getRandomIntInclusive(0, filteredQuestions.length - 1)
    openNoteDialog({
      initialValue: filteredQuestions[randomIndex],
      onSubmit: defaultSubmit,
    })
  }, [filteredQuestions])

  const label = useMemo(() => {
    if (props.type === "to-refine") {
      return "questions to refine"
    }

    return "both"
  }, [props.type])

  const tooltipTitle = useMemo(() => {
    if (props.type === "to-refine") {
      return "Open random question to refine"
    }

    return "Open random question to refine or unanswered"
  }, [props.type])

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isClickable = props.type === "to-refine"
  const isSelected = isClickable && pathname === urls.pages.questions.toRefine

  const content = (
    <ListItemText>
      <FlexVCenter justifyContent="space-between">
        {filteredQuestions.length} {label}
        {filteredQuestions.length > 0 && (
          <Tooltip title={tooltipTitle}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                openRandomQuestionToRefine()
              }}
            >
              <MdShuffle />
            </IconButton>
          </Tooltip>
        )}
      </FlexVCenter>
    </ListItemText>
  )

  if (!isClickable) return <ListItem>{content}</ListItem>

  return (
    <ListItemButton
      selected={isSelected}
      onClick={() => navigate(urls.pages.questions.toRefine)}
    >
      {content}
    </ListItemButton>
  )
}

export default QuestionsToRefineListItem
