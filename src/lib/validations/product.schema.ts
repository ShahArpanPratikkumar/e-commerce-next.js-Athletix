import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be at most 2000 characters"),
  price: z.coerce
    .number({ error: "Price must be a valid number" })
    .positive("Price must be greater than 0"),
  stock: z.coerce
    .number({ error: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required")
    .transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(1, "Brand is required"),
  imagesText: z
    .string()
    .trim()
    .min(1, "At least one image URL is required"),
  variantsText: z.string().trim().optional().default(""),
  isActive: z.boolean().optional().default(true),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(1),
  images: z.array(z.string().url("Invalid image URL")).min(1),
  variants: z.array(z.string().trim()).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

export type ProductFormValues = z.input<typeof productSchema>;
export type ProductParsedValues = z.output<typeof productSchema>;
