import { lazy, Suspense, useState, useEffect } from "react"
import { Outlet } from "react-router"
import { Toaster } from "sonner"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"

const ThemedSplashCursor = lazy(
  () => import("@/components/effects/themed-splash-cursor")
)

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return (
        window.matchMedia("(prefers-color-scheme: dark)").matches ||
        document.documentElement.classList.contains("dark")
      )
    }
    return false
  })

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [isDark])

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Toaster dir="rtl" position="top-center" richColors />

      <Navbar isDark={isDark} toggleTheme={toggleTheme} />

      <main className="flex-1 overflow-x-clip">
        <Outlet />
      </main>

      <Footer />

      <Suspense fallback={null}>
        <ThemedSplashCursor isDark={isDark} />
      </Suspense>
    </div>
  )
}
