import { useEffect } from "react"
import {
  Database,
  Globe2,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Inbox,
} from "lucide-react"
import { toast } from "sonner"
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations"
import { ApiErrorState } from "@/components/ui/api-error-state"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { getApiErrorMessage } from "@/lib/api-error"
import { useGetDatasetOverviewQuery } from "../api/datasetApi"
import { DatasetExplorerSkeleton } from "./DatasetExplorerSkeleton"
import { DatasetSamplesSection } from "./DatasetSamplesSection"

export function DatasetExplorer() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetDatasetOverviewQuery(8)

  useEffect(() => {
    if (isError && error) {
      toast.error(getApiErrorMessage(error, "تعذر تحميل إحصائيات قاعدة البيانات"))
    }
  }, [isError, error])

  if (isLoading) {
    return <DatasetExplorerSkeleton />
  }

  if (isError || !data) {
    return (
      <div className="py-10">
        <ApiErrorState
          title="تعذر تحميل بيانات CQI"
          message={getApiErrorMessage(error)}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      </div>
    )
  }

  const {
    stats,
    excluded_sensory_features: excludedFeatures,
    top_origins: topOrigins,
    processing_breakdown: processingBreakdown,
  } = data

  return (
    <div className="space-y-10 py-8">
      {/* Header */}
      <FadeIn direction="up" delay={0.05} duration={0.4}>
        <div className="flex flex-col gap-2 rounded-3xl border border-border bg-gradient-to-br from-card via-card to-secondary/30 p-6 shadow-xs md:p-8">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Database className="size-3.5 text-primary" />
            <span>قاعدة بيانات معهد جودة القهوة (CQI)</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            استكشاف البيانات وتدقيق الخصائص
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            نظرة تحليلية على السجلات التاريخية التي درّبت عليها منصة بُنورا، وتشمل الخصائص الزراعية والجغرافية وطرق المعالجة ونتائج التقييم.
          </p>
        </div>
      </FadeIn>

      {/* Dataset Core Statistics */}
      <StaggerContainer staggerDelay={0.06} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">إجمالي العينات</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground">
            {stats.total_records}
          </div>
          <span className="text-[11px] text-muted-foreground">تقييم تاريخي مسجل</span>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">بن Arabica</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground">
            {stats.arabica_count}
          </div>
          <span className="text-[11px] font-semibold text-primary">
            {stats.arabica_percentage.toFixed(1)}% من البيانات
          </span>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">بن Robusta</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground">
            {stats.robusta_count}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {stats.robusta_percentage.toFixed(1)}% من البيانات
          </span>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">دول المنشأ</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground">
            {stats.origin_count}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {stats.variety_count} سلالة نباتية
          </span>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">متوسط التقييم</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground">
            {stats.average_cup_score.toFixed(2)}
          </div>
          <span className="text-[11px] font-medium text-secondary-foreground">
            الوسيط: {stats.median_cup_score.toFixed(2)}
          </span>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-xs text-muted-foreground">نطاق الدرجات</span>
          <div className="mt-1 font-mono text-2xl font-bold text-foreground" dir="ltr">
            {stats.min_cup_score.toFixed(1)}–{stats.max_cup_score.toFixed(1)}
          </div>
          <span className="text-[11px] text-muted-foreground">
            {stats.processing_methods_count} طرق معالجة
          </span>
        </StaggerItem>
      </StaggerContainer>

      {/* Target Leakage Prevention Deep-Dive */}
      <FadeIn direction="up" delay={0.12}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-6 flex flex-col gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-5 text-destructive" />
              <h2 className="font-heading text-base font-bold text-foreground">
                الخصائص الحسية المستبعدة لمنع تسرب الهدف ({excludedFeatures.length})
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              لأن درجة <code className="font-mono text-foreground" dir="ltr">Total.Cup.Points</code> هي مجموع درجات التذوق الحسي، تستبعد بُنورا هذه الأعمدة بالكامل لتحاكي التقييم الحقيقي قبل تحضير القهوة.
            </p>
          </div>

          {excludedFeatures.length === 0 ? (
            <Empty className="border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد خصائص مستبعدة مسجلة</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {excludedFeatures.map((feat) => (
                <div
                  key={feat.name}
                  className="flex flex-col justify-between rounded-xl border border-border bg-muted/30 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">
                        {feat.title_ar}
                      </span>
                      <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-bold text-destructive">
                        مستبعد
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-muted-foreground" dir="ltr">
                      {feat.name}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      {feat.reason_ar || feat.reason}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <ShieldCheck className="size-3 text-primary" />
                    <span>تقييم لاحق للتذوق</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeIn>

      {/* Two-Column Grid: Origins & Processing Methods */}
      <StaggerContainer staggerDelay={0.1} className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <StaggerItem className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Globe2 className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                أبرز الدول المنتجة في البيانات
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              التمثيل ومتوسط النقاط
            </span>
          </div>

          {topOrigins.length === 0 ? (
            <Empty className="border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد بيانات دول منشأ</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-3">
              {topOrigins.map((orig) => (
                <div
                  key={orig.country}
                  className="flex items-center justify-between rounded-xl border border-border p-3.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-foreground" dir="ltr">
                      {orig.country}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {orig.count} عينة مسجلة
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="font-mono font-bold text-foreground">
                      {orig.avg_score.toFixed(2)} نقطة
                    </div>
                    <span className="text-[10px] font-medium text-primary">
                      متوسط تقييم الكوب
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                توزيع طرق المعالجة بعد الحصاد
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              النسبة ومتوسط الدرجة
            </span>
          </div>

          {processingBreakdown.length === 0 ? (
            <Empty className="border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد بيانات طرق معالجة</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-3">
              {processingBreakdown.map((pm) => (
                <div
                  key={pm.method}
                  className="space-y-2 rounded-xl border border-border p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground" dir="ltr">
                      {pm.method}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        {pm.count} عينة • متوسط {pm.avg_score.toFixed(2)}
                      </span>
                      <span className="font-mono font-bold text-primary" dir="ltr">
                        {pm.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {pm.description_ar}
                  </p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, Math.max(0, pm.percentage))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </StaggerItem>
      </StaggerContainer>

      {/* Paginated & Filterable Sample Records Table */}
      <DatasetSamplesSection />
    </div>
  )
}
