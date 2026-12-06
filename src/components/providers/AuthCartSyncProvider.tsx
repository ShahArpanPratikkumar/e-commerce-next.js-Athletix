"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartAfterLoginAction } from "@/actions/cart.actions";

function CartSyncWatcher() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const setAuthenticated = useCartStore((s) => s.setAuthenticated);
  const prevUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated || status === "loading") return;

    const currentUserId = session?.user?.id ?? null;

    if (currentUserId && prevUserIdRef.current !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      setAuthenticated(true);

      const guestPayload = items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));

      syncCartAfterLoginAction(guestPayload).then((res) => {
        if (res.success && res.data) {
          setItems(res.data);
        }
      });
    } else if (!currentUserId && prevUserIdRef.current !== null) {
      // User logged out: clear local cart without wiping DB cart
      prevUserIdRef.current = null;
      setAuthenticated(false);
      setItems([]);
    }
  }, [session?.user?.id, status, hasHydrated, items, setItems, setAuthenticated]);

  return null;
}

export function AuthCartSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartSyncWatcher />
      {children}
    </SessionProvider>
  );
}
