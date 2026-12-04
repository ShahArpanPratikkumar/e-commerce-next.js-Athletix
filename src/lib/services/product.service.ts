import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import type { ProductDTO } from "@/types";
import type { SortOrder } from "mongoose";

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export function serializeProduct(doc: Record<string, unknown>): ProductDTO {
  return {
    _id: String(doc._id),
    name: String(doc.name ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? ""),
    subCategory: String(doc.subCategory ?? ""),
    brand: String(doc.brand ?? ""),
    images: Array.isArray(doc.images) ? doc.images.map(String) : [],
    variants: Array.isArray(doc.variants) ? doc.variants.map(String) : [],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isActive: Boolean(doc.isActive ?? true),
    createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as string).toISOString() : undefined,
  };
}

export async function listProducts(params: ProductQueryParams = {}) {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = params;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }

  if (category) {
    filter.category = category.toLowerCase();
  }
  if (subCategory) {
    filter.subCategory = subCategory.toLowerCase();
  }
  if (brand) {
    filter.brand = { $regex: new RegExp(`^${brand}$`, "i") };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }];
  }

  let sortObj: Record<string, SortOrder> = { createdAt: -1 };
  if (sort === "price_asc") sortObj = { price: 1 };
  else if (sort === "price_desc") sortObj = { price: -1 };
  else if (sort === "rating") sortObj = { rating: -1, numReviews: -1 };

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  await connectToDatabase();
  if (!id.match(/^[0-9a-fA-F]{24}$/)) return null;
  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) filter.isActive = true;
  const doc = await Product.findOne(filter).lean();
  if (!doc) return null;
  return serializeProduct(doc as unknown as Record<string, unknown>);
}

export async function getRelatedProducts(
  category: string,
  excludeId: string,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    category: category.toLowerCase(),
    _id: { $ne: excludeId },
    isActive: true,
  })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

export async function getFilterMetadata() {
  await connectToDatabase();
  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  const categoryTree = await Product.aggregate<{
    _id: string;
    subCategories: string[];
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        subCategories: { $addToSet: "$subCategory" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return {
    categories: (categories as string[]).sort(),
    subCategories: (subCategories as string[]).sort(),
    brands: (brands as string[]).sort(),
    categoryTree: categoryTree.map((c) => ({
      category: c._id,
      subCategories: c.subCategories.sort(),
      count: c.count,
    })),
  };
}

export async function createProduct(data: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isActive?: boolean;
}): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create(data);
  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isActive: boolean;
  }>
): Promise<ProductDTO | null> {
  await connectToDatabase();
  if (!id.match(/^[0-9a-fA-F]{24}$/)) return null;
  const updated = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!updated) return null;
  return serializeProduct(updated as unknown as Record<string, unknown>);
}

export async function deleteProduct(id: string): Promise<{
  deleted: boolean;
  softDeleted: boolean;
}> {
  await connectToDatabase();
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return { deleted: false, softDeleted: false };
  }

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    const res = await Product.findByIdAndUpdate(id, { isActive: false });
    return { deleted: Boolean(res), softDeleted: true };
  }

  const res = await Product.findByIdAndDelete(id);
  return { deleted: Boolean(res), softDeleted: false };
}
