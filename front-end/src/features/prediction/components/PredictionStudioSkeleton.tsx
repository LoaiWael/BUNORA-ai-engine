import { Skeleton } from "@/components/ui/skeleton"
import { BrewingRecommendationsSkeleton } from "./brewing-recommendations-skeleton"

export function PredictionStudioSkeleton() {
  return (
    <div className="space-y-8 py-8" aria-busy="true">
      {/* Intro & Presets Skeleton */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5">
            <Skeleton className="h-6 w-44 rounded-full" />
            <Skeleton className="h-8 w-80 max-w-full" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
          <Skeleton className="h-9 w-32 rounded-xl" />
        </div>
        <div className="space-y-2 border-t border-border/70 pt-4">
          <Skeleton className="h-4 w-36" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-9 w-36 rounded-xl" />
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>

        <div className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-28 rounded-md" />
          </div>
          <div className="flex flex-col items-center gap-3 py-6">
            <Skeleton className="size-36 rounded-full" />
            <Skeleton className="h-7 w-48 rounded-full" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>

      <BrewingRecommendationsSkeleton />
    </div>
  )
}
