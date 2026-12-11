import { Skeleton } from "@/components/ui/skeleton"

export function BrewingRecommendationsSkeleton() {
  return (
    <section
      aria-busy="true"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="space-y-2 border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <Skeleton className="size-4 rounded-full" />
          <Skeleton className="h-5 w-48" />
        </div>
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-background/70 p-5"
          >
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-10 shrink-0 rounded-xl" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2 pt-1">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
