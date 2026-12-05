"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout.schema";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";
import type { ActionResult, OrderDTO, OrderStatus } from "@/types";

export async function placeOrderAction(
  values: CheckoutInput
): Promise<ActionResult<OrderDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please log in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the shipping address errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | null = null;
  try {
    const result = await placeOrderFromCart(user.id, parsed.data);
    if (!result.ok) {
      return { success: false, message: result.message };
    }
    createdOrderId = result.order._id;

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch {
    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }

  // redirect() must be called outside try/catch
  redirect(`/orders/${createdOrderId}/success`);
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  nextStatus: OrderStatus;
  note?: string;
}): Promise<ActionResult<OrderDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized: Please log in." };
  }

  const parsed = updateOrderStatusSchema.safeParse(params);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status updated to ${parsed.data.nextStatus}.`,
      data: result.order,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}
