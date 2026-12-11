import { useEffect, useState } from "react"
import SplashCursor from "@/components/ui/splash-cursor"
import { resolveCssVariablesToHex } from "@/lib/css-color"

interface ThemedSplashCursorProps {
  isDark: boolean
}

const COFFEE_PALETTE_TOKENS = [
  "--primary",
  "--chart-4",
  "--chart-2",
  "--accent",
] as const

function getMatchesMedia(query: string): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return window.matchMedia(query).matches
}

export default function ThemedSplashCursor({ isDark }: ThemedSplashCursorProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    getMatchesMedia("(prefers-reduced-motion: reduce)")
  )
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() =>
    getMatchesMedia("(pointer: coarse)")
  )
  const [colors, setColors] = useState<string[]>(() =>
    resolveCssVariablesToHex(COFFEE_PALETTE_TOKENS)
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

    return () => {
      motionQuery.removeEventListener("change", onMotionChange)
      pointerQuery.removeEventListener("change", onPointerChange)
    }
  }, [])

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setColors(resolveCssVariablesToHex(COFFEE_PALETTE_TOKENS))
    })

    const observer = new MutationObserver(() => {
      setColors(resolveCssVariablesToHex(COFFEE_PALETTE_TOKENS))
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [isDark])

  if (prefersReducedMotion || isCoarsePointer || colors.length === 0) {
    return null
  }

  return (
    <SplashCursor
      colors={colors}
      rainbow={false}
      theme={isDark ? "dark" : "light"}
      intensity={0.65}
      size={0.8}
      trail={0.8}
      shading={1}
      glow={isDark ? 0.14 : 0.06}
      quality="medium"
      clickSplash={true}
      intro={false}
      zIndex={30}
    />
  )
}
