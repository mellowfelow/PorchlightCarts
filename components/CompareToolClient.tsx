'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Plus, RotateCcw, ShoppingBag, X } from 'lucide-react';
import { getAllProducts, formatUsd, priceStatusLabel, type Product } from '@/lib/catalog';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';

const VEHICLE_PRODUCTS = getAllProducts();
const DEFAULT_COMPARE_IDS = [VEHICLE_PRODUCTS[0]?.id, VEHICLE_PRODUCTS[1]?.id].filter(Boolean) as string[];

export default function CompareToolClient() {
  const { compareIds, setCompareSelection, addToCart, setCartOpen } = useStore();

  const activeIds = useMemo(
    () => (compareIds.length > 0 ? compareIds : DEFAULT_COMPARE_IDS),
    [compareIds]
  );

  const selectedProducts = useMemo(() => {
    return activeIds
      .map((id) => VEHICLE_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [activeIds]);

  const availableToAdd = useMemo(
    () => VEHICLE_PRODUCTS.filter((p) => !activeIds.includes(p.id)),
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
                      {VEHICLE_PRODUCTS.map((opt) => (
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
    </div>
  );
}
