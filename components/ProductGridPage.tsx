'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SlidersHorizontal, X, Zap, Fuel, Users, Shield, ChevronDown, ArrowRight, Hand, Wifi, Cog, Bot } from 'lucide-react';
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

type MacroCategory = 'new' | 'used' | 'accessories' | 'caddies';

const CATEGORY_LABELS: Record<MacroCategory, string> = {
  new: 'New Golf Carts',
  used: 'Used Golf Carts',
  accessories: 'Parts & Accessories',
  caddies: 'Golf Caddies',
};

function macroCategory(p: Product): MacroCategory {
  if (p.productType === 'accessory') return 'accessories';
  if (p.productType === 'caddy') return 'caddies';
  return p.condition === 'used' ? 'used' : 'new';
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
  const [caddyType, setCaddyType] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const categoryCounts = useMemo(() => {
    const counts: Record<MacroCategory, number> = { new: 0, used: 0, accessories: 0, caddies: 0 };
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
  const caddyTypeOptions = useMemo(
    () => Array.from(new Set(categoryFiltered.map((p) => p.caddyType).filter((t): t is NonNullable<typeof t> => t != null))),
    [categoryFiltered]
  );
  const isCaddyPage = caddyTypeOptions.length > 0 && categoryFiltered.every((p) => p.productType === 'caddy');

  const filtered = useMemo(() => {
    return categoryFiltered.filter((p) => {
      if (brand && p.brand !== brand) return false;
      if (seats !== null && p.seats !== seats) return false;
      if (power && powerGroup(p.power) !== power) return false;
      if (use && p.use !== use) return false;
      if (lsvOnly && p.streetLegalLsv !== true) return false;
      if (caddyType && p.caddyType !== caddyType) return false;
      return true;
    });
  }, [categoryFiltered, brand, seats, power, use, lsvOnly, caddyType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters =
    Boolean(category) || Boolean(brand) || seats !== null || Boolean(power) || Boolean(use) || lsvOnly || Boolean(caddyType);

  function clearFilters() {
    setCategory(null);
    setBrand(null);
    setSeats(null);
    setPower(null);
    setUse(null);
    setLsvOnly(false);
    setCaddyType(null);
    setPage(1);
  }

  function resetFacets() {
    setBrand(null);
    setSeats(null);
    setPower(null);
    setUse(null);
    setLsvOnly(false);
    setCaddyType(null);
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

  const CATEGORY_CARDS: { key: MacroCategory; label: string; desc: string; gradient: string; accentBorder: string; tagColor: string }[] = [
    { key: 'new', label: 'New Golf Carts', desc: 'Factory-fresh models from top brands, fully warrantied and ready to ride.', gradient: 'from-emerald-600 to-emerald-800', accentBorder: 'border-emerald-400', tagColor: 'bg-emerald-400/20 text-emerald-100' },
    { key: 'used', label: 'Used Golf Carts', desc: 'Inspected pre-owned carts at great value — certified and road-tested.', gradient: 'from-amber-600 to-amber-800', accentBorder: 'border-amber-400', tagColor: 'bg-amber-400/20 text-amber-100' },
    { key: 'accessories', label: 'Parts & Accessories', desc: 'Batteries, chargers, lift kits, enclosures and everything in between.', gradient: 'from-slate-600 to-slate-800', accentBorder: 'border-slate-400', tagColor: 'bg-slate-400/20 text-slate-100' },
  ];

  const CADDY_TYPE_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
    push: { label: 'Push Carts', icon: <Hand className="h-4 w-4" /> },
    electric: { label: 'Electric', icon: <Zap className="h-4 w-4" /> },
    remote: { label: 'Remote Control', icon: <Wifi className="h-4 w-4" /> },
    converter: { label: 'Converters', icon: <Cog className="h-4 w-4" /> },
    autonomous: { label: 'Autonomous', icon: <Bot className="h-4 w-4" /> },
  };

  const CADDY_FILTERS: { label: string; icon: React.ReactNode; apply: () => void; active: boolean }[] =
    caddyTypeOptions.map((ct) => ({
      label: CADDY_TYPE_LABELS[ct]?.label ?? ct,
      icon: CADDY_TYPE_LABELS[ct]?.icon ?? <Zap className="h-4 w-4" />,
      apply: () => { setCaddyType(caddyType === ct ? null : ct); setPage(1); },
      active: caddyType === ct,
    }));

  const VEHICLE_FILTERS: { label: string; icon: React.ReactNode; apply: () => void; active: boolean }[] = [
    { label: 'Electric', icon: <Zap className="h-4 w-4" />, apply: () => { setPower(power === 'electric' ? null : 'electric'); setPage(1); }, active: power === 'electric' },
    { label: 'Gas', icon: <Fuel className="h-4 w-4" />, apply: () => { setPower(power === 'gas' ? null : 'gas'); setPage(1); }, active: power === 'gas' },
    { label: 'Street-Legal', icon: <Shield className="h-4 w-4" />, apply: () => { setLsvOnly(!lsvOnly); setPage(1); }, active: lsvOnly },
    { label: 'Commercial', icon: <Users className="h-4 w-4" />, apply: () => { setUse(use === 'commercial-shuttle' ? null : 'commercial-shuttle'); setPage(1); }, active: use === 'commercial-shuttle' },
  ];

  const QUICK_FILTERS = isCaddyPage ? CADDY_FILTERS : VEHICLE_FILTERS;

  const [filtersExpanded, setFiltersExpanded] = useState(false);

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
        {pageMeta?.h1 || fallbackH1}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-[#525C55]">
        Browse our full catalog of golf carts and accessories. Free consultation on every order.
      </p>

      {showCategoryBar && (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {CATEGORY_CARDS.filter(({ key }) => categoryCounts[key] > 0).map(({ key, label, desc, gradient, accentBorder, tagColor }) => {
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => { setCategory(active ? null : key); resetFacets(); }}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 text-left text-white shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                  active ? `ring-2 ring-offset-2 ring-offset-[#FAFAF7] ${accentBorder.replace('border-', 'ring-')}` : ''
                }`}
              >
                <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/[0.06]" />
                <div className="absolute -right-2 bottom-0 h-16 w-16 rounded-full bg-white/[0.04]" />

                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tagColor}`}>
                  {categoryCounts[key]} {categoryCounts[key] === 1 ? 'item' : 'items'}
                </span>

                <h3 className="mt-4 text-lg font-bold leading-tight">{label}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/75">{desc}</p>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-white">
                  <span>{active ? 'Showing' : 'Browse'}</span>
                  <ArrowRight className={`h-3.5 w-3.5 transition-transform duration-200 ${active ? 'rotate-90' : 'group-hover:translate-x-0.5'}`} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {showFilterBar && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_FILTERS.filter(({ label }) => {
              if (isCaddyPage) return true;
              if (label === 'Electric' || label === 'Gas') return powerOptions.length > 0;
              if (label === 'Street-Legal') return lsvCount > 0;
              if (label === 'Commercial') return useOptions.includes('commercial-shuttle');
              return true;
            }).map(({ label, icon, apply, active }) => (
              <button
                key={label}
                type="button"
                onClick={apply}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-150 ${
                  active
                    ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                    : 'border-[#E5E3DB] bg-white text-[#3C463F] hover:border-[#1B4332] hover:text-[#1B4332]'
                }`}
              >
                {icon}
                {label}
              </button>
            ))}

            {seatOptions.length > 1 && seatOptions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setSeats(seats === s ? null : s); setPage(1); }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-150 ${
                  seats === s
                    ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                    : 'border-[#E5E3DB] bg-white text-[#3C463F] hover:border-[#1B4332] hover:text-[#1B4332]'
                }`}
              >
                {s}-Seater
              </button>
            ))}

            {brands.length > 1 && (
              <button
                type="button"
                onClick={() => setFiltersExpanded(!filtersExpanded)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-150 ${
                  brand
                    ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                    : 'border-[#E5E3DB] bg-white text-[#3C463F] hover:border-[#1B4332] hover:text-[#1B4332]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {brand || 'All Brands'}
                <ChevronDown className={`h-3 w-3 transition-transform ${filtersExpanded ? 'rotate-180' : ''}`} />
              </button>
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#9A651D] hover:bg-[#FBF4E6] transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Clear all
              </button>
            )}

            <span className="ml-auto text-xs font-medium text-[#7A837D] tabular-nums">
              {filtered.length} {itemLabel}{filtered.length === 1 ? '' : 's'}
            </span>
          </div>

          {filtersExpanded && brands.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1.5 rounded-lg border border-[#E5E3DB] bg-[#FAFAF8] p-3">
              <button
                type="button"
                onClick={() => { setBrand(null); setPage(1); }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  !brand ? 'bg-[#1B4332] text-white' : 'text-[#3C463F] hover:bg-[#E5E3DB]'
                }`}
              >All Brands</button>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => { setBrand(brand === b ? null : b); setPage(1); }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    brand === b ? 'bg-[#1B4332] text-white' : 'text-[#3C463F] hover:bg-[#E5E3DB]'
                  }`}
                >{b}</button>
              ))}
            </div>
          )}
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
