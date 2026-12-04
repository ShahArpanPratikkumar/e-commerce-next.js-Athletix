import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import type { ReviewDTO, UserRole } from "@/types";
import { Types } from "mongoose";

export function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const u = doc.user as
    | Types.ObjectId
    | { _id: Types.ObjectId; name: string; image?: string };
  const serializedUser =
    u && typeof u === "object" && "name" in u
      ? {
          _id: String(u._id),
          name: String(u.name),
          image: u.image ? String(u.image) : undefined,
        }
      : String(u);

  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: serializedUser,
    rating: Number(doc.rating),
    comment: String(doc.comment),
    createdAt: new Date(doc.createdAt as string).toISOString(),
    updatedAt: new Date(doc.updatedAt as string).toISOString(),
  };
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  const stats = await Review.aggregate<{
    _id: Types.ObjectId;
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0] ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avg,
    numReviews: count,
  });
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  await connectToDatabase();
  if (!productId.match(/^[0-9a-fA-F]{24}$/)) return [];
  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();
  return docs.map((d) => serializeReview(d as unknown as Record<string, unknown>));
}

export async function hasUserPurchasedProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectToDatabase();
  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(deliveredOrder);
}

export async function upsertUserReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; review: ReviewDTO }
  | { ok: false; message: string; status: number }
> {
  await connectToDatabase();
  const { userId, productId, rating, comment } = params;

  if (!productId.match(/^[0-9a-fA-F]{24}$/)) {
    return { ok: false, message: "Invalid product ID.", status: 400 };
  }

  const canReview = await hasUserPurchasedProduct(userId, productId);
  if (!canReview) {
    return {
      ok: false,
      message: "Only verified buyers with a delivered order can review this product.",
      status: 403,
    };
  }

  const updated = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { rating, comment },
    { upsert: true, new: true, runValidators: true }
  ).populate("user", "name image");

  await recalculateProductRating(productId);

  return {
    ok: true,
    review: serializeReview(updated.toObject() as unknown as Record<string, unknown>),
  };
}

export async function deleteReviewById(params: {
  reviewId: string;
  actorId: string;
  actorRole: UserRole;
}): Promise<
  | { ok: true; productId: string }
  | { ok: false; message: string; status: number }
> {
  await connectToDatabase();
  const { reviewId, actorId, actorRole } = params;

  if (!reviewId.match(/^[0-9a-fA-F]{24}$/)) {
    return { ok: false, message: "Invalid review ID.", status: 400 };
  }

  const existing = await Review.findById(reviewId);
  if (!existing) {
    return { ok: false, message: "Review not found.", status: 404 };
  }

  if (actorRole !== "ADMIN" && existing.user.toString() !== actorId) {
    return { ok: false, message: "Forbidden: You can only delete your own review.", status: 403 };
  }

  const productId = existing.product.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  return { ok: true, productId };
}
