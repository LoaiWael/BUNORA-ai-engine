import { useEffect } from "react"

const DEFAULT_TITLE = "BUNORA | منصة ذكاء القهوة"

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title ? `BUNORA | ${title}` : DEFAULT_TITLE

    return () => {
      document.title = previousTitle
    }
  }, [title])
}
