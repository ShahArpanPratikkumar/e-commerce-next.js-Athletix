"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),

      add: (productId) => {
        if (get().productIds.includes(productId)) return;
        set({ productIds: [...get().productIds, productId] });
      },

      remove: (productId) => {
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        });
      },

      toggle: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          get().remove(productId);
        } else {
          get().add(productId);
        }
      },

      isWishlisted: (productId) => get().productIds.includes(productId),
    }),
    {
      name: "ecommerce-wishlist-storage",
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
