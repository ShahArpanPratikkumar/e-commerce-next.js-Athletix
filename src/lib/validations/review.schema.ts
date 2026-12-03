import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number({ error: "Please select a rating" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating must be at most 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment must be at most 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
