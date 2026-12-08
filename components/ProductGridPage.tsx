'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Product, PageMeta } from '@/lib/catalog';
import ProductCard from './ProductCard';

interface ProductGridPageProps {
  pageMeta: PageMeta | undefined;
  fallbackH1: string;
  products: Product[];
  emptyMessage?: string;
  heroImage?: { src: string; alt: string };
}

const PAGE_SIZE = 16;

type PowerGroup = 'electric' | 'gas';

function powerGroup(power: string | null): PowerGroup | null {
  if (!power) return null;
  return power.startsWith('electric') ? 'electric' : 'gas';
}

const USE_LABELS: Record<string, string> = {
  personal: 'Personal',
  utility: 'Utility',
  'commercial-shuttle': 'Commercial Shuttle',
};

type MacroCategory = 'new' | 'used' | 'accessories';

const CATEGORY_LABELS: Record<MacroCategory, string> = {
  new: 'New Golf Carts',
  used: 'Used Golf Carts',
  accessories: 'Parts & Accessories',
};

function macroCategory(p: Product): MacroCategory {
  if (p.productType === 'accessory') return 'accessories';
  return p.condition === 'used' ? 'used' : 'new';
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'border-[#1B4332] bg-[#1B4332] text-white'
          : 'border-[#D5D2C8] bg-white text-[#161B18] hover:border-[#1B4332]'
      }`}
    >
      {children}
    </button>
  );
}

export default function ProductGridPage({
  pageMeta,
  fallbackH1,
  products,
  emptyMessage,
  heroImage,
}: ProductGridPageProps) {
  const [category, setCategory] = useState<MacroCategory | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [seats, setSeats] = useState<number | null>(null);
  const [power, setPower] = useState<PowerGroup | null>(null);
  const [use, setUse] = useState<string | null>(null);
  const [lsvOnly, setLsvOnly] = useState(false);
  const [page, setPage] = useState(1);

  const categoryCounts = useMemo(() => {
    const counts: Record<MacroCategory, number> = { new: 0, used: 0, accessories: 0 };
    for (const p of products) counts[macroCategory(p)] += 1;
    return counts;
  }, [products]);
  const categoriesPresent = useMemo(
    () => (Object.entries(categoryCounts) as [MacroCategory, number][]).filter(([, n]) => n > 0),
    [categoryCounts]
  );

  const categoryFiltered = useMemo(
    () => (category ? products.filter((p) => macroCategory(p) === category) : products),
    [products, category]
  );

  const brands = useMemo(
    () => Array.from(new Set(categoryFiltered.map((p) => p.brand))).sort(),
    [categoryFiltered]
  );
  const seatOptions = useMemo(
    () =>
      Array.from(new Set(categoryFiltered.map((p) => p.seats).filter((s): s is number => s != null))).sort(
        (a, b) => a - b
      ),
    [categoryFiltered]
  );
  const powerOptions = useMemo(
    () =>
      Array.from(
        new Set(categoryFiltered.map((p) => powerGroup(p.power)).filter((p): p is PowerGroup => p != null))
      ),
    [categoryFiltered]
  );
  const useOptions = useMemo(
    () => Array.from(new Set(categoryFiltered.map((p) => p.use).filter((u): u is string => u != null))),
    [categoryFiltered]
  );
  const lsvCount = useMemo(
    () => categoryFiltered.filter((p) => p.streetLegalLsv === true).length,
    [categoryFiltered]
  );

  const filtered = useMemo(() => {
    return categoryFiltered.filter((p) => {
      if (brand && p.brand !== brand) return false;
      if (seats !== null && p.seats !== seats) return false;
      if (power && powerGroup(p.power) !== power) return false;
      if (use && p.use !== use) return false;
      if (lsvOnly && p.streetLegalLsv !== true) return false;
      return true;
    });
  }, [categoryFiltered, brand, seats, power, use, lsvOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters =
    Boolean(category) || Boolean(brand) || seats !== null || Boolean(power) || Boolean(use) || lsvOnly;

  function clearFilters() {
    setCategory(null);
    setBrand(null);
    setSeats(null);
    setPower(null);
    setUse(null);
    setLsvOnly(false);
    setPage(1);
  }

  function resetFacets() {
    setBrand(null);
    setSeats(null);
    setPower(null);
    setUse(null);
    setLsvOnly(false);
    setPage(1);
  }

  const itemLabel = category === 'accessories' ? 'product' : 'cart';
  const showCategoryBar = categoriesPresent.length > 1;
  const showFilterBar =
    showCategoryBar ||
    brands.length > 1 ||
    seatOptions.length > 1 ||
    powerOptions.length > 1 ||
    useOptions.length > 1 ||
    lsvCount > 0;

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6">
      {heroImage && (
        <div className="relative mb-8 h-[220px] w-full overflow-hidden rounded-xl sm:h-[320px]">
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            sizes="(max-width: 1300px) 100vw, 1300px"
            className="object-cover object-center"
          />
        </div>
      )}
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || fallbackH1}
      </h1>

      {showFilterBar && (
        <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E5E3DB] pb-6">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#525C55]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </span>

          {showCategoryBar &&
            categoriesPresent.map(([cat, count]) => (
              <FilterChip
                key={cat}
                active={category === cat}
                onClick={() => {
                  setCategory(category === cat ? null : cat);
                  resetFacets();
                }}
              >
                {CATEGORY_LABELS[cat]} ({count})
              </FilterChip>
            ))}

          {seatOptions.map((s) => (
            <FilterChip
              key={s}
              active={seats === s}
              onClick={() => {
                setSeats(seats === s ? null : s);
                setPage(1);
              }}
            >
              {s}-Seater
            </FilterChip>
          ))}

          {powerOptions.map((pw) => (
            <FilterChip
              key={pw}
              active={power === pw}
              onClick={() => {
                setPower(power === pw ? null : pw);
                setPage(1);
              }}
            >
              {pw === 'electric' ? 'Electric' : 'Gas'}
            </FilterChip>
          ))}

          {useOptions.map((u) => (
            <FilterChip
              key={u}
              active={use === u}
              onClick={() => {
                setUse(use === u ? null : u);
                setPage(1);
              }}
            >
              {USE_LABELS[u] ?? u}
            </FilterChip>
          ))}

          {lsvCount > 0 && (
            <FilterChip
              active={lsvOnly}
              onClick={() => {
                setLsvOnly(!lsvOnly);
                setPage(1);
              }}
            >
              Street-Legal LSV
            </FilterChip>
          )}

          {brands.length > 1 && (
            <select
              value={brand ?? ''}
              onChange={(e) => {
                setBrand(e.target.value || null);
                setPage(1);
              }}
              className="rounded-full border border-[#D5D2C8] bg-white px-3 py-1.5 text-xs font-medium text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          )}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9A651D] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}

          <span className="ml-auto text-xs text-[#525C55] tabular-nums">
            {filtered.length} {itemLabel}
            {filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="mt-8 text-sm text-[#525C55]">
          {emptyMessage || `No matching ${itemLabel}s are listed yet.`}{' '}
          <Link href="/contact/" className="font-medium text-[#1B4332] hover:underline">
            Contact us
          </Link>{' '}
          for current availability.
        </p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pageItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Catalog pagination" className="mt-10 flex items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
                className="rounded-md border border-[#E5E3DB] px-3 py-1.5 text-xs font-medium text-[#161B18] transition-colors hover:border-[#1B4332] disabled:opacity-40 disabled:hover:border-[#E5E3DB]"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  aria-current={n === safePage ? 'page' : undefined}
                  className={`h-8 w-8 rounded-md text-xs font-medium tabular-nums transition-colors ${
                    n === safePage
                      ? 'bg-[#1B4332] text-white'
                      : 'border border-[#E5E3DB] text-[#161B18] hover:border-[#1B4332]'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
                className="rounded-md border border-[#E5E3DB] px-3 py-1.5 text-xs font-medium text-[#161B18] transition-colors hover:border-[#1B4332] disabled:opacity-40 disabled:hover:border-[#E5E3DB]"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
