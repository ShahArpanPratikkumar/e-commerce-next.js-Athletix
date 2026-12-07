export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-12 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-200"
          />
        ))}
      </div>
    </div>
  );
}
