import { useEffect } from "react"
import { BarChart3, Activity, Globe2, Clock, Inbox } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts"
import { toast } from "sonner"
import { FadeIn } from "@/components/animations"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiErrorState } from "@/components/ui/api-error-state"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { getApiErrorMessage } from "@/lib/api-error"
import { useGetPredictStatsQuery } from "../api/predictionApi"

const TIER_AR_LABELS: Record<string, string> = {
  "Specialty Grade": "درجة مختصة",
  "Premium Grade": "درجة فاخرة",
  "Commercial Grade": "درجة تجارية",
}

function PredictionStatsSkeleton() {
  return (
    <div className="space-y-6 rounded-2xl border border-border bg-card p-6" aria-busy="true">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-20 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  )
}

export function PredictionStatsPanel() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetPredictStatsQuery()

  useEffect(() => {
    if (isError && error) {
      toast.error(getApiErrorMessage(error, "تعذر تحميل إحصائيات التقييم"))
    }
  }, [isError, error])

  if (isLoading) {
    return <PredictionStatsSkeleton />
  }

  if (isError || !data) {
    return (
      <ApiErrorState
        title="تعذر تحميل إحصائيات الجلسة والبيانات المرجعية"
        message={getApiErrorMessage(error)}
        onRetry={() => refetch()}
        isRetrying={isFetching}
      />
    )
  }

  const { dataset_benchmarks: benchmarks, session_stats: session } = data

  return (
    <FadeIn direction="up" delay={0.1}>
      <section className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Activity className="size-4 text-primary" />
            <h2 className="font-heading text-base font-bold text-foreground">
              إحصائيات الجلسة والمؤشرات المرجعية
            </h2>
          </div>
          <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground" dir="ltr">
            {data.model_name} • ±{data.confidence_margin.toFixed(2)} MAE
          </span>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-muted/25 p-4">
            <span className="text-xs text-muted-foreground">تقديرات هذه الجلسة</span>
            <div className="mt-1 font-mono text-2xl font-bold text-foreground">
              {session.total_predictions}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/25 p-4">
            <span className="text-xs text-muted-foreground">متوسط تقديرات الجلسة</span>
            <div className="mt-1 font-mono text-2xl font-bold text-primary">
              {session.average_predicted_score !== null
                ? session.average_predicted_score.toFixed(2)
                : "—"}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-muted/25 p-4">
            <span className="text-xs text-muted-foreground">متوسط بيانات CQI</span>
            <div className="mt-1 font-mono text-2xl font-bold text-foreground">
              {benchmarks.average_score.toFixed(2)}
            </div>
            <span className="text-[11px] text-muted-foreground">
              من {benchmarks.total_samples} عينة
            </span>
          </div>

          <div className="rounded-xl border border-border bg-muted/25 p-4">
            <span className="text-xs text-muted-foreground">الوسيط ونطاق CQI</span>
            <div className="mt-1 font-mono text-xl font-bold text-foreground">
              {benchmarks.median_score.toFixed(2)}
            </div>
            <span className="text-[11px] text-muted-foreground" dir="ltr">
              {benchmarks.min_score.toFixed(1)} – {benchmarks.max_score.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Score Distribution & Tier Distribution */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-background/60 p-4">
            <div className="mb-3 flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" />
              <h3 className="font-heading text-sm font-bold text-foreground">
                توزيع درجات الكوب في بيانات CQI
              </h3>
            </div>
            {benchmarks.score_distribution.length === 0 ? (
              <Empty className="py-8">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Inbox className="size-4 text-muted-foreground" />
                  </EmptyMedia>
                  <EmptyTitle>لا توجد بيانات توزيع</EmptyTitle>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={benchmarks.score_distribution}
                    margin={{ top: 8, right: 8, left: -16, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                    <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const row = payload[0].payload
                          return (
                            <div
                              className="rounded-lg border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-md"
                              dir="rtl"
                            >
                              <div>
                                النطاق: <strong dir="ltr">{row.range}</strong>
                              </div>
                              <div>
                                عدد العينات: <strong>{row.count}</strong>
                              </div>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="count" className="fill-primary" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Tier Distribution + Top Predicted Origins */}
          <div className="space-y-4 rounded-xl border border-border bg-background/60 p-4">
            <div>
              <h3 className="mb-3 font-heading text-sm font-bold text-foreground">
                توزيع فئات الجودة في قاعدة البيانات
              </h3>
              <div className="space-y-2.5 text-xs">
                {benchmarks.tier_distribution.map((td) => (
                  <div key={td.tier} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {TIER_AR_LABELS[td.tier] ?? td.tier}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {td.count} ({td.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, Math.max(0, td.percentage))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {session.top_predicted_origins.length > 0 && (
              <div className="border-t border-border pt-3">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Globe2 className="size-3.5 text-primary" />
                  <span>أكثر الدول التي تم تحليلها في الجلسة</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {session.top_predicted_origins.map((origin) => (
                    <span
                      key={origin.country}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs"
                    >
                      <span className="font-medium text-foreground" dir="ltr">
                        {origin.country}
                      </span>
                      <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary">
                        {origin.count}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Session Predictions */}
        <div className="border-t border-border pt-4">
          <div className="mb-3 flex items-center gap-2">
            <Clock className="size-4 text-primary" />
            <h3 className="font-heading text-sm font-bold text-foreground">
              أحدث التقديرات في الجلسة
            </h3>
          </div>

          {session.recent_predictions.length === 0 ? (
            <Empty className="border border-border py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-4 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لم تُجرَ أي تقديرات بعد في هذه الجلسة</EmptyTitle>
                <EmptyDescription>
                  عند إرسال نموذج التحليل أعلاه، ستظهر أحدث النتائج هنا مباشرة.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {session.recent_predictions.map((item, idx) => (
                <div
                  key={`${item.timestamp}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-border bg-background/70 p-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="truncate font-bold text-foreground" dir="ltr">
                      {item.country_of_origin} • {item.species}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground" dir="ltr">
                      {item.variety ?? "—"} • {item.processing_method ?? "—"}
                    </div>
                  </div>
                  <div className="shrink-0 text-end">
                    <div className="font-mono text-sm font-bold text-primary">
                      {item.predicted_total_cup_points.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {TIER_AR_LABELS[item.tier] ?? item.tier}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </FadeIn>
  )
}
