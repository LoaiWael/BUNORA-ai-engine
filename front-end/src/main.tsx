import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { AnimateUIProvider } from "@animate-ui/react/provider"
import { RouterProvider } from "react-router"
import { store } from "@/store"
import { router } from "@/router"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <AnimateUIProvider checkAnimation="draw">
        <RouterProvider router={router} />
      </AnimateUIProvider>
    </Provider>
  </StrictMode>
)
