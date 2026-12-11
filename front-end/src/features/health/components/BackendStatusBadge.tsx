import { Wifi, WifiOff, Loader2 } from "lucide-react"
import { useGetHealthQuery } from "../api/healthApi"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function BackendStatusBadge() {
  const { data, isLoading, isError, refetch } = useGetHealthQuery()

  if (isLoading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground">
        <Loader2 className="size-3 animate-spin" />
        <span>فحص الخادم...</span>
      </span>
    )
  }

  const isHealthy = !isError && data?.status === "ok" && data.model_loaded && data.dataset_loaded

  return (
    <TooltipProvider delay={150}>
      <Tooltip>
        <TooltipTrigger
          type="button"
          onClick={() => refetch()}
          aria-label={isHealthy ? "حالة الخادم: متصل وجاهز" : "حالة الخادم: غير متصل"}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            isHealthy
              ? "border-primary/30 bg-primary/8 text-primary hover:bg-primary/15"
              : "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15"
          }`}
        >
          {isHealthy ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
          <span>{isHealthy ? "الخادم متصل" : "الخادم غير متصل"}</span>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6}>
          {isHealthy
            ? "واجهة FastAPI متصلة — النموذج وبيانات CQI محمّلان وجاهزان"
            : "تعذر الاتصال بخادم FastAPI. اضغط لإعادة الفحص."}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
