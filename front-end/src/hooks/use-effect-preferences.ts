import { useEffect, useState } from "react"

function getMatchesMedia(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return window.matchMedia(query).matches
}

function readIsDarkTheme(): boolean {
  if (typeof document === "undefined") {
    return false
  }
  return document.documentElement.classList.contains("dark")
}

export interface EffectPreferences {
  isDark: boolean
  prefersReducedMotion: boolean
  isCoarsePointer: boolean
}

export function useEffectPreferences(): EffectPreferences {
  const [isDark, setIsDark] = useState<boolean>(() => readIsDarkTheme())
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    getMatchesMedia("(prefers-reduced-motion: reduce)")
  )
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() =>
    getMatchesMedia("(pointer: coarse)")
  )

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const pointerQuery = window.matchMedia("(pointer: coarse)")

    const onMotionChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
    }
    const onPointerChange = (event: MediaQueryListEvent) => {
      setIsCoarsePointer(event.matches)
    }

    motionQuery.addEventListener("change", onMotionChange)
    pointerQuery.addEventListener("change", onPointerChange)

    const rafId = window.requestAnimationFrame(() => {
      setIsDark(readIsDarkTheme())
    })
    const observer = new MutationObserver(() => {
      setIsDark(readIsDarkTheme())
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      motionQuery.removeEventListener("change", onMotionChange)
      pointerQuery.removeEventListener("change", onPointerChange)
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  return { isDark, prefersReducedMotion, isCoarsePointer }
}
