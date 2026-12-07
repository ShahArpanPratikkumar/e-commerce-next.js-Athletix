export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Terms &amp; Policies
      </h1>
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-slate-900">
            1. Cash on Delivery (COD)
          </h2>
          <p className="mt-1">
            All orders are currently fulfilled via Cash on Delivery. Payment is
            collected upon physical delivery of your package.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">
            2. Order Cancellation
          </h2>
          <p className="mt-1">
            Orders may be cancelled while in Pending or Confirmed status. Once
            shipped, orders cannot be cancelled.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">
            3. 7-Day Return Policy
          </h2>
          <p className="mt-1">
            Delivered items are eligible for a return request within 7 days of
            the delivery timestamp.
          </p>
        </section>
      </div>
    </div>
  );
}
