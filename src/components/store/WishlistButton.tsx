"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useHydrated } from "@/hooks/use-store-hydration";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const hydrated = useHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const toggle = useWishlistStore((s) => s.toggle);

  const wishlisted = hydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={wishlisted}
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/90 p-2 text-slate-600 shadow-sm hover:bg-white hover:text-rose-600 transition-colors",
        wishlisted && "text-rose-600 border-rose-200 bg-rose-50",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", wishlisted && "fill-rose-600")} />
    </button>
  );
}
