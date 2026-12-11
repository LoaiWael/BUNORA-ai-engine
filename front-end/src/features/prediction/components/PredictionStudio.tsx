import { useEffect, useState } from "react"
import {
  Coffee,
  Sparkles,
  Mountain,
  Droplet,
  ShieldCheck,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  Sliders,
  HelpCircle,
  BarChart2,
} from "lucide-react"
import { toast } from "sonner"
import { FadeIn, ScaleIn } from "@/components/animations"
import { ApiErrorState } from "@/components/ui/api-error-state"
import { ComboboxField } from "@/components/ui/combobox-field"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { getApiErrorMessage } from "@/lib/api-error"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  useGetPredictOptionsQuery,
  useGetPredictStatsQuery,
  usePredictQualityMutation,
} from "../api/predictionApi"
import {
  setLastInput,
  setPredictionResult,
  setSelectedPresetId,
} from "../store/predictionSlice"
import type { CoffeePresetDto, PredictRequest } from "../types"
import { PredictionStudioSkeleton } from "./PredictionStudioSkeleton"
import { BrewingRecommendations } from "./BrewingRecommendations"
import { PredictionStatsPanel } from "./PredictionStatsPanel"

const TIER_AR_LABELS: Record<string, string> = {
  "Specialty Grade": "درجة مختصة (Specialty Grade)",
  "Premium Grade": "درجة فاخرة (Premium Grade)",
  "Commercial Grade": "درجة تجارية (Commercial Grade)",
}

