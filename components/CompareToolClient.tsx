'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check as CheckIcon, ChevronDown, ChevronUp, Plus, RotateCcw, ShoppingBag, X, XCircle } from 'lucide-react';
import { getAllProducts, formatUsd, priceStatusLabel, type Product } from '@/lib/catalog';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';

const ALL_PRODUCTS = getAllProducts();
const VEHICLE_PRODUCTS = ALL_PRODUCTS.filter((p) => p.productType === 'vehicle');
const CADDY_PRODUCTS = ALL_PRODUCTS.filter((p) => p.productType === 'caddy');
const COMPARABLE_PRODUCTS = [...VEHICLE_PRODUCTS, ...CADDY_PRODUCTS];
const ACCESSORY_PRODUCTS = ALL_PRODUCTS.filter((p) => p.productType === 'accessory');
const DEFAULT_COMPARE_IDS = [COMPARABLE_PRODUCTS[0]?.id, COMPARABLE_PRODUCTS[1]?.id].filter(Boolean) as string[];

const ACCESSORY_CATEGORIES: { slug: string; label: string }[] = [
  { slug: '/parts-and-accessories/batteries/lithium/', label: 'Lithium Batteries' },
  { slug: '/parts-and-accessories/chargers/', label: 'Chargers' },
  { slug: '/parts-and-accessories/wheels-tires/', label: 'Wheels & Tires' },
  { slug: '/parts-and-accessories/lift-kits/', label: 'Lift Kits' },
  { slug: '/parts-and-accessories/seats/', label: 'Rear Seats' },
  { slug: '/parts-and-accessories/covers-enclosures/', label: 'Covers & Enclosures' },
  { slug: '/parts-and-accessories/windshields-mirrors/', label: 'Windshields & Mirrors' },
  { slug: '/parts-and-accessories/comfort/', label: 'Comfort & Heating' },
  { slug: '/parts-and-accessories/light-kits/', label: 'Light Kits' },
  { slug: '/parts-and-accessories/interior-audio/', label: 'Interior & Audio' },
];

function isAccessoryCompatible(accessory: Product, cart: Product): boolean {
  return (accessory.compatibleBrands ?? []).includes(cart.brandSlug);
}

