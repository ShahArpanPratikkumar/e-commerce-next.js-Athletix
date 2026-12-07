import Link from "next/link";
import { getFilterMetadata } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const { categoryTree } = await getFilterMetadata();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          All Categories
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse products by category or jump straight to a subcategory.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categoryTree.map((node) => (
          <div
            key={node.category}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <Link
                href={`/categories/${node.category}`}
                className="text-xl font-bold capitalize text-slate-900 hover:text-sky-700"
              >
                {node.category}
              </Link>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {node.count} products
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {node.subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${node.category}/${sub}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium capitalize text-slate-700 hover:border-slate-900 hover:bg-white"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
