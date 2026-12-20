import { SxProps, Theme } from "@mui/material"

// Base look of the questions tables (deck table and unanswered/to-refine lists)
export const questionsTableSx = {
  minWidth: 240,
  "& .MuiTableCell-root": {
    padding: 1,
    borderBottom: "1px solid rgb(255 255 255 / 0.1)",
  },
  "& .MuiTableHead-root .MuiTableCell-root": {
    background: "#232323",
  },
} satisfies SxProps<Theme>
