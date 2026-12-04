import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";
import { Types } from "mongoose";

export interface IncomingCartItem {
  productId: string;
  variant: string;
  quantity: number;
}

async function hydrateCartItems(
  rawItems: { product: Types.ObjectId | string; variant: string; quantity: number }[]
): Promise<CartItemDTO[]> {
  if (rawItems.length === 0) return [];

  const productIds = rawItems
    .map((item) => String(item.product))
    .filter((id) => id.match(/^[0-9a-fA-F]{24}$/));

  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const result: CartItemDTO[] = [];

  for (const item of rawItems) {
    const prod = productMap.get(String(item.product));
    if (!prod || prod.stock <= 0) continue;

    const clampedQty = Math.min(Math.max(1, item.quantity), prod.stock);
    result.push({
      productId: prod._id.toString(),
      name: prod.name,
      price: prod.price,
      image: prod.images[0] || "/images/logo.svg",
      variant: item.variant || prod.variants[0] || "Default",
      quantity: clampedQty,
      stock: prod.stock,
    });
  }

  return result;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart) return [];
  return hydrateCartItems(cart.items);
}

export async function replaceUserCart(
  userId: string,
  items: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const validItems = items.filter((i) => i.productId.match(/^[0-9a-fA-F]{24}$/));
  const hydrated = await hydrateCartItems(
    validItems.map((i) => ({
      product: i.productId,
      variant: i.variant,
      quantity: i.quantity,
    }))
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      items: hydrated.map((h) => ({
        product: new Types.ObjectId(h.productId),
        variant: h.variant,
        quantity: h.quantity,
      })),
    },
    { upsert: true, new: true }
  );

  return hydrated;
}

export async function mergeGuestCartWithUserCart(
  userId: string,
  guestItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();
  const mergedMap = new Map<string, { product: string; variant: string; quantity: number }>();

  if (existingCart) {
    for (const item of existingCart.items) {
      const pid = item.product.toString();
      const variant = item.variant || "Default";
      const key = `${pid}::${variant}`;
      mergedMap.set(key, {
        product: pid,
        variant,
        quantity: item.quantity,
      });
    }
  }

  for (const item of guestItems) {
    if (!item.productId.match(/^[0-9a-fA-F]{24}$/)) continue;
    const variant = item.variant || "Default";
    const key = `${item.productId}::${variant}`;
    const prev = mergedMap.get(key);
    if (prev) {
      prev.quantity += item.quantity;
    } else {
      mergedMap.set(key, {
        product: item.productId,
        variant,
        quantity: item.quantity,
      });
    }
  }

  const hydrated = await hydrateCartItems(Array.from(mergedMap.values()));

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      items: hydrated.map((h) => ({
        product: new Types.ObjectId(h.productId),
        variant: h.variant,
        quantity: h.quantity,
      })),
    },
    { upsert: true, new: true }
  );

  return hydrated;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { items: [] });
}
