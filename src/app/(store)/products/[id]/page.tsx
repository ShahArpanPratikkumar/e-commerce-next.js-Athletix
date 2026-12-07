import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Star } from "lucide-react";
import {
  getProductById,
  getRelatedProducts,
  listProducts,
} from "@/lib/services/product.service";
import {
  getProductReviews,
  hasUserPurchasedProduct,
} from "@/lib/services/review.service";
import { getCurrentUser } from "@/lib/auth-helpers";
import { ProductPurchaseControls } from "@/components/store/ProductPurchaseControls";
import { ProductCard } from "@/components/store/ProductCard";
import { ReviewForm } from "@/components/store/ReviewForm";
import { formatCurrency, formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 12 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

async function ReviewsSection({ productId }: { productId: string }) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
  ]);

  const canReview = user
    ? await hasUserPurchasedProduct(user.id, productId)
    : false;

  const existingReview = user
    ? reviews.find(
        (r) => typeof r.user === "object" && r.user._id === user.id
      ) ?? null
    : null;

  return (
    <section className="space-y-6 border-t border-slate-200 pt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          Customer Reviews ({reviews.length})
        </h2>
      </div>

      {user ? (
        canReview ? (
          <ReviewForm productId={productId} existingReview={existingReview} />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Only customers who have received this product (Delivered order) can
            leave a verified review.
          </div>
        )
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Please log in to write a review if you have purchased this item.
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          No reviews yet. Be the first verified buyer to review this product!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const reviewerName =
              typeof review.user === "object" ? review.user.name : "Customer";
            return (
              <div
                key={review._id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {reviewerName}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified Purchase
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

async function RelatedProductsSection({
  category,
  excludeId,
}: {
  category: string;
  excludeId: string;
}) {
  const related = await getRelatedProducts(category, excludeId, 3);
  if (related.length === 0) return null;

  return (
    <section className="space-y-4 border-t border-slate-200 pt-10">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {related.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || "/images/logo.svg";

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
            <Image
              src={mainImage}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(0, 4).map((img, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700">
              <span>{product.brand}</span>
              <span>&bull;</span>
              <span className="capitalize">
                {product.category} / {product.subCategory}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-slate-500">
                ({product.numReviews} reviews)
              </span>
              <span
                className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  product.stock > 0
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>
          </div>

          <p className="text-3xl font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </p>

          <p className="text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <ProductPurchaseControls product={product} />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <ReviewsSection productId={product._id} />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <RelatedProductsSection
          category={product.category}
          excludeId={product._id}
        />
      </Suspense>
    </div>
  );
}
