import {
  Container,
  Link,
  Paper,
  Table,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import LoadingPage from "components/_common/LoadingPage/LoadingPage"
import { TBody, TD, THead, TR } from "components/_UI/Table/MyTableWrappers"
import { useDefaultSubmitQuestion } from "hooks/questions/useDefaultSubmitQuestion"
import { useEffect, useMemo } from "react"
import { Link as RouterLink } from "react-router-dom"
import useQuestionDialogStore from "store/zustand/dialogs/useQuestionDialogStore"
import useDocsStore from "store/zustand/domain/useDocsStore"
import {
  QuestionListType,
  filterQuestionsByListType,
} from "utils/domain/questions/questionFilters"
import { urls } from "utils/urls"
import { questionsTableSx } from "../questionsTableSx"

interface Props {
  listType: QuestionListType
}

const titleByListType: Record<QuestionListType, string> = {
  unanswered: "Unanswered questions",
  "to-refine": "Questions to refine",
}

const QuestionsListContent = (props: Props) => {
  const [questions, docs, hasLoadedQuestions] = useDocsStore((s) => [
    s.questions,
    s.docs,
    s.hasLoadedQuestions,
  ])
  const openQuestionDialog = useQuestionDialogStore((s) => s.openDialog)
  const defaultSubmit = useDefaultSubmitQuestion()

  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"))

  const filteredQuestions = useMemo(
    () =>
      filterQuestionsByListType(questions, props.listType).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    [questions, props.listType],
  )

  const docTitleById = useMemo(
    () => new Map(docs.map((doc) => [doc.id, doc.title])),
    [docs],
  )

  const title = `${filteredQuestions.length} ${titleByListType[props.listType]}`

  // unanswered questions have no answer by definition, so the Notes column would always be empty
  const showNotes = props.listType !== "unanswered"
  const columnCount = (isSmallScreen ? 0 : 1) + (showNotes ? 3 : 2)

  useEffect(() => {
    document.title = titleByListType[props.listType]
  }, [props.listType])

  if (!hasLoadedQuestions) return <LoadingPage />

  return (
    <Container>
      <Typography variant="h4">{title}</Typography>

      <Paper sx={{ mt: 3 }}>
        <TableContainer sx={{ maxHeight: "calc(100vh - 240px)" }}>
          <Table
            stickyHeader
            size="small"
            sx={[
              questionsTableSx,
              {
                "& .MuiTableCell-root": { fontSize: 13, verticalAlign: "top" },
                "& .MuiTableHead-root .MuiTableCell-root": {
                  fontWeight: "bold",
                },
              },
            ]}
          >
            <THead>
              <TR>
                {!isSmallScreen && <TD align="center">#</TD>}
                <TD>Question</TD>
                {showNotes && <TD>Notes</TD>}
                <TD>Deck</TD>
              </TR>
            </THead>

            <TBody>
              {filteredQuestions.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={columnCount}
                    align="center"
                    sx={{ opacity: 0.75 }}
                  >
                    No questions
                  </TableCell>
                </TableRow>
              )}
              {filteredQuestions.map((question, index) => (
                <TableRow
                  key={question.id}
                  hover
                  sx={{ cursor: "pointer" }}
                  onClick={() =>
                    openQuestionDialog({
                      initialValue: question,
                      onSubmit: defaultSubmit,
                    })
                  }
                >
                  {!isSmallScreen && (
                    <TableCell align="center">{index + 1}</TableCell>
                  )}
                  <TableCell
                    sx={{
                      width: showNotes ? "40%" : "75%",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {question.question.trim().length > 0 ? (
                      question.question
                    ) : (
                      <i style={{ opacity: 0.75 }}>Insert question</i>
                    )}
                  </TableCell>
                  {showNotes && (
                    <TableCell
                      sx={{
                        width: "45%",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {question.description}
                    </TableCell>
                  )}
                  <TableCell>
                    <Link
                      component={RouterLink}
                      to={urls.pages.questions.deckId(question.docId)}
                      onClick={(e) => e.stopPropagation()}
                      color="inherit"
                      underline="hover"
                    >
                      {docTitleById.get(question.docId)}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  )
}

export default QuestionsListContent
