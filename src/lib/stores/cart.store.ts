"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";
import { saveUserCartAction } from "@/actions/cart.actions";

interface CartState {
  items: CartItemDTO[];
  isAuthenticated: boolean;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setAuthenticated: (auth: boolean) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

function syncToServerIfLoggedIn(items: CartItemDTO[], isAuthenticated: boolean) {
  if (!isAuthenticated) return;
  void saveUserCartAction(
    items.map((i) => ({
      productId: i.productId,
      variant: i.variant,
      quantity: i.quantity,
    }))
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isAuthenticated: false,
      hasHydrated: false,

      setHasHydrated: (state) => set({ hasHydrated: state }),
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        if (incoming.stock <= 0) return;
        const current = get().items;
        const idx = current.findIndex(
          (i) =>
            i.productId === incoming.productId && i.variant === incoming.variant
        );

        let next: CartItemDTO[];
        if (idx >= 0) {
          next = current.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  stock: incoming.stock,
                  price: incoming.price,
                  quantity: Math.min(
                    item.quantity + incoming.quantity,
                    incoming.stock
                  ),
                }
              : item
          );
        } else {
          next = [
            ...current,
            {
              ...incoming,
              quantity: Math.min(Math.max(1, incoming.quantity), incoming.stock),
            },
          ];
        }

        set({ items: next });
        syncToServerIfLoggedIn(next, get().isAuthenticated);
      },

      removeItem: (productId, variant) => {
        const next = get().items.filter(
          (i) => !(i.productId === productId && i.variant === variant)
        );
        set({ items: next });
        syncToServerIfLoggedIn(next, get().isAuthenticated);
      },

      increaseQuantity: (productId, variant) => {
        const next = get().items.map((i) => {
          if (i.productId === productId && i.variant === variant) {
            return {
              ...i,
              quantity: Math.min(i.quantity + 1, i.stock),
            };
          }
          return i;
        });
        set({ items: next });
        syncToServerIfLoggedIn(next, get().isAuthenticated);
      },

      decreaseQuantity: (productId, variant) => {
        const next = get().items.map((i) => {
          if (i.productId === productId && i.variant === variant) {
            return {
              ...i,
              quantity: Math.max(1, i.quantity - 1),
            };
          }
          return i;
        });
        set({ items: next });
        syncToServerIfLoggedIn(next, get().isAuthenticated);
      },

      clearCart: () => {
        set({ items: [] });
        syncToServerIfLoggedIn([], get().isAuthenticated);
      },
    }),
    {
      name: "ecommerce-cart-storage",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
