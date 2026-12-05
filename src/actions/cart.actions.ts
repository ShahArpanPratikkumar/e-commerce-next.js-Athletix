"use server";

import { getCurrentUser } from "@/lib/auth-helpers";
import {
  mergeGuestCartWithUserCart,
  replaceUserCart,
  type IncomingCartItem,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/order.schema";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartAfterLoginAction(
  guestItems: IncomingCartItem[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not authenticated." };
  }

  const parsed = cartSyncSchema.safeParse({ items: guestItems });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const merged = await mergeGuestCartWithUserCart(user.id, parsed.data.items);
    return {
      success: true,
      message: "Cart synced.",
      data: merged,
    };
  } catch {
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveUserCartAction(
  items: IncomingCartItem[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not authenticated." };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items." };
  }

  try {
    const updated = await replaceUserCart(user.id, parsed.data.items);
    return {
      success: true,
      message: "Cart saved.",
      data: updated,
    };
  } catch {
    return { success: false, message: "Failed to save cart." };
  }
}
