export default function ProductDetailLoading() {
  return (
    <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-28 animate-pulse rounded bg-slate-200" />
        <div className="h-24 w-full animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}
