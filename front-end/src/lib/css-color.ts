let scratchCtx: CanvasRenderingContext2D | null = null

function getScratchContext(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") {
    return null
  }
  if (!scratchCtx) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    scratchCtx = canvas.getContext("2d", { willReadFrequently: true })
  }
  return scratchCtx
}

function byteToHex(value: number): string {
  return value.toString(16).padStart(2, "0")
}

export function cssColorToHex(cssColor: string): string | null {
  const trimmed = cssColor.trim()
  if (!trimmed || typeof document === "undefined") {
    return null
  }

  const ctx = getScratchContext()
  if (!ctx) {
    return null
  }

  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "transparent"
  ctx.fillStyle = trimmed
  ctx.fillRect(0, 0, 1, 1)

  const pixel = ctx.getImageData(0, 0, 1, 1).data
  if (pixel[3] === 0) {
    return null
  }

  return `${String.fromCharCode(35)}${byteToHex(pixel[0])}${byteToHex(pixel[1])}${byteToHex(pixel[2])}`
}

export function resolveCssVariablesToHex(variableNames: readonly string[]): string[] {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return []
  }

  const styles = getComputedStyle(document.documentElement)
  const resolved: string[] = []

  for (const name of variableNames) {
    const raw = styles.getPropertyValue(name).trim()
    if (!raw) continue
    const hex = cssColorToHex(raw)
    if (hex) {
      resolved.push(hex)
    }
  }

  return resolved
}
