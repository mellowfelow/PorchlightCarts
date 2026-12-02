'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Disc3,
  MessageCircle,
  Plus,
  RotateCcw,
  Scale,
  ShoppingBag,
  Speaker,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { PRODUCTS, type Product } from '@/lib/products';
import {
  CATALOG_CART_PROFILES,
  EXISTING_OWNER_PLATFORMS,
  evaluateAccessoriesForPlatform,
  getCompactFitmentSummary,
  getProfileForProductId,
  type CompatibilityStatus,
} from '@/lib/compatibility';
import { money } from '@/lib/order';
import { waGeneralChatLink } from '@/lib/whatsapp';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';

const VEHICLE_PRODUCTS = PRODUCTS.filter((p) => p.specs.drivetrain !== 'Accessory');
const DEFAULT_COMPARE_IDS = [VEHICLE_PRODUCTS[0].id, VEHICLE_PRODUCTS[1].id];

function StatusIcon({ status }: { status: CompatibilityStatus }) {
  if (status === 'compatible') {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />;
  }
  if (status === 'conditional') {
    return <AlertTriangle className="h-4 w-4 shrink-0 text-[#B47B2B]" />;
  }
  return <XCircle className="h-4 w-4 shrink-0 text-[#9B2C2C]" />;
}

function statusColors(status: CompatibilityStatus): string {
  if (status === 'compatible') {
    return 'border-[#CBE0D3] bg-[#F2F7F4] text-[#1B4332]';
  }
  if (status === 'conditional') {
    return 'border-[#E7D4B1] bg-[#FCF8EF] text-[#8A5A14]';
  }
  return 'border-[#EAC8C8] bg-[#FDF3F3] text-[#9B2C2C]';
}

