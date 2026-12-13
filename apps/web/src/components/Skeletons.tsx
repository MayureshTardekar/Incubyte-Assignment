export function EventCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-line bg-surface box-office-shadow">
      <div className="aspect-[4/3] w-full bg-surface-2" />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="h-5 w-20 rounded-sm bg-surface-2" />
          <div className="h-4 w-24 rounded bg-surface-2" />
        </div>
        <div className="mt-4 h-6 w-3/4 rounded bg-surface-2" />
        <div className="mt-2.5 h-4 w-1/2 rounded bg-surface-2" />
        <div className="ticket-perforation my-5" />
        <div className="flex items-center justify-between">
          <div className="h-7 w-24 rounded bg-surface-2" />
          <div className="h-10 w-28 rounded-lg bg-surface-2" />
        </div>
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
