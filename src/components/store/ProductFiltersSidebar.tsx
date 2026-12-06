"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";

interface CategoryNode {
  category: string;
  subCategories: string[];
  count: number;
}

export function ProductFiltersSidebar({
  categoryTree,
  brands,
}: {
  categoryTree: CategoryNode[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSort = searchParams.get("sort") ?? "newest";

  function applyParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyParams({ search: search.trim() || null });
  }

  function handlePriceApply(e: React.FormEvent) {
    e.preventDefault();
    applyParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function clearAll() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  return (
    <aside className="space-y-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <X className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="space-y-2">
        <label
          htmlFor="sidebar-search"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Search
        </label>
        <div className="flex gap-1.5">
          <input
            id="sidebar-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="rounded-lg bg-slate-900 px-2.5 text-white hover:bg-slate-800"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Sort */}
      <div>
        <label
          htmlFor="sidebar-sort"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Sort By
        </label>
        <select
          id="sidebar-sort"
          value={activeSort}
          onChange={(e) => applyParams({ sort: e.target.value })}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
        >
          <option value="newest">Newest Arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Categories
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => applyParams({ category: null, subCategory: null })}
              className={`w-full text-left rounded-md px-2 py-1 capitalize ${
                !activeCategory
                  ? "bg-slate-900 font-semibold text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              All Categories
            </button>
          </li>
          {categoryTree.map((node) => (
            <li key={node.category} className="space-y-1">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    applyParams({ category: node.category, subCategory: null })
                  }
                  className={`flex-1 text-left rounded-md px-2 py-1 capitalize ${
                    activeCategory === node.category && !activeSubCategory
                      ? "bg-slate-900 font-semibold text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {node.category} ({node.count})
                </button>
                <Link
                  href={`/categories/${node.category}`}
                  className="px-1.5 text-xs text-sky-600 hover:underline"
                >
                  Page
                </Link>
              </div>
              <ul className="ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                {node.subCategories.map((sub) => (
                  <li key={sub}>
                    <button
                      type="button"
                      onClick={() =>
                        applyParams({
                          category: node.category,
                          subCategory: sub,
                        })
                      }
                      className={`w-full text-left rounded px-2 py-0.5 text-xs capitalize ${
                        activeCategory === node.category &&
                        activeSubCategory === sub
                          ? "bg-sky-100 font-semibold text-sky-800"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {sub}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <label
          htmlFor="sidebar-brand"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Brand
        </label>
        <select
          id="sidebar-brand"
          value={activeBrand}
          onChange={(e) => applyParams({ brand: e.target.value || null })}
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <form onSubmit={handlePriceApply} className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range ($)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Apply Price
        </button>
      </form>
    </aside>
  );
}
