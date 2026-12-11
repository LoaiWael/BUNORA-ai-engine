import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { Coffee, Thermometer, Sliders, PackageCheck, Sparkles, type LucideIcon } from "lucide-react"
import { FadeIn } from "@/components/animations"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import type { PredictResponse } from "../types"
import { BrewingRecommendationsSkeleton } from "./brewing-recommendations-skeleton"

const ThemedElectricBorder = lazy(() => import("./themed-electric-border"))

interface BrewingRecommendationsProps {
  recommendations: PredictResponse["recommendations"] | null | undefined
  isLoading?: boolean
}

interface RecommendationCardItem {
  key: string
  label: string
  value: string
  icon: LucideIcon
}

function formatRecommendationValue(value: string | null | undefined): string {
  if (!value || !value.trim()) {
    return "—"
  }
  return value
}

export function BrewingRecommendations({
  recommendations,
  isLoading = false,
}: BrewingRecommendationsProps) {
  const boardRef = useRef<HTMLDivElement>(null)
  const [borderRadius, setBorderRadius] = useState(0)
  const hasRecommendations = Boolean(recommendations)

  useEffect(() => {
    const el = boardRef.current
    if (!hasRecommendations || !el) return undefined

    const readRadius = () => {
      const computed = getComputedStyle(el)
      const radius = parseFloat(computed.borderTopLeftRadius) || 0
      setBorderRadius(radius)
    }

    const rafId = window.requestAnimationFrame(readRadius)
    const observer = new ResizeObserver(readRadius)
    observer.observe(el)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [hasRecommendations])

  if (isLoading) {
    return <BrewingRecommendationsSkeleton />
  }

  const cards: RecommendationCardItem[] = recommendations
    ? [
        {
          key: "brewing_method",
          label: "طريقة التحضير",
          value: formatRecommendationValue(recommendations.brewing_method),
          icon: Coffee,
        },
        {
          key: "water_temp",
          label: "درجة حرارة الماء",
          value: formatRecommendationValue(recommendations.water_temp),
          icon: Thermometer,
        },
        {
          key: "grind_note",
          label: "ملاحظات الطحن",
          value: formatRecommendationValue(recommendations.grind_note),
          icon: Sliders,
        },
        {
          key: "storage_tip",
          label: "نصيحة التخزين",
          value: formatRecommendationValue(recommendations.storage_tip),
          icon: PackageCheck,
        },
      ]
    : []

  const cardsBoard = (
    <div
      ref={boardRef}
      className="rounded-2xl border border-border/80 bg-muted/30 p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.key}
              className="glow-card flex h-full flex-col gap-3 rounded-2xl bg-card p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-heading text-sm font-bold text-foreground">
                  {card.label}
                </h3>
              </div>
              <p className="flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {card.value}
              </p>
            </article>
          )
        })}
      </div>
    </div>
  )

  return (
    <FadeIn direction="up" delay={0.08}>
      <section
        aria-labelledby="brewing-recommendations-heading"
        className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7"
      >
        <div className="space-y-1 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <h2
              id="brewing-recommendations-heading"
              className="font-heading text-base font-bold text-foreground sm:text-lg"
            >
              توصيات التحضير والتخزين
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            إرشادات عملية مخصصة لخصائص قهوتك تساعدك على أفضل استخلاص وحفظ للنكهة.
          </p>
        </div>

        {!recommendations ? (
          <Empty className="border border-border bg-muted/20 py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Coffee className="size-5 text-primary" />
              </EmptyMedia>
              <EmptyTitle>قم بتحليل قهوتك أولاً لتظهر التوصيات هنا</EmptyTitle>
              <EmptyDescription>
                بعد إرسال بيانات البن أعلاه، ستظهر توصيات طريقة التحضير وحرارة الماء والطحن والتخزين.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Suspense fallback={cardsBoard}>
            <ThemedElectricBorder active={true} borderRadius={borderRadius}>
              {cardsBoard}
            </ThemedElectricBorder>
          </Suspense>
        )}
      </section>
    </FadeIn>
  )
}
