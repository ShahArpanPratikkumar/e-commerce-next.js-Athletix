export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Contact Us
      </h1>
      <p className="text-slate-600">
        Have a question about an order, delivery, or product? Reach out to our
        support team.
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Support Email</h2>
          <p className="text-sm text-slate-600">support@athletix.example.com</p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Support Hours</h2>
          <p className="text-sm text-slate-600">
            Monday – Saturday, 9:00 AM – 6:00 PM
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Warehouse</h2>
          <p className="text-sm text-slate-600">
            420 Commerce Way, Suite 200, Austin, TX 78701
          </p>
        </div>
      </div>
    </div>
  );
}
