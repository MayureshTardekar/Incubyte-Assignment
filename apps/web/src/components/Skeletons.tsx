export function EventCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-white/8 bg-panel/60 p-5">
      <div className="flex items-start justify-between">
        <div className="h-14 w-32 rounded-2xl bg-white/5" />
        <div className="h-6 w-20 rounded-full bg-white/5" />
      </div>
      <div className="mt-6 h-6 w-3/4 rounded bg-white/5" />
      <div className="mt-3 h-4 w-1/2 rounded bg-white/5" />
      <div className="mt-6 flex justify-between">
        <div className="h-8 w-24 rounded bg-white/5" />
        <div className="h-9 w-28 rounded-full bg-white/5" />
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <EventCardSkeleton key={index} />
      ))}
    </div>
  );
}
