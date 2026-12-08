import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Add New Product
        </h1>
      </div>
      <ProductForm />
    </div>
  );
}
