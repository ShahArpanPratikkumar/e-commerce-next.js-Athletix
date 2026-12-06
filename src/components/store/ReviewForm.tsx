"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Star, Trash2 } from "lucide-react";
import { upsertReviewAction, deleteReviewAction } from "@/actions/review.actions";
import type { ActionResult, ReviewDTO } from "@/types";

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
    >
      {pending
        ? "Submitting..."
        : isEditing
        ? "Update Review"
        : "Submit Review"}
    </button>
  );
}

export function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: ReviewDTO | null;
}) {
  const boundAction = upsertReviewAction.bind(null, productId);
  const [state, formAction] = useActionState<ActionResult<ReviewDTO> | null, FormData>(
    boundAction,
    null
  );
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!existingReview) return;
    if (!confirm("Delete your review?")) return;
    setDeleting(true);
    await deleteReviewAction(existingReview._id);
    setDeleting(false);
  }

  return (
    <form
      action={formAction}
      className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">
          {existingReview ? "Edit Your Review" : "Write a Verified Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleting ? "Deleting..." : "Delete Review"}
          </button>
        )}
      </div>

      <div>
        <label
          htmlFor="review-rating"
          className="block text-sm font-medium text-slate-700"
        >
          Rating (1–5 Stars)
        </label>
        <div className="mt-1.5 flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-0.5"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
          <input
            id="review-rating"
            type="hidden"
            name="rating"
            value={rating}
          />
        </div>
        {state?.fieldErrors?.rating && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-sm font-medium text-slate-700"
        >
          Your Review
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby="review-comment-error"
          placeholder="Share your experience with this product..."
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {state?.fieldErrors?.comment && (
          <p
            id="review-comment-error"
            role="alert"
            className="mt-1 text-xs text-rose-600"
          >
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {state?.message && (
        <p
          role="alert"
          className={`rounded-lg px-3 py-2 text-sm ${
            state.success
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {state.message}
        </p>
      )}

      <SubmitButton isEditing={Boolean(existingReview)} />
    </form>
  );
}
