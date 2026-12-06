"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";
import { cn } from "@/lib/utils";

export function ProductPurchaseControls({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const variants =
    product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const outOfStock = product.stock <= 0;

  function handleAddToCart() {
    if (outOfStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="block text-sm font-medium text-slate-700">
          Select Variant
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                selectedVariant === variant
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              )}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium text-slate-700">
          Quantity
        </span>
        <div className="mt-2 flex items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={outOfStock || quantity <= 1}
              aria-label="Decrease quantity"
              className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-sm font-semibold text-slate-900">
              {outOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((q) => Math.min(product.stock, q + 1))
              }
              disabled={outOfStock || quantity >= product.stock}
              aria-label="Increase quantity"
              className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-slate-500">
            {outOfStock
              ? "Currently unavailable"
              : `${product.stock} units available`}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-colors",
            outOfStock
              ? "cursor-not-allowed bg-slate-300 text-slate-500"
              : addedFeedback
              ? "bg-emerald-600"
              : "bg-slate-900 hover:bg-slate-800"
          )}
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistButton productId={product._id} className="h-12 w-12" />
      </div>

      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to previous page
      </button>
    </div>
  );
}
