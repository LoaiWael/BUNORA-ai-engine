import { useEffect, useState } from "react"
import {
  BarChart3,
  CheckCircle2,
  Cpu,
  TrendingDown,
  TrendingUp,
  Workflow,
  Inbox,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import { toast } from "sonner"
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations"
import { ApiErrorState } from "@/components/ui/api-error-state"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { getApiErrorMessage } from "@/lib/api-error"
import { useGetModelsOverviewQuery } from "../api/modelsApi"
import { ModelBenchmarkSkeleton } from "./ModelBenchmarkSkeleton"

const CATEGORY_AR: Record<string, string> = {
  Baseline: "نموذج مرجعي",
  Linear: "خطي",
  Ensemble: "مجمّع",
  Boosting: "تعزيز متدرج",
  Other: "أخرى",
}

const STATUS_AR: Record<string, string> = {
  Baseline: "مرجعي",
  Evaluated: "تم تقييمه",
  "Best Candidate": "الأفضل أداءً",
}

function formatMetric(value: number | null, digits = 2): string {
  return value === null || value === undefined ? "—" : value.toFixed(digits)
}

export function ModelBenchmark() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetModelsOverviewQuery()
  const [activeMetricTab, setActiveMetricTab] = useState<"test_mae" | "cv_mae_mean" | "test_rmse" | "test_r2">("test_mae")
  const [selectedPipelineStep, setSelectedPipelineStep] = useState<number>(1)

  useEffect(() => {
    if (isError && error) {
      toast.error(getApiErrorMessage(error, "تعذر تحميل بيانات تقييم النماذج"))
    }
  }, [isError, error])

  if (isLoading) {
    return <ModelBenchmarkSkeleton />
  }

  if (isError || !data) {
    return (
      <div className="py-10">
        <ApiErrorState
          title="تعذر تحميل مؤشرات النماذج"
          message={getApiErrorMessage(error)}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      </div>
    )
  }

  const { summary, models, pipeline_steps: pipelineSteps } = data

  const chartData = models
    .map((m) => {
      const value = m[activeMetricTab]
      return {
        name: m.name,
        value,
        test_mae: m.test_mae,
        cv_mae_mean: m.cv_mae_mean,
        test_rmse: m.test_rmse,
        test_r2: m.test_r2,
        isBest: m.status === "Best Candidate" || m.name === summary.best_model,
      }
    })
    .filter((item): item is typeof item & { value: number } => item.value !== null)

  const activeStepObj =
    pipelineSteps.find((s) => s.step === selectedPipelineStep) ?? pipelineSteps[0] ?? null

  return (
    <div className="space-y-10 py-8">
      {/* Benchmark Header */}
      <FadeIn direction="up" delay={0.05} duration={0.4}>
        <div className="flex flex-col gap-3 rounded-3xl border border-border bg-gradient-to-br from-card via-card to-secondary/30 p-6 shadow-xs md:p-8">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Cpu className="size-3.5 text-primary" />
            <span>مقارنة الخوارزميات ومؤشرات الأداء</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            مقارنة نماذج التعلم الآلي ومسار التدريب
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            مقارنة تجريبية بين {models.length} نماذج انحدار على بيانات معهد جودة القهوة (CQI) باستخدام التحقق المتقاطع ({summary.cv_folds} طيات) ومجموعة اختبار مستقلة بنسبة {Math.round(summary.test_size * 100)}%.
          </p>
          {summary.feature_columns.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
              <span className="font-semibold text-foreground">خصائص الإدخال:</span>
              {summary.feature_columns.map((col) => (
                <code
                  key={col}
                  dir="ltr"
                  className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-foreground"
                >
                  {col}
                </code>
              ))}
              <span className="mx-1">←</span>
              <span className="font-semibold text-foreground">الهدف:</span>
              <code
                dir="ltr"
                className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono font-semibold text-primary"
              >
                {summary.target_column}
              </code>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Metrics Summary Cards */}
      <StaggerContainer staggerDelay={0.08} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">النموذج الأفضل أداءً</span>
            <CheckCircle2 className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-heading text-xl font-bold text-foreground" dir="ltr">
            {summary.best_model}
          </div>
          <p className="mt-1 truncate text-xs text-muted-foreground" title={summary.best_hyperparameters} dir="ltr">
            {summary.best_hyperparameters || "أقل خطأ على مجموعة الاختبار"}
          </p>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">متوسط الخطأ المطلق (Test MAE)</span>
            <TrendingDown className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-heading text-xl font-bold text-foreground">
            {summary.test_mae.toFixed(4)} نقطة
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            تحسن بنسبة {summary.mae_improvement_pct.toFixed(2)}% مقارنةً بالمرجعي ({summary.baseline_mae.toFixed(2)})
          </p>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">جذر متوسط مربع الخطأ (RMSE)</span>
            <TrendingDown className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-heading text-xl font-bold text-foreground">
            {summary.test_rmse.toFixed(4)} نقطة
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            يقيس حساسية النموذج للفروق الكبيرة
          </p>
        </StaggerItem>

        <StaggerItem className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">معامل التحديد (Test R²)</span>
            <TrendingUp className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-heading text-xl font-bold text-foreground" dir="ltr">
            {summary.test_r2.toFixed(4)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            نسبة التباين المفسّر على بيانات الاختبار
          </p>
        </StaggerItem>
      </StaggerContainer>

      {/* Comparative Performance Chart */}
      <FadeIn direction="up" delay={0.12}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-primary" />
                <h2 className="font-heading text-base font-bold text-foreground">
                  مقارنة بصرية لمؤشرات التقييم
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                أداء النماذج المقيّمة وفق المؤشر المختار
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => setActiveMetricTab("test_mae")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  activeMetricTab === "test_mae"
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Test MAE
              </button>
              <button
                type="button"
                onClick={() => setActiveMetricTab("cv_mae_mean")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  activeMetricTab === "cv_mae_mean"
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                CV MAE
              </button>
              <button
                type="button"
                onClick={() => setActiveMetricTab("test_rmse")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  activeMetricTab === "test_rmse"
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Test RMSE
              </button>
              <button
                type="button"
                onClick={() => setActiveMetricTab("test_r2")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  activeMetricTab === "test_r2"
                    ? "bg-card text-foreground shadow-xs ring-1 ring-border font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Test R²
              </button>
            </div>
          </div>

          {chartData.length === 0 ? (
            <Empty className="my-6 border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد قيم رقمية متاحة لهذا المؤشر</EmptyTitle>
                <EmptyDescription>
                  اختر مؤشراً آخر لعرض مقارنة النماذج المتوفرة.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="mt-6 h-72 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const row = payload[0].payload
                        return (
                          <div
                            className="rounded-xl border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md"
                            dir="rtl"
                          >
                            <span className="block font-bold" dir="ltr">
                              {row.name}
                            </span>
                            <div className="mt-1.5 space-y-1">
                              <div>
                                CV MAE: <strong className="font-mono">{formatMetric(row.cv_mae_mean, 4)}</strong>
                              </div>
                              <div>
                                Test MAE: <strong className="font-mono">{formatMetric(row.test_mae, 4)}</strong>
                              </div>
                              <div>
                                Test RMSE: <strong className="font-mono">{formatMetric(row.test_rmse, 4)}</strong>
                              </div>
                              <div>
                                Test R²: <strong className="font-mono">{formatMetric(row.test_r2, 4)}</strong>
                              </div>
                            </div>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        className={
                          entry.isBest
                            ? "fill-primary"
                            : "fill-muted-foreground/40 hover:fill-muted-foreground/70"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="mt-2 text-center text-xs text-muted-foreground">
            العمود المميز يمثل النموذج المختار ({summary.best_model}) المعتمد في التقدير.
          </p>
        </div>
      </FadeIn>

      {/* Model Benchmark Table */}
      <FadeIn direction="up" delay={0.16}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                جدول نتائج التقييم التفصيلي
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                مقارنة نتائج التحقق المتقاطع ({summary.cv_folds} طيات) وبيانات الاختبار
              </p>
            </div>
            <span className="font-mono text-xs text-muted-foreground" dir="ltr">
              Random State = {summary.random_state}
            </span>
          </div>

          {models.length === 0 ? (
            <Empty className="border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد نماذج مسجلة</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-border bg-muted/35 text-[11px] text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start font-bold">اسم النموذج</th>
                    <th className="px-4 py-3 text-start font-bold">الفئة</th>
                    <th className="px-4 py-3 text-start font-bold">CV MAE</th>
                    <th className="px-4 py-3 text-start font-bold">Test MAE</th>
                    <th className="px-4 py-3 text-start font-bold">Test RMSE</th>
                    <th className="px-4 py-3 text-start font-bold">Test R²</th>
                    <th className="px-4 py-3 text-start font-bold">المعاملات المضبوطة</th>
                    <th className="px-4 py-3 text-start font-bold">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {models.map((m) => (
                    <tr
                      key={m.name}
                      className={`transition-colors hover:bg-muted/30 ${
                        m.status === "Best Candidate" ? "bg-primary/6 font-medium" : ""
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-foreground" dir="ltr">
                        {m.name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <span className="rounded-md bg-secondary/80 px-2 py-0.5 text-[11px] text-secondary-foreground">
                          {CATEGORY_AR[m.category] ?? m.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono" dir="ltr">
                        {m.cv_mae_mean !== null
                          ? m.cv_mae_std !== null
                            ? `${m.cv_mae_mean.toFixed(4)} ± ${m.cv_mae_std.toFixed(4)}`
                            : m.cv_mae_mean.toFixed(4)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-foreground" dir="ltr">
                        {formatMetric(m.test_mae, 4)}
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground" dir="ltr">
                        {formatMetric(m.test_rmse, 4)}
                      </td>
                      <td className="px-4 py-3 font-mono text-foreground" dir="ltr">
                        {formatMetric(m.test_r2, 4)}
                      </td>
                      <td
                        className="max-w-xs truncate px-4 py-3 font-mono text-[11px] text-muted-foreground"
                        title={m.hyperparameters}
                        dir="ltr"
                      >
                        {m.hyperparameters || "—"}
                      </td>
                      <td className="px-4 py-3">
                        {m.status === "Best Candidate" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground">
                            <CheckCircle2 className="size-3" />
                            <span>{STATUS_AR[m.status]}</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            {STATUS_AR[m.status] ?? m.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Interactive Training Pipeline Workflow */}
      <FadeIn direction="up" delay={0.2}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-6 flex flex-col gap-1 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Workflow className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                مراحل خط التدريب المتكامل ({pipelineSteps.length} مرحلة)
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              استعرض كل خطوة من خطوات بناء النموذج من قراءة البيانات حتى التصدير.
            </p>
          </div>

          {!activeStepObj ? (
            <Empty className="border border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Inbox className="size-5 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>لا توجد خطوات مسجلة</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {pipelineSteps.map((s) => {
                  const isSelected = activeStepObj.step === s.step
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setSelectedPipelineStep(s.step)}
                      className={`flex flex-col items-start rounded-xl border p-3 text-start transition-all ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground font-bold shadow-xs"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      }`}
                    >
                      <span
                        className={`text-[10px] font-bold ${
                          isSelected ? "text-primary-foreground/85" : "text-muted-foreground"
                        }`}
                      >
                        المرحلة {s.step}
                      </span>
                      <span className="mt-1 w-full truncate text-xs">
                        {s.arabic_title || s.title}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-2xl border border-border bg-muted/25 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {activeStepObj.step}
                    </span>
                    <span className="font-heading text-sm font-bold text-foreground">
                      {activeStepObj.arabic_title}
                    </span>
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground" dir="ltr">
                      {activeStepObj.title}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    المخرج:{" "}
                    <code className="font-mono font-semibold text-foreground" dir="ltr">
                      {activeStepObj.output_artifact}
                    </code>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm" dir="ltr">
                  {activeStepObj.description}
                </p>
              </div>
            </>
          )}
        </div>
      </FadeIn>
    </div>
  )
}
