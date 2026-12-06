import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { ProductDTO } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { WishlistButton } from "@/components/store/WishlistButton";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageSrc = product.images[0] || "/images/logo.svg";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute right-3 top-3">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock === 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
          <span className="text-emerald-700">{product.brand}</span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 capitalize text-slate-600">
            {product.category}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-2 line-clamp-2 text-sm font-bold text-slate-900 transition-colors group-hover:text-emerald-700"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
          {product.variants.length > 0
            ? `${product.variants.length} options • ${product.subCategory}`
            : product.subCategory}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-lg font-black text-slate-950">
            {formatCurrency(product.price)}
          </span>
          <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-amber-600/70">({product.numReviews})</span>
          </div>
        </div>
      </div>
    </article>
  );
}