function InfoTooltip({ text, label }: { text: string; label: string }) {
  return (
    <TooltipProvider delay={150}>
      <Tooltip>
        <TooltipTrigger
          type="button"
          aria-label={label}
          className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <HelpCircle className="size-3.5" />
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6} className="max-w-xs leading-relaxed">
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function formatDelta(value: number): string {
  const rounded = value.toFixed(2)
  return value >= 0 ? `+${rounded}` : rounded
}

export function PredictionStudio() {
  const dispatch = useAppDispatch()
  const { latestResult, lastInput, selectedPresetId } = useAppSelector(
    (state) => state.prediction
  )

  const {
    data: options,
    isLoading: isOptionsLoading,
    isFetching: isOptionsFetching,
    isError: isOptionsError,
    error: optionsError,
    refetch: refetchOptions,
  } = useGetPredictOptionsQuery()

  const { data: statsData } = useGetPredictStatsQuery()
  const [predictQuality, { isLoading: isPredicting }] = usePredictQualityMutation()

  const [formData, setFormData] = useState<PredictRequest | null>(lastInput)
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)

  useEffect(() => {
    if (isOptionsError && optionsError) {
      toast.error(getApiErrorMessage(optionsError, "تعذر تحميل خيارات القهوة"))
    }
  }, [isOptionsError, optionsError])

  if (isOptionsLoading) {
    return <PredictionStudioSkeleton />
  }

  if (isOptionsError || !options) {
    return (
      <div className="space-y-8 py-8">
        <ApiErrorState
          title="تعذر تحميل استوديو تحليل القهوة"
          message={getApiErrorMessage(optionsError)}
          onRetry={() => refetchOptions()}
          isRetrying={isOptionsFetching}
        />
      </div>
    )
  }

  const activePresetId =
    selectedPresetId ?? (!formData ? (options.presets[0]?.id ?? null) : null)

  const activeForm: PredictRequest = formData ?? options.presets[0]?.metadata ?? {
    species: options.species[0] ?? "",
    country_of_origin: options.countries[0] ?? "",
    variety: options.varieties[0] ?? "",
    processing_method: options.processing_methods[0] ?? "",
    altitude: null,
    moisture: null,
    category_one_defects: 0,
    category_two_defects: 0,
  }

  const updateForm = (next: PredictRequest) => {
    setFormData(next)
    dispatch(setLastInput(next))
  }

  const handleApplyPreset = (preset: CoffeePresetDto) => {
    dispatch(setSelectedPresetId(preset.id))
    updateForm(preset.metadata)
  }

  const handleReset = () => {
    const firstPreset = options.presets[0]
    if (firstPreset) {
      handleApplyPreset(firstPreset)
      return
    }
    dispatch(setSelectedPresetId(null))
    updateForm({
      species: options.species[0] ?? "",
      country_of_origin: options.countries[0] ?? "",
      variety: options.varieties[0] ?? "",
      processing_method: options.processing_methods[0] ?? "",
      altitude: null,
      moisture: null,
      category_one_defects: 0,
      category_two_defects: 0,
    })
  }

  const handlePredict = async () => {
    setHasAttemptedSubmit(true)
    if (!activeForm.species.trim() || !activeForm.country_of_origin.trim()) {
      toast.error("يرجى اختيار الحقول المطلوبة قبل تحليل القهوة")
      return
    }
    try {
      const response = await predictQuality(activeForm).unwrap()
      dispatch(setPredictionResult({ result: response, input: activeForm }))
    } catch (err) {
      toast.error(getApiErrorMessage(err, "تعذر حساب تقدير جودة القهوة"))
    }
  }

  return (
    <div className="space-y-8 py-8">
      {/* Page Intro & Presets */}
      <FadeIn direction="up" delay={0.05} duration={0.4}>
        <div className="flex flex-col gap-4 rounded-3xl border border-border bg-gradient-to-br from-card via-card to-secondary/35 p-6 shadow-xs md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/80 px-3 py-1 text-xs font-semibold text-secondary-foreground">
                <Sparkles className="size-3.5 text-primary" />
                <span>استوديو تحليل جودة القهوة</span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                تقدير جودة الكوب انطلاقاً من خصائص البن
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                أدخل بيانات القهوة المتاحة قبل التحضير للحصول على تقدير لنتيجة الكوب (<code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground" dir="ltr">Total.Cup.Points</code>) مع توصيات عملية للتحضير والحفظ.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              <RotateCcw className="size-3.5" />
              <span>إعادة ضبط القيم</span>
            </button>
          </div>

          {/* Preset Selector Bar */}
          {options.presets.length > 0 && (
            <div className="mt-1 space-y-2.5 border-t border-border/70 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">
                  جرّب عينة قهوة جاهزة:
                </span>
                <span className="text-xs text-muted-foreground">
                  {options.presets.length} عينات مرجعية من بيانات CQI
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {options.presets.map((preset) => {
                  const isSelected = activePresetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                        isSelected
                          ? "border-primary bg-primary/12 text-primary ring-1 ring-primary/40 font-bold shadow-xs"
                          : "border-border bg-background text-foreground hover:bg-muted"
                      }`}
                    >
                      <Coffee className="size-3.5 text-primary" />
                      <span>{preset.name_ar || preset.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Target Leakage Prevention Banner */}
      <FadeIn direction="up" delay={0.1} duration={0.4}>
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/40 p-4 text-xs sm:text-sm">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs">
            <ShieldCheck className="size-4" />
          </div>
          <div className="space-y-1">
            <span className="font-heading font-bold text-foreground">
              تحليل خالٍ من تسرب بيانات التذوق (Target Leakage Prevention)
            </span>
            <p className="leading-relaxed text-muted-foreground">
              يعتمد النموذج فقط على الخصائص الموضوعية التي تسبق التذوق (النوع، المنشأ، السلالة، المعالجة، الارتفاع، الرطوبة، والعيوب)، ويستبعد تماماً درجات التقييم الحسي اللاحقة مثل الرائحة والطعم والحموضة لضمان تقدير واقعي.
            </p>
          </div>
        </div>
      </FadeIn>

      {/* Main Grid: Form & Result Showcase */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Input Parameters Form (7 Cols) */}
        <FadeIn direction="up" delay={0.15} duration={0.45} className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" />
                <h2 className="font-heading text-base font-bold text-foreground">
                  بيانات القهوة قبل التذوق
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                خصائص الإدخال للنموذج
              </span>
            </div>

            <div className="space-y-6">
              {/* Species & Country of Origin Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <label
                      htmlFor="species-combobox"
                      className="text-xs font-bold text-foreground"
                    >
                      النوع النباتي (<code className="font-mono text-muted-foreground" dir="ltr">Species</code>)
                    </label>
                    <InfoTooltip
                      label="شرح النوع النباتي"
                      text="Arabica: سلالة مرتفعة النمو بنكهات عطرية وحموضة لطيفة. Robusta: أكثر مرارة وكثافة وتحتوي على كافيين أعلى."
                    />
                  </div>
                  <ComboboxField
                    id="species-combobox"
                    name="species"
                    items={options.species}
                    value={activeForm.species || null}
                    onValueChange={(val) =>
                      updateForm({ ...activeForm, species: val ?? "" })
                    }
                    placeholder="اختر النوع"
                    aria-invalid={hasAttemptedSubmit && !activeForm.species.trim()}
                  />
                  {hasAttemptedSubmit && !activeForm.species.trim() && (
                    <p className="mt-1 text-[11px] font-medium text-destructive">
                      يرجى اختيار النوع النباتي
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="country-combobox"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    بلد المنشأ (<code className="font-mono text-muted-foreground" dir="ltr">Country.of.Origin</code>)
                  </label>
                  <ComboboxField
                    id="country-combobox"
                    name="country_of_origin"
                    items={options.countries}
                    value={activeForm.country_of_origin || null}
                    onValueChange={(val) =>
                      updateForm({ ...activeForm, country_of_origin: val ?? "" })
                    }
                    placeholder="اختر بلد المنشأ"
                    aria-invalid={
                      hasAttemptedSubmit && !activeForm.country_of_origin.trim()
                    }
                  />
                  {hasAttemptedSubmit && !activeForm.country_of_origin.trim() && (
                    <p className="mt-1 text-[11px] font-medium text-destructive">
                      يرجى اختيار بلد المنشأ
                    </p>
                  )}
                </div>
              </div>

              {/* Variety & Processing Method Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <label
                      htmlFor="variety-combobox"
                      className="text-xs font-bold text-foreground"
                    >
                      السلالة النباتية (<code className="font-mono text-muted-foreground" dir="ltr">Variety</code>)
                    </label>
                    <InfoTooltip
                      label="شرح السلالة النباتية"
                      text="الصنف الوراثي لشجرة البن، ويؤثر في الطابع العطري وجودة الكوب."
                    />
                  </div>
                  <ComboboxField
                    id="variety-combobox"
                    name="variety"
                    items={options.varieties}
                    value={activeForm.variety || null}
                    onValueChange={(val) =>
                      updateForm({ ...activeForm, variety: val ?? "" })
                    }
                    placeholder="اختر الصنف"
                    showClear
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <label
                      htmlFor="processing-method-combobox"
                      className="text-xs font-bold text-foreground"
                    >
                      طريقة المعالجة (<code className="font-mono text-muted-foreground" dir="ltr">Processing.Method</code>)
                    </label>
                    <InfoTooltip
                      label="شرح طرق المعالجة"
                      text="طريقة معالجة ثمار القهوة بعد الحصاد وتجفيفها تؤثر مباشرةً على الحلاوة والوضوح والقوام."
                    />
                  </div>
                  <ComboboxField
                    id="processing-method-combobox"
                    name="processing_method"
                    items={options.processing_methods}
                    value={activeForm.processing_method || null}
                    onValueChange={(val) =>
                      updateForm({ ...activeForm, processing_method: val ?? "" })
                    }
                    placeholder="اختر طريقة المعالجة"
                    showClear
                  />
                </div>
              </div>

              {/* Altitude & Moisture Row */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="altitude-range"
                      className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                    >
                      <Mountain className="size-3.5 text-primary" />
                      <span>متوسط الارتفاع عن البحر</span>
                    </label>
                    <span className="font-mono text-xs font-bold text-primary" dir="ltr">
                      {activeForm.altitude !== null && activeForm.altitude !== undefined
                        ? `${activeForm.altitude} m`
                        : "—"}
                    </span>
                  </div>
                  <input
                    id="altitude-range"
                    type="range"
                    min="0"
                    max="3000"
                    step="50"
                    value={activeForm.altitude ?? 0}
                    onChange={(e) =>
                      updateForm({ ...activeForm, altitude: Number(e.target.value) })
                    }
                    className="w-full cursor-pointer accent-primary"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                    <span>منخفض</span>
                    <span>مرتفع</span>
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="moisture-range"
                      className="flex items-center gap-1.5 text-xs font-bold text-foreground"
                    >
                      <Droplet className="size-3.5 text-primary" />
                      <span>نسبة الرطوبة</span>
                    </label>
                    <span className="font-mono text-xs font-bold text-primary" dir="ltr">
                      {activeForm.moisture !== null && activeForm.moisture !== undefined
                        ? `${activeForm.moisture.toFixed(1)}%`
                        : "—"}
                    </span>
                  </div>
                  <input
                    id="moisture-range"
                    type="range"
                    min="0"
                    max="20"
                    step="0.1"
                    value={activeForm.moisture ?? 0}
                    onChange={(e) =>
                      updateForm({ ...activeForm, moisture: Number(e.target.value) })
                    }
                    className="w-full cursor-pointer accent-primary"
                  />
                  <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                    <span>جاف</span>
                    <span>رطب</span>
                  </div>
                </div>
              </div>

              {/* Defects Count Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="defects-cat1"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    عيوب الفئة الأولى (الأساسية)
                  </label>
                  <input
                    id="defects-cat1"
                    type="number"
                    min="0"
                    max="50"
                    value={activeForm.category_one_defects ?? 0}
                    onChange={(e) =>
                      updateForm({
                        ...activeForm,
                        category_one_defects: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs font-medium text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                  <span className="mt-1 block text-[11px] text-muted-foreground">
                    الحبوب السوداء الكاملة أو الحامضة أو المتعفنة
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="defects-cat2"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    عيوب الفئة الثانية (الثانوية)
                  </label>
                  <input
                    id="defects-cat2"
                    type="number"
                    min="0"
                    max="100"
                    value={activeForm.category_two_defects ?? 0}
                    onChange={(e) =>
                      updateForm({
                        ...activeForm,
                        category_two_defects: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs font-medium text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30"
                  />
                  <span className="mt-1 block text-[11px] text-muted-foreground">
                    الحبوب المكسورة أو القشور أو الإصابات الطفيفة
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handlePredict}
                disabled={isPredicting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
              >
                {isPredicting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    <span>جارٍ التحليل عبر الخادم...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    <span>تقدير جودة القهوة</span>
                    <ArrowLeft className="size-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </FadeIn>

        {/* Prediction Results & Recommendations Card (5 Cols) */}
        <ScaleIn delay={0.2} initialScale={0.95} duration={0.45} className="space-y-6 lg:col-span-5">
          {!latestResult ? (
            <div className="flex h-full min-h-96 flex-col justify-center rounded-2xl border border-dashed border-border bg-card p-6 shadow-xs">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Coffee className="size-6 text-primary" />
                  </EmptyMedia>
                  <EmptyTitle>بانتظار تحليل قهوتك</EmptyTitle>
                  <EmptyDescription>
                    أدخل خصائص القهوة أو اختر عينة جاهزة ثم اضغط على «تقدير جودة القهوة» للحصول على التقييم والتوصيات مباشرة من الخادم.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : (
            <div className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="text-xs font-bold text-muted-foreground">
                  نتيجة التقدير من النموذج
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground" dir="ltr">
                  {latestResult.model_name}
                </span>
              </div>

              {/* Quality Score Showcase */}
              <div className="my-6 flex flex-col items-center justify-center text-center">
                <div className="relative flex size-36 items-center justify-center rounded-full border-4 border-primary/25 bg-primary/8 p-4 shadow-inner">
                  <div className="flex flex-col items-center">
                    <span className="font-heading text-4xl font-extrabold tracking-tight text-foreground" dir="ltr">
                      {latestResult.predicted_total_cup_points.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      من 100 نقطة
                    </span>
                  </div>
                </div>

                {/* Classification Tier Badge */}
                <div className="mt-4 flex flex-col items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                      latestResult.tier === "Specialty Grade"
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : latestResult.tier === "Premium Grade"
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>{TIER_AR_LABELS[latestResult.tier] ?? latestResult.tier}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    النطاق المتوقع:{" "}
                    <strong className="text-foreground" dir="ltr">
                      {latestResult.expected_range.min.toFixed(2)} – {latestResult.expected_range.max.toFixed(2)}
                    </strong>{" "}
                    (هامش ±{latestResult.confidence_margin.toFixed(2)} MAE)
                  </span>
                  {latestResult.percentile !== null && (
                    <span className="text-[11px] font-medium text-primary">
                      أعلى من {latestResult.percentile.toFixed(1)}% من عينات قاعدة البيانات
                    </span>
                  )}
                </div>
              </div>

              {/* Dynamic SCA Coffee Grading Scale Indicator */}
              {statsData?.sca_thresholds && (
                <div className="space-y-2 rounded-xl border border-border bg-muted/35 p-3.5 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-foreground">معيار التقييم العالمي (SCA)</span>
                    <span className="text-primary">
                      المختصة ≥ {statsData.sca_thresholds.specialty_min}
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-destructive/60"
                      style={{ width: `${statsData.sca_thresholds.commercial_max}%` }}
                    />
                    <div
                      className="h-full bg-secondary-foreground/35"
                      style={{
                        width: `${Math.max(
                          0,
                          statsData.sca_thresholds.specialty_min - statsData.sca_thresholds.commercial_max
                        )}%`,
                      }}
                    />
                    <div
                      className="h-full bg-primary"
                      style={{
                        width: `${Math.max(0, 100 - statsData.sca_thresholds.specialty_min)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>تجارية (&lt;{statsData.sca_thresholds.commercial_max})</span>
                    <span>
                      فاخرة ({statsData.sca_thresholds.premium_min}–{statsData.sca_thresholds.specialty_min})
                    </span>
                    <span className="font-semibold text-foreground">
                      مختصة ({statsData.sca_thresholds.specialty_min}–100)
                    </span>
                  </div>
                </div>
              )}

              {/* Dataset Comparison */}
              <div className="mt-5 space-y-2.5 rounded-xl border border-border/80 bg-muted/20 p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-foreground">
                  <BarChart2 className="size-3.5 text-primary" />
                  <span>مقارنة بمتوسطات البيانات</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    مقارنة بالمتوسط العام ({latestResult.dataset_comparison.overall_avg.toFixed(2)})
                  </span>
                  <span className="font-mono font-bold text-foreground" dir="ltr">
                    {formatDelta(latestResult.dataset_comparison.delta_vs_overall)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    متوسط بلد المنشأ ({latestResult.dataset_comparison.origin_sample_count} عينة)
                  </span>
                  <span className="font-mono font-bold text-foreground" dir="ltr">
                    {latestResult.dataset_comparison.origin_avg !== null &&
                    latestResult.dataset_comparison.delta_vs_origin !== null
                      ? `${latestResult.dataset_comparison.origin_avg.toFixed(2)} (${formatDelta(latestResult.dataset_comparison.delta_vs_origin)})`
                      : "—"}
                  </span>
                </div>
              </div>

              {/* Feature Impact Breakdown */}
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <span className="text-xs font-bold text-foreground">
                  تفصيل تأثير العوامل المدخلة
                </span>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">خط الأساس</span>
                    <span className="font-mono font-semibold text-foreground" dir="ltr">
                      {latestResult.breakdown.baseline_score.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">أثر النوع النباتي</span>
                    <span className="font-mono font-semibold text-foreground" dir="ltr">
                      {formatDelta(latestResult.breakdown.species_impact)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">أثر بلد المنشأ</span>
                    <span className="font-mono font-semibold text-foreground" dir="ltr">
                      {formatDelta(latestResult.breakdown.origin_impact)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">أثر السلالة</span>
                    <span className="font-mono font-semibold text-foreground" dir="ltr">
                      {formatDelta(latestResult.breakdown.variety_impact)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">أثر المعالجة</span>
                    <span className="font-mono font-semibold text-foreground" dir="ltr">
                      {formatDelta(latestResult.breakdown.processing_impact)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">خصم العيوب الفيزيائية</span>
                    <span className="font-mono font-semibold text-destructive" dir="ltr">
                      {latestResult.breakdown.defects_deduction > 0
                        ? `-${latestResult.breakdown.defects_deduction.toFixed(2)}`
                        : "0.00"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transparency Footnote */}
              <div className="mt-5 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted-foreground">
                تنبيه: هذا الرقم تقدير تجريبي إحصائي مستند إلى بيانات تدريب تاريخية من معهد جودة القهوة (CQI)، ولا يُعد فحصاً مخبرياً معتمداً.
              </div>
            </div>
          )}
        </ScaleIn>
      </div>

      {/* Dedicated Brewing & Storage Recommendations Section */}
      <BrewingRecommendations
        recommendations={latestResult?.recommendations}
        isLoading={isPredicting}
      />

      {/* Prediction Statistics & Session Benchmarks */}
      <PredictionStatsPanel />
    </div>
  )
}
