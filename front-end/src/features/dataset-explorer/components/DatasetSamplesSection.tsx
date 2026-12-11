import { useEffect, useState } from "react"
import { Table2, ChevronRight, ChevronLeft, Inbox, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { FadeIn } from "@/components/animations"
import { Skeleton } from "@/components/ui/skeleton"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ApiErrorState } from "@/components/ui/api-error-state"
import { getApiErrorMessage } from "@/lib/api-error"
import { useGetPredictOptionsQuery } from "@/features/prediction/api/predictionApi"
import { useGetDatasetSamplesQuery } from "../api/datasetApi"

const PAGE_SIZE = 10

function displayValue(val: string | number | null | undefined, suffix = ""): string {
  if (val === null || val === undefined || val === "") {
    return "—"
  }
  return `${val}${suffix}`
}

export function DatasetSamplesSection() {
  const [species, setSpecies] = useState("")
  const [country, setCountry] = useState("")
  const [processingMethod, setProcessingMethod] = useState("")
  const [offset, setOffset] = useState(0)

  const { data: optionsData } = useGetPredictOptionsQuery()
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetDatasetSamplesQuery({
    limit: PAGE_SIZE,
    offset,
    species: species || undefined,
    country: country || undefined,
    processing_method: processingMethod || undefined,
  })

  useEffect(() => {
    if (isError && error) {
      toast.error(getApiErrorMessage(error, "تعذر تحميل سجلات العينات"))
    }
  }, [isError, error])

  const handleResetFilters = () => {
    setSpecies("")
    setCountry("")
    setProcessingMethod("")
    setOffset(0)
  }

  const total = data?.total ?? 0
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <FadeIn direction="up" delay={0.14}>
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="mb-5 flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Table2 className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                استعراض سجلات العينات (CQI Samples)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {data ? `إجمالي السجلات المطابقة: ${data.total}` : "تصفح السجلات الفعلية من قاعدة البيانات"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="تصفية حسب النوع النباتي"
              value={species}
              onChange={(e) => {
                setSpecies(e.target.value)
                setOffset(0)
              }}
              className="rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
            >
              <option value="">كل الأنواع</option>
              {(optionsData?.species ?? []).map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>

            <select
              aria-label="تصفية حسب بلد المنشأ"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value)
                setOffset(0)
              }}
              className="rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
            >
              <option value="">كل الدول</option>
              {(optionsData?.countries ?? []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="تصفية حسب طريقة المعالجة"
              value={processingMethod}
              onChange={(e) => {
                setProcessingMethod(e.target.value)
                setOffset(0)
              }}
              className="rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-ring"
            >
              <option value="">كل طرق المعالجة</option>
              {(optionsData?.processing_methods ?? []).map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>

            {(species || country || processingMethod) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                <span>مسح</span>
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-11 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ApiErrorState
            title="تعذر تحميل سجلات العينات"
            message={getApiErrorMessage(error)}
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        ) : !data || data.items.length === 0 ? (
          <Empty className="border border-border py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox className="size-5 text-muted-foreground" />
              </EmptyMedia>
              <EmptyTitle>لا توجد عينات مطابقة</EmptyTitle>
              <EmptyDescription>
                جرّب تغيير خيارات التصفية أو مسح الفلاتر لعرض جميع السجلات.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <div className={`overflow-x-auto transition-opacity ${isFetching ? "opacity-60" : ""}`}>
              <table className="w-full text-start text-xs">
                <thead className="border-b border-border bg-muted/35 text-[11px] text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3 text-start font-bold">النوع</th>
                    <th className="px-3 py-3 text-start font-bold">بلد المنشأ</th>
                    <th className="px-3 py-3 text-start font-bold">السلالة</th>
                    <th className="px-3 py-3 text-start font-bold">المعالجة</th>
                    <th className="px-3 py-3 text-start font-bold">الارتفاع</th>
                    <th className="px-3 py-3 text-start font-bold">الرطوبة</th>
                    <th className="px-3 py-3 text-start font-bold">عيوب ف1 / ف2</th>
                    <th className="px-3 py-3 text-start font-bold">درجة الكوب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((item, idx) => (
                    <tr key={`${item.country_of_origin ?? "row"}-${offset + idx}`} className="hover:bg-muted/25">
                      <td className="px-3 py-2.5 font-medium text-foreground" dir="ltr">
                        {displayValue(item.species)}
                      </td>
                      <td className="px-3 py-2.5 text-foreground" dir="ltr">
                        {displayValue(item.country_of_origin)}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground" dir="ltr">
                        {displayValue(item.variety)}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground" dir="ltr">
                        {displayValue(item.processing_method)}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-muted-foreground" dir="ltr">
                        {displayValue(item.altitude, " m")}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-muted-foreground" dir="ltr">
                        {item.moisture !== null && item.moisture !== undefined
                          ? `${item.moisture.toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-muted-foreground" dir="ltr">
                        {displayValue(item.category_one_defects)} / {displayValue(item.category_two_defects)}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-primary" dir="ltr">
                        {item.total_cup_points !== null && item.total_cup_points !== undefined
                          ? item.total_cup_points.toFixed(2)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
              <span className="text-muted-foreground">
                الصفحة <strong className="text-foreground">{currentPage}</strong> من{" "}
                <strong className="text-foreground">{totalPages}</strong> ({total} سجل)
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={offset === 0 || isFetching}
                  onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  <ChevronRight className="size-3.5" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  disabled={offset + PAGE_SIZE >= total || isFetching}
                  onClick={() => setOffset(offset + PAGE_SIZE)}
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  <span>التالي</span>
                  <ChevronLeft className="size-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </FadeIn>
  )
}
