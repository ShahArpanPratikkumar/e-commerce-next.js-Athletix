import { z } from "zod";

export const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  nextStatus: orderStatusSchema,
  note: z.string().trim().max(500, "Reason must be at most 500 characters").optional(),
});

export const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().default("Default"),
      quantity: z.coerce.number().int().min(1),
    })
  ),
});