export default function CompareToolClient() {
  const { compareIds, setCompareSelection, addToCart, setCartOpen } = useStore();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const activeIds = useMemo(
    () => (compareIds.length > 0 ? compareIds : DEFAULT_COMPARE_IDS),
    [compareIds]
  );

  const selectedProducts = useMemo(() => {
    return activeIds
      .map((id) => COMPARABLE_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [activeIds]);

  const availableToAdd = useMemo(
    () => COMPARABLE_PRODUCTS.filter((p) => !activeIds.includes(p.id)),
    [activeIds]
  );

  function handleSwapSlot(slotIndex: number, newProductId: string) {
    const next = [...activeIds];
    next[slotIndex] = newProductId;
    setCompareSelection(next);
  }

  function handleRemoveSlot(productId: string) {
    if (activeIds.length <= 1) return;
    setCompareSelection(activeIds.filter((id) => id !== productId));
  }

  function handleAddCart(productId: string) {
    if (activeIds.length >= 3 || activeIds.includes(productId)) return;
    setCompareSelection([...activeIds, productId]);
  }

  function handleResetCompare() {
    setCompareSelection(DEFAULT_COMPARE_IDS);
  }

  const specRows: { label: string; getValue: (p: Product) => string }[] = [
    { label: 'Brand', getValue: (p) => p.brand },
    { label: 'Condition', getValue: (p) => (p.condition === 'new' ? 'New' : 'Used') },
    { label: 'Seats', getValue: (p) => (p.seats ? `${p.seats} Passengers` : '—') },
    { label: 'Power', getValue: (p) => (p.power ? p.power.replace('-', ' ') : '—') },
    { label: 'Use', getValue: (p) => (p.use ? p.use.replace('-', ' ') : '—') },
    { label: 'Street-Legal LSV', getValue: (p) => (p.streetLegalLsv === true ? 'Yes' : 'Not confirmed') },
    {
      label: 'Price',
      getValue: (p) => (p.displayPriceUsd !== null ? formatUsd(p.displayPriceUsd) : priceStatusLabel(p.priceStatus)),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#E5E3DB] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#161B18]">
              Comparing {selectedProducts.length} of 3 max golf carts
            </div>
            <p className="mt-0.5 text-[11px] text-[#525C55]">
              Swap any column using its dropdown below, or add another model to compare up to 3 side-by-side.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {availableToAdd.length > 0 && activeIds.length < 3 && (
              <div className="flex flex-wrap items-center gap-2">
                {availableToAdd.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleAddCart(p.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-1.5 text-xs font-medium text-[#161B18] transition-colors hover:border-[#1B4332] hover:text-[#1B4332] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{p.name.split(' ').slice(0, 3).join(' ')}</span>
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={handleResetCompare}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3 py-1.5 text-xs font-medium text-[#525C55] hover:border-[#1B4332] hover:text-[#161B18] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E3DB] bg-white">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E3DB]">
              <th className="w-48 bg-[#FAFAF7] p-5 align-bottom text-xs font-semibold text-[#525C55]">
                Specification
              </th>
              {selectedProducts.map((p, idx) => (
                <th key={`${p.id}-${idx}`} className="w-1/3 border-l border-[#ECEAE3] p-5 align-top">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`Select cart for column ${idx + 1}`}
                      value={p.id}
                      onChange={(e) => handleSwapSlot(idx, e.target.value)}
                      className="min-w-0 flex-1 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-2.5 py-1.5 text-xs font-medium text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                    >
                      {COMPARABLE_PRODUCTS.map((opt) => (
                        <option key={opt.id} value={opt.id} disabled={opt.id !== p.id && activeIds.includes(opt.id)}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                    {selectedProducts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(p.id)}
                        aria-label={`Remove ${p.name} from comparison`}
                        className="shrink-0 rounded p-1.5 text-[#7A837D] hover:bg-[#F2F1EC] hover:text-[#161B18] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 overflow-hidden rounded-lg border border-[#ECEAE3]">
                    <ProductVisual product={p} />
                  </div>
                  <div className="mt-2.5 text-[11px] font-medium text-[#1B4332]">{p.brand}</div>
                  <Link href={p.url} className="mt-0.5 block text-sm font-semibold leading-snug text-[#161B18] hover:text-[#1B4332]">
                    {p.name}
                  </Link>
                  <div className="mt-1 font-mono text-lg font-semibold text-[#161B18] tabular-nums">
                    {p.displayPriceUsd !== null ? formatUsd(p.displayPriceUsd) : priceStatusLabel(p.priceStatus)}
                  </div>
                  <div className="mt-3">
                    <button
                      type="button"
                      disabled={p.displayPriceUsd === null}
                      onClick={() => {
                        addToCart(p.id, 1);
                        setCartOpen(true);
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-3 py-2 text-xs font-medium text-white hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#ECEAE3] text-xs sm:text-sm">
            {specRows.map((row) => (
              <tr key={row.label}>
                <td className="bg-[#FAFAF7] px-5 py-3.5 font-medium text-[#525C55]">{row.label}</td>
                {selectedProducts.map((p, idx) => (
                  <td key={`${row.label}-${p.id}-${idx}`} className="border-l border-[#ECEAE3] px-5 py-3.5 capitalize text-[#161B18]">
                    {row.getValue(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Accessory Compatibility Checker */}
      <div className="rounded-xl border border-[#E5E3DB] bg-white">
        <div className="border-b border-[#E5E3DB] bg-[#FAFAF7] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#161B18]">Accessory &amp; Parts Compatibility</h2>
          <p className="mt-0.5 text-[11px] text-[#525C55]">
            Check which batteries, lift kits, enclosures, and other accessories fit each cart.
          </p>
        </div>

        <div className="divide-y divide-[#ECEAE3]">
          {ACCESSORY_CATEGORIES.map((cat) => {
            const accessories = ACCESSORY_PRODUCTS.filter((a) => a.categories.includes(cat.slug));
            if (accessories.length === 0) return null;

            const compatMap = selectedProducts.map((cart) => ({
              cart,
              compatible: accessories.filter((a) => isAccessoryCompatible(a, cart)),
            }));

            const isExpanded = expandedCategory === cat.slug;

            return (
              <div key={cat.slug}>
                <button
                  type="button"
                  onClick={() => setExpandedCategory(isExpanded ? null : cat.slug)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#FAFAF7] cursor-pointer"
                >
                  <span className="flex-1 text-xs font-medium text-[#161B18]">{cat.label}</span>
                  <div className="flex items-center gap-4">
                    {compatMap.map(({ cart, compatible }) => (
                      <span
                        key={cart.id}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          compatible.length > 0
                            ? 'bg-[#E8F5EC] text-[#1B4332]'
                            : 'bg-[#FEF3E5] text-[#9A651D]'
                        }`}
                      >
                        {compatible.length > 0 ? (
                          <CheckIcon className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {compatible.length}/{accessories.length}
                      </span>
                    ))}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-[#7A837D]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#7A837D]" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-[#ECEAE3] bg-[#FCFCF9]">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#ECEAE3]">
                          <th className="px-5 py-2.5 font-medium text-[#525C55]">Accessory</th>
                          {selectedProducts.map((cart) => (
                            <th key={cart.id} className="border-l border-[#ECEAE3] px-4 py-2.5 font-medium text-[#525C55]">
                              {cart.name.split(' ').slice(0, 3).join(' ')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEAE3]">
                        {accessories.map((acc) => (
                          <tr key={acc.id}>
                            <td className="px-5 py-2.5">
                              <Link href={acc.url} className="font-medium text-[#161B18] hover:text-[#1B4332]">
                                {acc.name.length > 50 ? `${acc.name.slice(0, 47)}…` : acc.name}
                              </Link>
                              {acc.displayPriceUsd !== null && (
                                <span className="ml-2 text-[10px] text-[#525C55]">
                                  {formatUsd(acc.displayPriceUsd)}
                                </span>
                              )}
                              {acc.specs && (
                                <div className="mt-0.5 text-[10px] text-[#7A837D]">
                                  {Object.entries(acc.specs).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                                </div>
                              )}
                            </td>
                            {selectedProducts.map((cart) => {
                              const fits = isAccessoryCompatible(acc, cart);
                              return (
                                <td
                                  key={cart.id}
                                  className={`border-l border-[#ECEAE3] px-4 py-2.5 text-center ${
                                    fits ? 'text-[#1B4332]' : 'text-[#C5C0B4]'
                                  }`}
                                >
                                  {fits ? (
                                    <span className="inline-flex items-center gap-1">
                                      <CheckIcon className="mx-auto h-4 w-4" />
                                      <span className="text-[10px] font-medium">Compatible</span>
                                    </span>
                                  ) : (
                                    <span className="text-[10px]">Not compatible</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
