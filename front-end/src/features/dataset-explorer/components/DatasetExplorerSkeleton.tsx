import { Skeleton } from "@/components/ui/skeleton"

export function DatasetExplorerSkeleton() {
  return (
    <div className="space-y-10 py-8" aria-busy="true">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 md:p-8">
        <Skeleton className="h-6 w-52 rounded-full" />
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>

      {/* 6 KPI Stat Cards Skeleton */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="space-y-2 rounded-2xl border border-border bg-card p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Excluded Features Skeleton */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-6 space-y-2 border-b border-border pb-4">
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>

      {/* Two-Column Origins & Processing Breakdown Skeleton */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-5 w-48" />
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-14 w-full rounded-xl" />
          ))}
        </div>
        <div className="space-y-3 rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-5 w-48" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      </div>

      {/* Samples Table Skeleton */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <Skeleton className="h-5 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-11 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}
