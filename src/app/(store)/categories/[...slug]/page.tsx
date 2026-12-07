import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = slug[0];
  const subCategory = slug[1];

  const { products, total } = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <nav className="text-xs text-slate-500 space-x-1.5">
            <Link href="/categories" className="hover:underline">
              Categories
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${category}`}
              className="capitalize hover:underline"
            >
              {category}
            </Link>
            {subCategory && (
              <>
                <span>/</span>
                <span className="capitalize font-semibold text-slate-900">
                  {subCategory}
                </span>
              </>
            )}
          </nav>
          <h1 className="mt-1 text-2xl font-extrabold capitalize text-slate-900">
            {subCategory ? `${category} — ${subCategory}` : category}
          </h1>
          <p className="text-sm text-slate-500">{total} products found</p>
        </div>

        <Link
          href={`/products?category=${encodeURIComponent(category)}${
            subCategory ? `&subCategory=${encodeURIComponent(subCategory)}` : ""
          }`}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Open with Sidebar Filters
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No products in this category yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
