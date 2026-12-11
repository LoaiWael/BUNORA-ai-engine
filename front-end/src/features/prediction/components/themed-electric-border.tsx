import { useEffect, useState, type ReactNode } from "react"
import ElectricBorder from "@/components/ui/electric-border"
import { useEffectPreferences } from "@/hooks/use-effect-preferences"
import { resolveCssVariablesToHex } from "@/lib/css-color"

export interface ThemedElectricBorderProps {
  children?: ReactNode
  active?: boolean
  borderRadius: number
  className?: string
}

const ELECTRIC_TOKENS = ["--primary", "--chart-4"] as const

export default function ThemedElectricBorder({
  children,
  active = true,
  borderRadius,
  className = "",
}: ThemedElectricBorderProps) {
  const { isDark, prefersReducedMotion, isCoarsePointer } = useEffectPreferences()
  const [colors, setColors] = useState<string[]>(() =>
    resolveCssVariablesToHex(ELECTRIC_TOKENS)
  )

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setColors(resolveCssVariablesToHex(ELECTRIC_TOKENS))
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [isDark])

  const accentColor = colors[0] ?? ""
  const warmGlowColor = colors[1] ?? accentColor

  if (prefersReducedMotion || isCoarsePointer || !accentColor) {
    return <>{children}</>
  }

  return (
    <ElectricBorder
      color={accentColor}
      glowColor={warmGlowColor}
      theme={isDark ? "dark" : "light"}
      borderRadius={borderRadius}
      active={active}
      speed={0.8}
      chaos={0.3}
      spread={0.4}
      thickness={1.2}
      strands={2}
      glow={0.5}
      intensity={0.7}
      arcs={0.5}
      flicker={0.3}
      intro={true}
      interactive={true}
      className={className}
    >
      {children}
    </ElectricBorder>
  )
}
