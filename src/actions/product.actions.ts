"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import type { ActionResult, ProductDTO } from "@/types";

function parseLines(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseLines(parsed.data.imagesText);
  if (images.length === 0) {
    return {
      success: false,
      message: "Please provide at least one valid image URL.",
      fieldErrors: { imagesText: ["At least one image URL is required"] },
    };
  }

  try {
    const product = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: parseLines(parsed.data.variantsText ?? ""),
      isActive: parsed.data.isActive,
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  id: string,
  values: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseLines(parsed.data.imagesText);
  if (images.length === 0) {
    return {
      success: false,
      message: "Please provide at least one valid image URL.",
      fieldErrors: { imagesText: ["At least one image URL is required"] },
    };
  }

  try {
    const product = await updateProduct(id, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: parseLines(parsed.data.variantsText ?? ""),
      isActive: parsed.data.isActive,
    });

    if (!product) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Product updated successfully.",
      data: product,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product. Please try again.",
    };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required." };
  }

  try {
    const res = await deleteProduct(id);
    if (!res.deleted) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: res.softDeleted
        ? "Product has existing orders and was archived (hidden from storefront)."
        : "Product permanently deleted.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to delete product.",
    };
  }
}
