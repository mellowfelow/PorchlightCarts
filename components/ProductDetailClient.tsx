'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Check, MessageCircle, Scale, ShoppingBag } from 'lucide-react';
import type { Brand, Product } from '@/lib/catalog';
import { formatUsd, priceStatusLabel, getBrands, getRelatedProducts } from '@/lib/catalog';
import { waGeneralChatLink } from '@/lib/whatsapp';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';
import ProductCard from './ProductCard';

export default function ProductDetailClient({ product, brand }: { product: Product; brand: Brand | undefined }) {
  const { addToCart, setCartOpen, compareIds, toggleCompare } = useStore();
  const isCompared = compareIds.includes(product.id);
  const orderable = product.displayPriceUsd !== null;
  const isAccessory = product.productType === 'accessory';

  const facts: Array<[string, string]> = [];
  if (product.seats) facts.push(['Seats', String(product.seats)]);
  if (product.power) facts.push(['Power', product.power.replace('-', ' ')]);
  if (product.use) facts.push(['Use', product.use.replace('-', ' ')]);
  if (!isAccessory) facts.push(['Condition', product.condition === 'new' ? 'New' : 'Used']);
  if (product.streetLegalLsv === true) facts.push(['Street-Legal LSV', 'Yes — maker-certified']);
  if (product.specs) {
    for (const [label, value] of Object.entries(product.specs)) facts.push([label, value]);
  }

  const allBrands = isAccessory ? getBrands() : [];
  const fitBrands = isAccessory
    ? allBrands.filter((b) => (product.compatibleBrands ?? []).includes(b.slug))
    : [];
  const isUniversalFit = isAccessory && fitBrands.length === allBrands.length && allBrands.length > 0;
  const relatedProducts = getRelatedProducts(product, 4);

  return (
    <div>
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7 lg:sticky lg:top-20">
        <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
          <ProductVisual product={product} priority sizes="(max-width: 1024px) 100vw, 58vw" />
        </div>

        {facts.length > 0 && (
          <div className="mt-6 rounded-lg border border-[#E5E3DB] bg-white p-6">
            <h2 className="text-base font-semibold text-[#161B18]">Specifications</h2>
            <dl className="mt-4 divide-y divide-[#ECEAE3] text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-[#525C55]">{label}</dt>
                  <dd className="col-span-2 font-medium capitalize text-[#161B18]">{value}</dd>
                </div>
              ))}
            </dl>
            {!isAccessory && (
              <p className="mt-4 text-[11px] text-[#7A837D]">
                Full technical specifications (range, top speed, battery, warranty) are being confirmed with the
                manufacturer — contact us for the current spec sheet.
              </p>
            )}
          </div>
        )}

        {isAccessory && fitBrands.length > 0 && (
          <div className="mt-6 rounded-lg border border-[#E5E3DB] bg-white p-6">
            <h2 className="text-base font-semibold text-[#161B18]">Fits</h2>
            {isUniversalFit ? (
              <p className="mt-2 text-sm text-[#525C55]">
                Universal fit — compatible with all cart makes we carry. Confirm your exact model/year at checkout.
              </p>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {fitBrands.map((b) => (
                    <Link
                      key={b.slug}
                      href={`/parts-and-accessories/fits/${b.slug}/`}
                      className="rounded-full border border-[#D5D2C8] bg-[#FCFCF9] px-2.5 py-1 text-[11px] font-medium text-[#1B4332] hover:border-[#1B4332]"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-[#7A837D]">
                  Fitment can vary by model year — confirm your exact cart model with us before ordering.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C55]">
            {brand ? (
              <Link href={`/brands/${product.brandSlug}/`} className="font-medium text-[#1B4332] hover:underline">
                {product.brand}
              </Link>
            ) : (
              <span className="font-medium text-[#1B4332]">{product.brand}</span>
            )}
          </div>

          <h1 className="font-display mt-2 text-2xl font-semibold leading-tight text-[#161B18] sm:text-3xl">
            {product.name}
          </h1>

          {brand?.publicNotice && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E9D8B6] bg-[#FBF4E6] p-3.5 text-xs text-[#5C4319]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{brand.publicNotice}</p>
            </div>
          )}

          {product.condition === 'used' && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#D9DED5] bg-[#F2F6F3] p-3.5 text-xs text-[#3C463F]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
              <p>
                This is a representative example of currently available used inventory, sourced from the market for
                reference — not a unit Porchlight Carts has in stock. Contact us and we&apos;ll help source a
                comparable used cart for you.
              </p>
            </div>
          )}

          <div className="mt-4 border-b border-[#ECEAE3] pb-4">
            {orderable ? (
              <span className="font-mono text-2xl font-semibold text-[#161B18] tabular-nums">
                {formatUsd(product.displayPriceUsd as number)}
              </span>
            ) : (
              <>
                <span className="font-mono text-xl font-semibold text-[#9A651D]">
                  {priceStatusLabel(product.priceStatus)}
                </span>
                <p className="mt-1.5 text-xs text-[#525C55]">
                  {product.condition === 'used'
                    ? 'Contact us to confirm current pricing and availability.'
                    : 'Contact us to confirm current pricing for this model.'}
                </p>
                {product.researchPriceUsd !== null && (
                  <p className="mt-1 text-xs text-[#7A8178]">
                    Market reference: ~{formatUsd(product.researchPriceUsd)}
                    {product.researchPriceType ? ` (${product.researchPriceType})` : ''}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {orderable ? (
              <button
                type="button"
                onClick={() => {
                  addToCart(product.id, 1);
                  setCartOpen(true);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B4332] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#143326] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Cart — {formatUsd(product.displayPriceUsd as number)}</span>
              </button>
            ) : (
              <Link
                href={`/contact/?product=${encodeURIComponent(product.name)}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B4332] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#143326]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Request Pricing</span>
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2">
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

              <a
                href={waGeneralChatLink(product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] hover:text-[#1B4332] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </div>

          <p className="mt-6 flex items-start gap-2 text-[11px] text-[#7A837D]">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Freight shipping is calculated and confirmed with you after order review.
          </p>
        </div>
      </div>
    </div>

    {product.description && (
      <div className="mt-14 border-t border-[#ECEAE3] pt-10">
        <h2 className="font-display text-xl font-semibold text-[#161B18]">
          About the {product.name}
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-[#3C463F]">
          {product.description.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    )}

    {relatedProducts.length > 0 && (
      <div className="mt-14 border-t border-[#ECEAE3] pt-10">
        <h2 className="font-display text-xl font-semibold text-[#161B18]">Related Products</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    )}
    </div>
  );
}
