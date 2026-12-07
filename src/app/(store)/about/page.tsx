export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        About Athletix
      </h1>
      <p className="text-slate-600 leading-relaxed">
        Athletix is a pro-level online sports store built with the Next.js App
        Router, TypeScript, Tailwind CSS, MongoDB with Mongoose, Auth.js, and
        Zustand.
      </p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-4">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Every Sport Covered</h2>
          <p className="mt-2 text-sm text-slate-600">
            From English willow cricket bats and FIFA-grade footballs to
            badminton rackets, basketballs, tennis gear, gym weights, running
            shoes, and cycling equipment.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Athlete-First Policies
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Cash on Delivery convenience, live order tracking, pre-shipment
            cancellations, and 7-day easy returns.
          </p>
        </div>
      </div>
    </div>
  );
}
