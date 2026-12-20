import {
  CssBaseline,
  StyledEngineProvider,
  Theme,
  ThemeProvider,
} from "@mui/material"
import { QueryClientProvider } from "@tanstack/react-query"
import Snackbars from "components/_UI/SnackBars/Snackbars"
import { BrowserRouter, MemoryRouter } from "react-router-dom"
import { myQueryClient } from "./consts/myQueryClient"
import theme from "./consts/theme"

declare module "@mui/styles/defaultTheme" {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface DefaultTheme extends Theme {}
}

type Props = {
  children: React.ReactNode
  // when passed, uses a MemoryRouter (lets tests control history: back/forward)
  initialEntries?: string[]
}

const TestWrapper = (props: Props) => {
  const content = (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={myQueryClient}>
          <CssBaseline />

          {props.children}

          <Snackbars />
        </QueryClientProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  )

  if (props.initialEntries)
    return (
      <MemoryRouter initialEntries={props.initialEntries}>
        {content}
      </MemoryRouter>
    )

  return <BrowserRouter>{content}</BrowserRouter>
}

export default TestWrapper
