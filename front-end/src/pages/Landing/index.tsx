import { useEffect } from "react"
import { useLocation } from "react-router"
import { LandingView } from "@/features/landing/components/LandingView"
import { useDocumentTitle } from "@/hooks/use-document-title"

export default function LandingPage() {
  useDocumentTitle()
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1)
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
    }
  }, [location.hash])

  return <LandingView />
}
