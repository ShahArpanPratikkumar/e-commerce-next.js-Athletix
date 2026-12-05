"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  deleteReviewById,
  upsertUserReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";
import type { ActionResult, ReviewDTO } from "@/types";

export async function upsertReviewAction(
  productId: string,
  _prevState: ActionResult<ReviewDTO> | null,
  formData: FormData
): Promise<ActionResult<ReviewDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please log in to write a review." };
  }

  const raw = {
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  };

  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await upsertUserReview({
      userId: user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Thank you! Your review has been saved.",
      data: result.review,
    };
  } catch {
    return {
      success: false,
      message: "Failed to save review.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }

  try {
    const result = await deleteReviewById({
      reviewId,
      actorId: user.id,
      actorRole: user.role,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/products/${result.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return { success: true, message: "Review deleted." };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