export default function CompareToolClient() {
  const { compareIds, setCompareSelection, addToCart, setCartOpen } = useStore();
  const [activeView, setActiveView] = useState<'compare' | 'compatibility'>('compare');
  const [highlightDiffs, setHighlightDiffs] = useState(false);

  // Compatibility Checker state
  const [platformSource, setPlatformSource] = useState<'catalog' | 'existing-owner'>('catalog');
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>(CATALOG_CART_PROFILES[0].id);

  // Ensure users always start with 2 concrete flagship carts and can freely swap/remove any slot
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

  const platformChoices =
    platformSource === 'catalog' ? CATALOG_CART_PROFILES : EXISTING_OWNER_PLATFORMS;

  const activePlatform = useMemo(() => {
    return (
      platformChoices.find((p) => p.id === selectedPlatformId) || platformChoices[0]
    );
  }, [platformChoices, selectedPlatformId]);

  const fitmentResults = useMemo(
    () => evaluateAccessoriesForPlatform(activePlatform),
    [activePlatform]
  );

  const specRows: {
    label: string;
    getValue: (p: Product) => string;
    mono?: boolean;
    accent?: boolean;
  }[] = [
    {
      label: 'Pay in 4 Installment',
      getValue: (p) => `4 × ${money(p.price / 4)}`,
      mono: true,
      accent: true,
    },
    {
      label: 'Crypto Price (10% Off)',
      getValue: (p) => money(Math.round(p.price * 0.9)),
      mono: true,
    },
    {
      label: 'Drivetrain',
      getValue: (p) => p.specs.drivetrain,
    },
    {
      label: 'Voltage / Electrical Bus',
      getValue: (p) => getProfileForProductId(p.id)?.voltageSystem || '—',
      mono: true,
    },
    {
      label: 'Battery / Engine',
      getValue: (p) => p.specs.batteryOrEngine,
    },
    {
      label: 'Seating Capacity',
      getValue: (p) => (p.specs.passengers ? `${p.specs.passengers} Passengers` : '—'),
    },
    {
      label: 'Top Speed',
      getValue: (p) => (p.specs.topSpeedMph ? `${p.specs.topSpeedMph} mph` : '—'),
      mono: true,
    },
    {
      label: 'Estimated Range',
      getValue: (p) => p.specs.rangeMiles || '—',
    },
    {
      label: 'Street-Legal LSV',
      getValue: (p) => (p.specs.streetLegalLsv ? 'Yes (FMVSS 500 Ready)' : 'Course / Private Roads'),
    },
    {
      label: 'Brakes',
      getValue: (p) => p.specs.brakes || '—',
    },
    {
      label: 'Suspension',
      getValue: (p) => p.specs.suspension || '—',
    },
    {
      label: 'Curb Weight',
      getValue: (p) => `${p.specs.weightLbs} lbs`,
      mono: true,
    },
    {
      label: 'Dimensions',
      getValue: (p) => p.specs.dimensionsIn,
    },
    {
      label: 'Warranty',
      getValue: (p) => p.specs.warranty,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DB] pb-4">
        <div className="inline-flex rounded-lg border border-[#E5E3DB] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveView('compare')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeView === 'compare'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#525C55] hover:text-[#161B18]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>Compare Carts Side-by-Side</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('compatibility')}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeView === 'compatibility'
                ? 'bg-[#1B4332] text-white'
                : 'text-[#525C55] hover:text-[#161B18]'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Accessories &amp; Battery Compatibility</span>
          </button>
        </div>

        {activeView === 'compare' && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#525C55] cursor-pointer">
              <input
                type="checkbox"
                checked={highlightDiffs}
                onChange={(e) => setHighlightDiffs(e.target.checked)}
                className="accent-[#1B4332]"
              />
              <span>Highlight differences</span>
            </label>
            <button
              type="button"
              onClick={handleResetCompare}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3 py-1.5 text-xs font-medium text-[#525C55] hover:border-[#1B4332] hover:text-[#161B18] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: SIDE-BY-SIDE CART COMPARISON */}
      {activeView === 'compare' ? (
        <div className="space-y-6">
          {/* Quick Model Picker Bar */}
          <div className="rounded-lg border border-[#E5E3DB] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#161B18]">
                  Comparing {selectedProducts.length} of 3 max golf carts
                </div>
                <p className="mt-0.5 text-[11px] text-[#525C55]">
                  Swap any column using its dropdown below, or add another model to compare up to 3
                  side-by-side.
                </p>
              </div>
              {availableToAdd.length > 0 && activeIds.length < 3 && (
                <div className="flex flex-wrap items-center gap-2">
                  {availableToAdd.map((p) => (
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
            </div>
          </div>

          {/* Responsive Side-by-Side Table */}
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
                            <option
                              key={opt.id}
                              value={opt.id}
                              disabled={opt.id !== p.id && activeIds.includes(opt.id)}
                            >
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
                      <Link
                        href={`/shop/${p.categorySlug}/${p.slug}/`}
                        className="mt-0.5 block text-sm font-semibold leading-snug text-[#161B18] hover:text-[#1B4332]"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-1 font-mono text-lg font-semibold text-[#161B18] tabular-nums">
                        {money(p.price)}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(p.id, 1);
                            setCartOpen(true);
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-3 py-2 text-xs font-medium text-white hover:bg-[#143326] cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add to Cart</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlatformSource('catalog');
                            setSelectedPlatformId(p.id);
                            setActiveView('compatibility');
                          }}
                          title="Inspect full accessory & battery fitment"
                          className="inline-flex items-center justify-center rounded-md border border-[#D5D2C8] bg-white px-2.5 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332] hover:text-[#1B4332] cursor-pointer"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#ECEAE3] text-xs sm:text-sm">
                {specRows.map((row) => {
                  const vals = selectedProducts.map((p) => row.getValue(p));
                  const isDifferent = new Set(vals).size > 1;
                  const rowBg = highlightDiffs && isDifferent ? 'bg-[#F4F8F5]' : '';
                  return (
                    <tr key={row.label} className={rowBg}>
                      <td className="bg-[#FAFAF7] px-5 py-3.5 font-medium text-[#525C55]">
                        {row.label}
                      </td>
                      {selectedProducts.map((p, idx) => (
                        <td
                          key={`${row.label}-${p.id}-${idx}`}
                          className={`border-l border-[#ECEAE3] px-5 py-3.5 ${
                            row.mono ? 'font-mono tabular-nums' : ''
                          } ${row.accent ? 'font-semibold text-[#1B4332]' : 'text-[#161B18]'}`}
                        >
                          {row.getValue(p)}
                        </td>
                      ))}
                    </tr>
                  );
                })}

                {/* Built-in Accessory & Battery Fitment Matrix Section */}
                <tr className="bg-[#14261E] text-white">
                  <td colSpan={selectedProducts.length + 1} className="px-5 py-2.5 text-xs font-semibold tracking-wide">
                    Accessory &amp; Battery Compatibility Overview
                  </td>
                </tr>

                {[
                  {
                    id: 'plc-acc-lithium-105',
                    label: '48V 105Ah LiFePO4 Battery Kit',
                  },
                  {
                    id: 'plc-acc-lift-wheel',
                    label: '6" A-Arm Lift & 14" Wheel Kit',
                  },
                  {
                    id: 'plc-acc-enclosure-audio',
                    label: '4P Enclosure & Soundbar Bundle',
                  },
                ].map((accRow) => (
                  <tr key={accRow.id}>
                    <td className="bg-[#FAFAF7] px-5 py-3.5 font-medium text-[#525C55]">
                      {accRow.label}
                    </td>
                    {selectedProducts.map((p, idx) => {
                      const fit = getCompactFitmentSummary(p.id, accRow.id);
                      return (
                        <td
                          key={`${accRow.id}-${p.id}-${idx}`}
                          className="border-l border-[#ECEAE3] px-5 py-3.5"
                        >
                          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#161B18]">
                            <StatusIcon status={fit.status} />
                            <span>{fit.shortLabel}</span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* VIEW 2: ACCESSORIES & BATTERY COMPATIBILITY CHECKER */
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1B4332]">
                  Electrical, Suspension &amp; Canopy Fitment Verification
                </p>
                <h2 className="font-display mt-1 text-xl font-semibold text-[#161B18] sm:text-2xl">
                  Check Battery &amp; Accessory Compatibility
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#525C55]">
                  Verify voltage bus (48V / 51.2V vs 56.7V ELiTE vs Gas EFI), factory lift clearance,
                  and 80&quot; vs 112&quot; canopy sizing before adding upgrade kits.
                </p>
              </div>

              {/* Source toggle: Porchlight Model vs Existing Owner Cart */}
              <div className="inline-flex shrink-0 rounded-md border border-[#E5E3DB] bg-[#FAFAF7] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setPlatformSource('catalog');
                    setSelectedPlatformId(CATALOG_CART_PROFILES[0].id);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    platformSource === 'catalog'
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#525C55] hover:text-[#161B18]'
                  }`}
                >
                  Porchlight Cart Models
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlatformSource('existing-owner');
                    setSelectedPlatformId(EXISTING_OWNER_PLATFORMS[0].id);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    platformSource === 'existing-owner'
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#525C55] hover:text-[#161B18]'
                  }`}
                >
                  My Existing Golf Cart
                </button>
              </div>
            </div>

            {/* Platform Selector */}
            <div className="mt-5 grid gap-4 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6">
                <label
                  htmlFor="fitment-platform-select"
                  className="block text-xs font-semibold text-[#525C55]"
                >
                  {platformSource === 'catalog'
                    ? 'Select a Porchlight Cart Model'
                    : 'Select Your Current Golf Cart Platform'}
                </label>
                <select
                  id="fitment-platform-select"
                  value={activePlatform.id}
                  onChange={(e) => setSelectedPlatformId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm font-medium text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                >
                  {platformChoices.map((plat) => (
                    <option key={plat.id} value={plat.id}>
                      {plat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Technical Profile Readout */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:col-span-6">
                <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-2.5">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-[#525C55]">
                    Voltage / Bus
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-[#161B18]">
                    {activePlatform.voltageSystem}
                  </div>
                </div>
                <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-2.5">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-[#525C55]">
                    Powertrain
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#161B18]">
                    {activePlatform.drivetrain}
                  </div>
                </div>
                <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-2.5">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-[#525C55]">
                    Stance
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#161B18]">
                    {activePlatform.factoryLifted ? 'Factory 6" Lift' : 'Standard Height'}
                  </div>
                </div>
                <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-2.5">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-[#525C55]">
                    Roof Canopy
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-[#161B18]">
                    {activePlatform.roofLengthIn}&quot; ({activePlatform.passengers}P)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compatibility Verdict Cards */}
          <div className="grid gap-5 lg:grid-cols-3">
            {fitmentResults.map((res) => {
              const Icon =
                res.accessory.illustrationType === 'lithium-battery'
                  ? BatteryCharging
                  : res.accessory.illustrationType === 'lift-wheel-kit'
                  ? Disc3
                  : Speaker;

              return (
                <article
                  key={res.accessory.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] text-[#1B4332]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${statusColors(
                          res.status
                        )}`}
                      >
                        <StatusIcon status={res.status} />
                        <span>{res.verdictLabel}</span>
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-base font-semibold leading-snug text-[#161B18]">
                      <Link
                        href={`/shop/${res.accessory.categorySlug}/${res.accessory.slug}/`}
                        className="hover:text-[#1B4332]"
                      >
                        {res.accessory.name}
                      </Link>
                    </h3>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#161B18] tabular-nums">
                      {money(res.accessory.price)}{' '}
                      <span className="font-sans text-[11px] font-normal text-[#525C55]">
                        · {res.accessory.specs.weightLbs} lbs
                      </span>
                    </div>

                    <p className="mt-3 text-xs font-medium leading-relaxed text-[#161B18]">
                      {res.summary}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#525C55]">
                      {res.technicalNotes}
                    </p>

                    {/* Technical Checkpoint List */}
                    <ul className="mt-4 space-y-2 border-t border-[#ECEAE3] pt-3.5 text-[11px]">
                      {res.checks.map((c) => (
                        <li key={c.label} className="flex items-start justify-between gap-2">
                          <span className="font-medium text-[#525C55]">{c.label}</span>
                          <span
                            className={`text-right font-medium ${
                              c.ok ? 'text-[#1B4332]' : 'text-[#9B2C2C]'
                            }`}
                          >
                            {c.detail}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-5 border-t border-[#ECEAE3] pt-4">
                    {res.status === 'compatible' ? (
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(res.accessory.id, 1);
                          setCartOpen(true);
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#143326] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Add Compatible Kit — {money(res.accessory.price)}</span>
                      </button>
                    ) : res.status === 'conditional' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(res.accessory.id, 1);
                            setCartOpen(true);
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-md border border-[#1B4332] bg-white px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F2F6F3] cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add Kit</span>
                        </button>
                        <a
                          href={waGeneralChatLink(
                            `${res.accessory.name} fitment for ${activePlatform.label}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-md bg-[#1B4332] px-3 py-2 text-xs font-medium text-white hover:bg-[#143326]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Verify Fit</span>
                        </a>
                      </div>
                    ) : (
                      <a
                        href={waGeneralChatLink(
                          `compatible alternative to ${res.accessory.name} for ${activePlatform.label}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-4 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] hover:text-[#1B4332]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#1B4332]" />
                        <span>Ask Tech for Compatible Option</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
