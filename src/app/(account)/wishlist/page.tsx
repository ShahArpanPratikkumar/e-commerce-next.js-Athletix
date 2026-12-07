"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useHydrated } from "@/hooks/use-store-hydration";
import type { ProductDTO } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const remove = useWishlistStore((s) => s.remove);

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || productIds.length === 0) return;

    let cancelled = false;
    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => (data?.product as ProductDTO) ?? null)
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) {
        setProducts(results.filter((p): p is ProductDTO => p !== null));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hydrated, productIds]);

  const visibleProducts =
    productIds.length === 0
      ? []
      : products.filter((p) => productIds.includes(p._id));

  if (!hydrated || (productIds.length > 0 && loading && visibleProducts.length === 0)) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Wishlist</h1>

      {visibleProducts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-3">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="font-semibold text-slate-900">
            Your wishlist is empty
          </p>
          <Link
            href="/products"
            className="inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <div
              key={product._id}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
            >
              <Link
                href={`/products/${product._id}`}
                className="relative block aspect-square overflow-hidden rounded-lg bg-slate-100"
              >
                <Image
                  src={product.images[0] || "/images/logo.svg"}
                  alt={product.name}
                  fill
                  sizes="300px"
                  className="object-cover"
                />
              </Link>
              <div>
                <Link
                  href={`/products/${product._id}`}
                  className="font-semibold text-slate-900 hover:text-sky-700 line-clamp-1"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {formatCurrency(product.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove(product._id)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
