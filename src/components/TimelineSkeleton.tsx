// Loading placeholder shown while a plan is being fetched or generated.

export default function TimelineSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="skeleton mb-2 h-3 w-32" />
          <div className="skeleton mb-3 h-4 w-2/3" />
          <div className="flex gap-2">
            <div className="skeleton h-6 w-14" />
            <div className="skeleton h-6 w-14" />
            <div className="skeleton h-6 w-14" />
          </div>
        </div>
      ))}
    </div>
  );
}
