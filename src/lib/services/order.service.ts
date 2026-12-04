import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { calculateShippingFee } from "@/lib/utils";
import {
  canTransitionOrder,
  STOCK_RESTORE_STATUSES,
} from "@/lib/order-status";
import type {
  OrderDTO,
  OrderStatus,
  ShippingAddress,
  UserRole,
} from "@/types";
import { Types } from "mongoose";

export function serializeOrder(doc: Record<string, unknown>): OrderDTO {
  const userField = doc.user as
    | Types.ObjectId
    | { _id: Types.ObjectId; name: string; email: string };
  const serializedUser =
    userField && typeof userField === "object" && "email" in userField
      ? {
          _id: String(userField._id),
          name: String(userField.name),
          email: String(userField.email),
        }
      : String(userField);

  const items = Array.isArray(doc.items)
    ? doc.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name),
        image: String(item.image),
        price: Number(item.price),
        variant: String(item.variant ?? "Default"),
        quantity: Number(item.quantity),
      }))
    : [];

  const statusHistory = Array.isArray(doc.statusHistory)
    ? doc.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy),
        role: h.role as UserRole,
        note: h.note ? String(h.note) : undefined,
        changedAt: new Date(h.changedAt as string).toISOString(),
      }))
    : [];

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber),
    user: serializedUser,
    items,
    shippingAddress: doc.shippingAddress as ShippingAddress,
    subtotal: Number(doc.subtotal),
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory,
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt as string).toISOString()
      : undefined,
    createdAt: new Date(doc.createdAt as string).toISOString(),
    updatedAt: new Date(doc.updatedAt as string).toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ORD-${datePart}-${randomPart}`;
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: ShippingAddress
): Promise<{ ok: true; order: OrderDTO } | { ok: false; message: string; status: number }> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return { ok: false, message: "Your cart is empty.", status: 400 };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const prod = productMap.get(item.product.toString());
    if (!prod) {
      return {
        ok: false,
        message: "One or more items in your cart are no longer available.",
        status: 409,
      };
    }
    if (prod.stock < item.quantity) {
      return {
        ok: false,
        message: `Insufficient stock for "${prod.name}". Only ${prod.stock} left.`,
        status: 409,
      };
    }

    subtotal += prod.price * item.quantity;
    orderItems.push({
      product: prod._id,
      name: prod.name,
      image: prod.images[0] || "/images/logo.svg",
      price: prod.price,
      variant: item.variant || prod.variants[0] || "Default",
      quantity: item.quantity,
    });
  }

  // Atomically decrement stock for each item
  const decremented: { productId: Types.ObjectId; quantity: number }[] = [];
  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity }, isActive: true },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      // Rollback previously decremented stock
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity },
        });
      }
      return {
        ok: false,
        message: `Stock changed for "${item.name}". Please review your cart.`,
        status: 409,
      };
    }
    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const created = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { items: [] });

  return {
    ok: true,
    order: serializeOrder(created.toObject() as unknown as Record<string, unknown>),
  };
}

export async function listUserOrders(userId: string, statusFilter?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusFilter && statusFilter !== "ALL") {
    if (statusFilter === "ACTIVE") {
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    } else if (statusFilter === "CANCELLED") {
      filter.status = { $in: ["CANCELLED", "REJECTED"] };
    } else if (statusFilter === "RETURNS") {
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
    } else {
      filter.status = statusFilter;
    }
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>));
}

export async function listAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status, search, page = 1, limit = 15 } = params;
  const filter: Record<string, unknown> = {};

  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    // Match orderNumber directly or find matching users
    const { User } = await import("@/models/User");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [{ orderNumber: regex }, { user: { $in: userIds } }];
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown>)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getOrderById(
  orderId: string,
  requester: { id: string; role: UserRole }
): Promise<OrderDTO | null> {
  await connectToDatabase();
  if (!orderId.match(/^[0-9a-fA-F]{24}$/)) return null;

  const doc = await Order.findById(orderId).populate("user", "name email").lean();
  if (!doc) return null;

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? String((doc.user as { _id: Types.ObjectId })._id)
      : String(doc.user);

  if (requester.role !== "ADMIN" && ownerId !== requester.id) {
    return null;
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<
  | { ok: true; order: OrderDTO }
  | { ok: false; message: string; status: number }
> {
  await connectToDatabase();
  const { orderId, nextStatus, actorId, actorRole, note } = params;

  if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
    return { ok: false, message: "Invalid order ID.", status: 400 };
  }

  const existing = await Order.findById(orderId);
  if (!existing) {
    return { ok: false, message: "Order not found.", status: 404 };
  }

  if (actorRole !== "ADMIN" && existing.user.toString() !== actorId) {
    return { ok: false, message: "Forbidden: Not your order.", status: 403 };
  }

  const check = canTransitionOrder(
    existing.status,
    nextStatus,
    actorRole,
    existing.deliveredAt
  );
  if (!check.allowed || !check.rule) {
    return {
      ok: false,
      message: check.reason || "Invalid status transition.",
      status: 409,
    };
  }

  if (check.rule.requiresReason && (!note || !note.trim())) {
    return {
      ok: false,
      message: `A reason is required to ${check.rule.label.toLowerCase()}.`,
      status: 400,
    };
  }

  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  // Atomic conditional update to prevent race conditions
  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: existing.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new Types.ObjectId(actorId),
          role: actorRole,
          note: note?.trim() || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    return {
      ok: false,
      message: "Order status changed concurrently. Please refresh and try again.",
      status: 409,
    };
  }

  // Restore stock on CANCELLED, REJECTED, RETURNED
  if (STOCK_RESTORE_STATUSES.includes(nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        })
      )
    );
  }

  // Revenue Ledger entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
    });
  }

  return {
    ok: true,
    order: serializeOrder(updated.toObject() as unknown as Record<string, unknown>),
  };
}
