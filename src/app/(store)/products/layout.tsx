import { Suspense } from "react";
import { getFilterMetadata } from "@/lib/services/product.service";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const metadata = await getFilterMetadata();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
            }
          >
            <ProductFiltersSidebar
              categoryTree={metadata.categoryTree}
              brands={metadata.brands}
            />
          </Suspense>
        </div>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
