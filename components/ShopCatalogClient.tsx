'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Scale, Search } from 'lucide-react';
import { BRANDS, CATEGORIES, PRODUCTS } from '@/lib/products';
import ProductCard from './ProductCard';
import { useStore } from './StoreProvider';

interface ShopCatalogClientProps {
  initialCategory?: string;
  initialBrand?: string;
  initialSubcategory?: string;
}

export default function ShopCatalogClient({
  initialCategory = 'all',
  initialBrand = 'all',
  initialSubcategory = 'all',
}: ShopCatalogClientProps) {
  const { compareIds } = useStore();
  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [brand, setBrand] = useState(initialBrand);
  const [lsvOnly, setLsvOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.slug === category),
    [category]
  );

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];

    if (category !== 'all') {
      list = list.filter((p) => p.categorySlug === category);
    }
    if (subcategory !== 'all') {
      list = list.filter((p) => p.subcategorySlug === subcategory);
    }
    if (brand !== 'all') {
      list = list.filter((p) => p.brandSlug === brand);
    }
    if (lsvOnly) {
      list = list.filter((p) => p.specs.streetLegalLsv);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.subcategoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);

    return list;
  }, [category, subcategory, brand, lsvOnly, query, sort]);

  return (
    <div>
      {/* Filter Toolbar */}
      <div className="rounded-lg border border-[#E5E3DB] bg-white p-4 sm:p-5">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSubcategory('all');
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              category === 'all'
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#F2F1EC] text-[#525C55] hover:text-[#161B18]'
            }`}
          >
            All Inventory ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setSubcategory('all');
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === cat.slug
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-[#F2F1EC] text-[#525C55] hover:text-[#161B18]'
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        {/* Subcategory Tabs (Type A: Category > Subcategory > Product) */}
        {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#ECEAE3] pt-3">
            <span className="text-xs font-medium text-[#525C55]">Subcategory:</span>
            <button
              type="button"
              onClick={() => setSubcategory('all')}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                subcategory === 'all'
                  ? 'bg-[#161B18] text-white'
                  : 'text-[#525C55] hover:bg-[#F2F1EC] hover:text-[#161B18]'
              }`}
            >
              All {activeCategoryObj.shortName}
            </button>
            {activeCategoryObj.subcategories.map((sub) => (
              <button
                key={sub.slug}
                type="button"
                onClick={() => setSubcategory(sub.slug)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  subcategory === sub.slug
                    ? 'bg-[#161B18] text-white'
                    : 'text-[#525C55] hover:bg-[#F2F1EC] hover:text-[#161B18]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* Secondary Controls: Search, Brand, Street-Legal, Sort */}
        <div className="mt-4 grid gap-3 border-t border-[#ECEAE3] pt-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A837D]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search models, lithium, 6-seater..."
              className="w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] py-2 pl-9 pr-3 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-md border border-[#D5D2C8] bg-white px-3 py-2 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            >
              <option value="all">All Brands</option>
              {BRANDS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="w-full rounded-md border border-[#D5D2C8] bg-white px-3 py-2 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-center lg:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#161B18]">
              <input
                type="checkbox"
                checked={lsvOnly}
                onChange={(e) => setLsvOnly(e.target.checked)}
                className="h-4 w-4 accent-[#1B4332]"
              />
              <span>Street-Legal LSV</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#525C55]">
        <span className="tabular-nums">
          Showing <strong className="text-[#161B18]">{filtered.length}</strong> product
          {filtered.length === 1 ? '' : 's'}
        </span>
        <Link
          href="/compare/"
          className="inline-flex items-center gap-1.5 font-medium text-[#1B4332] hover:underline"
        >
          <Scale className="h-3.5 w-3.5" />
          <span>Compare Tool ({compareIds.length}/3 selected)</span>
        </Link>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#E5E3DB] bg-white p-12 text-center">
          <p className="text-base font-semibold text-[#161B18]">No matching inventory found</p>
          <p className="mt-1 text-sm text-[#525C55]">
            Try clearing your filters or searching a broader term.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSubcategory('all');
              setBrand('all');
              setLsvOnly(false);
              setQuery('');
            }}
            className="mt-4 rounded-md bg-[#1B4332] px-4 py-2 text-xs font-medium text-white hover:bg-[#143326] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
