import { AlertTriangle, RotateCcw } from "lucide-react"

interface ApiErrorStateProps {
  title?: string
  message: string
  onRetry: () => void
  isRetrying?: boolean
}

export function ApiErrorState({
  title = "تعذر تحميل البيانات من الخادم",
  message,
  onRetry,
  isRetrying = false,
}: ApiErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/6 p-8 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
        <AlertTriangle className="size-6" />
      </div>
      <div className="max-w-md space-y-1.5">
        <h2 className="font-heading text-base font-bold text-foreground">
          {title}
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 disabled:opacity-60"
      >
        <RotateCcw className={`size-3.5 ${isRetrying ? "animate-spin" : ""}`} />
        <span>إعادة المحاولة</span>
      </button>
    </div>
  )
}
