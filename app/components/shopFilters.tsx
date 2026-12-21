"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  products: any[];
  basePath?: string;
  showFilters?: boolean;
  soldOutLabel?: string;
};

export default function FilterControls({
  products,
  basePath = "/shop",
  showFilters = true,
  soldOutLabel = "Out of stock",
}: Props) {
  // Shop order. Names must match the filter tags (capitals don't matter).
  // Anything not listed goes at the end, A–Z.
  const ORDER = [
    "jugs",
    "mugs",
    "porcelain",
    "bird baths",
    "chairs",
    "candlesticks",
  ];

  const rankOf = (name: string) => {
    const i = ORDER.indexOf(name.toLowerCase().trim());
    return i === -1 ? ORDER.length : i;
  };

  const groupOf = (p: any): string =>
    String(p.filters?.[0]?.filter ?? "")
      .toLowerCase()
      .trim();

  const baseName = (t: string) => t.replace(/#?\d+/g, "").trim().toLowerCase();

  const extractNumber = (title: string): number => {
    const match = title.match(/#?(\d+)/);
    return match ? parseInt(match[1], 10) : Infinity;
  };

  const sortProducts = (items: any[]) =>
    [...items].sort((a, b) => {
      // Out of stock always at bottom
      const aOut = a.stock <= 0;
      const bOut = b.stock <= 0;
      if (aOut !== bOut) return aOut ? 1 : -1;

      // Category order
      const rankDiff = rankOf(groupOf(a)) - rankOf(groupOf(b));
      if (rankDiff !== 0) return rankDiff;

      // Categories not in the list: A–Z
      const groupDiff = groupOf(a).localeCompare(groupOf(b));
      if (groupDiff !== 0) return groupDiff;

      // Same item name together ("Small Jug 3" → "small jug")
      const nameDiff = baseName(a.title || "").localeCompare(
        baseName(b.title || ""),
      );
      if (nameDiff !== 0) return nameDiff;

      // Then by number: Mug 1, Mug 2, ...
      const aNum = extractNumber(a.title || "");
      const bNum = extractNumber(b.title || "");
      if (aNum !== bNum) return aNum - bNum;

      return (a.title || "").localeCompare(b.title || "");
    });

  const allFilters = products
    .flatMap(
      (product) =>
        product.filters?.map((f: { filter: string }) => f.filter) || [],
    )
    .filter(Boolean);

  // Filter buttons in the same order as the shop
  const uniqueFilters = [...new Set<string>(allFilters)].sort(
    (a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b),
  );
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const filtered = selectedFilter
    ? products.filter((product) =>
        product.filters?.some(
          (f: { filter: string }) => f.filter === selectedFilter,
        ),
      )
    : products;

  const ordered = sortProducts(filtered);

  return (
    <>
      {showFilters && (
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedFilter(null)}
            className={`px-4 py-2 text-sm transition ${
              selectedFilter === null
                ? "text-[var(--foreground)] underline underline-offset-4 decoration-1 "
                : "text-[var(--foreground)]"
            }`}
          >
            All
          </button>

          {uniqueFilters.map((filter) => (
            <button
              key={filter}
              onClick={() =>
                setSelectedFilter(filter === selectedFilter ? null : filter)
              }
              className={`px-4 py-2 text-sm transition ${
                selectedFilter === filter
                  ? "text-[var(--foreground)] underline underline-offset-4 decoration-1 "
                  : "text-[var(--foreground)]"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
        {ordered.map((product) => {
          const mainImage = product.productMainImage?.url || "/placeholder.png";
          const formattedTitle = product.title
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]+/g, "");

          return (
            <Link
              key={product.id}
              href={`${basePath}/${product.id}/${formattedTitle}`}
              className="block text-center"
            >
              <div className="flex flex-col items-center">
                <div className="relative w-full aspect-[3/4] overflow-hidden group">
                  <Image
                    src={mainImage}
                    alt={product.title || "Product Image"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`object-cover rounded-sm transition-transform duration-300 ${
                      product.stock < 1 ? "opacity-100" : ""
                    }`}
                    placeholder="blur"
                    blurDataURL={mainImage}
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-[rgba(69,56,29,0)] group-hover:bg-[rgba(69,56,29,0.2)] transition duration-300 rounded-sm" />

                  {/* Out of stock overlay */}
                  {product.stock < 1 && (
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-[rgba(69,56,29,0.8)] flex items-center justify-center rounded-t-sm z-10">
                      <span className="text-white text-lg font-semibold">
                        {soldOutLabel}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-semibold">
                  {product.title || "Item Name"}
                </h3>
                <p className="text-gray-600">£{product.price ?? 0}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
