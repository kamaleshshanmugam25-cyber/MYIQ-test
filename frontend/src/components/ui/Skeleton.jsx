export function SkeletonBox({ className = '' }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} aria-hidden="true" />;
}

export function DashboardSkeleton() {
  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2.5">
          <SkeletonBox className="h-7 w-64" />
          <SkeletonBox className="h-4 w-80" />
        </div>
        <SkeletonBox className="h-10 w-40" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3">
            <SkeletonBox className="h-3.5 w-28" />
            <SkeletonBox className="h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <SkeletonBox className="h-5 w-44" />
          <SkeletonBox className="h-64 w-full" />
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <SkeletonBox className="h-5 w-36" />
          <SkeletonBox className="h-20 w-full" />
          <SkeletonBox className="h-20 w-full" />
        </div>
      </div>
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      <div className="bg-[#101C36] rounded-3xl p-8 sm:p-10 space-y-4">
        <SkeletonBox className="h-5 w-36 opacity-20" />
        <SkeletonBox className="h-9 w-80 opacity-20" />
        <SkeletonBox className="h-4 w-2/3 opacity-20" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-2.5">
            <SkeletonBox className="h-3.5 w-24" />
            <SkeletonBox className="h-7 w-16" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6">
          <SkeletonBox className="h-72 w-full" />
        </div>
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <SkeletonBox className="h-28 w-full" />
          <SkeletonBox className="h-28 w-full" />
        </div>
      </div>
    </div>
  );
}
