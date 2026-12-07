import Link from "next/link";
import {
  ArrowRight,
  Award,
  RefreshCw,
  ShieldCheck,
  Truck,
  Trophy,
} from "lucide-react";
import { listProducts, getFilterMetadata } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const [{ products: featured, total }, { products: newest }, metadata] =
    await Promise.all([
      listProducts({ sort: "rating", limit: 8 }),
      listProducts({ sort: "newest", limit: 8 }),
      getFilterMetadata(),
    ]);

  return (
    <div className="space-y-16 pb-20">
      {error === "access-denied" && (
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            Access denied: Administrator privileges are required to view the
            admin panel.
          </div>
        </div>
      )}

      {/* Pro Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Trophy className="h-3.5 w-3.5" />
                Athletix Pro Store &bull; {total}+ Gear Items
              </span>
              <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
                Built for Champions.{" "}
                <span className="text-emerald-400">Ready for Every Sport.</span>
              </h1>
              <p className="max-w-xl text-base text-slate-300 sm:text-lg">
                Equip yourself with pro-grade Cricket bats, Football cleats,
                Badminton &amp; Tennis rackets, Basketballs, Gym weights,
                Running shoes, and Cycling gear.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-colors"
                >
                  Explore All {total} Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  Browse by Sport
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {metadata.categoryTree.slice(0, 6).map((cat) => (
                <Link
                  key={cat.category}
                  href={`/categories/${cat.category}`}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition-all hover:border-emerald-400/60 hover:bg-white/10"
                >
                  <p className="text-sm font-bold capitalize text-white">
                    {cat.category}
                  </p>
                  <p className="mt-1 text-xs text-emerald-300">
                    {cat.count} pro items &rarr;
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Truck className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Free Shipping Over $100
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Flat $10 delivery on smaller orders with Cash on Delivery.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <RefreshCw className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                7-Day Easy Returns
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Quick return requests directly from your order details.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Verified Athlete Reviews
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                100% authentic ratings from customers who received the gear.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Award className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Tournament-Grade Gear
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Curated equipment built for clubs, gyms, and daily training.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sports Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Shop by Sport
            </h2>
            <p className="text-sm text-slate-500">
              Jump straight into your favorite sport
            </p>
          </div>
          <Link
            href="/categories"
            className="text-sm font-bold text-emerald-700 hover:underline"
          >
            All categories &rarr;
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metadata.categoryTree.map((cat) => (
            <Link
              key={cat.category}
              href={`/categories/${cat.category}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-600 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold capitalize text-slate-900 group-hover:text-emerald-700">
                  {cat.category}
                </h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {cat.count} items
                </span>
              </div>
              <p className="mt-2 text-xs capitalize text-slate-500 line-clamp-1">
                {cat.subCategories.join(" • ")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Rated Gear (8 products) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Top Rated Sports Gear
            </h2>
            <p className="text-sm text-slate-500">
              Highest-rated equipment trusted by athletes
            </p>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-sm font-bold text-emerald-700 hover:underline"
          >
            View all top rated &rarr;
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals (8 products) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">
              Latest Arrivals
            </h2>
            <p className="text-sm text-slate-500">
              Fresh gear just added to the Athletix catalog
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-bold text-emerald-700 hover:underline"
          >
            Shop all gear &rarr;
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
