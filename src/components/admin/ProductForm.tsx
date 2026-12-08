"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import type { ProductDTO } from "@/types";

export function ProductForm({ initialData }: { initialData?: ProductDTO }) {
  const router = useRouter();
  const isEditing = Boolean(initialData);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          description: initialData.description,
          price: initialData.price,
          stock: initialData.stock,
          category: initialData.category,
          subCategory: initialData.subCategory,
          brand: initialData.brand,
          imagesText: initialData.images.join("\n"),
          variantsText: initialData.variants.join(", "),
          isActive: initialData.isActive,
        }
      : {
          name: "",
          description: "",
          price: 0,
          stock: 10,
          category: "electronics",
          subCategory: "mobile",
          brand: "",
          imagesText: "",
          variantsText: "",
          isActive: true,
        },
  });

  async function onSubmit(values: ProductFormValues) {
    setServerError(null);
    const res = initialData
      ? await updateProductAction(initialData._id, values)
      : await createProductAction(values);

    if (!res.success) {
      setServerError(res.message);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {serverError && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {serverError}
        </p>
      )}

      <div>
        <label htmlFor="prod-name" className="block text-sm font-medium text-slate-700">
          Product Name
        </label>
        <input
          id="prod-name"
          type="text"
          {...register("name")}
          aria-describedby="prod-name-error"
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.name && (
          <p id="prod-name-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-desc" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={4}
          {...register("description")}
          aria-describedby="prod-desc-error"
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.description && (
          <p id="prod-desc-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prod-price" className="block text-sm font-medium text-slate-700">
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price")}
            aria-describedby="prod-price-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="block text-sm font-medium text-slate-700">
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            {...register("stock")}
            aria-describedby="prod-stock-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="prod-category" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            {...register("category")}
            aria-describedby="prod-category-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.category && (
            <p id="prod-category-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="block text-sm font-medium text-slate-700">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            {...register("subCategory")}
            aria-describedby="prod-subcat-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.subCategory && (
            <p id="prod-subcat-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="block text-sm font-medium text-slate-700">
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby="prod-brand-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-images" className="block text-sm font-medium text-slate-700">
          Image URLs (one per line or comma-separated)
        </label>
        <textarea
          id="prod-images"
          rows={3}
          {...register("imagesText")}
          aria-describedby="prod-images-error"
          placeholder="https://images.unsplash.com/..."
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.imagesText && (
          <p id="prod-images-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-variants" className="block text-sm font-medium text-slate-700">
          Variants (comma-separated, e.g. Black - 256GB, Silver - 512GB)
        </label>
        <input
          id="prod-variants"
          type="text"
          {...register("variantsText")}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="prod-active"
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="prod-active" className="text-sm font-medium text-slate-700">
          Active (visible in storefront)
        </label>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
            ? "Update Product"
            : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
