'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator, Check, MessageCircle, Scale, ShoppingBag, Truck } from 'lucide-react';
import type { Product } from '@/lib/products';
import { calculateShipping, normalizeUsZip } from '@/lib/shipping';
import { money } from '@/lib/order';
import { waGeneralChatLink } from '@/lib/whatsapp';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, setCartOpen, compareIds, toggleCompare } = useStore();
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || '');
  const [qty, setQty] = useState(1);
  const [zip, setZip] = useState('');

  const isCompared = compareIds.includes(product.id);
  const shippingQuote = useMemo(
    () => calculateShipping([{ productId: product.id, quantity: qty }], zip),
    [product.id, qty, zip]
  );

  const payIn4 = (product.price * qty) / 4;
  const cryptoPrice = Math.round(product.price * qty * 0.9);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left: Sticky Media & Highlights */}
      <div className="lg:col-span-7 lg:sticky lg:top-20">
        <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
          <ProductVisual
            product={product}
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        </div>

        {/* Highlights */}
        <div className="mt-8 rounded-lg border border-[#E5E3DB] bg-white p-6">
          <h2 className="text-base font-semibold text-[#161B18]">Key Highlights</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#3F4742]">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Full Specifications Table */}
        <div className="mt-6 rounded-lg border border-[#E5E3DB] bg-white p-6">
          <h2 className="text-base font-semibold text-[#161B18]">Technical Specifications</h2>
          <dl className="mt-4 divide-y divide-[#ECEAE3] text-sm">
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">SKU</dt>
              <dd className="col-span-2 font-mono text-xs font-medium text-[#161B18]">{product.sku}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Drivetrain</dt>
              <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.drivetrain}</dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Powertrain / Spec</dt>
              <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.batteryOrEngine}</dd>
            </div>
            {product.specs.passengers && (
              <div className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="text-[#525C55]">Seating Capacity</dt>
                <dd className="col-span-2 font-medium text-[#161B18] tabular-nums">
                  {product.specs.passengers} Passengers
                </dd>
              </div>
            )}
            {product.specs.topSpeedMph && (
              <div className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="text-[#525C55]">Top Speed</dt>
                <dd className="col-span-2 font-medium text-[#161B18] tabular-nums">
                  Up to {product.specs.topSpeedMph} mph
                </dd>
              </div>
            )}
            {product.specs.rangeMiles && (
              <div className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="text-[#525C55]">Estimated Range</dt>
                <dd className="col-span-2 font-medium text-[#161B18] tabular-nums">
                  {product.specs.rangeMiles}
                </dd>
              </div>
            )}
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Street-Legal LSV</dt>
              <dd className="col-span-2 font-medium text-[#161B18]">
                {product.specs.streetLegalLsv ? 'Yes — DOT / FMVSS 500 Ready' : 'Course & Private Property'}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Curb / Shipping Weight</dt>
              <dd className="col-span-2 font-mono text-xs font-medium text-[#161B18] tabular-nums">
                {product.specs.weightLbs} lbs
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Dimensions</dt>
              <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.dimensionsIn}</dd>
            </div>
            {product.specs.brakes && (
              <div className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="text-[#525C55]">Braking System</dt>
                <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.brakes}</dd>
              </div>
            )}
            {product.specs.suspension && (
              <div className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="text-[#525C55]">Suspension</dt>
                <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.suspension}</dd>
              </div>
            )}
            <div className="grid grid-cols-3 gap-4 py-2.5">
              <dt className="text-[#525C55]">Warranty</dt>
              <dd className="col-span-2 font-medium text-[#161B18]">{product.specs.warranty}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Right: Contiguous Purchase Module */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C55]">
            <Link href={`/shop/?brand=${product.brandSlug}`} className="font-medium text-[#1B4332] hover:underline">
              {product.brand}
            </Link>
            <span aria-hidden="true">·</span>
            <span>{product.subcategoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.inStock ? 'In Stock' : 'Made to Order'}</span>
          </div>

          <h1 className="font-display mt-2 text-2xl font-semibold leading-tight text-[#161B18] sm:text-3xl">
            {product.name}
          </h1>

          {/* Price Block */}
          <div className="mt-4 border-b border-[#ECEAE3] pb-4">
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="font-mono text-2xl font-semibold text-[#161B18]">
                {money(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="font-mono text-sm text-[#7A837D] line-through">
                  {money(product.compareAtPrice)}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525C55] tabular-nums">
              <Link href="/financing/" className="inline-flex items-center gap-1 text-[#1B4332] font-medium hover:underline">
                <Calculator className="h-3.5 w-3.5" />
                <span>Pay in 4: {money(payIn4)} × 4</span>
              </Link>
              <span aria-hidden="true">·</span>
              <span>Crypto price (10% off): {money(cryptoPrice)}</span>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#525C55]">{product.description}</p>

          {/* Finish / Color Selector */}
          {product.colors.length > 0 && (
            <div className="mt-5">
              <div className="text-xs font-medium text-[#525C55]">
                Finish: <span className="text-[#161B18] font-semibold">{selectedColor}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selectedColor === c
                        ? 'border-[#1B4332] bg-[#F2F6F3] text-[#1B4332]'
                        : 'border-[#E5E3DB] bg-white text-[#525C55] hover:border-[#161B18]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mt-5 flex items-center justify-between">
            <label htmlFor="pdp-qty" className="text-xs font-medium text-[#525C55]">
              Quantity
            </label>
            <select
              id="pdp-qty"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="rounded-md border border-[#D5D2C8] bg-white px-3 py-1.5 text-sm font-mono text-[#161B18]"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                addToCart(product.id, qty, selectedColor);
                setCartOpen(true);
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B4332] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#143326] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart — {money(product.price * qty)}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              {product.specs.drivetrain !== 'Accessory' && (
                <button
                  type="button"
                  onClick={() => toggleCompare(product.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    isCompared
                      ? 'border-[#1B4332] bg-[#F2F6F3] text-[#1B4332]'
                      : 'border-[#D5D2C8] bg-white text-[#161B18] hover:border-[#1B4332]'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>{isCompared ? 'In Compare' : 'Compare'}</span>
                </button>
              )}

              <a
                href={waGeneralChatLink(product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] hover:text-[#1B4332] transition-colors ${
                  product.specs.drivetrain === 'Accessory' ? 'col-span-2' : ''
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Instant US Postcode Freight Estimator */}
          <div className="mt-6 rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#161B18]">
              <Truck className="h-4 w-4 text-[#1B4332]" />
              <span>Estimate US Freight Shipping</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={zip}
                onChange={(e) => setZip(normalizeUsZip(e.target.value))}
                placeholder="5-digit US ZIP (e.g. 33139)"
                className="flex-1 rounded-md border border-[#D5D2C8] bg-white px-3 py-2 text-xs font-mono text-[#161B18] focus:border-[#1B4332] focus:outline-none"
              />
            </div>
            {shippingQuote.validZip ? (
              <div className="mt-3 space-y-1 text-xs text-[#525C55] tabular-nums">
                <div className="flex justify-between">
                  <span className="font-medium text-[#161B18]">{shippingQuote.carrierSummary}</span>
                  <span className="font-mono font-semibold text-[#161B18]">
                    {money(shippingQuote.totalShipping)}
                  </span>
                </div>
                <div className="text-[#1B4332] font-medium">
                  Zone {shippingQuote.zone} · {shippingQuote.regionLabel}
                </div>
                <div>
                  Est. transit: {shippingQuote.estimatedTransit} · {shippingQuote.totalWeightLbs} lbs
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-[#525C55]">
                Calculated live from weight ({product.specs.weightLbs * qty} lbs) and published US
                state carrier corridors.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
